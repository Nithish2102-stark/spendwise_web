# SpendWise

A premium, responsive marketing website for SpendWise, a personal finance and expense management product. Product screens and example financial figures are illustrative; they are not screenshots of a released application.

## Technology

- React, TypeScript and Vite
- Tailwind CSS (Vite plugin) and project-specific CSS
- GSAP with ScrollTrigger
- Framer Motion
- Lenis smooth scrolling
- React Router
- Lucide React
- Supabase Edge Functions and Resend for contact delivery
- React Icons for the WhatsApp brand mark

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Supabase CLI for deploying the optional contact backend

## Install and run

```sh
npm install
npm run dev
```

Vite prints the local development URL after startup.

## Build and preview

```sh
npm run build
npm run preview
```

Production output is written to `dist/`.

## Configuration

Public release and contact destinations are centralized in `src/config/site.ts`:

- Set `VITE_ANDROID_APK_URL`, `VITE_ANDROID_APP_VERSION`, `VITE_ANDROID_APK_FILE_SIZE`, and `VITE_MINIMUM_ANDROID_VERSION` only after release details are verified.
- The contact recipient is `asnithish125@gmail.com`.
- Set the public frontend values `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in an untracked `.env.local` file after creating or selecting a Supabase project. `.env.example` lists their expected format. These values identify the project and public API key; never put the Resend or Supabase service-role key in a `VITE_` variable.
- Set `VITE_SOCIAL_INSTAGRAM_URL`, `VITE_SOCIAL_LINKEDIN_URL`, and `VITE_SOCIAL_X_URL` only to official destinations.
- `VITE_SITE_URL` is optional during development. Set it to the production origin when building to emit absolute sitemap entries and route canonical URLs. Vite reads the value from its production env files as well as the shell environment.

## Contact email setup

The repository includes the `send-contact-email` Supabase Edge Function and a database migration for hashed-IP rate limiting. No Supabase project, Resend key, or verified sender domain was configured when this code was added, so the website will clearly report that contact delivery is not configured until the steps below are completed.

1. Select an existing Supabase project or create one, then link it locally:

   ```sh
   supabase link --project-ref <your-project-ref>
   ```

   `project_id = "spendwise"` in `supabase/config.toml` is only a local CLI label, not a remote project reference.

2. Push the rate-limit migration:

   ```sh
   supabase db push
   ```

3. Verify a sender domain in Resend. Set `CONTACT_FROM_EMAIL` to an address on that verified domain; do not use an unverified or invented sender.

4. Add these values in the Supabase project's Edge Function secrets:
   - `RESEND_API_KEY` — Resend API key.
   - `CONTACT_FROM_EMAIL` — sender address on the verified domain.
   - `CONTACT_ALLOWED_ORIGINS` — comma-separated exact origins, including the production website origin and any local development origins that need to submit the form (for example `http://localhost:5173,http://127.0.0.1:5173,https://<your-site-origin>`).

   Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. The function uses the service-role key only server-side for the rate-limit RPC. Never copy it into the frontend.

5. Deploy the Edge Function:

   ```sh
   supabase functions deploy send-contact-email --project-ref <your-project-ref>
   ```

   It accepts only configured CORS origins, validates request sizes and fields, rejects the honeypot, allows up to five requests per hashed IP per hour, and sends plain text plus escaped HTML using Resend. The function is public (`verify_jwt = false`) because website visitors are unauthenticated; origin checks, server validation, and database rate limiting are enforced by the function.

6. Put the project URL and public anon/publishable key in an untracked `.env.local`, then restart Vite:

   ```dotenv
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-public-anon-or-publishable-key>
   ```

The form reports success only when the Edge Function confirms that Resend accepted the email. That response does not itself prove inbox delivery; confirm delivery in Resend's logs or by receiving a real test email before describing the form as operational.

## WhatsApp

The reusable floating WhatsApp button is mounted once in the global layout and links to `https://wa.me/918438128409` with the requested greeting. It requires no additional deployment secrets.

## Routes

- `/` — product overview
- `/download` — Android release information and installation guidance
- `/contact` — contact form (email sending requires the Supabase and Resend setup above)
- `/privacy-policy` and `/terms` — launch-preview legal drafts that must be reviewed before release

## Deployment

Build the site and deploy `dist/` to a static host configured to serve `index.html` for the application routes. Set the public site URL in the hosting configuration before publishing a canonical URL or absolute sitemap entries. Configure the production domain, HTTPS, caching and any contact endpoint in the host or deployment pipeline; do not put private service keys in client-side environment variables.
