import { ENGINES, ENGINE_KEYS } from '../engines'
import { DIMENSIONS, DIMENSION_LABEL, clampScore } from '../engines/schema'
import { debatePosition } from '../content/reportLanguage'

const ENGINE_PERSONA = {
  bazi: 'The BaZi Analyst',
  ziwei: 'The Zi Wei Cartographer',
  liuyao: 'The Liu Yao Reader',
  tarot: 'The Tarot Interpreter',
}

function findDisagreements(verdicts, threshold = 12) {
  const issues = []
  for (const dimension of DIMENSIONS) {
    const scores = ENGINE_KEYS.map(key => verdicts[key].dimensions[dimension].score)
    const max = Math.max(...scores)
    const min = Math.min(...scores)
    if (max - min >= threshold) {
      issues.push({ dimension, max, min, gap: max - min })
    }
  }
  return issues
}

function generateCritiques(verdicts, issues) {
  const critiques = []
  for (const issue of issues) {
    const dimension = issue.dimension
    const sorted = [...ENGINE_KEYS].sort(
      (a, b) => verdicts[b].dimensions[dimension].score - verdicts[a].dimensions[dimension].score
    )
    const high = sorted[0]
    const low = sorted[sorted.length - 1]

    for (const key of sorted) {
      const type = key === high ? 'position' : key === low ? 'challenge' : 'context'
      critiques.push({
        round: 1,
        speaker: ENGINE_PERSONA[key],
        engine: key,
        target: dimension,
        type,
        text: debatePosition(key, dimension, verdicts[key], type === 'challenge' ? 'challenge' : 'position'),
      })
    }
  }
  return critiques
}

function generateRevisions(verdicts) {
  const revised = JSON.parse(JSON.stringify(verdicts))
  const revisions = []
  const issues = findDisagreements(verdicts)

  for (const issue of issues) {
    const dimension = issue.dimension
    const scores = ENGINE_KEYS.map(key => verdicts[key].dimensions[dimension].score)
    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length

    for (const key of ENGINE_KEYS) {
      const current = verdicts[key].dimensions[dimension].score
      revised[key].dimensions[dimension].score = clampScore(current + (average - current) * 0.3)
    }
  }

  for (const issue of issues) {
    for (const key of ENGINE_KEYS) {
      const oldScore = verdicts[key].dimensions[issue.dimension].score
      const newScore = revised[key].dimensions[issue.dimension].score
      if (Math.abs(newScore - oldScore) >= 2) {
        revisions.push({
          round: 2,
          speaker: ENGINE_PERSONA[key],
          engine: key,
          target: issue.dimension,
          type: newScore > oldScore ? 'reframe-up' : 'reframe-down',
          text: `${debatePosition(key, issue.dimension, verdicts[key], 'revision')} Its estimate moves from ${oldScore} to ${newScore}; the underlying lens remains visible.`,
        })
      }
    }
  }

  return { revised, critiques: revisions }
}

function computeConsensus(revisedVerdicts) {
  const consensus = {}
  for (const dimension of DIMENSIONS) {
    let totalWeight = 0
    let totalScore = 0
    for (const key of ENGINE_KEYS) {
      const weight = revisedVerdicts[key].confidence || 0.7
      totalWeight += weight
      totalScore += revisedVerdicts[key].dimensions[dimension].score * weight
    }
    const score = clampScore(totalScore / totalWeight)
    let trend = 'stable'
    if (score >= 78) trend = 'peak'
    else if (score >= 65) trend = 'rising'
    else if (score <= 40) trend = 'trough'
    else if (score <= 52) trend = 'falling'

    const scores = ENGINE_KEYS.map(key => revisedVerdicts[key].dimensions[dimension].score)
    const spread = Math.max(...scores) - Math.min(...scores)
    const agreement = 1 - Math.min(spread / 50, 1)

    consensus[dimension] = {
      score,
      trend,
      agreement,
      advice: buildConsensusAdvice(dimension, score, agreement),
      sources: ENGINE_KEYS.map(key => ({
        engine: key,
        engineName: ENGINES[key].name,
        score: revisedVerdicts[key].dimensions[dimension].score,
      })),
    }
  }
  return consensus
}

function buildConsensusAdvice(dimension, score, agreement) {
  const alignment = agreement > 0.8 ? 'closely aligned' : agreement > 0.6 ? 'broadly aligned' : 'meaningfully divided'
  return `${DIMENSION_LABEL[dimension]} settles at ${score}/100, with the four traditions ${alignment}.`
}

export function runDebate(initialVerdicts, options = {}) {
  const { maxRounds = 2 } = options
  const issues = findDisagreements(initialVerdicts)
  const critiques1 = generateCritiques(initialVerdicts, issues)
  const { revised, critiques: critiques2 } = generateRevisions(initialVerdicts)
  const remainingIssues = findDisagreements(revised, 8)
  const consensus = computeConsensus(revised)

  return {
    initialVerdicts,
    revisedVerdicts: revised,
    issues,
    remainingIssues,
    critiques: [...critiques1, ...critiques2],
    consensus,
    rounds: maxRounds,
  }
}

export function sortCritiques(critiques) {
  return [...critiques].sort((a, b) => {
    if (a.round !== b.round) return a.round - b.round
    return ENGINE_KEYS.indexOf(a.engine) - ENGINE_KEYS.indexOf(b.engine)
  })
}
