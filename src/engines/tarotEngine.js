// 塔罗牌引擎
// 输入：问题
// 输出：统一 schema

import { drawThreeCards, getCardImpact } from '../data/tarot'
import { createDimension, clampScore } from './schema'

export function runTarotEngine({ birth, question }) {
  // 抽取 3 张牌
  const draw = drawThreeCards()

  // 累计各维度影响(过去权重 0.2, 现在 0.5, 未来 0.3)
  const weights = [0.2, 0.5, 0.3]
  const total = { career: 0, love: 0, health: 0 }
  for (let i = 0; i < 3; i++) {
    const impact = getCardImpact(draw[i], draw[i].reversed)
    total.career += impact.career * weights[i]
    total.love += impact.love * weights[i]
    total.health += impact.health * weights[i]
  }

  // 基础分 60,加上影响
  const baseScore = 60
  const careerScore = clampScore(baseScore + total.career)
  const loveScore = clampScore(baseScore + total.love)
  const healthScore = clampScore(baseScore + total.health)

  // === 详情文本 ===
  const cardNames = draw.map(c => `${c.name}${c.reversed ? '(逆位)' : ''}`).join('、')
  const reversedCount = draw.filter(c => c.reversed).length

  const careerDetail = `牌阵为${cardNames}。${describeCareerFlow(draw)}`
  const loveDetail = `牌阵为${cardNames}。${describeLoveFlow(draw)}`
  const healthDetail = `牌阵为${cardNames}。${describeHealthFlow(draw)}`

  const dimensions = {
    career: createDimension(
      careerScore,
      careerScore >= 70 ? 'rising' : careerScore <= 50 ? 'falling' : 'stable',
      careerDetail,
      buildTarotAdvice('事业', careerScore, draw),
    ),
    love: createDimension(
      loveScore,
      loveScore >= 70 ? 'rising' : loveScore <= 50 ? 'falling' : 'stable',
      loveDetail,
      buildTarotAdvice('爱情', loveScore, draw),
    ),
    health: createDimension(
      healthScore,
      healthScore >= 70 ? 'peak' : healthScore <= 50 ? 'trough' : 'stable',
      healthDetail,
      buildTarotAdvice('健康', healthScore, draw),
    ),
  }

  return {
    engine: 'tarot',
    engineName: '塔罗牌',
    dimensions,
    confidence: 0.7,
    reasoning: [
      `抽取三张牌: ${draw.map((c, i) => `${c.position}位 - ${c.name}${c.reversed ? '(逆位)' : ''}`).join('; ')}`,
      `逆位数量: ${reversedCount}/3`,
      `事业维度综合分数: ${careerScore}分`,
      `爱情维度综合分数: ${loveScore}分`,
      `健康维度综合分数: ${healthScore}分`,
    ],
    meta: {
      draw,
      reversedCount,
    },
  }
}

function describeCareerFlow(draw) {
  const careerStars = draw.filter(c =>
    ['皇帝', '魔术师', '战车', '正义', '太阳', '世界'].includes(c.name) ||
    (c.suit === 'wands') ||
    (c.suit === 'pentacles' && (c.number || 0) <= 4)
  )
  if (careerStars.length === 0) {
    return '事业线无明显大牌主导,需依靠自身积累。'
  }
  const names = careerStars.map(c => c.name).join('、')
  return `事业线受${names}影响,显示${careerStars.length >= 2 ? '事业变动较为明显' : '事业方向相对稳定'}。`
}

function describeLoveFlow(draw) {
  const loveStars = draw.filter(c =>
    ['恋人', '皇后', '星星', '太阳', '圣杯'].some(s => c.name.includes(s)) ||
    c.suit === 'cups'
  )
  if (loveStars.length === 0) {
    return '感情线较为平淡,需要主动经营。'
  }
  const names = loveStars.map(c => c.name).join('、')
  return `感情线受${names}等牌影响,显示${loveStars.some(c => c.reversed) ? '有情感波动' : '感情相对顺遂'}。`
}

function describeHealthFlow(draw) {
  const healthStars = draw.filter(c =>
    ['力量', '太阳', '星星', '世界', '节制'].some(s => c.name.includes(s)) ||
    c.suit === 'pentacles'
  )
  if (healthStars.length === 0) {
    return '健康线平稳,需保持日常作息。'
  }
  const names = healthStars.map(c => c.name).join('、')
  return `健康线受${names}等牌影响,${healthStars.length >= 2 ? '身心状态有提升空间' : '整体状态良好'}。`
}

function buildTarotAdvice(dimension, score, draw) {
  const future = draw[2]
  if (score >= 75) return `${dimension}运势亨通,${future.name}显示未来仍有上升空间,可顺势而为。`
  if (score >= 60) return `${dimension}整体平稳,${future.name}提示需保持专注,稳中求进。`
  if (score >= 45) return `${dimension}有波折,${future.name}提醒调整心态,谨慎行动。`
  return `${dimension}暂处低势,${future.name}提示需深自省,放慢节奏。`
}
