import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Download,
  FileDown,
  Globe2,
  LayoutDashboard,
  LockKeyhole,
  Palette,
  Repeat2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tags,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import PhoneMockup from '../components/finance/PhoneMockup'
import Seo from '../components/layout/Seo'
import ProductStory from '../components/sections/ProductStory'
import useScrollReveal from '../hooks/useScrollReveal'
import { illustrativeDataLabel, siteConfig } from '../config/site'

const features = [
  {
    icon: <Wallet size={17} />,
    title: 'Income & expense tracking',
    copy: 'See money coming in and going out, all in one considered view.',
    art: 'chart',
  },
  {
    icon: <Tags size={17} />,
    title: 'Transactions, made clearer',
    copy: 'Keep a useful history with categories, search and filters that help you find what matters.',
    art: 'lines',
  },
  {
    icon: <TrendingUp size={17} />,
    title: 'Monthly analytics',
    copy: 'Make sense of your habits with thoughtful monthly summaries and spending trends.',
    art: 'bars',
  },
  {
    icon: <CircleDollarSign size={17} />,
    title: 'Budgets with breathing room',
    copy: 'Set flexible category budgets and follow your progress at a glance.',
    art: 'pie',
  },
  {
    icon: <Repeat2 size={17} />,
    title: 'Made for everyday rhythms',
    copy: 'Keep recurring transactions and multiple currencies in your financial picture.',
    art: 'lines',
  },
  {
    icon: <Palette size={17} />,
    title: 'A space that feels like yours',
    copy: 'Choose light or dark mode and personalize the look with custom themes.',
    art: 'pie',
  },
  {
    icon: <Bell size={17} />,
    title: 'Helpful reminders',
    copy: 'Stay in the loop with timely notifications and recurring activity.',
    art: 'calendar',
  },
  {
    icon: <FileDown size={17} />,
    title: 'Your records, ready to share',
    copy: 'Export your financial picture as PDF or CSV, with account access designed around you.',
    art: 'chart',
  },
]

const budgets = [
  { label: 'Home & essentials', amount: '₹ 8,200', total: '₹ 12,000', percent: 68 },
  { label: 'Food & dining', amount: '₹ 4,680', total: '₹ 6,000', percent: 78 },
  { label: 'Getting around', amount: '₹ 2,450', total: '₹ 5,000', percent: 49 },
]

function Hero() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="hero" id="home">
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="hero-copy"
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        transition={{ duration: 0.75, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <p className="eyebrow">Personal finance, reimagined</p>
        <h1>Your money.<br /><em>Your clarity.</em></h1>
        <p className="hero-description">
          Take control of your finances with a smarter way to track expenses,
          manage budgets and understand your spending habits.
        </p>
        <div className="button-row">
          <Link className="button button-primary" to="/download">
            Get SpendWise <ArrowUpRight size={15} />
          </Link>
          <a className="button button-secondary" href="#features">
            Explore features <ArrowRight size={15} />
          </a>
        </div>
        <p className="hero-note"><ShieldCheck size={14} /> Thoughtful money management, on your terms</p>
      </motion.div>
      <motion.div
        animate={{ opacity: 1, scale: 1 }}
        className="hero-art"
        initial={reduceMotion ? false : { opacity: 0, scale: .96 }}
        transition={{ duration: .9, delay: .12 }}
        aria-label={`Illustrative SpendWise app preview. ${illustrativeDataLabel}.`}
      >
        <div className="halo" />
        <PhoneMockup />
        <div className="floating-card floating-income">
          <span className="transaction-icon"><ArrowDownLeft size={15} /></span>
          <span>Monthly income<strong>+ ₹ 54,200</strong></span>
        </div>
        <div className="floating-card floating-budget">
          <span className="budget-orb"><span>68%</span></span>
          <span>Essentials<strong>On track</strong></span>
        </div>
      </motion.div>
    </section>
  )
}

