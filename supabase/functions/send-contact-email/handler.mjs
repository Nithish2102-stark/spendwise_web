const recipient = 'asnithish125@gmail.com'
const requestLimit = 5
const requestWindowSeconds = 60 * 60
const maxBodyBytes = 32 * 1024
const maxLengths = {
  name: 100,
  email: 254,
  subject: 160,
  message: 5000,
}

function jsonResponse(status, body, corsHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
    },
  })
}

function normalizedOrigin(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
      return null
    }
    return url.origin
  } catch {
    return null
  }
}

function allowedOrigins(value) {
  return new Set(
    (value ?? '')
      .split(',')
      .map((origin) => normalizedOrigin(origin.trim()))
      .filter(Boolean),
  )
}

function corsHeadersFor(request, origins) {
  const origin = request.headers.get('Origin')
  if (!origin || !origins.has(normalizedOrigin(origin))) return null

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

function singleLine(value) {
  const withoutControls = Array.from(value.normalize('NFC'), (character) => {
    const code = character.charCodeAt(0)
    return code <= 0x1f || code === 0x7f ? ' ' : character
  }).join('')

  return withoutControls
    .replace(/\s+/g, ' ')
    .trim()
}

function messageText(value) {
  const normalized = value.normalize('NFC').replace(/\r\n?/g, '\n')
  return Array.from(normalized, (character) => {
    const code = character.charCodeAt(0)
    if (code === 0x09 || code === 0x0a || (code > 0x1f && code !== 0x7f)) {
      return character
    }
    return ''
  })
    .join('')
    .trim()
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function parseContact(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  if ('company' in body && typeof body.company !== 'string') return null

  const name = typeof body.name === 'string' ? singleLine(body.name) : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const subject = typeof body.subject === 'string' ? singleLine(body.subject) : ''
  const message = typeof body.message === 'string' ? messageText(body.message) : ''
  const company = typeof body.company === 'string' ? body.company.trim() : ''

  if (company) return null
  if (!name || name.length > maxLengths.name) return null
  if (
    !email ||
    email.length > maxLengths.email ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)
  ) {
    return null
  }
  if (!subject || subject.length > maxLengths.subject) return null
  if (!message || message.length > maxLengths.message) return null

  return { name, email, subject, message }
}

async function hashIp(serviceRoleKey, ipAddress) {
  const bytes = new TextEncoder().encode(`${serviceRoleKey}:${ipAddress}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

async function readBody(request) {
  const declaredLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(declaredLength) && declaredLength > maxBodyBytes) {
    return { tooLarge: true, text: '' }
  }

  const reader = request.body?.getReader()
  if (!reader) return { tooLarge: false, text: '' }

  const chunks = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBodyBytes) {
      await reader.cancel()
      return { tooLarge: true, text: '' }
    }
    chunks.push(value)
  }

  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return {
    tooLarge: false,
    text: new TextDecoder('utf-8', { fatal: true }).decode(bytes),
  }
}

function emailContent(contact, submittedAt) {
  const safe = {
    name: escapeHtml(contact.name),
    email: escapeHtml(contact.email),
    subject: escapeHtml(contact.subject),
    message: escapeHtml(contact.message).replace(/\n/g, '<br>'),
    submittedAt: escapeHtml(submittedAt),
  }

  return {
    subject: `SpendWise Website Contact: ${contact.subject}`,
    text: [
      `Sender name: ${contact.name}`,
      `Sender email: ${contact.email}`,
      `Submitted subject: ${contact.subject}`,
      `Submission timestamp: ${submittedAt}`,
      '',
      'Message:',
      contact.message,
    ].join('\n'),
    html: [
      '<main>',
      `<p><strong>Sender name:</strong><br>${safe.name}</p>`,
      `<p><strong>Sender email:</strong><br>${safe.email}</p>`,
      `<p><strong>Submitted subject:</strong><br>${safe.subject}</p>`,
      `<p><strong>Submission timestamp:</strong><br>${safe.submittedAt}</p>`,
      `<p><strong>Message:</strong><br>${safe.message}</p>`,
      '</main>',
    ].join(''),
  }
}

function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0].trim()
  return request.headers.get('cf-connecting-ip') || forwarded || 'unknown'
}

function getRateLimitResult(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  if (typeof value.allowed !== 'boolean') return null
  return {
    allowed: value.allowed,
    retryAfterSeconds:
      typeof value.retry_after_seconds === 'number'
        ? Math.max(1, Math.ceil(value.retry_after_seconds))
        : requestWindowSeconds,
  }
}

export function createHandler({
  getEnv,
  fetchImpl = fetch,
  hashIpImpl = hashIp,
  now = () => new Date(),
}) {
  return async function handleContactRequest(request) {
    const origins = allowedOrigins(getEnv('CONTACT_ALLOWED_ORIGINS'))
    if (origins.size === 0) {
      return jsonResponse(503, {
        success: false,
        error: 'service_not_configured',
        message: 'Contact service configuration is incomplete.',
      })
    }

    const corsHeaders = corsHeadersFor(request, origins)
    if (!corsHeaders) {
      return jsonResponse(403, {
        success: false,
        error: 'origin_not_allowed',
        message: 'This website origin is not allowed.',
      })
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }
    if (request.method !== 'POST') {
      return jsonResponse(405, {
        success: false,
        error: 'method_not_allowed',
        message: 'Use POST to submit a contact message.',
      }, corsHeaders)
    }
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
      return jsonResponse(415, {
        success: false,
        error: 'invalid_content_type',
        message: 'Send the contact form as JSON.',
      }, corsHeaders)
    }

    let requestBody
    try {
      requestBody = await readBody(request)
    } catch {
      return jsonResponse(400, {
        success: false,
        error: 'invalid_request',
        message: 'The request body could not be read.',
      }, corsHeaders)
    }
    if (requestBody.tooLarge) {
      return jsonResponse(413, {
        success: false,
        error: 'request_too_large',
        message: 'The contact message is too large.',
      }, corsHeaders)
    }

    let body
    try {
      body = JSON.parse(requestBody.text)
    } catch {
      return jsonResponse(400, {
        success: false,
        error: 'invalid_request',
        message: 'The request body must be valid JSON.',
      }, corsHeaders)
    }

    const contact = parseContact(body)
    if (!contact) {
      return jsonResponse(400, {
        success: false,
        error: 'invalid_contact',
        message: 'Enter a name, valid email, subject and message within the allowed lengths.',
      }, corsHeaders)
    }

    const resendApiKey = getEnv('RESEND_API_KEY')
    const fromEmail = getEnv('CONTACT_FROM_EMAIL')
    const supabaseUrl = getEnv('SUPABASE_URL')?.replace(/\/+$/, '')
    const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY')
    if (!resendApiKey || !fromEmail || !supabaseUrl || !serviceRoleKey) {
      return jsonResponse(503, {
        success: false,
        error: 'service_not_configured',
        message: 'Contact service configuration is incomplete.',
      }, corsHeaders)
    }

    let supabaseOrigin
    try {
      const parsedUrl = new URL(supabaseUrl)
      if (parsedUrl.protocol !== 'https:' && parsedUrl.hostname !== 'localhost' && parsedUrl.hostname !== '127.0.0.1') {
        throw new Error('Supabase URL must use HTTPS.')
      }
      supabaseOrigin = parsedUrl.origin
    } catch {
      return jsonResponse(503, {
        success: false,
        error: 'service_not_configured',
        message: 'Contact service configuration is incomplete.',
      }, corsHeaders)
    }

    let rateLimit
    try {
      const ipHash = await hashIpImpl(serviceRoleKey, getClientIp(request))
      const rateResponse = await fetchImpl(
        `${supabaseOrigin}/rest/v1/rpc/check_contact_rate_limit`,
        {
          method: 'POST',
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            p_key_hash: ipHash,
            p_limit: requestLimit,
            p_window_seconds: requestWindowSeconds,
          }),
        },
      )
      if (!rateResponse.ok) throw new Error('Rate-limit request failed.')
      rateLimit = getRateLimitResult(await rateResponse.json())
      if (!rateLimit) throw new Error('Rate-limit response was invalid.')
    } catch {
      return jsonResponse(503, {
        success: false,
        error: 'rate_limit_unavailable',
        message: 'The contact service is temporarily unavailable.',
      }, corsHeaders)
    }

    if (!rateLimit.allowed) {
      return jsonResponse(429, {
        success: false,
        error: 'rate_limit_exceeded',
        message: 'Too many contact submissions. Please try again later.',
      }, {
        ...corsHeaders,
        'Retry-After': String(rateLimit.retryAfterSeconds),
      })
    }

    const submittedAt = now().toISOString()
    const content = emailContent(contact, submittedAt)
    let providerResponse
    try {
      providerResponse = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          reply_to: contact.email,
          subject: content.subject,
          text: content.text,
          html: content.html,
        }),
      })
    } catch {
      return jsonResponse(502, {
        success: false,
        error: 'email_provider_unavailable',
        message: 'The email provider could not be reached.',
      }, corsHeaders)
    }

    if (!providerResponse.ok) {
      return jsonResponse(502, {
        success: false,
        error: 'email_provider_unavailable',
        message: 'The email provider did not accept the message.',
      }, corsHeaders)
    }

    let providerResult
    try {
      providerResult = await providerResponse.json()
    } catch {
      providerResult = null
    }
    if (!providerResult || typeof providerResult.id !== 'string' || !providerResult.id) {
      return jsonResponse(502, {
        success: false,
        error: 'email_provider_unavailable',
        message: 'The email provider returned an invalid response.',
      }, corsHeaders)
    }

    return jsonResponse(200, {
      success: true,
      providerId: providerResult.id,
      acceptedAt: submittedAt,
    }, corsHeaders)
  }
}
