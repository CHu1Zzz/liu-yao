import { useState } from 'react'
import { analyzeHexagram, randomCast, timeCast, yaoValuesToHexagram } from '../utils/divination'

const METHODS = [
  {
    id: 'coin',
    icon: '◒',
    title: 'Three-coin ritual',
    description: 'Record six throws, one line at a time. The slower method gives attention a place in the cast.',
  },
  {
    id: 'random',
    icon: '◇',
    title: 'Immediate cast',
    description: 'Generate six lines in the browser when the question is present but physical coins are not.',
  },
  {
    id: 'time',
    icon: '◷',
    title: 'Time-based cast',
    description: 'Use a chosen date and hour as the numerical seed for the upper trigram, lower trigram, and moving line.',
  },
]

const TRIGRAMS = {
  乾: { name: 'Qian', image: 'Heaven', glyph: '☰' },
  坤: { name: 'Kun', image: 'Earth', glyph: '☷' },
  震: { name: 'Zhen', image: 'Thunder', glyph: '☳' },
  巽: { name: 'Xun', image: 'Wind', glyph: '☴' },
  坎: { name: 'Kan', image: 'Water', glyph: '☵' },
  离: { name: 'Li', image: 'Fire', glyph: '☲' },
  艮: { name: 'Gen', image: 'Mountain', glyph: '☶' },
  兑: { name: 'Dui', image: 'Lake', glyph: '☱' },
}

const ROLE_COPY = {
  官鬼: ['Authority & Pressure', 'Used when the question concerns work, responsibility, illness, fear, or institutions.'],
  父母: ['Support & Documents', 'Used for parents, mentors, contracts, property, vehicles, study, and forms of protection.'],
  兄弟: ['Peers & Competition', 'Used for siblings, friends, rivals, shared resources, and the risk of financial leakage.'],
  妻财: ['Resources & Exchange', 'Used for money, material resources, partnership, nourishment, and what can be possessed or traded.'],
  子孙: ['Relief & Continuity', 'Used for children, medicine, travel, creativity, pleasure, and forces that relieve pressure.'],
}

export default function Divination() {
  const [stage, setStage] = useState('method')
  const [method, setMethod] = useState(null)
  const [question, setQuestion] = useState('')
  const [timeInput, setTimeInput] = useState({ year: '', month: '', day: '', hour: '' })
  const [throws, setThrows] = useState([])
  const [analysis, setAnalysis] = useState(null)

  const chooseMethod = value => {
    setMethod(value)
    setStage('question')
    setThrows([])
    setAnalysis(null)
  }

  const submitQuestion = () => {
    if (question.trim().length < 12) return
    if (method === 'coin') setStage('cast')
    else if (method === 'time') setStage('time')
    else completeCast(randomCast())
  }

  const submitTime = () => {
    const { year, month, day, hour } = timeInput
    if (!year || !month || !day || hour === '') return
    const cast = timeCast(Number(year), Number(month), Number(day), Number(hour))
    completeCast(null, cast)
  }

  const recordThrow = heads => {
    const next = [...throws, heads]
    setThrows(next)
    if (next.length === 6) {
      const values = next.map(headCount => ({
        value: ({ 0: 6, 1: 7, 2: 8, 3: 9 })[headCount],
        type: ({ 0: 'old yin', 1: 'young yang', 2: 'young yin', 3: 'old yang' })[headCount],
        change: headCount === 0 ? 'yang' : headCount === 3 ? 'yin' : null,
      }))
      window.setTimeout(() => completeCast(values), 260)
    }
  }

  const completeCast = (values, preset) => {
    const cast = preset || yaoValuesToHexagram(values)
    const reading = analyzeHexagram(cast, todayCycle(), question.trim(), values)
    setAnalysis({ ...reading, values, cast })
    setStage('result')
  }

  const reset = () => {
    setStage('method')
    setMethod(null)
    setQuestion('')
    setTimeInput({ year: '', month: '', day: '', hour: '' })
    setThrows([])
    setAnalysis(null)
  }

  return (
    <div>
      <section className="page-section learning-hero">
        <div className="container">
          <p className="section-kicker">A single tradition, read with care</p>
          <h1 className="display-section">Liu Yao Casting Chamber</h1>
          <p className="text-muted">
            Six lines turn a moment into a pattern. The cast does not command the future;
            it asks which forces are already moving, and where attention may change the outcome.
          </p>
        </div>
      </section>

      <section className="page-section page-section--light">
        <div className="container--narrow">
          <CastProgress stage={stage} />

          {stage === 'method' && (
            <div className="cast-methods">
              {METHODS.map(item => (
                <button type="button" className="cast-method" onClick={() => chooseMethod(item.id)} key={item.id}>
                  <span aria-hidden="true">{item.icon}</span>
                  <div><h2>{item.title}</h2><p>{item.description}</p></div>
                  <span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          )}

          {stage === 'question' && (
            <div className="card cast-panel">
              <p className="section-kicker">The question</p>
              <h2>Ask for insight, not permission.</h2>
              <p className="text-muted">A useful question names the situation and the choice you can still influence.</p>
              <textarea
                className="field-control field-control--textarea"
                value={question}
                onChange={event => setQuestion(event.target.value)}
                placeholder="What should I understand before making this decision?"
                maxLength={240}
                aria-label="Question for the cast"
              />
              <button type="button" className="btn-primary" disabled={question.trim().length < 12} onClick={submitQuestion}>
                Continue to the cast <span aria-hidden="true">→</span>
              </button>
            </div>
          )}

          {stage === 'time' && (
            <div className="card cast-panel">
              <p className="section-kicker">Time as the seed</p>
              <h2>Which moment belongs to this question?</h2>
              <div className="birth-grid">
                {[
                  ['year', 'Year', 1900, 2100],
                  ['month', 'Month', 1, 12],
                  ['day', 'Day', 1, 31],
                  ['hour', 'Hour', 0, 23],
                ].map(([key, label, min, max]) => (
                  <input
                    className="field-control"
                    key={key}
                    type="number"
                    aria-label={label}
                    placeholder={label}
                    min={min}
                    max={max}
                    value={timeInput[key]}
                    onChange={event => setTimeInput(previous => ({ ...previous, [key]: event.target.value }))}
                  />
                ))}
              </div>
              <button type="button" className="btn-primary" onClick={submitTime}>Cast from this moment</button>
            </div>
          )}

          {stage === 'cast' && (
            <div className="card cast-panel cast-panel--center">
              <p className="section-kicker">Line {Math.min(throws.length + 1, 6)} of 6</p>
              <h2>How many coins showed heads?</h2>
              <p className="text-muted">Enter the result of each three-coin throw, beginning with the first—lowest—line.</p>
              <div className="coin-options">
                {[0, 1, 2, 3].map(value => (
                  <button type="button" onClick={() => recordThrow(value)} key={value}>
                    <strong>{value}</strong><span>{value === 1 ? 'head' : 'heads'}</span>
                  </button>
                ))}
              </div>
              <div className="cast-line-record" aria-label={`${throws.length} of 6 lines recorded`}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <span className={index < throws.length ? 'complete' : ''} key={index}>{index + 1}</span>
                ))}
              </div>
            </div>
          )}

          {stage === 'result' && analysis && <CastResult analysis={analysis} question={question} onReset={reset} />}
        </div>
      </section>
    </div>
  )
}

