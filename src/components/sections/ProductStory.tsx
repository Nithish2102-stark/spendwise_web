import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import PhoneMockup, { type PhoneVariant } from '../finance/PhoneMockup'

const storySteps: {
  title: string
  description: string
  variant: PhoneVariant
  label: string
  insight: string
}[] = [
  {
    title: 'A clearer view of your money.',
    description:
      'Bring income, spending and recent activity into one calm, easy-to-read overview. Know where you stand without digging through spreadsheets.',
    variant: 'overview',
    label: 'Your overview',
    insight: '₹ 42,860',
  },
  {
    title: 'Patterns worth paying attention to.',
    description:
      'Simple monthly views help make sense of the little things that add up. Explore your spending by category and spot changes over time.',
    variant: 'insights',
    label: 'Your insights',
    insight: '−8% this month',
  },
  {
    title: 'A plan that feels like yours.',
    description:
      'Create a budget for the things that matter to you, follow your progress and adjust as life changes.',
    variant: 'budgets',
    label: 'Your budgets',
    insight: '₹ 13,580 left',
  },
]

export default function ProductStory() {
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = listRef.current
    if (!root || !('IntersectionObserver' in window)) return

    const steps = root.querySelectorAll<HTMLElement>('[data-story-step]')
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(
            (entry) =>
              entry.isIntersecting && entry.target instanceof HTMLElement,
          )
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

        if (visible && visible.target instanceof HTMLElement) {
          const nextActive = Number(visible.target.dataset.storyStep)
          setActive((currentActive) =>
            currentActive === nextActive ? currentActive : nextActive,
          )
        }
      },
      { rootMargin: '-25% 0px -25% 0px', threshold: [0.2, 0.5, 0.8] },
    )

    steps.forEach((step) => observer.observe(step))
    return () => observer.disconnect()
  }, [])

  const current = storySteps[active]

  return (
    <div className="story-layout">
      <div className="story-list" ref={listRef}>
        {storySteps.map((step, index) => (
          <article
            className={`story-item ${active === index ? 'is-active' : ''}`}
            data-story-step={index}
            key={step.title}
          >
            <span className="story-index">0{index + 1} — 03</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
      <div className="story-visual" aria-label={`Illustrative ${current.label.toLowerCase()} app preview`}>
        <span className="story-screen-label">{current.label}</span>
        <PhoneMockup variant={current.variant} className="story-phone" />
        <div className="story-insight">
          <span>Just a little more clarity</span>
          <strong>{current.insight}</strong>
          <small><ArrowDownRight size={12} /> Illustrative preview</small>
          <ArrowUpRight className="insight-arrow" size={14} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
