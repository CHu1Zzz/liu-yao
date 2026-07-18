import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ENGINES, runAllEngines } from '../engines'
import { runDebate, sortCritiques } from '../debate/consensus'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'
import { generateFinalSummary } from '../integration/orchestrator'
import { buildDimensionReport, engineInterpretation } from '../content/reportLanguage'
import EngineCard from '../components/EngineCard'
import DimensionBar from '../components/DimensionBar'

const ENGINE_KEYS = ['bazi', 'ziwei', 'liuyao', 'tarot']

const STEPS = {
  INPUT: 'input',
  ORACLE: 'oracle',
  DEBATE: 'debate',
  RESULT: 'result',
}

export default function Integrated() {
  const [step, setStep] = useState(STEPS.INPUT)
  const [input, setInput] = useState({
    name: '',
    gender: '',
    birthYear: '',
    birthMonth: '',
    birthDay: '',
    birthHour: '',
    question: '',
  })
  const [engineStatus, setEngineStatus] = useState({})
  const [verdicts, setVerdicts] = useState({})
  const [activeEngine, setActiveEngine] = useState(null)
  const [critiques, setCritiques] = useState([])
  const [currentCritiqueIdx, setCurrentCritiqueIdx] = useState(-1)
  const [debateResult, setDebateResult] = useState(null)
  const [summary, setSummary] = useState(null)
  const [selectedDim, setSelectedDim] = useState('career')

  const updateInput = (key, value) => {
    setInput(previous => ({ ...previous, [key]: value }))
  }

  const hasBirth = input.birthYear && input.birthMonth && input.birthDay && input.birthHour !== ''
  const hasQuestion = input.question.trim().length >= 12
  const canStart = Boolean(hasBirth && hasQuestion)

  const startOracle = async () => {
    const birth = {
      year: Number(input.birthYear),
      month: Number(input.birthMonth),
      day: Number(input.birthDay),
      hour: Number(input.birthHour),
    }

    setStep(STEPS.ORACLE)
    setEngineStatus(Object.fromEntries(ENGINE_KEYS.map(key => [key, 'pending'])))
    setVerdicts({})
    setActiveEngine(null)
    setCritiques([])
    setDebateResult(null)
    setSummary(null)

    const results = runAllEngines({ birth, question: input.question.trim() })
    for (const key of ENGINE_KEYS) {
      setActiveEngine(key)
      setEngineStatus(previous => ({ ...previous, [key]: 'running' }))
      await sleep(220)
      setVerdicts(previous => ({ ...previous, [key]: results[key] }))
      setEngineStatus(previous => ({ ...previous, [key]: 'done' }))
    }

    setActiveEngine(null)
    await sleep(260)
    setStep(STEPS.DEBATE)
    await animateDebate(results)
  }

  const animateDebate = async results => {
    const result = runDebate(results)
    const sorted = sortCritiques(result.critiques)
    setDebateResult(result)
    setCritiques(sorted)
    setCurrentCritiqueIdx(-1)

    if (!sorted.length) {
      await sleep(520)
    } else {
      for (let index = 0; index < sorted.length; index += 1) {
        setCurrentCritiqueIdx(index)
        setActiveEngine(sorted[index].engine)
        await sleep(260)
      }
    }

    setActiveEngine(null)
    setSummary(generateFinalSummary(result.consensus))
    setSelectedDim('career')
    await sleep(320)
    setStep(STEPS.RESULT)
  }

  const reset = () => {
    setStep(STEPS.INPUT)
    setEngineStatus({})
    setVerdicts({})
    setActiveEngine(null)
    setCritiques([])
    setCurrentCritiqueIdx(-1)
    setDebateResult(null)
    setSummary(null)
    setSelectedDim('career')
  }

  return (
    <div className="reading-page">
      <ExperienceHeader step={step} />

      {step === STEPS.INPUT && (
        <InputForm input={input} updateInput={updateInput} onStart={startOracle} canStart={canStart} />
      )}

      {step === STEPS.ORACLE && (
        <OracleStage status={engineStatus} verdicts={verdicts} activeEngine={activeEngine} />
      )}

      {step === STEPS.DEBATE && (
        <DebateStage
          status={engineStatus}
          verdicts={verdicts}
          activeEngine={activeEngine}
          critiques={critiques}
          currentIdx={currentCritiqueIdx}
        />
      )}

      {step === STEPS.RESULT && (
        <ResultStage
          input={input}
          summary={summary}
          verdicts={verdicts}
          critiques={critiques}
          debateResult={debateResult}
          selectedDim={selectedDim}
          setSelectedDim={setSelectedDim}
          reset={reset}
        />
      )}
    </div>
  )
}

