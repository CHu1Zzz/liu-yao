// 六爻引擎 - 重构为统一接口
// 复用原有 divination.js,加上统一 schema 输出

import { coinToss, randomCast, timeCast, analyzeHexagram, yaoValuesToHexagram } from '../utils/divination'
import { createDimension, clampScore, trendFromText } from './schema'
import { hexagrams } from '../data/hexagrams'

// 卦象对各维度的影响 (根据 status 字段)
const HEX_STATUS_IMPACT = {
  吉: { career: 12, love: 8, health: 5 },
  平: { career: 0, love: 0, health: 0 },
  凶: { career: -10, love: -8, health: -10 },
}

// 八卦的五行对三维度影响
const BAGUA_WUXING = {
  乾: '金', 兑: '金',
  离: '火', 震: '木',
  巽: '木', 坎: '水',
  艮: '土', 坤: '土',
}

// 上卦+下卦+用神 → 各维度
function analyzeFromHexagram(hex, analysis) {
  const upperHex = hexagrams[hex.upperGua]
  const lowerHex = hexagrams[hex.lowerGua]
  const yongShen = analysis.yongShen?.name || '妻财'

  if (!upperHex || !lowerHex) {
    return {
      career: createDimension(60, 'stable', '卦象数据缺失,无法深入分析', '谨慎从事,听从直觉'),
      love: createDimension(60, 'stable', '卦象数据缺失', '保持开放心态'),
      health: createDimension(60, 'stable', '卦象数据缺失', '规律作息'),
    }
  }

  // 基础分
  const upperImpact = HEX_STATUS_IMPACT[upperHex.status] || HEX_STATUS_IMPACT.平
  const lowerImpact = HEX_STATUS_IMPACT[lowerHex.status] || HEX_STATUS_IMPACT.平

  // 用神对各维度的影响(简版)
  const yongShenMap = {
    官鬼: { career: 15, love: -3, health: -5 },  // 事业+、健康-
    父母: { career: 8, love: 0, health: 3 },     // 事业+、保护
    兄弟: { career: 0, love: -5, health: 0 },    // 感情-
    妻财: { career: 10, love: 12, health: 0 },    // 事业+、感情+
    子孙: { career: -3, love: 5, health: 12 },    // 健康+、感情+
  }
  const ysImpact = yongShenMap[yongShen] || yongShenMap['妻财']

  const baseScore = 60
  // 上下卦平均状态
  const avgStatus = {
    career: (upperImpact.career + lowerImpact.career) / 2,
    love: (upperImpact.love + lowerImpact.love) / 2,
    health: (upperImpact.health + lowerImpact.health) / 2,
  }

  return {
    career: createDimension(
      clampScore(baseScore + avgStatus.career + ysImpact.career),
      trendFromText(upperHex.status + lowerHex.status),
      `上卦${hex.upperGua}(${upperHex.status})、下卦${hex.lowerGua}(${lowerHex.status}),用神为${yongShen}。${upperHex.guaCi}`,
      buildYaoAdvice('事业', upperHex, yongShen),
    ),
    love: createDimension(
      clampScore(baseScore + avgStatus.love + ysImpact.love),
      trendFromText(upperHex.status + lowerHex.status),
      `感情线受用神${yongShen}主导,${upperHex.guaCiFull || upperHex.guaCi}`,
      buildYaoAdvice('爱情', upperHex, yongShen),
    ),
    health: createDimension(
      clampScore(baseScore + avgStatus.health + ysImpact.health),
      trendFromText(upperHex.status + lowerHex.status),
      `健康线受${hex.upperGua}${hex.lowerGua}组合影响,${lowerHex.guaCi}`,
      buildYaoAdvice('健康', upperHex, yongShen),
    ),
  }
}

function buildYaoAdvice(dimension, hex, yongShen) {
  if (hex.status === '吉') return `${dimension}大吉,把握时机,顺势而动。`
  if (hex.status === '平') return `${dimension}平稳,需用神${yongShen}扶助,主动经营。`
  return `${dimension}有险,需谨慎,守为上策。`
}

export function runLiuYaoEngine({ birth, question, method = 'random' }) {
  let yaoValues, hex, ganZhiDay, analysis

  if (method === 'coin') {
    // 硬币起卦(用户在前端提供)
    yaoValues = randomCast()  // 默认用随机
    hex = yaoValuesToHexagram(yaoValues)
  } else if (method === 'time' && birth) {
    const { year, month, day, hour } = birth
    hex = timeCast(year, month, day, hour)
  } else {
    yaoValues = randomCast()
    hex = yaoValuesToHexagram(yaoValues)
  }

  // 简化:用今日干支
  const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
  const baseYear = 2000
  const dayCount = Math.floor((Date.now() - new Date(baseYear, 0, 1)) / (1000 * 60 * 60 * 24))
  ganZhiDay = {
    gan: tianGan[((dayCount + 6) % 10 + 10) % 10],
    zhi: diZhi[(dayCount % 12 + 12) % 12],
  }

  analysis = analyzeHexagram(hex, ganZhiDay, question, yaoValues)
  const dimensions = analyzeFromHexagram(hex, analysis)

  return {
    engine: 'liuyao',
    engineName: '六爻占卜',
    dimensions,
    confidence: 0.72,
    reasoning: [
      `起卦得 ${hex.upperGua}上${hex.lowerGua}下`,
      `第${hex.dongYao}爻动`,
      `用神选取: ${analysis.yongShen?.name || '妻财'}`,
      `卦辞: ${analysis.hexagramName}`,
    ],
    meta: {
      hex,
      analysis,
      ganZhiDay,
      yaoValues,
    },
  }
}
