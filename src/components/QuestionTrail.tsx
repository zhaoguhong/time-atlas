import { useState } from 'react'
import { exitQuestion, questionStep } from '../lib/reading-entry'

export default function QuestionTrail({ target }: { target?: string }) {
  const [closed, setClosed] = useState<string>()
  const step = questionStep()
  if (!step || step.key === closed || (target && target !== step.target)) return null
  return (
    <nav className="question-trail" aria-label="问题连读">
      <strong>{step.label}</strong>
      {step.links.map(({ href, label }) => (
        <a key={href} href={href}>
          {label}
        </a>
      ))}
      <button
        type="button"
        onClick={() => {
          exitQuestion()
          setClosed(step.key)
        }}
      >
        退出连读
      </button>
    </nav>
  )
}
