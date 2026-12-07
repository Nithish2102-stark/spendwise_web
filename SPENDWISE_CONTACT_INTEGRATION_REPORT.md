# SpendWise Contact Integration Report

**Status:** Implemented and locally tested. Contact email is **not operational yet**: this workspace has no configured Supabase project, Resend API key, or verified sender domain. No real email was sent, and inbox delivery is unverified.

## Files created and modified

- Added [supabase/functions/send-contact-email/index.ts](./supabase/functions/send-contact-email/index.ts) and [handler.mjs](./supabase/functions/send-contact-email/handler.mjs): public Supabase Edge Function entry point and tested request/email handler.
- Added [supabase/migrations/20261208000000_contact_email_rate_limits.sql](./supabase/migrations/20261208000000_contact_email_rate_limits.sql): private, database-backed five-submissions-per-hour rate limit using a keyed IP hash.
- Added [supabase/config.toml](./supabase/config.toml): local function configuration; `project_id = "spendwise"` is a local CLI label only, not a remote project reference.
- Added [src/components/layout/WhatsAppButton.tsx](./src/components/layout/WhatsAppButton.tsx): reusable WhatsApp link, mounted once by [SiteLayout.tsx](./src/components/layout/SiteLayout.tsx).
- Updated [src/pages/ContactPage.tsx](./src/pages/ContactPage.tsx) and [src/config/site.ts](./src/config/site.ts): server submission, honest configuration/error states, field limits, duplicate-submit guard, and the specified recipient address.
- Updated [src/App.css](./src/App.css) with floating-button styling and [package.json](./package.json) / [package-lock.json](./package-lock.json) with the React Icons brand icon package.
- Added [tests/contact-function.test.mjs](./tests/contact-function.test.mjs) and [.env.example](./.env.example); documented deployment in [README.md](./README.md).

## Contact email implementation and configuration

The function accepts JSON `POST` requests, enforces exact configured CORS origins, validates and size-limits all fields, rejects the honeypot, escapes HTML, and sends through the Resend API to the fixed recipient `asnithish125@gmail.com`. It sets the submitted sender as `reply_to`, includes a UTC timestamp, returns success only after Resend accepts the request, and fails closed if rate limiting or server configuration is unavailable. It does not log message contents, sender addresses, or API keys.

The frontend requires public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` values. It never contains the Resend API key or Supabase service-role key. When frontend configuration is absent, submission displays an explicit setup error; on failures it preserves entered values. Successful provider acceptance clears the form and reports that the message was accepted for delivery—not that it reached the inbox.

Required Supabase Edge Function secrets:

- `RESEND_API_KEY`
- `CONTACT_FROM_EMAIL` — **must be an address on a domain verified in Resend**
- `CONTACT_ALLOWED_ORIGINS` — comma-separated exact development and production origins

Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the function. The sender-domain verification status is **not configured or verifiable in this workspace**. No sender address or credentials have been invented. Follow the setup steps in [README.md](./README.md): link the real project, push the migration, set secrets, configure the frontend’s public values, and deploy the function.

### Email test result

- Handler tests mocked both the rate-limit RPC and Resend; they verified fixed recipient, reply-to, subject, timestamp, escaping, validation, throttling, and provider rejection.
- Browser tests used a mocked Edge Function to verify success/error/loading behavior, field clearing only on accepted responses, and one request for duplicate submit events.
- **Actual Resend acceptance and inbox delivery: not tested.** No Supabase project, Resend key, or verified sender domain is configured. Do not treat the form as operational until a real test email is confirmed in Resend and received.

## WhatsApp button

- Uses the WhatsApp brand icon from React Icons and is mounted globally on `/`, `/download`, `/contact`, `/privacy-policy`, and `/terms`.
- Opens the requested `https://wa.me/918438128409` URL with the specified greeting in a new tab using `noopener noreferrer`.
- Desktop and 390px mobile checks confirmed fixed bottom/right spacing of 22px, keyboard focus and Enter activation, correct accessible label and desktop tooltip, no horizontal overflow, and no overlap with the contact submit button.

## Verification

- **Desktop:** 1440px. Contact validation, mocked delivery success/provider failure, backend-unavailable handling, duplicate submission, WhatsApp routes/fixed position/popup/tooltip/keyboard interaction, and submit-button overlap checked.
- **Mobile:** 390px. WhatsApp fixed position, compact size, no tooltip, no horizontal overflow, no contact-submit overlap, and keyboard-accessible link checked.
- **Build:** `npm run build` — passed.
- **Lint:** `npm run lint` — passed.
- **Tests:** `npm test` — 11/11 passed.
- **Supabase deployment and actual email delivery:** not run. This environment has no configured Supabase project and no Supabase CLI or Deno runtime.

## Remaining setup

1. Select/link the existing or intended Supabase project; no Supabase project configuration was present in the workspace.
2. Push the rate-limit migration and deploy `send-contact-email`.
3. Verify a sender domain in Resend; configure its verified sender address and API key as Supabase secrets.
4. Configure exact `CONTACT_ALLOWED_ORIGINS` and the public frontend Supabase URL/key in the hosting environment.
5. Send a real test message, confirm Resend acceptance and inbox receipt, and then consider the contact service operational.