function BrandIntroduction() {
  return (
    <section className="intro-section" id="about">
      <div className="section-wrap intro-grid" data-reveal>
        <p className="overline">A little more clarity</p>
        <div>
          <h2 className="display-heading">Money management,<br /><em>without the mess.</em></h2>
          <p className="intro-copy">
            Managing money shouldn’t feel complicated. SpendWise brings your
            financial activities together in one organized experience, helping
            you make informed decisions about how you earn, spend and save.
          </p>
          <div className="trust-strip">
            <span><Check size={13} /> Clear by design</span>
            <span><Check size={13} /> Made for real life</span>
            <span><Check size={13} /> Your pace, your plan</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function StorySection() {
  return (
    <section className="story-section">
      <div className="section-wrap">
        <div className="section-heading-row" data-reveal>
          <div>
            <p className="eyebrow">A clearer everyday</p>
            <h2 className="display-heading">Small details.<br /><em>A better picture.</em></h2>
          </div>
          <p>Designed to make everyday money decisions feel a little less overwhelming.</p>
        </div>
        <ProductStory />
      </div>
    </section>
  )
}

function FeatureShowcase() {
  return (
    <section className="feature-section" id="features">
      <div className="section-wrap">
        <div className="feature-intro" data-reveal>
          <div>
            <p className="eyebrow">Thoughtful by nature</p>
            <h2 className="display-heading">Everything your money<br /><em>management needs.</em></h2>
          </div>
          <p>Everyday tools to make the full picture easier to see, understand and act on.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature, index) => (
            <article className="feature-card" data-reveal key={feature.title}>
              <span className="feature-icon">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.copy}</p>
              <span className={`feature-decoration ${feature.art}`} aria-hidden="true" />
              <span className="sr-only">Feature {index + 1} of {features.length}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function AnalyticsSection() {
  const chartData = [48, 71, 58, 90, 67, 83]

  return (
    <section className="analytics-section">
      <div className="section-wrap analytics-shell" data-reveal>
        <div className="analytics-copy">
          <p className="eyebrow">The bigger picture</p>
          <h2 className="display-heading">See where your money goes.</h2>
          <p>
            Understand your spending patterns through intuitive monthly
            analytics and visual reports. The clearer the picture, the easier
            it is to choose what comes next.
          </p>
          <Link className="button button-secondary" to="/download">
            Explore SpendWise <ChevronRight size={15} />
          </Link>
        </div>
        <div className="analytics-board" aria-label={illustrativeDataLabel}>
          <div className="analytics-top">
            <div>
              <span>Monthly overview · Illustrative</span>
              <strong>₹ 32,480</strong>
            </div>
            <div className="analytics-legend">
              <span><i className="legend-dot" /> Income</span>
              <span><i className="legend-dot expenses" /> Expenses</span>
            </div>
          </div>
          <div className="analytics-chart">
            {chartData.map((height, index) => (
              <span className="chart-month" key={`month-${index + 1}`}>
                <i style={{ height: `${height}%` }} />
                <i style={{ height: `${Math.max(20, height - 23)}%` }} />
              </span>
            ))}
          </div>
          <div className="chart-labels">
            <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span>
            <span>May</span><span>Jun</span>
          </div>
          <div className="analytics-legend-bottom">
            <span>Food & dining · 32%</span>
            <span>Transport · 18%</span>
            <span>Home · 26%</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function BudgetSection() {
  return (
    <section className="budget-section">
      <div className="section-wrap budget-grid">
        <div className="budget-copy" data-reveal>
          <p className="eyebrow">A plan that flexes with you</p>
          <h2 className="display-heading">Give every rupee <em>a purpose.</em></h2>
          <p>
            Create budgets, monitor your spending and keep your financial goals
            in sight. A gentle nudge in the right direction, not another thing
            to worry about.
          </p>
          <Link className="button button-primary" to="/download">
            See how budgets work <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="budget-panel" data-reveal aria-label={illustrativeDataLabel}>
          <div className="budget-panel-header">
            <div><span>Monthly budget · Illustrative</span><strong>₹ 14,730 <small>of ₹ 23,000</small></strong></div>
            <span className="feature-icon"><SlidersHorizontal size={16} /></span>
          </div>
          {budgets.map((budget) => (
            <div className="budget-row" key={budget.label}>
              <div className="budget-row-heading">
                <strong>{budget.label}</strong><span>{budget.amount} / {budget.total}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${budget.percent}%` }} />
              </div>
            </div>
          ))}
          <div className="budget-panel-foot"><Check size={14} /> You’re keeping a thoughtful pace this month</div>
        </div>
      </div>
    </section>
  )
}

function PersonalizationSection() {
  return (
    <section className="personal-section">
      <div className="section-wrap personal-grid">
        <div className="theme-preview" data-reveal aria-label="Illustrative light and dark SpendWise themes">
          <div className="theme-card">
            <div className="theme-header">SPENDWISE <span>S</span></div>
            <span className="theme-label">Your balance</span>
            <div className="theme-balance">₹ 42,860</div>
            <div className="theme-lines"><i /><i /><i /></div>
          </div>
          <div className="theme-card dark">
            <div className="theme-header">SPENDWISE <span>S</span></div>
            <span className="theme-label">Your balance</span>
            <div className="theme-balance">₹ 42,860</div>
            <div className="theme-lines"><i /><i /><i /></div>
          </div>
        </div>
        <div className="personal-copy" data-reveal>
          <p className="eyebrow">A space that feels like yours</p>
          <h2 className="display-heading">Your finances.<br /><em>Your experience.</em></h2>
          <p>
            Make SpendWise feel more like you. Choose light or dark, find a
            theme that feels right and make your money space your own.
          </p>
          <div className="personal-options">
            <span><Palette size={12} /> Personal themes</span>
            <span><Sparkles size={12} /> Light & dark</span>
            <span><Globe2 size={12} /> Multi-currency</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function ReportsSection() {
  return (
    <section className="report-section">
      <div className="section-wrap report-grid">
        <div className="report-copy" data-reveal>
          <p className="eyebrow">Your records, your way</p>
          <h2 className="display-heading">Your financial picture, <em>ready to go.</em></h2>
          <p>
            Export your records in PDF and CSV formats whenever you need them.
            Keep the details close, in a format that works for you.
          </p>
          <Link className="button button-secondary" to="/download">
            Explore all features <ArrowRight size={15} />
          </Link>
        </div>
        <div className="report-files" data-reveal aria-label={illustrativeDataLabel}>
          <div className="report-file">
            <span className="report-file-icon"><FileDown size={17} /></span>
            <span><strong>Monthly overview.pdf</strong><small>Spending summary · Illustrative</small></span>
            <span>PDF</span>
          </div>
          <div className="report-file">
            <span className="report-file-icon"><Download size={17} /></span>
            <span><strong>Transactions.csv</strong><small>Activity export · Illustrative</small></span>
            <span>CSV</span>
          </div>
          <div className="report-file">
            <span className="report-file-icon"><LayoutDashboard size={17} /></span>
            <span><strong>Category breakdown</strong><small>Your month at a glance</small></span>
            <span><Check size={14} /></span>
          </div>
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { title: 'Create your account.', copy: 'Start with a personal space for the way you manage money.', icon: <LockKeyhole size={16} /> },
    { title: 'Track your money.', copy: 'Add income and expenses, and keep everyday activity organized.', icon: <CalendarDays size={16} /> },
    { title: 'Understand your finances.', copy: 'Use budgets and analytics to see what your money is doing.', icon: <TrendingUp size={16} /> },
  ]

  return (
    <section className="steps-section">
      <div className="section-wrap">
        <div className="steps-header" data-reveal>
          <p className="eyebrow">Simple to begin</p>
          <h2 className="display-heading">Three steps to <em>financial clarity.</em></h2>
        </div>
        <div className="steps-grid">
          {steps.map((step, index) => (
            <article className="step-card" data-reveal key={step.title}>
              <span className="step-number">0{index + 1}</span>
              <span className="feature-icon">{step.icon}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <section className="cta-section">
      <p className="eyebrow">A calmer way to keep track</p>
      <h2 className="display-heading">Make every rupee <em>count.</em></h2>
      <p>Your finances, organized in one place. Start managing your money with SpendWise.</p>
      <Link className="button button-primary" to="/download">
        Download SpendWise <ArrowUpRight size={15} />
      </Link>
    </section>
  )
}

export default function HomePage() {
  const pageRef = useScrollReveal<HTMLElement>()

  return (
    <main className="home-main" ref={pageRef}>
      <Seo
        title="SpendWise — Your money. Your clarity."
        description={siteConfig.description}
      />
      <Hero />
      <BrandIntroduction />
      <StorySection />
      <FeatureShowcase />
      <AnalyticsSection />
      <BudgetSection />
      <PersonalizationSection />
      <ReportsSection />
      <HowItWorks />
      <FinalCta />
    </main>
  )
}
