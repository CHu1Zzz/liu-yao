import { runAllEngines } from '../engines'
import { runDebate } from '../debate/consensus'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'

export function generateFinalSummary(consensus) {
  const summary = {}
  for (const dim of DIMENSIONS) {
    const c = consensus[dim]
    const sources = c.sources
    const sourceDescriptions = sources.map(s =>
      `${s.engineName}: ${s.score}/100`
    ).join('; ')

    summary[dim] = {
      ...c,
      sources,
      sourceDescriptions,
      title: `${DIMENSION_LABEL[dim]} synthesis`,
      overview: `${c.advice} The score is a comparative signal, not a promise of events.`,
    }
  }
  return summary
}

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

export function orchestrate(input) {
  const normalized = normalizeInput(input)
  const { birth, question } = normalized

  const initialVerdicts = runAllEngines({ birth, question })
  const debate = runDebate(initialVerdicts)
  const summary = generateFinalSummary(debate.consensus)

  return {
    input: normalized,
    initialVerdicts,
    debate,
    summary,
    generatedAt: new Date().toISOString(),
  }
}

export function* orchestrateSteps(input) {
  const normalized = normalizeInput(input)
  const { birth, question } = normalized

  yield { stage: 'input', data: normalized }

  const initialVerdicts = {}
  const engines = ['bazi', 'ziwei', 'liuyao', 'tarot']
  for (const key of engines) {
    initialVerdicts[key] = yield { stage: 'engine', engine: key }
  }

  yield { stage: 'debate-start', data: initialVerdicts }
  const debate = runDebate(initialVerdicts)
  for (const critique of debate.critiques) {
    yield { stage: 'critique', data: critique }
  }
  yield { stage: 'debate-end', data: debate }

  const summary = generateFinalSummary(debate.consensus)
  yield { stage: 'consensus', data: { consensus: debate.consensus, summary } }

  return {
    input: normalized,
    initialVerdicts,
    debate,
    summary,
  }
}
