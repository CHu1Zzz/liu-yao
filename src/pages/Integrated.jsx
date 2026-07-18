import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ENGINES, runAllEngines } from '../engines'
import { runDebate, sortCritiques } from '../debate/consensus'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'
import { generateFinalSummary } from '../integration/orchestrator'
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
  const [selectedDim, setSelectedDim] = useState(null)

  const updateInput = (key, value) => {
    setInput(previous => ({ ...previous, [key]: value }))
  }

  const hasBirth = input.birthYear && input.birthMonth && input.birthDay && input.birthHour !== ''
  const hasQuestion = input.question.trim().length >= 6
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

    const results = runAllEngines({ birth, question: input.question.trim() })
    for (const key of ENGINE_KEYS) {
      setActiveEngine(key)
      setEngineStatus(previous => ({ ...previous, [key]: 'running' }))
      await sleep(320)
      setVerdicts(previous => ({ ...previous, [key]: results[key] }))
      setEngineStatus(previous => ({ ...previous, [key]: 'done' }))
    }

    setActiveEngine(null)
    await sleep(420)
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
      await sleep(600)
    } else {
      for (let index = 0; index < sorted.length; index += 1) {
        setCurrentCritiqueIdx(index)
        setActiveEngine(sorted[index].engine)
        await sleep(420)
      }
    }

    setActiveEngine(null)
    setSummary(generateFinalSummary(result.consensus))
    await sleep(360)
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
    setSelectedDim(null)
  }

  return (
    <div>
      <ExperienceHeader step={step} />

      {step === STEPS.INPUT && (
        <InputForm
          input={input}
          updateInput={updateInput}
          onStart={startOracle}
          canStart={canStart}
        />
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
          summary={summary}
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
    { key: STEPS.INPUT, label: '定义问题' },
    { key: STEPS.ORACLE, label: '独立推演' },
    { key: STEPS.DEBATE, label: '对齐分歧' },
    { key: STEPS.RESULT, label: '合参报告' },
  ]
  const currentIndex = steps.findIndex(item => item.key === step)

  return (
    <header className="experience-head">
      <p className="section-kicker">Structured reading · Four active engines</p>
      <h1>多流派合参</h1>
      <p>四个现有引擎独立运行，奇门与梅花将在规则验证完成后接入。</p>
      <div className="experience-steps" aria-label="合参进度">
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
      <div className="container--narrow">
        <div className="card form-panel">
          <div className="form-panel__head">
            <p className="section-kicker">Reading brief</p>
            <h2>先把问题说清楚</h2>
            <p>明确的时间与问题会提升结果质量。称呼与传统计算性别为选填。</p>
          </div>

          <div className="form-grid">
            <Field label="你希望如何称呼？">
              <input
                className="field-control"
                type="text"
                aria-label="称呼"
                value={input.name}
                onChange={event => updateInput('name', event.target.value)}
                placeholder="选填"
                autoComplete="name"
              />
            </Field>

            <Field label="传统排盘计算字段（选填）">
              <div className="segmented-control">
                {['男', '女'].map(value => (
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

            <Field label="出生时间（公历）">
              <div className="birth-grid">
                <NumberField label="出生年份" value={input.birthYear} onChange={value => updateInput('birthYear', value)} placeholder="年份" min="1900" max="2100" />
                <NumberField label="出生月份" value={input.birthMonth} onChange={value => updateInput('birthMonth', value)} placeholder="月" min="1" max="12" />
                <NumberField label="出生日期" value={input.birthDay} onChange={value => updateInput('birthDay', value)} placeholder="日" min="1" max="31" />
                <NumberField label="出生小时" value={input.birthHour} onChange={value => updateInput('birthHour', value)} placeholder="时" min="0" max="23" />
              </div>
            </Field>

            <Field label="你现在最想理解的问题是什么？">
              <textarea
                className="field-control field-control--textarea"
                aria-label="合参问题"
                value={input.question}
                onChange={event => updateInput('question', event.target.value)}
                placeholder="例如：我应该在今年秋天接受新的工作机会，还是继续留在现在的岗位？"
                maxLength={280}
              />
              <div className="text-caption" style={{ marginTop: 7, textAlign: 'right' }}>
                {input.question.length}/280
              </div>
            </Field>

            <div className="privacy-note">
              <span aria-hidden="true">◇</span>
              <span>当前版本在浏览器本地完成演算，不会上传你输入的出生资料。请勿输入他人的隐私信息。</span>
            </div>

            <button className="btn-primary" type="button" onClick={onStart} disabled={!canStart}>
              启动四派合参 <span className="btn-arrow" aria-hidden="true">→</span>
            </button>
            {!canStart && (
              <p className="text-caption" style={{ textAlign: 'center' }}>
                请完整填写出生日期时间，并输入至少 6 个字的问题。
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      {children}
    </div>
  )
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
          title="各自成盘，互不参考"
          description="这里展示的是真实计算状态。引擎完成后才会进入合参层。"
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
          title="把差异说出来"
          description="同主题、同时间范围内对照各派立场，记录支持、质疑与调整。"
        />
        <div className="debate-layout">
          <div style={{ display: 'grid', gap: 12 }}>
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
          <div className="card debate-log" aria-live="polite">
            <p className="section-kicker" style={{ marginBottom: 16 }}>Council log</p>
            {visibleCritiques.length ? visibleCritiques.map((critique, index) => {
              const config = ENGINES[critique.engine]
              return (
                <div
                  className="debate-entry"
                  style={{ '--engine-color': config.color }}
                  key={`${critique.engine}-${critique.round}-${index}`}
                >
                  <div className="debate-entry__meta">
                    <strong style={{ color: config.color }}>{critique.speaker}</strong>
                    <span>第 {critique.round} 轮 · {critiqueType(critique.type)}</span>
                  </div>
                  <p>{critique.text}</p>
                </div>
              )
            }) : (
              <p className="text-muted">正在对齐主题与时间范围…</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function ResultStage({ summary, debateResult, selectedDim, setSelectedDim, reset }) {
  if (!summary) return null

  return (
    <section className="page-section">
      <div className="container--narrow">
        <StageIntro
          kicker={`Consensus report · ${debateResult?.issues?.length ?? 0} differences reviewed`}
          title="合参结果"
          description="点击任一主题查看四派立场。分数表示当前原型的综合趋势，不代表确定性预测。"
        />

        <div style={{ display: 'grid', gap: 12, marginBottom: 28 }}>
          {DIMENSIONS.map(dimension => (
            <DimensionBar
              key={dimension}
              dimension={dimension}
              score={summary[dimension].score}
              trend={summary[dimension].trend}
              agreement={summary[dimension].agreement}
              sources={summary[dimension].sources}
              active={selectedDim === dimension}
              onClick={() => setSelectedDim(selectedDim === dimension ? null : dimension)}
            />
          ))}
        </div>

        {selectedDim ? (
          <DimensionDetail dimension={selectedDim} summary={summary} />
        ) : (
          <ReportOverview summary={summary} />
        )}

        <div style={{ display: 'grid', gap: 10, marginTop: 26 }}>
          <button type="button" onClick={reset} className="btn-primary">开始新的合参</button>
          <Link to="/" className="btn-secondary">返回首页</Link>
        </div>
      </div>
    </section>
  )
}

function DimensionDetail({ dimension, summary }) {
  const detail = summary[dimension]
  return (
    <article className="card">
      <p className="section-kicker" style={{ marginBottom: 8 }}>Evidence breakdown</p>
      <h3 style={{ marginBottom: 16, fontSize: '1.5rem' }}>{DIMENSION_LABEL[dimension]} · 四派立场</h3>
      <p className="text-muted" style={{ whiteSpace: 'pre-line', marginBottom: 24 }}>{detail.overview}</p>
      <div style={{ display: 'grid', gap: 14 }}>
        {detail.sources.map(source => {
          const config = ENGINES[source.engine]
          return (
            <div key={source.engine} style={{ paddingTop: 14, borderTop: '1px solid var(--color-hairline)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 6 }}>
                <strong style={{ color: config.color }}>{source.engineName}</strong>
                <span style={{ color: 'var(--color-primary)' }}>{source.score}</span>
              </div>
              <p className="text-muted" style={{ fontSize: '0.8rem' }}>{source.detail}</p>
            </div>
          )
        })}
      </div>
    </article>
  )
}

function ReportOverview({ summary }) {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {DIMENSIONS.map(dimension => (
        <article className="card" key={dimension}>
          <p className="section-kicker" style={{ marginBottom: 7 }}>{DIMENSION_LABEL[dimension]}</p>
          <p className="text-muted" style={{ whiteSpace: 'pre-line', fontSize: '0.84rem' }}>
            {summary[dimension].overview}
          </p>
        </article>
      ))}
    </div>
  )
}

function critiqueType(type) {
  const labels = {
    defend: '陈述',
    challenge: '质疑',
    mediate: '调和',
    'concede-up': '上调',
    'concede-down': '下调',
  }
  return labels[type] || '记录'
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
