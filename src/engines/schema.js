// Shared output schema consumed by every tradition and the report layer.
export const DIMENSIONS = ['career', 'love', 'health']

export const DIMENSION_LABEL = {
  career: 'Path & Purpose',
  love: 'Love & Connection',
  health: 'Rhythm & Wellbeing',
}

export const TREND = {
  rising: 'Opening',
  peak: 'Strong',
  stable: 'Steady',
  falling: 'Narrowing',
  trough: 'Restorative',
}

// 五行
export const WU_XING = ['金', '木', '水', '火', '土']

// 五行相生
export const WU_XING_SHENG = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' }
// 五行相克
export const WU_XING_KE = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' }

export function createVerdict({ engine, engineName, score, trend, detail, advice, reasoning, confidence, meta }) {
  return {
    engine,
    engineName,
    dimensions: {
      career: { score, trend, detail, advice },
      love: { score, trend, detail, advice },
      health: { score, trend, detail, advice },
    },
    confidence,
    reasoning,
    meta,
  }
}

export function createDimension(score, trend, detail, advice) {
  return { score, trend, detail, advice }
}

export function clampScore(s) {
  return Math.max(0, Math.min(100, Math.round(s)))
}

export function trendFromText(text) {
  if (text.includes('升') || text.includes('旺') || text.includes('吉')) return 'rising'
  if (text.includes('高峰') || text.includes('极') || text.includes('盛')) return 'peak'
  if (text.includes('降') || text.includes('衰') || text.includes('凶')) return 'falling'
  if (text.includes('低') || text.includes('困') || text.includes('阻')) return 'trough'
  return 'stable'
}
