import { useState } from 'react'
import { Link } from 'react-router-dom'

const QUESTIONS = [
  {
    question: 'In a six-line hexagram, where does the first line appear?',
    options: ['At the top', 'At the bottom', 'At the centre', 'Outside the figure'],
    answer: 1,
    explanation: 'The hexagram is built from the ground upward. The first line is the earliest impulse; the sixth is the furthest consequence.',
  },
  {
    question: 'What does a moving line indicate most reliably?',
    options: ['Guaranteed misfortune', 'A fixed outcome', 'An active point of change', 'A missing question'],
    answer: 2,
    explanation: 'Movement does not automatically mean good or bad. It marks the part of the situation that is least settled.',
  },
  {
    question: 'Why does Liu Yao select a relational role for the question?',
    options: ['To decorate the result', 'To identify what the cast should represent', 'To remove uncertainty', 'To replace the moving line'],
    answer: 1,
    explanation: 'Role selection tells the reading which relationship—resources, authority, peers, support, or relief—is central to the question.',
  },
  {
    question: 'How are the two trigrams commonly approached?',
    options: ['As identical meanings', 'As good versus bad', 'As inner condition and visible field', 'As past and exact future'],
    answer: 2,
    explanation: 'The lower trigram often describes the foundation or inner condition; the upper describes the visible field or direction of expression.',
  },
  {
    question: 'Which statement reflects responsible interpretation?',
    options: ['The symbol guarantees the event', 'The score replaces evidence', 'The reading widens agency and names uncertainty', 'The user should obey the result'],
    answer: 2,
    explanation: 'A responsible reading shows its reasoning, acknowledges uncertainty, and gives the user more—not less—capacity to choose.',
  },
  {
    question: 'When a reading touches a medical concern, what should it do?',
    options: ['Diagnose the condition', 'Replace professional care', 'Encourage qualified care and remain reflective', 'Promise recovery'],
    answer: 2,
    explanation: 'Symbolic reflection is not diagnosis. Health concerns should be taken to qualified medical professionals.',
  },
]

export default function Practice() {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [complete, setComplete] = useState(false)
  const answered = selected !== null
  const item = QUESTIONS[current]

  const choose = index => {
    if (answered) return
    setSelected(index)
    if (index === item.answer) setScore(value => value + 1)
  }

  const next = () => {
    if (current === QUESTIONS.length - 1) setComplete(true)
    else {
      setCurrent(value => value + 1)
      setSelected(null)
    }
  }

  const restart = () => {
    setCurrent(0)
    setSelected(null)
    setScore(0)
    setComplete(false)
  }

  return (
    <div>
      <section className="page-section learning-hero">
        <div className="container--narrow">
          <p className="section-kicker">Practice · Explain before you predict</p>
          <h1 className="display-section">Test the method, not your faith.</h1>
          <p className="text-muted">Six questions on structure, movement, roles, and responsible interpretation.</p>
        </div>
      </section>

      <section className="page-section page-section--light">
        <div className="container--narrow">
          {!complete ? (
            <div className="practice-shell">
              <div className="practice-progress">
                <span>Question {current + 1} of {QUESTIONS.length}</span>
                <span>{score} understood</span>
                <i><span style={{ width: `${((current + (answered ? 1 : 0)) / QUESTIONS.length) * 100}%` }} /></i>
              </div>

              <article className="practice-question">
                <span>{String(current + 1).padStart(2, '0')}</span>
                <h2>{item.question}</h2>
              </article>

              <div className="practice-options">
                {item.options.map((option, index) => {
                  const state = answered
                    ? index === item.answer ? 'correct' : index === selected ? 'wrong' : ''
                    : ''
                  return (
                    <button type="button" className={state} onClick={() => choose(index)} disabled={answered} key={option}>
                      <span>{String.fromCharCode(65 + index)}</span><p>{option}</p>
                    </button>
                  )
                })}
              </div>

              {answered && (
                <div className="practice-explanation">
                  <p className="section-kicker">{selected === item.answer ? 'Clear reading' : 'Look once more'}</p>
                  <p>{item.explanation}</p>
                  <button type="button" className="btn-primary" onClick={next}>
                    {current === QUESTIONS.length - 1 ? 'See reflection' : 'Next question'} <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="practice-complete">
              <p className="section-kicker">Practice complete</p>
              <strong>{score}<span>/{QUESTIONS.length}</span></strong>
              <h2>{score >= 5 ? 'The structure is becoming clear.' : 'Return to the foundations with curiosity.'}</h2>
              <p>
                {score >= 5
                  ? 'You are distinguishing symbolism from certainty—the beginning of responsible interpretation.'
                  : 'Understanding grows through revision. The field notes keep every concept available without judgement.'}
              </p>
              <div><button type="button" className="btn-primary" onClick={restart}>Practice again</button><Link className="btn-secondary" to="/learn">Review field notes</Link></div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
