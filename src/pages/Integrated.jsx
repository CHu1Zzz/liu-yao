// 整合页面: 多流派共占
// 步骤 1: 输入
// 步骤 2: 各流派分别起卦 (动画展示)
// 步骤 3: 流派之间互相辩论
// 步骤 4: 达成共识 + 多维度结果

import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ENGINES, runAllEngines } from '../engines'
import { runDebate, sortCritiques } from '../debate/consensus'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'
import { generateFinalSummary } from '../integration/orchestrator'
import EngineCard from '../components/EngineCard'
import DimensionBar from '../components/DimensionBar'

const ENGINE_KEYS = ['bazi', 'ziwei', 'liuyao', 'tarot']

// 步骤定义
const STEPS = {
  INPUT: 'input',
  ORACLE: 'oracle',     // 流派起卦
  DEBATE: 'debate',     // 辩论
  RESULT: 'result',     // 结果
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

  // 引擎状态
  const [engineStatus, setEngineStatus] = useState({}) // 'pending' | 'running' | 'done'
  const [verdicts, setVerdicts] = useState({})
  const [activeEngine, setActiveEngine] = useState(null) // 当前正在"说话"

  // 辩论
  const [critiques, setCritiques] = useState([])
  const [currentCritiqueIdx, setCurrentCritiqueIdx] = useState(-1)
  const [debateResult, setDebateResult] = useState(null)

  // 最终结果
  const [summary, setSummary] = useState(null)
  const [selectedDim, setSelectedDim] = useState(null)

  // === 处理输入 ===
  const updateInput = (key, value) => {
    setInput(prev => ({ ...prev, [key]: value }))
  }

  // 默认值
  useEffect(() => {
    const now = new Date()
    setInput(prev => ({
      ...prev,
      birthYear: now.getFullYear(),
      birthMonth: now.getMonth() + 1,
      birthDay: now.getDate(),
      birthHour: now.getHours(),
    }))
  }, [])

  const canStart = input.birthYear && input.birthMonth && input.birthDay &&
    input.birthHour !== '' && input.birthHour !== undefined

  // === 开始起卦 ===
  const startOracle = async () => {
    setStep(STEPS.ORACLE)

    // 初始化状态
    const initStatus = {}
    ENGINE_KEYS.forEach(k => initStatus[k] = 'pending')
    setEngineStatus(initStatus)
    setVerdicts({})
    setActiveEngine(null)

    // 依次起卦(有动画感)
    const newVerdicts = {}
    for (const key of ENGINE_KEYS) {
      setEngineStatus(s => ({ ...s, [key]: 'running' }))
      setActiveEngine(key)
      await sleep(900)
      try {
        const opts = { question: input.question }
        if (ENGINES[key].needsBirth) {
          opts.birth = {
            year: parseInt(input.birthYear, 10),
            month: parseInt(input.birthMonth, 10),
            day: parseInt(input.birthDay, 10),
            hour: parseInt(input.birthHour, 10),
          }
        }
        const v = ENGINES[key].run(opts)
        newVerdicts[key] = v
        setVerdicts(prev => ({ ...prev, [key]: v }))
      } catch (e) {
        // 错误占位
        newVerdicts[key] = { engine: key, error: e.message, dimensions: {} }
      }
      setEngineStatus(s => ({ ...s, [key]: 'done' }))
      await sleep(300)
    }

    // 短暂停留
    await sleep(800)
    setActiveEngine(null)

    // 进入辩论
    setStep(STEPS.DEBATE)
    runDebateAnimation(newVerdicts)
  }

  // === 辩论动画 ===
  const runDebateAnimation = (vs) => {
    const result = runDebate(vs)
    const sorted = sortCritiques(result.critiques)
    setDebateResult(result)
    setCritiques(sorted)
    setCurrentCritiqueIdx(-1)

    // 逐条展示
    let i = 0
    const tick = () => {
      if (i >= sorted.length) {
        // 辩论结束,展示结果
        setTimeout(() => {
          const sum = generateFinalSummary(result.consensus)
          setSummary(sum)
          setStep(STEPS.RESULT)
        }, 1200)
        return
      }
      setCurrentCritiqueIdx(i)
      setActiveEngine(sorted[i].engine)
      i++
      setTimeout(tick, 1400)
    }
    setTimeout(tick, 800)
  }

  // === 重新开始 ===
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
      <Header step={step} />

      {step === STEPS.INPUT && (
        <InputForm input={input} updateInput={updateInput} onStart={startOracle} canStart={canStart} />
      )}
      {step === STEPS.ORACLE && (
        <OracleStage status={engineStatus} verdicts={verdicts} activeEngine={activeEngine} />
      )}
      {step === STEPS.DEBATE && (
        <DebateStage
          engineStatus={engineStatus}
          verdicts={verdicts}
          activeEngine={activeEngine}
          critiques={critiques}
          currentIdx={currentCritiqueIdx}
          debateResult={debateResult}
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

function Header({ step }) {
  const steps = [
    { key: STEPS.INPUT, label: '信息' },
    { key: STEPS.ORACLE, label: '起卦' },
    { key: STEPS.DEBATE, label: '辩论' },
    { key: STEPS.RESULT, label: '共识' },
  ]
  const currentIdx = steps.findIndex(s => s.key === step)
  return (
    <section style={{ background: 'var(--color-parchment)', padding: '32px 24px' }}>
      <div className="container" style={{ textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 600, marginBottom: 8 }}>
          多流派整合占卜
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', marginBottom: 20 }}>
          八字 · 紫微 · 六爻 · 塔罗 共同议事
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, alignItems: 'center' }}>
          {steps.map((s, i) => {
            const active = i === currentIdx
            const done = i < currentIdx
            return (
              <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: active ? 'var(--color-primary)' : done ? '#10b981' : 'var(--color-white)',
                  color: active || done ? 'white' : 'var(--color-ink-48)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 600,
                  border: active || done ? 'none' : '1px solid var(--color-hairline)',
                }}>{done ? '✓' : i + 1}</div>
                <span style={{ fontSize: 13, color: active ? 'var(--color-ink)' : 'var(--color-ink-48)', fontWeight: active ? 600 : 400 }}>{s.label}</span>
                {i < steps.length - 1 && <span style={{ color: 'var(--color-ink-48)' }}>→</span>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function InputForm({ input, updateInput, onStart, canStart }) {
  return (
    <section className="page-section page-section--white">
      <div className="container--narrow">
        <div className="card">
          <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 6 }}>基本信息</h2>
          <p style={{ fontSize: 13, color: 'var(--color-ink-muted)', marginBottom: 24 }}>
            八字与紫微需要出生时间,六爻与塔罗将以问题为主
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <FieldRow label="称呼">
              <input
                type="text"
                value={input.name}
                onChange={e => updateInput('name', e.target.value)}
                placeholder="选填,如不填也可继续"
                style={inputStyle}
              />
            </FieldRow>
            <FieldRow label="性别(用于紫微/八字判断)">
              <div style={{ display: 'flex', gap: 12 }}>
                {['男', '女'].map(g => (
                  <button
                    key={g}
                    onClick={() => updateInput('gender', g)}
                    style={{
                      flex: 1, padding: '12px 0',
                      borderRadius: 'var(--radius-md)',
                      border: input.gender === g ? '2px solid var(--color-primary)' : '1px solid var(--color-hairline)',
                      background: input.gender === g ? 'rgba(0,113,227,0.08)' : 'var(--color-white)',
                      color: 'var(--color-ink)',
                      fontSize: 15, cursor: 'pointer',
                    }}
                  >{g}</button>
                ))}
              </div>
            </FieldRow>

            <div>
              <label style={labelStyle}>出生时间 (公历)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10, marginTop: 8 }}>
                <NumField label="年" value={input.birthYear} onChange={v => updateInput('birthYear', v)} placeholder="1990" />
                <NumField label="月" value={input.birthMonth} onChange={v => updateInput('birthMonth', v)} placeholder="1-12" />
                <NumField label="日" value={input.birthDay} onChange={v => updateInput('birthDay', v)} placeholder="1-31" />
                <NumField label="时" value={input.birthHour} onChange={v => updateInput('birthHour', v)} placeholder="0-23" />
              </div>
            </div>

            <FieldRow label="想问的事 (可空)">
              <textarea
                value={input.question}
                onChange={e => updateInput('question', e.target.value)}
                placeholder="例如:近期事业运如何?感情发展?"
                style={{ ...inputStyle, height: 80, resize: 'vertical', fontFamily: 'var(--font-body)' }}
              />
            </FieldRow>
          </div>
          <button
            onClick={onStart}
            disabled={!canStart}
            style={{
              marginTop: 24,
              width: '100%', padding: '14px 0',
              background: canStart ? 'var(--color-primary)' : 'var(--color-hairline)',
              color: 'white', border: 'none',
              borderRadius: 'var(--radius-pill)',
              fontSize: 16, fontWeight: 500, cursor: canStart ? 'pointer' : 'not-allowed',
            }}
          >开启四派议事</button>
        </div>
      </div>
    </section>
  )
}

function FieldRow({ label, children }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <div style={{ marginTop: 8 }}>{children}</div>
    </div>
  )
}

function NumField({ label, value, onChange, placeholder }) {
  return (
    <div>
      <input
        type="number"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ ...inputStyle, padding: '12px', textAlign: 'center' }}
      />
      <div style={{ fontSize: 11, color: 'var(--color-ink-48)', textAlign: 'center', marginTop: 4 }}>{label}</div>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  border: '1px solid var(--color-hairline)',
  borderRadius: 'var(--radius-md)',
  padding: '12px 16px',
  fontSize: 15,
  fontFamily: 'var(--font-body)',
  outline: 'none',
  background: 'var(--color-white)',
}
const labelStyle = {
  fontSize: 13,
  fontWeight: 500,
  color: 'var(--color-ink-muted)',
}

