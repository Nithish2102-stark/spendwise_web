import { Link } from 'react-router-dom'
import Seo from '../components/layout/Seo'
import { siteConfig } from '../config/site'

type LegalDocument = 'privacy' | 'terms' | 'not-found'

const privacySections = [
  {
    heading: 'About this preview',
    body: 'SpendWise is preparing its personal finance product. This website is a product overview and does not provide account registration, financial tracking or payment processing.',
  },
  {
    heading: 'Information entered on this website',
    body: 'The contact form currently validates information in your browser only. It is not connected to an email provider or backend, and submitting it does not transmit your name, email address, subject or message to SpendWise.',
  },
  {
    heading: 'Technical information',
    body: 'The website hosting provider may process basic technical information, such as request and error logs, to deliver and protect the website. The hosting configuration and retention period will be documented here before the service launches.',
  },
  {
    heading: 'The future SpendWise app',
    body: 'When app accounts and finance features become available, this policy will be updated to describe what information the app processes, how it is used, where it is stored, retention periods, security controls and the choices available to account holders.',
  },
  {
    heading: 'Your choices and questions',
    body: 'No contact email has been published yet. A verified contact address and instructions for privacy requests will be added before the product begins collecting personal information.',
  },
]

const termsSections = [
  {
    heading: 'Website status',
    body: 'This website introduces SpendWise and its planned personal finance features. Product mockups and financial figures shown here are illustrative examples, not real account data or a promise that a feature is currently available.',
  },
  {
    heading: 'Not financial advice',
    body: 'SpendWise is intended to help organize personal financial information. The website and its content do not provide financial, tax, investment or legal advice. Decisions about your money remain your responsibility.',
  },
  {
    heading: 'Availability and downloads',
    body: 'An Android APK will be linked only after an official release is ready. Until then, no app download, version, file size or Android compatibility is represented as available or verified.',
  },
  {
    heading: 'Acceptable use',
    body: 'You may use this website for lawful purposes and should not interfere with its operation, attempt unauthorized access, or use it to distribute malicious content.',
  },
  {
    heading: 'Updates before launch',
    body: 'These terms are an informational draft for the website preview. Product-specific terms, account rules, support contact details, governing law and effective date must be reviewed and published before SpendWise services become available.',
  },
]

export default function LegalPage({ document }: { document: LegalDocument }) {
  if (document === 'not-found') {
    return (
      <main className="not-found">
        <Seo title="Page not found — SpendWise" description="The page you are looking for could not be found." />
        <div>
          <p className="eyebrow">404 · Page not found</p>
          <h1 className="display-heading">This page took <em>a wrong turn.</em></h1>
          <p>Let’s get you back to a clearer view.</p>
          <Link className="button button-primary" to="/">Back to home</Link>
        </div>
      </main>
    )
  }

  const isPrivacy = document === 'privacy'
  const sections = isPrivacy ? privacySections : termsSections
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service'
  const description = isPrivacy
    ? 'Learn how the SpendWise website preview handles information.'
    : 'Read the terms for using the SpendWise website preview.'

  return (
    <main className="page-main">
      <Seo title={`${title} — SpendWise`} description={description} />
      <section className="legal-hero">
        <p className="eyebrow">The important details</p>
        <h1 className="display-heading">{title.split(' ')[0]} <em>{title.split(' ').slice(1).join(' ')}.</em></h1>
        <p>{description}</p>
      </section>
      <div className="legal-content">
        <p className="legal-notice">
          This is a launch-preview draft and is not final legal advice. SpendWise
          must review and update this page with its operating entity, contact
          details and applicable requirements before the product launches.
        </p>
        {sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
        <section>
          <h2>Questions</h2>
          <p>
            {siteConfig.contactEmail
              ? <>Contact <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> with questions.</>
              : 'A verified contact address will be published here before launch.'}
          </p>
        </section>
      </div>
    </main>
  )
}