function CastProgress({ stage }) {
  const order = ['method', 'question', 'cast', 'time', 'result']
  const current = stage === 'time' ? 2 : stage === 'result' ? 3 : order.indexOf(stage)
  return (
    <div className="cast-progress" aria-label="Casting progress">
      {['Method', 'Question', 'Cast', 'Reflection'].map((label, index) => (
        <span className={index <= current ? 'active' : ''} key={label}><i>{index + 1}</i>{label}</span>
      ))}
    </div>
  )
}

function CastResult({ analysis, question, onReset }) {
  const upper = TRIGRAMS[analysis.cast.upperGua] || { name: 'Unknown', image: 'Upper', glyph: '◇' }
  const lower = TRIGRAMS[analysis.cast.lowerGua] || { name: 'Unknown', image: 'Lower', glyph: '◇' }
  const role = ROLE_COPY[analysis.yongShen.name] || ROLE_COPY['妻财']

  return (
    <article className="cast-result">
      <header>
        <p className="section-kicker">Your cast</p>
        <h2>{upper.name} over {lower.name}</h2>
        <blockquote>“{question}”</blockquote>
      </header>
      <div className="cast-result__figure">
        <div><span>{upper.glyph}</span><strong>{upper.name}</strong><small>{upper.image} · upper trigram</small></div>
        <span className="cast-result__axis">line {analysis.dongYao} changes</span>
        <div><span>{lower.glyph}</span><strong>{lower.name}</strong><small>{lower.image} · lower trigram</small></div>
      </div>
      <section className="cast-interpretation">
        <div>
          <p className="section-kicker">Role selected for the question</p>
          <h3>{role[0]}</h3>
          <p>{role[1]}</p>
        </div>
        <div>
          <p className="section-kicker">Modern interpretation</p>
          <h3>Read the moving line as a hinge, not a verdict.</h3>
          <p>
            {upper.image} describes the visible field; {lower.image} describes the condition underneath it.
            The moving line points to the place where the situation is least settled. Notice what changes if you act there with patience rather than force.
          </p>
        </div>
        <div className="cast-interpretation__prompt">
          <span>Reflection prompt</span>
          <p>What part of this situation is already changing—and what evidence would tell you that the change is becoming constructive?</p>
        </div>
      </section>
      <div className="cast-result__actions">
        <button type="button" className="btn-primary" onClick={onReset}>Cast another question</button>
        <a className="btn-secondary" href="/integrated">Bring this question to the council</a>
      </div>
    </article>
  )
}

function todayCycle() {
  const stems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
  const days = Math.floor((Date.now() - new Date(1984, 0, 1)) / 86400000)
  return { gan: stems[((days % 10) + 10) % 10], zhi: branches[((days % 12) + 12) % 12] }
}
