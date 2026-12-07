import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react'
import Seo from '../components/layout/Seo'
import useScrollReveal from '../hooks/useScrollReveal'
import { siteConfig } from '../config/site'

type ContactFields = {
  name: string
  email: string
  subject: string
  message: string
}

type ContactErrors = Partial<Record<keyof ContactFields, string>>

const maxLength: Record<keyof ContactFields, number> = {
  name: 100,
  email: 254,
  subject: 160,
  message: 5000,
}
const emptyFields: ContactFields = { name: '', email: '', subject: '', message: '' }

function validate(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {}
  if (!fields.name.trim()) errors.name = 'Please enter your name.'
  else if (fields.name.trim().length > maxLength.name) {
    errors.name = `Your name must be ${maxLength.name} characters or fewer.`
  }
  if (!fields.email.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (
    fields.email.trim().length > maxLength.email ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fields.email.trim())
  ) {
    errors.email = 'Enter a valid email address (254 characters maximum).'
  }
  if (!fields.subject.trim()) errors.subject = 'Please add a subject.'
  else if (fields.subject.trim().length > maxLength.subject) {
    errors.subject = `Your subject must be ${maxLength.subject} characters or fewer.`
  }
  if (!fields.message.trim()) errors.message = 'Please add a message.'
  else if (fields.message.trim().length > maxLength.message) {
    errors.message = `Your message must be ${maxLength.message} characters or fewer.`
  }
  return errors
}

function getApiError(payload: unknown): string | undefined {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'error' in payload &&
    typeof payload.error === 'string'
  ) {
    return payload.error
  }
}

function isSuccessResponse(
  payload: unknown,
): payload is { success: true; providerId: string } {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    payload.success === true &&
    'providerId' in payload &&
    typeof payload.providerId === 'string' &&
    payload.providerId.length > 0
  )
}

