import {
  ArrowDownToLine,
  ArrowUpRight,
  Bell,
  Check,
  CircleDollarSign,
  FileDown,
  Globe2,
  Palette,
  Repeat2,
  Search,
  ShieldCheck,
  Tags,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PhoneMockup from '../components/finance/PhoneMockup'
import Seo from '../components/layout/Seo'
import useScrollReveal from '../hooks/useScrollReveal'
import { siteConfig } from '../config/site'

const appFeatures = [
  { icon: <Wallet size={15} />, label: 'Income & expense tracking' },
  { icon: <Tags size={15} />, label: 'Transaction history & categories' },
  { icon: <TrendingUp size={15} />, label: 'Monthly analytics & reports' },
  { icon: <CircleDollarSign size={15} />, label: 'Budgets & spending progress' },
  { icon: <Repeat2 size={15} />, label: 'Recurring transactions' },
  { icon: <Globe2 size={15} />, label: 'Multiple currencies' },
  { icon: <Search size={15} />, label: 'Search & transaction filters' },
  { icon: <Palette size={15} />, label: 'Light, dark & custom themes' },
  { icon: <Bell size={15} />, label: 'Helpful notifications' },
  { icon: <FileDown size={15} />, label: 'PDF & CSV exports' },
  { icon: <ShieldCheck size={15} />, label: 'Account registration & login' },
]

const installSteps = [
  'Download the APK from the official SpendWise release page.',
  'Open the downloaded file on your Android device.',
  'If Android asks, allow installation from the source you used.',
  'Install the app and open SpendWise to get started.',
]

export default function DownloadPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const { apkUrl, version, fileSize, minimumAndroid } = siteConfig.app

  return (
    <main className="page-main" ref={pageRef}>
      <Seo
        title="Download SpendWise for Android"
        description="Get ready for a simpler way to manage your money. SpendWise for Android is coming soon."
      />
      <section className="page-hero">
        <div className="page-hero-copy" data-reveal>
          <p className="eyebrow">Take your clarity with you</p>
          <h1 className="display-heading">Your financial journey <em>starts here.</em></h1>
          <p>
            Experience a simpler way to manage your money with SpendWise.
            Thoughtful tools for your everyday finances, designed to feel at home on Android.
          </p>
          {apkUrl ? (
            <a className="button button-primary" href={apkUrl} download>
              Download APK <ArrowDownToLine size={15} />
            </a>
          ) : (
            <button className="button button-primary" disabled type="button" aria-disabled="true">
              Android app coming soon <ArrowUpRight size={15} />
            </button>
          )}
          {(version || fileSize || minimumAndroid) && (
            <p className="app-version">
              {[version && `Version ${version}`, fileSize, minimumAndroid && `Android ${minimumAndroid}+`]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </div>
        <div className="page-hero-art" data-reveal>
          <PhoneMockup />
        </div>
      </section>

      <section className="download-details">
        <div className="section-wrap download-info-grid">
          <div data-reveal>
            <p className="eyebrow">A useful little toolkit</p>
            <h2 className="display-heading">Your money, <em>in view.</em></h2>
            <p>
              Bring everyday money management into a single, personal space.
              Explore expenses, plan your budgets and see how your habits change over time.
            </p>
            <div className="coming-soon-card">
              <span><ArrowDownToLine size={18} /></span>
              <div>
                <strong>{apkUrl ? 'Android APK available' : 'The Android release is on its way'}</strong>
                <p>
                  {apkUrl
                    ? 'Download the verified release using the button above.'
                    : 'The download link will appear here when a real APK release is ready.'}
                </p>
              </div>
            </div>
          </div>
          <div className="download-feature-list" data-reveal>
            {appFeatures.map((feature) => (
              <div className="download-feature" key={feature.label}>
                <Check size={14} /> {feature.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="install-section">
        <div className="section-wrap">
          <p className="eyebrow">When your APK is ready</p>
          <h2 className="display-heading">A few steps to <em>get started.</em></h2>
          <div className="install-steps">
            {installSteps.map((step, index) => (
              <article className="install-step" data-reveal key={step}>
                <span>0{index + 1}</span>
                <p>{step}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="faq-section">
        <div className="section-wrap">
          <div className="steps-header" data-reveal>
            <p className="eyebrow">A few things to know</p>
            <h2 className="display-heading">Good questions, <em>good to know.</em></h2>
          </div>
          <div className="faq-list" data-reveal>
            <details>
              <summary>Is the SpendWise APK available now?<span>+</span></summary>
              <p>
                Not yet. The release page will be linked here once a verified APK is available.
                No download link or version details are shown until then.
              </p>
            </details>
            <details>
              <summary>What Android version do I need?<span>+</span></summary>
              <p>
                The minimum Android requirement will be published after it has been confirmed
                for the app release.
              </p>
            </details>
            <details>
              <summary>How can I verify the app version and file size?<span>+</span></summary>
              <p>
                Verified version and file size information will be displayed beside the download
                button when the release is available.
              </p>
            </details>
            <details>
              <summary>Where should I download SpendWise from?<span>+</span></summary>
              <p>
                Use only the official release destination linked from this page. SpendWise does
                not provide third-party APK mirrors.
              </p>
            </details>
          </div>
        </div>
      </section>
      <section className="cta-section">
        <p className="eyebrow">Start with a little clarity</p>
        <h2 className="display-heading">Take control.<br /><em>Spend wisely.</em></h2>
        <p>Want to share an idea or ask a question before release?</p>
        <Link className="button button-secondary" to="/contact">Get in touch <ArrowUpRight size={15} /></Link>
      </section>
    </main>
  )
}
