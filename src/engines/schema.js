// 统一输出 schema：所有流派都必须产出这种结构
// 便于辩论层和 UI 消费

// 三大维度：事业、爱情、健康
export const DIMENSIONS = ['career', 'love', 'health']

// 维度中文显示
export const DIMENSION_LABEL = {
  career: '事业',
  love: '爱情',
  health: '健康',
}

// 趋势类型
export const TREND = {
  rising: '上升',
  peak: '高峰',
  stable: '平稳',
  falling: '下降',
  trough: '低谷',
}

// 五行
export const WU_XING = ['金', '木', '水', '火', '土']

// 五行相生
export const WU_XING_SHENG = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' }
// 五行相克
export const WU_XING_KE = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' }

// 创建一个标准化的输出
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

// 创建一个维度的标准结构
export function createDimension(score, trend, detail, advice) {
  return { score, trend, detail, advice }
}

// 在 [0, 100] 区间内限制分数
export function clampScore(s) {
  return Math.max(0, Math.min(100, Math.round(s)))
}

// 文本趋势 → 趋势 id
export function trendFromText(text) {
  if (text.includes('升') || text.includes('旺') || text.includes('吉')) return 'rising'
  if (text.includes('高峰') || text.includes('极') || text.includes('盛')) return 'peak'
  if (text.includes('降') || text.includes('衰') || text.includes('凶')) return 'falling'
  if (text.includes('低') || text.includes('困') || text.includes('阻')) return 'trough'
  return 'stable'
}