export default function ContactPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [fields, setFields] = useState<ContactFields>(emptyFields)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'sent' | 'error'
  >('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const requestRef = useRef<AbortController | null>(null)

  useEffect(
    () => () => {
      requestRef.current?.abort()
    },
    [],
  )

  function updateField(field: keyof ContactFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setStatus('idle')
    setStatusMessage('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (requestRef.current) return

    const formData = new FormData(event.currentTarget)
    if (formData.get('company')) return

    const nextErrors = validate(fields)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error')
      setStatusMessage('Please check the highlighted fields and try again.')
      return
    }

    if (!siteConfig.supabaseUrl || !siteConfig.supabaseAnonKey) {
      setStatus('error')
      setStatusMessage(
        'Contact email delivery is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then deploy the send-contact-email function.',
      )
      return
    }

    const request = new AbortController()
    requestRef.current = request
    const submission = {
      name: fields.name.trim(),
      email: fields.email.trim(),
      subject: fields.subject.trim(),
      message: fields.message.trim(),
      company: String(formData.get('company') ?? ''),
    }
    setStatus('submitting')
    setStatusMessage('Sending your message…')

    try {
      const response = await fetch(
        `${siteConfig.supabaseUrl}/functions/v1/send-contact-email`,
        {
          method: 'POST',
          headers: {
            apikey: siteConfig.supabaseAnonKey,
            Authorization: `Bearer ${siteConfig.supabaseAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submission),
          signal: request.signal,
        },
      )

      let payload: unknown = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }

      const apiError = getApiError(payload)
      if (!response.ok || !isSuccessResponse(payload)) {
        if (response.status === 429 || apiError === 'rate_limit_exceeded') {
          throw new Error('Too many messages were submitted. Please try again later.')
        }
        if (apiError === 'service_not_configured') {
          throw new Error('Contact email delivery is not configured on the server yet.')
        }
        if (apiError === 'rate_limit_unavailable') {
          throw new Error('The contact service is temporarily unavailable. Please try again later.')
        }
        if (apiError === 'email_provider_unavailable') {
          throw new Error('The email provider could not accept your message. Please try again later.')
        }
        throw new Error('We could not send your message. Please check your details and try again.')
      }

      setFields(emptyFields)
      setErrors({})
      setStatus('sent')
      setStatusMessage(
        'Your message was accepted by our email provider for delivery. Thank you for reaching out.',
      )
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return

      setStatus('error')
      setStatusMessage(
        error instanceof TypeError
          ? 'We could not reach the contact service. Please check the configuration and try again.'
          : error instanceof Error
            ? error.message
            : 'We could not send your message. Please try again later.',
      )
    } finally {
      if (requestRef.current === request) requestRef.current = null
    }
  }

  return (
    <main className="page-main" ref={pageRef}>
      <Seo
        title="Contact SpendWise"
        description="Have a question, suggestion or feedback? Get in touch with the SpendWise team."
      />
      <section className="page-hero contact-hero">
        <div className="page-hero-copy" data-reveal>
          <p className="eyebrow">A real person, just a note away</p>
          <h1 className="display-heading">Let’s talk.<br /><em>We’re listening.</em></h1>
          <p>
            Have a question, suggestion or feedback? We’d love to hear what
            would make managing money feel better for you.
          </p>
        </div>
        <div className="page-hero-art contact-illustration" data-reveal aria-hidden="true">
          <div className="contact-orbit">
            <span className="contact-orbit-dot"><MessageCircle size={25} /></span>
            <span className="contact-orbit-small"><Mail size={17} /></span>
            <span className="contact-orbit-label">Open conversation</span>
          </div>
        </div>
      </section>

      <section className="contact-section">
        <div className="section-wrap contact-grid">
          <aside className="contact-side" data-reveal>
            <p className="eyebrow">Say hello</p>
            <h2 className="display-heading">We’re here to <em>listen.</em></h2>
            <p>
              {siteConfig.supabaseUrl && siteConfig.supabaseAnonKey
                ? 'Share what’s on your mind and your message will be sent securely to our team.'
                : 'We’d love to hear from you. Contact email delivery is not configured yet.'}
            </p>
            <div className="contact-email-card">
              <span><Mail size={16} /></span>
              <div>
                <strong>Contact email</strong>
                {siteConfig.contactEmail ? (
                  <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
                ) : (
                  <small>Email address coming soon</small>
                )}
              </div>
            </div>
          </aside>

          <form
            aria-busy={status === 'submitting'}
            className="contact-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="form-grid">
              <Field
                error={errors.name}
                label="Your name"
                maxLength={maxLength.name}
                name="name"
                onChange={(value) => updateField('name', value)}
                value={fields.name}
              />
              <Field
                autoComplete="email"
                error={errors.email}
                label="Email address"
                maxLength={maxLength.email}
                name="email"
                onChange={(value) => updateField('email', value)}
                type="email"
                value={fields.email}
              />
              <Field
                error={errors.subject}
                label="Subject"
                maxLength={maxLength.subject}
                name="subject"
                onChange={(value) => updateField('subject', value)}
                value={fields.subject}
              />
              <Field
                error={errors.message}
                label="Your message"
                maxLength={maxLength.message}
                name="message"
                onChange={(value) => updateField('message', value)}
                textarea
                value={fields.message}
              />
            </div>
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="company">Leave this field empty</label>
              <input autoComplete="off" id="company" name="company" tabIndex={-1} />
            </div>
            {statusMessage && (
              <p
                className={`form-status ${status === 'error' ? 'error' : ''}`}
                role={status === 'error' ? 'alert' : 'status'}
              >
                {status === 'submitting' && <span className="status-spinner" aria-hidden="true" />}
                {statusMessage}
              </p>
            )}
            <div className="form-actions">
              <small>
                {siteConfig.supabaseUrl && siteConfig.supabaseAnonKey
                  ? 'Your message will be sent securely to the SpendWise contact service.'
                  : 'Contact delivery is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY after deploying the Edge Function.'}
              </small>
              <button className="button button-primary" disabled={status === 'submitting'} type="submit">
                {status === 'submitting'
                  ? 'Sending…'
                  : 'Send message'} <ArrowUpRight size={14} />
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  )
}

function Field({
  autoComplete,
  error,
  label,
  maxLength: fieldMaxLength,
  name,
  onChange,
  textarea = false,
  type = 'text',
  value,
}: {
  autoComplete?: string
  error?: string
  label: string
  maxLength: number
  name: keyof ContactFields
  onChange: (value: string) => void
  textarea?: boolean
  type?: string
  value: string
}) {
  const id = `contact-${name}`
  const fieldLabel = <label htmlFor={id}>{label}</label>
  const attributes = {
    'aria-describedby': error ? `${id}-error` : undefined,
    'aria-invalid': Boolean(error),
    id,
    maxLength: fieldMaxLength,
    name,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
    required: true,
    value,
  }

  return (
    <div className={`form-field ${textarea ? 'full' : ''}`}>
      {fieldLabel}
      {textarea ? (
        <textarea {...attributes} />
      ) : (
        <input {...attributes} autoComplete={autoComplete} type={type} />
      )}
      {error && <span className="field-error" id={`${id}-error`}>{error}</span>}
    </div>
  )
}
