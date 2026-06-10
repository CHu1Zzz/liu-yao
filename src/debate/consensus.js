// 辩论 / 共识机制
// 让四个流派互相质疑，最终在每个维度上达成共识

import { ENGINES, ENGINE_KEYS } from '../engines'
import { DIMENSIONS, DIMENSION_LABEL, clampScore } from '../engines/schema'

// 流派的人格化发言(用于辩论动画)
const ENGINE_PERSONA = {
  bazi: {
    speaker: '八字先生',
    style: '引用四柱十神,论命理深浅',
  },
  ziwei: {
    speaker: '紫微居士',
    style: '审视十二宫星曜,言格局高低',
  },
  liuyao: {
    speaker: '六爻道长',
    style: '观卦象动变,断事态走势',
  },
  tarot: {
    speaker: '塔罗灵媒',
    style: '感应牌阵,述宇宙之音',
  },
}

const VERDICT_TONE = {
  rising: '趋吉',
  peak: '鼎盛',
  stable: '平和',
  falling: '走低',
  trough: '低谷',
}

const TREND_CN = {
  rising: '上升',
  peak: '高峰',
  stable: '平稳',
  falling: '下降',
  trough: '低谷',
}

// 数值化的差距
function scoreGap(a, b) {
  return Math.abs(a - b)
}

// 找出哪个维度上存在分歧
function findDisagreements(verdicts, threshold = 12) {
  const issues = []
  for (const dim of DIMENSIONS) {
    const scores = ENGINE_KEYS.map(k => verdicts[k].dimensions[dim].score)
    const max = Math.max(...scores)
    const min = Math.min(...scores)
    if (max - min >= threshold) {
      issues.push({ dimension: dim, max, min, gap: max - min })
    }
  }
  return issues
}

// 每个引擎对其他引擎的"质疑" / "认同"
function generateCritiques(verdicts, issues) {
  const critiques = []
  for (const issue of issues) {
    const dim = issue.dimension
    const dimLabel = DIMENSION_LABEL[dim]
    const sorted = [...ENGINE_KEYS].sort(
      (a, b) => verdicts[b].dimensions[dim].score - verdicts[a].dimensions[dim].score
    )
    const high = sorted[0]
    const low = sorted[sorted.length - 1]

    for (const key of sorted) {
      const v = verdicts[key]
      const score = v.dimensions[dim].score
      const persona = ENGINE_PERSONA[key]
      const speaker = persona.speaker

      // 高分者陈述依据
      if (key === high) {
        critiques.push({
          round: 1,
          speaker,
          engine: key,
          target: dim,
          type: 'defend',
          text: `依我之见,${dimLabel}维度分数应保持${score}分。${v.dimensions[dim].detail}`,
        })
      } else if (key === low) {
        critiques.push({
          round: 1,
          speaker,
          engine: key,
          target: dim,
          type: 'challenge',
          text: `我以为${dimLabel}不宜高估。${v.dimensions[dim].detail}应取${score}分较为稳妥。`,
        })
      } else {
        // 中间者调和
        critiques.push({
          round: 1,
          speaker,
          engine: key,
          target: dim,
          type: 'mediate',
          text: `就${dimLabel}而言,我的判断为${score}分,可作折中之见。`,
        })
      }
    }
  }
  return critiques
}

