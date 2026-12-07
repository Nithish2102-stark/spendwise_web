import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Coffee,
  CreditCard,
  MoreHorizontal,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

export type PhoneVariant = 'overview' | 'insights' | 'budgets'

type PhoneMockupProps = {
  variant?: PhoneVariant
  className?: string
}

const chartHeights = ['34%', '48%', '40%', '69%', '53%', '78%', '57%']

function OverviewScreen() {
  return (
    <>
      <div className="phone-section-title">
        <span>Spending this week</span>
        <span>See all</span>
      </div>
      <div className="phone-chart" aria-label="Illustrative weekly spending chart">
        {chartHeights.map((height, index) => (
          <span key={index} style={{ height }} />
        ))}
      </div>
      <div className="phone-chart-labels">
        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span>
        <span>Fri</span><span>Sat</span><span>Sun</span>
      </div>
      <div className="phone-section-title">
        <span>Recent activity</span>
        <span>View all</span>
      </div>
      <TransactionRow icon={<Coffee size={12} />} title="Morning coffee" detail="Today · Food" amount="− ₹240" />
      <TransactionRow icon={<ArrowDownLeft size={12} />} title="Monthly salary" detail="Yesterday · Income" amount="+ ₹54,200" income />
    </>
  )
}

function InsightsScreen() {
  return (
    <>
      <div className="phone-section-title">
        <span>Spending overview</span>
        <span>This month</span>
      </div>
      <div className="story-widget">
        <div className="story-widget-title">
          <span>Monthly spend</span>
          <span>₹ 18,420</span>
        </div>
        <div className="story-bars" aria-label="Illustrative monthly spending chart">
          {['42%', '68%', '50%', '83%', '60%', '94%', '72%'].map((height, i) => (
            <i key={i} style={{ height }} />
          ))}
        </div>
      </div>
      <div className="phone-section-title">
        <span>By category</span>
        <span>Details</span>
      </div>
      <div className="story-widget story-categories">
        <CategoryLine title="Food & dining" value="₹ 6,420" tone="main" />
        <CategoryLine title="Transport" value="₹ 4,800" tone="alt" />
        <CategoryLine title="Shopping" value="₹ 3,200" tone="soft" />
      </div>
      <div className="story-note"><ArrowDownLeft size={13} /> Spending is 8% lower this month</div>
    </>
  )
}

function BudgetsScreen() {
  return (
    <>
      <div className="phone-section-title">
        <span>Monthly budgets</span>
        <span>Edit</span>
      </div>
      <div className="story-widget">
        <div className="story-widget-title"><span>Overall budget</span><MoreHorizontal size={14} /></div>
        <div className="budget-amount">₹ 18,420 <small>of ₹ 32,000</small></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: '58%' }} /></div>
      </div>
      <div className="phone-section-title">
        <span>Category budgets</span>
        <span>3 active</span>
      </div>
      <div className="story-widget story-categories">
        <CategoryLine title="Food & dining" value="₹ 6,420 / ₹ 8k" tone="main" />
        <div className="progress-track"><div className="progress-fill" style={{ width: '80%' }} /></div>
        <CategoryLine title="Transport" value="₹ 4,800 / ₹ 6k" tone="alt" />
        <div className="progress-track"><div className="progress-fill" style={{ width: '66%' }} /></div>
      </div>
      <div className="story-note"><Bell size={13} /> Gentle reminders, when you need them</div>
    </>
  )
}

function TransactionRow({
  icon,
  title,
  detail,
  amount,
  income = false,
}: {
  icon: ReactNode
  title: string
  detail: string
  amount: string
  income?: boolean
}) {
  return (
    <div className="phone-transaction">
      <span className="transaction-icon">{icon}</span>
      <span className="transaction-copy"><strong>{title}</strong><small>{detail}</small></span>
      <span className="transaction-amount" style={income ? { color: '#548167' } : undefined}>{amount}</span>
    </div>
  )
}

function CategoryLine({
  title,
  value,
  tone,
}: {
  title: string
  value: string
  tone: 'main' | 'alt' | 'soft'
}) {
  return (
    <div className="category-line">
      <i className={`category-dot ${tone === 'main' ? '' : tone}`} />
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  )
}

export default function PhoneMockup({
  variant = 'overview',
  className = '',
}: PhoneMockupProps) {
  const reduceMotion = useReducedMotion()

  return (
    <div
      aria-label="Illustrative SpendWise app preview with sample financial data"
      className={`phone ${className}`}
      role="img"
    >
      <div className="phone-screen">
        <div className="phone-notch" />
        <div className="phone-topline">
          <span>9:41</span>
          <span>•••</span>
          <span className="phone-avatar">S</span>
        </div>
        <div className="phone-balance">
          <small>Total balance</small>
          <strong>₹ 42,860</strong>
          <div className="phone-balance-foot"><ArrowUpRight size={11} /> Your finances, in focus</div>
        </div>
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
            initial={reduceMotion ? false : { opacity: 0, y: 5 }}
            key={variant}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: 'easeOut' }}
          >
            {variant === 'overview' && <OverviewScreen />}
            {variant === 'insights' && <InsightsScreen />}
            {variant === 'budgets' && <BudgetsScreen />}
          </motion.div>
        </AnimatePresence>
        <div className="phone-nav">
          <span><CreditCard size={13} /></span>
          <span><ArrowUpRight size={13} /></span>
          <span><Bell size={13} /></span>
          <span><MoreHorizontal size={13} /></span>
        </div>
      </div>
    </div>
  )
}
