// 主协调器
// 1. 调用所有引擎
// 2. 触发辩论
// 3. 产出最终的多维度结果

import { runAllEngines } from '../engines'
import { runDebate } from '../debate/consensus'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'

// 综合分析:为每个维度生成最终描述和建议
export function generateFinalSummary(consensus) {
  const summary = {}
  for (const dim of DIMENSIONS) {
    const c = consensus[dim]
    const sources = c.sources
    // 列出每个流派的判断
    const sourceDescriptions = sources.map(s =>
      `${s.engineName}: ${s.score}分 - ${truncate(s.detail, 30)}`
    ).join('; ')

    summary[dim] = {
      ...c,
      sources,
      sourceDescriptions,
      title: `${DIMENSION_LABEL[dim]}综合解读`,
      overview: `${c.advice}\n\n各派观点:\n${sourceDescriptions}`,
    }
  }
  return summary
}

function truncate(s, n) {
  if (!s) return ''
  return s.length > n ? s.slice(0, n) + '…' : s
}

// 用户输入标准化
export function normalizeInput({ name, gender, birthYear, birthMonth, birthDay, birthHour, question }) {
  return {
    profile: { name, gender },
    birth: {
      year: parseInt(birthYear, 10),
      month: parseInt(birthMonth, 10),
      day: parseInt(birthDay, 10),
      hour: parseInt(birthHour, 10),
    },
    question: question || '',
  }
}

// 主入口:用户输入 → 调用所有引擎 → 辩论 → 共识 → 最终结果
export function orchestrate(input) {
  const normalized = normalizeInput(input)
  const { birth, question } = normalized

  // 1. 所有引擎并行运行
  const initialVerdicts = runAllEngines({ birth, question })

  // 2. 辩论
  const debate = runDebate(initialVerdicts)

  // 3. 综合摘要
  const summary = generateFinalSummary(debate.consensus)

  return {
    input: normalized,
    initialVerdicts,
    debate,
    summary,
    generatedAt: new Date().toISOString(),
  }
}

// 分步式 API:逐步产出,便于动画展示
export function* orchestrateSteps(input) {
  const normalized = normalizeInput(input)
  const { birth, question } = normalized

  yield { stage: 'input', data: normalized }

  // 各引擎依次产出
  const initialVerdicts = {}
  const engines = ['bazi', 'ziwei', 'liuyao', 'tarot']
  for (const key of engines) {
    initialVerdicts[key] = yield { stage: 'engine', engine: key }
  }

  // 辩论
  yield { stage: 'debate-start', data: initialVerdicts }
  const debate = runDebate(initialVerdicts)
  for (const critique of debate.critiques) {
    yield { stage: 'critique', data: critique }
  }
  yield { stage: 'debate-end', data: debate }

  // 共识
  const summary = generateFinalSummary(debate.consensus)
  yield { stage: 'consensus', data: { consensus: debate.consensus, summary } }

  return {
    input: normalized,
    initialVerdicts,
    debate,
    summary,
  }
}