// 第二轮:各派根据质疑调整分数,生成修正版
function generateRevisions(verdicts, critiques) {
  const revised = JSON.parse(JSON.stringify(verdicts))
  const revisions = []  // 独立的第二轮发言数组,避免修改第一轮
  // 对每个有争议的维度:
  // - 高分者稍微降低(向均值靠拢)
  // - 低分者稍微提高
  // - 中间者保持
  const issues = findDisagreements(verdicts)
  for (const issue of issues) {
    const dim = issue.dimension
    const scores = ENGINE_KEYS.map(k => verdicts[k].dimensions[dim].score)
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length
    for (const key of ENGINE_KEYS) {
      const cur = verdicts[key].dimensions[dim].score
      const diff = avg - cur
      // 调整 30%
      const adjusted = cur + diff * 0.3
      revised[key].dimensions[dim].score = clampScore(adjusted)
    }
  }

  // 为每个引擎追加一个"让步陈述"
  for (const issue of issues) {
    const dim = issue.dimension
    const dimLabel = DIMENSION_LABEL[dim]
    for (const key of ENGINE_KEYS) {
      const newScore = revised[key].dimensions[dim].score
      const oldScore = verdicts[key].dimensions[dim].score
      if (Math.abs(newScore - oldScore) >= 2) {
        const persona = ENGINE_PERSONA[key]
        revisions.push({
          round: 2,
          speaker: persona.speaker,
          engine: key,
          target: dim,
          type: newScore > oldScore ? 'concede-up' : 'concede-down',
          text: `细思之,${dimLabel}分数我调整为${newScore}分(原${oldScore}分),更合中道。`,
        })
      }
    }
  }
  return { revised, critiques: revisions }
}

// 共识达成:对每个维度求加权平均
function computeConsensus(revisedVerdicts) {
  const consensus = {}
  for (const dim of DIMENSIONS) {
    let totalWeight = 0
    let totalScore = 0
    for (const key of ENGINE_KEYS) {
      const w = revisedVerdicts[key].confidence || 0.7
      totalWeight += w
      totalScore += revisedVerdicts[key].dimensions[dim].score * w
    }
    const score = clampScore(totalScore / totalWeight)

    // 趋势判断
    let trend = 'stable'
    if (score >= 78) trend = 'peak'
    else if (score >= 65) trend = 'rising'
    else if (score <= 40) trend = 'trough'
    else if (score <= 52) trend = 'falling'

    // 共识度
    const scores = ENGINE_KEYS.map(k => revisedVerdicts[k].dimensions[dim].score)
    const max = Math.max(...scores)
    const min = Math.min(...scores)
    const spread = max - min
    let agreement = 1 - Math.min(spread / 50, 1)

    // 综合建议
    const advice = buildConsensusAdvice(dim, score, trend, agreement)

    consensus[dim] = {
      score,
      trend,
      agreement,
      advice,
      sources: ENGINE_KEYS.map(k => ({
        engine: k,
        engineName: ENGINES[k].name,
        score: revisedVerdicts[k].dimensions[dim].score,
        detail: revisedVerdicts[k].dimensions[dim].detail,
      })),
    }
  }
  return consensus
}

function buildConsensusAdvice(dim, score, trend, agreement) {
  const dimLabel = DIMENSION_LABEL[dim]
  const trendCN = TREND_CN[trend] || '平稳'
  const agreeCN = agreement > 0.8 ? '高度一致' : agreement > 0.6 ? '基本一致' : '存在分歧'
  return `四派${dimLabel}共识: 综合评分${score}分,${trendCN}趋势,各派${agreeCN}。`
}

// 主函数:运行辩论
export function runDebate(initialVerdicts, options = {}) {
  const { maxRounds = 2 } = options

  // 第一轮:识别分歧 + 生成质疑
  const issues = findDisagreements(initialVerdicts)
  const critiques1 = generateCritiques(initialVerdicts, issues)

  // 第二轮:各派调整分数
  const { revised, critiques: critiques2 } = generateRevisions(initialVerdicts, critiques1)

  // 检查第二轮后是否还有分歧
  const remainingIssues = findDisagreements(revised, 8)  // 阈值降低

  // 共识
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

// 辩论结果排序(按时间)
export function sortCritiques(critiques) {
  return [...critiques].sort((a, b) => {
    if (a.round !== b.round) return a.round - b.round
    return ENGINE_KEYS.indexOf(a.engine) - ENGINE_KEYS.indexOf(b.engine)
  })
}