function OracleStage({ status, verdicts, activeEngine }) {
  return (
    <section className="page-section page-section--light">
      <div className="container">
        <h2 style={{ fontSize: 22, fontWeight: 600, textAlign: 'center', marginBottom: 8 }}>四派起卦</h2>
        <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', textAlign: 'center', marginBottom: 32 }}>
          各派正在依据信息起卦排盘…
        </p>
        <div className="feature-grid">
          {ENGINE_KEYS.map(key => (
            <EngineCard
              key={key}
              engineKey={key}
              verdict={verdicts[key]}
              status={status[key]}
              isSpeaking={activeEngine === key && status[key] === 'running'}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function DebateStage({ engineStatus, verdicts, activeEngine, critiques, currentIdx, debateResult }) {
  const current = currentIdx >= 0 ? critiques[currentIdx] : null
  return (
    <section className="page-section page-section--light">
      <div className="container">
        <h2 style={{ fontSize: 22, fontWeight: 600, textAlign: 'center', marginBottom: 8 }}>四派辩论</h2>
        <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', textAlign: 'center', marginBottom: 32 }}>
          各派陈述观点,讨论不同见解,寻求共识
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* 左侧: 引擎状态卡片 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ENGINE_KEYS.map(key => (
              <EngineCard
                key={key}
                engineKey={key}
                verdict={verdicts[key]}
                status={engineStatus[key]}
                isSpeaking={activeEngine === key && current?.engine === key}
                critique={current?.engine === key ? current.text : null}
              />
            ))}
          </div>

          {/* 右侧: 辩论记录 */}
          <div className="card" style={{ height: 'fit-content', maxHeight: 600, overflow: 'auto' }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>议事记录</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {critiques.slice(0, currentIdx + 1).map((c, i) => {
                const config = ENGINES[c.engine]
                return (
                  <div key={i} style={{
                    padding: 12,
                    background: i === currentIdx ? 'rgba(0,113,227,0.06)' : 'var(--color-parchment)',
                    borderRadius: 8,
                    borderLeft: `3px solid ${config.color}`,
                    animation: i === currentIdx ? 'slideIn 0.4s ease' : 'none',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: config.color }}>{c.speaker}</span>
                      <span style={{ fontSize: 11, color: 'var(--color-ink-48)' }}>
                        第{c.round}轮 · {c.type === 'defend' ? '陈述' : c.type === 'challenge' ? '质疑' : c.type === 'mediate' ? '调和' : c.type === 'concede-up' ? '上调' : '下调'}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-ink)', margin: 0 }}>{c.text}</p>
                  </div>
                )
              })}
              {currentIdx === -1 && (
                <p style={{ fontSize: 13, color: 'var(--color-ink-48)', textAlign: 'center', padding: 20 }}>准备中…</p>
              )}
            </div>
            <style>{`@keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }`}</style>
          </div>
        </div>
      </div>
    </section>
  )
}

function ResultStage({ summary, debateResult, selectedDim, setSelectedDim, reset }) {
  if (!summary) return null
  return (
    <section className="page-section page-section--white">
      <div className="container--narrow">
        <h2 style={{ fontSize: 28, fontWeight: 600, textAlign: 'center', marginBottom: 6 }}>四派共识</h2>
        <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', textAlign: 'center', marginBottom: 32 }}>
          历经多轮辩论,四派在以下三个维度上达成共识
        </p>

        {/* 三个维度条 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
          {DIMENSIONS.map(dim => (
            <DimensionBar
              key={dim}
              dimension={dim}
              score={summary[dim].score}
              trend={summary[dim].trend}
              agreement={summary[dim].agreement}
              sources={summary[dim].sources}
              active={selectedDim === dim}
              onClick={() => setSelectedDim(selectedDim === dim ? null : dim)}
            />
          ))}
        </div>

        {/* 选中维度的详细解读 */}
        {selectedDim && <DimDetail dim={selectedDim} summary={summary} />}

        {/* 全部四派的详细解读 */}
        {!selectedDim && <AllEnginesView summary={summary} />}

        {/* 底部操作 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 32 }}>
          <button onClick={reset} className="btn-primary" style={{ width: '100%' }}>重新占卜</button>
          <Link to="/" className="btn-secondary" style={{ width: '100%', textAlign: 'center' }}>返回首页</Link>
        </div>
      </div>
    </section>
  )
}

function DimDetail({ dim, summary }) {
  const s = summary[dim]
  const dimLabel = DIMENSION_LABEL[dim]
  return (
    <div className="card" style={{ marginBottom: 24, border: '1px solid var(--color-primary)' }}>
      <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{dimLabel} · 综合解读</h3>
      <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.7, marginBottom: 16, whiteSpace: 'pre-line' }}>
        {s.overview}
      </p>
      <div style={{ background: 'var(--color-parchment)', borderRadius: 'var(--radius-md)', padding: 16, marginTop: 12 }}>
        <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--color-ink-muted)' }}>四派立场</h4>
        {s.sources.map(src => {
          const config = ENGINES[src.engine]
          return (
            <div key={src.engine} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: config.color, color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11,
                }}>{config.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{src.engineName}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: config.color, marginLeft: 'auto' }}>{src.score} 分</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--color-ink-muted)', lineHeight: 1.5, paddingLeft: 30, margin: 0 }}>{src.detail}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AllEnginesView({ summary }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {DIMENSIONS.map(dim => {
        const s = summary[dim]
        return (
          <div key={dim} className="card">
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{DIMENSION_LABEL[dim]} · 总览</h3>
            <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-line' }}>{s.overview}</p>
          </div>
        )
      })}
      <p style={{ fontSize: 12, color: 'var(--color-ink-48)', textAlign: 'center', marginTop: 8 }}>
        点击上方任一维度卡片查看四派详细立场
      </p>
    </div>
  )
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms))
}