function ExperienceHeader({ step }) {
  const steps = [
    { key: STEPS.INPUT, label: 'Frame the question' },
    { key: STEPS.ORACLE, label: 'Independent readings' },
    { key: STEPS.DEBATE, label: 'Compare tensions' },
    { key: STEPS.RESULT, label: 'Living report' },
  ]
  const currentIndex = steps.findIndex(item => item.key === step)

  return (
    <header className="experience-head">
      <p className="section-kicker">Structured reading · Four active engines</p>
      <h1>The Council Chamber</h1>
      <p>Four traditions speak now. Qi Men and Mei Hua will join only after their methods are fully verified.</p>
      <div className="experience-steps" aria-label="Reading progress">
        {steps.map((item, index) => {
          const done = index < currentIndex
          const active = index === currentIndex
          return (
            <div
              key={item.key}
              className={[
                'experience-step',
                active ? 'experience-step--active' : '',
                done ? 'experience-step--done' : '',
              ].filter(Boolean).join(' ')}
            >
              <span className="experience-step__number">{done ? '✓' : index + 1}</span>
              <span>{item.label}</span>
            </div>
          )
        })}
      </div>
    </header>
  )
}

function InputForm({ input, updateInput, onStart, canStart }) {
  return (
    <section className="page-section">
      <div className="container reading-brief">
        <div className="reading-brief__aside">
          <p className="section-kicker">Before the answer</p>
          <h2 className="display-section">Give uncertainty a shape.</h2>
          <p>
            A precise question does not make the future certain. It makes the reading accountable:
            we can see what choice, time horizon, and human concern the traditions are actually addressing.
          </p>
          <div className="question-guide">
            <span>01</span><p>Name the decision, not only the feeling.</p>
            <span>02</span><p>Include a horizon: this month, this season, this year.</p>
            <span>03</span><p>Ask what you can understand or do—not what fate guarantees.</p>
          </div>
        </div>

        <div className="card form-panel">
          <div className="form-panel__head">
            <p className="section-kicker">Reading brief</p>
            <h2>What deserves a clearer light?</h2>
            <p>Name and traditional chart gender are optional. Birth date and hour support the active birth-chart engines.</p>
          </div>

          <div className="form-grid">
            <Field label="How may the report address you?">
              <input
                className="field-control"
                type="text"
                aria-label="Preferred name"
                value={input.name}
                onChange={event => updateInput('name', event.target.value)}
                placeholder="Optional"
                autoComplete="name"
              />
            </Field>

            <Field label="Traditional chart field (optional)">
              <div className="segmented-control">
                {['Male', 'Female'].map(value => (
                  <button
                    className={`segment ${input.gender === value ? 'segment--active' : ''}`}
                    key={value}
                    type="button"
                    aria-pressed={input.gender === value}
                    onClick={() => updateInput('gender', input.gender === value ? '' : value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Birth time · Gregorian calendar">
              <div className="birth-grid">
                <NumberField label="Birth year" value={input.birthYear} onChange={value => updateInput('birthYear', value)} placeholder="Year" min="1900" max="2100" />
                <NumberField label="Birth month" value={input.birthMonth} onChange={value => updateInput('birthMonth', value)} placeholder="Month" min="1" max="12" />
                <NumberField label="Birth day" value={input.birthDay} onChange={value => updateInput('birthDay', value)} placeholder="Day" min="1" max="31" />
                <NumberField label="Birth hour" value={input.birthHour} onChange={value => updateInput('birthHour', value)} placeholder="Hour" min="0" max="23" />
              </div>
            </Field>

            <Field label="What question are you willing to examine honestly?">
              <textarea
                className="field-control field-control--textarea"
                aria-label="Reading question"
                value={input.question}
                onChange={event => updateInput('question', event.target.value)}
                placeholder="For example: What should I understand before deciding whether to accept a new role this autumn?"
                maxLength={280}
              />
              <div className="field-counter">{input.question.length}/280</div>
            </Field>

            <div className="privacy-note">
              <span aria-hidden="true">◇</span>
              <span>This prototype calculates in your browser. Do not enter another person’s private information. The reading is reflective, not professional advice.</span>
            </div>

            <button className="btn-primary" type="button" onClick={onStart} disabled={!canStart}>
              Invite the four traditions <span className="btn-arrow" aria-hidden="true">→</span>
            </button>
            {!canStart && <p className="form-hint">Complete the birth date and hour, then write at least 12 characters.</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

function Field({ label, children }) {
  return <div><span className="field-label">{label}</span>{children}</div>
}

function NumberField({ label, value, onChange, placeholder, min, max }) {
  return (
    <input
      className="field-control"
      type="number"
      aria-label={label}
      value={value}
      onChange={event => onChange(event.target.value)}
      placeholder={placeholder}
      min={min}
      max={max}
      inputMode="numeric"
    />
  )
}

function StageIntro({ kicker, title, description }) {
  return (
    <div className="section-heading section-heading--center">
      <p className="section-kicker">{kicker}</p>
      <h2 className="display-section">{title}</h2>
      <p className="text-muted">{description}</p>
    </div>
  )
}

function OracleStage({ status, verdicts, activeEngine }) {
  return (
    <section className="page-section page-section--light">
      <div className="container">
        <StageIntro
          kicker="Independent calculation"
          title="Each lens must first stand alone."
          description="No tradition can see another answer at this stage. Independence is what makes later agreement—and disagreement—meaningful."
        />
        <div className="engine-stage-grid">
          {ENGINE_KEYS.map(key => (
            <EngineCard
              key={key}
              engineKey={key}
              verdict={verdicts[key]}
              status={status[key]}
              isSpeaking={activeEngine === key}
            />
          ))}
        </div>
        <div className="stage-note"><span className="stage-note__pulse" />The council is preserving four separate starting positions.</div>
      </div>
    </section>
  )
}

function DebateStage({ status, verdicts, activeEngine, critiques, currentIdx }) {
  const visibleCritiques = critiques.slice(0, currentIdx + 1)
  const current = currentIdx >= 0 ? critiques[currentIdx] : null

  return (
    <section className="page-section page-section--light">
      <div className="container">
        <StageIntro
          kicker="Evidence alignment"
          title="Difference is where the reading becomes useful."
          description="The council compares time horizon, domain, and intensity. Positions may soften; their original evidence remains on the record."
        />
        <div className="debate-layout">
          <div className="engine-stack">
            {ENGINE_KEYS.map(key => (
              <EngineCard
                key={key}
                engineKey={key}
                verdict={verdicts[key]}
                status={status[key]}
                isSpeaking={activeEngine === key}
                critique={current?.engine === key ? current.text : null}
              />
            ))}
          </div>
          <div className="debate-ledger" aria-live="polite">
            <div className="debate-ledger__head">
              <div><p className="section-kicker">Council ledger</p><h3>A record of tension</h3></div>
              <span>{visibleCritiques.length}/{critiques.length || 1}</span>
            </div>
            <div className="debate-ledger__entries">
              {visibleCritiques.length ? visibleCritiques.map((critique, index) => (
                <DebateEntry critique={critique} index={index} key={`${critique.engine}-${critique.round}-${index}`} />
              )) : (
                <div className="ledger-empty"><span>◇</span><p>The traditions are comparing their first positions…</p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function DebateEntry({ critique, index }) {
  const config = ENGINES[critique.engine]
  return (
    <article className="debate-entry" style={{ '--engine-color': config.color }}>
      <span className="debate-entry__index">{String(index + 1).padStart(2, '0')}</span>
      <div>
        <div className="debate-entry__meta">
          <strong>{critique.speaker}</strong>
          <span>Round {critique.round} · {critiqueType(critique.type)}</span>
        </div>
        <p>{critique.text}</p>
      </div>
    </article>
  )
}

function ResultStage({ input, summary, verdicts, critiques, debateResult, selectedDim, setSelectedDim, reset }) {
  const [ledgerOpen, setLedgerOpen] = useState(false)
  if (!summary) return null
  const reviewed = debateResult?.issues?.length ?? 0

  return (
    <section className="report-section">
      <div className="container report-shell">
        <header className="report-cover">
          <div className="report-cover__eyebrow">
            <span>ARCANA CONSENSUS · PRIVATE READING</span>
            <span>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</span>
          </div>
          <div className="report-cover__grid">
            <div>
              <p className="section-kicker">The council has spoken</p>
              <h2>Your question has not become smaller.<br /><em>It has become clearer.</em></h2>
              <blockquote>“{input.question}”</blockquote>
            </div>
            <div className="report-seal">
              <strong>{reviewed}</strong>
              <span>meaningful tensions reviewed</span>
              <small>4 independent traditions · 2 comparison rounds</small>
            </div>
          </div>
        </header>

        <div className="report-intro">
          <p>
            Read this report as a map of attention, not a sentence pronounced by fate.
            The strongest insight may be the point where a tradition refused the comfort of consensus.
          </p>
          <button type="button" className="ledger-toggle" onClick={() => setLedgerOpen(value => !value)} aria-expanded={ledgerOpen}>
            <span>Reasoning ledger</span>
            <small>{ledgerOpen ? 'Hide the full path' : 'Review the full path'}</small>
            <span aria-hidden="true">{ledgerOpen ? '−' : '+'}</span>
          </button>
        </div>

        {ledgerOpen && (
          <ReasoningLedger input={input} verdicts={verdicts} critiques={critiques} debateResult={debateResult} />
        )}

        <section className="report-dimensions" aria-labelledby="life-areas-title">
          <div className="report-section-head">
            <div><p className="section-kicker">Three life areas</p><h2 id="life-areas-title">Open every layer of the reading.</h2></div>
            <p>Each area includes the synthesis, the tension between schools, and a modern explanation of every tradition’s view.</p>
          </div>

          <div className="dimension-tabs" role="tablist" aria-label="Report life areas">
            {DIMENSIONS.map(dimension => (
              <DimensionBar
                key={dimension}
                dimension={dimension}
                score={summary[dimension].score}
                trend={summary[dimension].trend}
                agreement={summary[dimension].agreement}
                sources={summary[dimension].sources}
                active={selectedDim === dimension}
                onClick={() => setSelectedDim(dimension)}
              />
            ))}
          </div>

          <DimensionDetail
            key={selectedDim}
            dimension={selectedDim}
            consensus={summary[selectedDim]}
            verdicts={verdicts}
          />
        </section>

        <div className="report-actions">
          <div><p className="section-kicker">A final reminder</p><p>Use insight to widen agency, never to surrender it.</p></div>
          <button type="button" onClick={reset} className="btn-primary">Begin a new reading</button>
          <Link to="/" className="btn-secondary">Return home</Link>
        </div>
      </div>
    </section>
  )
}

function DimensionDetail({ dimension, consensus, verdicts }) {
  const report = useMemo(
    () => buildDimensionReport(dimension, consensus, verdicts),
    [dimension, consensus, verdicts]
  )

  return (
    <article className="dimension-report" role="tabpanel">
      <div className="dimension-report__summary">
        <p className="section-kicker">Synthesis · {report.title}</p>
        <h3>{report.overview}</h3>
        <div className="dimension-report__notes">
          <div><span>Alignment</span><p>{report.agreementText}</p></div>
          <div><span>Living tension</span><p>{report.tension}</p></div>
          <div className="dimension-report__action"><span>A grounded next step</span><p>{report.action}</p></div>
        </div>
      </div>

      <div className="school-positions">
        <div className="school-positions__head">
          <p className="section-kicker">Four modern interpretations</p>
          <p>Technical source data is translated into clear contemporary language without presenting symbolism as certainty.</p>
        </div>
        {report.sourceReadings.map(source => (
          <article className="school-position" style={{ '--engine-color': ENGINES[source.engine].color }} key={source.engine}>
            <div className="school-position__top">
              <span className="school-position__index">{ENGINES[source.engine].icon}</span>
              <div><h4>{source.engineName}</h4><p>{source.lens}</p></div>
              <strong>{source.score}<small>/100</small></strong>
            </div>
            <p className="school-position__explanation">{source.explanation}</p>
            <div className="school-position__evidence">
              <span>How this view was formed</span>
              <p>{source.method} {source.evidence}</p>
            </div>
          </article>
        ))}
      </div>
    </article>
  )
}

function ReasoningLedger({ input, verdicts, critiques, debateResult }) {
  const reviewedDimensions = debateResult?.issues?.map(issue => DIMENSION_LABEL[issue.dimension]) || []
  return (
    <section className="reasoning-ledger">
      <div className="reasoning-ledger__line" aria-hidden="true" />
      <LedgerStage number="01" title="The brief" label="What every tradition received">
        <p>Question: “{input.question}”</p>
        <p>Horizon and context were kept identical across all four engines. No school saw another school’s answer.</p>
      </LedgerStage>

      <LedgerStage number="02" title="Independent positions" label="Before any comparison">
        <div className="initial-position-grid">
          {ENGINE_KEYS.map(key => (
            <div key={key}>
              <strong style={{ color: ENGINES[key].color }}>{ENGINES[key].name}</strong>
              {DIMENSIONS.map(dimension => {
                const reading = engineInterpretation(key, dimension, verdicts[key])
                return <p key={dimension}><span>{DIMENSION_LABEL[dimension]}</span>{reading.score}/100</p>
              })}
            </div>
          ))}
        </div>
      </LedgerStage>

      <LedgerStage number="03" title="Points of tension" label={`${reviewedDimensions.length} areas crossed the review threshold`}>
        {reviewedDimensions.length
          ? <p>The council opened a deeper comparison for: {reviewedDimensions.join(', ')}. A difference in score was treated as a question of horizon and evidence, not as an error.</p>
          : <p>The first positions were already close. The council preserved them without manufacturing disagreement for drama.</p>}
      </LedgerStage>

      <LedgerStage number="04" title="The council record" label={`${critiques.length} statements preserved`}>
        <div className="ledger-history">
          {critiques.length ? critiques.map((critique, index) => (
            <DebateEntry critique={critique} index={index} key={`${critique.engine}-${critique.round}-${index}`} />
          )) : <p>The four traditions required no material revision in this reading.</p>}
        </div>
      </LedgerStage>

      <LedgerStage number="05" title="The synthesis" label="A weighted view, with dissent intact">
        <p>Confidence influences the combined score, but no source is deleted. Every original position remains available in the life-area analysis below.</p>
      </LedgerStage>
    </section>
  )
}

function LedgerStage({ number, title, label, children }) {
  return (
    <article className="ledger-stage">
      <span className="ledger-stage__number">{number}</span>
      <div className="ledger-stage__content">
        <span>{label}</span>
        <h3>{title}</h3>
        {children}
      </div>
    </article>
  )
}

function critiqueType(type) {
  const labels = {
    position: 'First position',
    challenge: 'Counterpoint',
    context: 'Context',
    'reframe-up': 'Reframed upward',
    'reframe-down': 'Reframed downward',
  }
  return labels[type] || 'Record'
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
