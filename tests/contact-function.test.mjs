import assert from 'node:assert/strict'
import test from 'node:test'
import { createHandler } from '../supabase/functions/send-contact-email/handler.mjs'

const origin = 'http://localhost:5173'
const contact = {
  name: 'Taylor Example',
  email: 'taylor@example.test',
  subject: 'Budget question',
  message: 'Please help with my budget.',
  company: '',
}
const testEnvironment = {
  CONTACT_ALLOWED_ORIGINS: origin,
  CONTACT_FROM_EMAIL: 'SpendWise Test <contact@example.test>',
  RESEND_API_KEY: 'test-resend-key',
  SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
  SUPABASE_URL: 'https://project.example.test',
}

function request(body = contact, options = {}) {
  return new Request('https://function.example.test/send-contact-email', {
    method: options.method ?? 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    body: options.method === 'OPTIONS' ? undefined : JSON.stringify(body),
  })
}

function createTestHandler({
  environment = testEnvironment,
  allow = true,
  providerStatus = 200,
  providerBody = { id: 'test-email-id' },
  providerUnavailable = false,
} = {}) {
  const outgoing = []
  const handler = createHandler({
    getEnv: (name) => environment[name],
    hashIpImpl: async () => 'a'.repeat(64),
    now: () => new Date('2026-12-08T00:00:00.000Z'),
    fetchImpl: async (input, init) => {
      const url = String(input)
      outgoing.push({ url, init })
      if (url.endsWith('/rpc/check_contact_rate_limit')) {
        return Response.json({
          allowed: allow,
          retry_after_seconds: 900,
        })
      }
      if (providerUnavailable) throw new Error('Simulated provider outage.')
      return Response.json(providerBody, { status: providerStatus })
    },
  })
  return { handler, outgoing }
}

async function responseJson(response) {
  return response.json()
}

test('allows only configured origins and answers preflight requests', async () => {
  const { handler, outgoing } = createTestHandler()
  const response = await handler(request({}, { method: 'OPTIONS' }))

  assert.equal(response.status, 204)
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin)
  assert.equal(outgoing.length, 0)

  const blocked = await handler(new Request(
    'https://function.example.test/send-contact-email',
    {
      method: 'POST',
      headers: { Origin: 'https://unexpected.example', 'Content-Type': 'application/json' },
      body: JSON.stringify(contact),
    },
  ))
  assert.equal(blocked.status, 403)
})

test('rejects missing fields, malformed email, oversized values and honeypot input', async () => {
  const { handler, outgoing } = createTestHandler()
  const invalidBodies = [
    { ...contact, name: '' },
    { ...contact, email: 'not-an-email' },
    { ...contact, subject: '' },
    { ...contact, message: '' },
    { ...contact, message: 'x'.repeat(5001) },
    { ...contact, company: 'spam' },
  ]

  for (const body of invalidBodies) {
    const response = await handler(request(body))
    assert.equal(response.status, 400)
    assert.equal((await responseJson(response)).success, false)
  }
  assert.equal(outgoing.length, 0)
})

test('rejects a request body over the byte limit', async () => {
  const { handler, outgoing } = createTestHandler()
  const response = await handler(request({
    ...contact,
    message: 'x'.repeat(40000),
  }))

  assert.equal(response.status, 413)
  assert.equal((await responseJson(response)).error, 'request_too_large')
  assert.equal(outgoing.length, 0)
})

test('sends an escaped email to the fixed recipient with reply-to and timestamp', async () => {
  const { handler, outgoing } = createTestHandler()
  const response = await handler(request({
    ...contact,
    subject: 'Help <today>',
    message: '<script>alert("x")</script>\nSecond line',
  }))
  const result = await responseJson(response)
  const emailRequest = outgoing.find((entry) => entry.url === 'https://api.resend.com/emails')
  const email = JSON.parse(emailRequest.init.body)

  assert.equal(response.status, 200)
  assert.equal(result.success, true)
  assert.equal(email.to[0], 'asnithish125@gmail.com')
  assert.equal(email.reply_to, contact.email)
  assert.equal(email.subject, 'SpendWise Website Contact: Help <today>')
  assert.match(email.text, /Submission timestamp: 2026-12-08T00:00:00\.000Z/)
  assert.match(email.html, /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;/)
  assert.doesNotMatch(email.html, /<script>/)
})

test('does not send when the rate-limit service rejects a request', async () => {
  const { handler, outgoing } = createTestHandler({ allow: false })
  const response = await handler(request())

  assert.equal(response.status, 429)
  assert.equal(response.headers.get('Retry-After'), '900')
  assert.equal((await responseJson(response)).error, 'rate_limit_exceeded')
  assert.equal(outgoing.some((entry) => entry.url === 'https://api.resend.com/emails'), false)
})

test('reports provider rejection without returning message contents', async () => {
  const { handler, outgoing } = createTestHandler({
    providerStatus: 403,
    providerBody: { message: 'sender domain not verified' },
  })
  const response = await handler(request())
  const body = await responseJson(response)

  assert.equal(response.status, 502)
  assert.equal(body.error, 'email_provider_unavailable')
  assert.equal(JSON.stringify(body).includes(contact.message), false)
  assert.equal(outgoing.some((entry) => entry.url === 'https://api.resend.com/emails'), true)
})

test('reports provider network failures without accepting the message', async () => {
  const { handler } = createTestHandler({ providerUnavailable: true })
  const response = await handler(request())

  assert.equal(response.status, 502)
  assert.equal((await responseJson(response)).error, 'email_provider_unavailable')
})

test('fails closed when server configuration is incomplete', async () => {
  const { handler, outgoing } = createTestHandler({ environment: {} })
  const response = await handler(request())

  assert.equal(response.status, 503)
  assert.equal((await responseJson(response)).error, 'service_not_configured')
  assert.equal(outgoing.length, 0)
})
