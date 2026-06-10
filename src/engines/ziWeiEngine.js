// 紫微斗数引擎
// 输入：生辰 + 问题
// 输出：统一 schema

import { calcMingGong, calcShenGong, approximateLunarDay, calcZiWeiSystem, analyzePalaces, TWELVE_PALACES, ZIWEI_STARS } from '../data/ziWei'
import { hourToZhi, DI_ZHI } from '../data/baZi'
import { createDimension, clampScore } from './schema'

// 关键主星影响
const STAR_IMPACT = {
  // 紫微系: 帝座、领导、贵气
  紫微: { career: 15, love: 5, health: 8 },
  天机: { career: 10, love: -3, health: 5 },
  太阳: { career: 12, love: 8, health: 6 },
  武曲: { career: 15, love: -5, health: 3 },
  天同: { career: 5, love: 10, health: 12 },
  廉贞: { career: 8, love: 12, health: -3 },
  // 天府系
  天府: { career: 12, love: 5, health: 8 },
  太阴: { career: 8, love: 12, health: 6 },
  贪狼: { career: 8, love: 15, health: -2 },
  巨门: { career: 5, love: -5, health: -3 },
  天相: { career: 10, love: 5, health: 5 },
  天梁: { career: 8, love: 0, health: 18 },
  // 煞星
  七杀: { career: 12, love: -8, health: -5 },
  破军: { career: 8, love: -3, health: -3 },
}

// 各宫位对三维度的重要性权重
const PALACE_WEIGHT = {
  career: { 官禄宫: 0.45, 命宫: 0.25, 财帛宫: 0.2, 福德宫: 0.1 },
  love: { 夫妻宫: 0.45, 命宫: 0.2, 福德宫: 0.2, 父母宫: 0.15 },
  health: { 疾厄宫: 0.45, 命宫: 0.25, 福德宫: 0.2, 田宅宫: 0.1 },
}

export function runZiWeiEngine({ birth, question }) {
  const { year, month, day, hour } = birth
  const hourZhi = hourToZhi(hour)
  const hourZhiIdx = DI_ZHI.indexOf(hourZhi)
  const lunarDay = approximateLunarDay(year, month, day)
  const mingGong = calcMingGong(month, hourZhiIdx)
  const shenGong = calcShenGong(month, hourZhiIdx)
  const ziweiPositions = calcZiWeiSystem(lunarDay, hourZhiIdx)
  const palaces = analyzePalaces(ziweiPositions, mingGong)

  // === 计算三大维度分数 ===
  // 基础分 50，加上每个宫位中主星的影响
  function calcDimension(dim) {
    let score = 50
    let detail = ''
    let keyPalace = ''
    let keyStars = []
    const weights = PALACE_WEIGHT[dim]
    for (const [palaceName, weight] of Object.entries(weights)) {
      const palace = palaces[palaceName]
      if (!palace) continue
      let palaceScore = 50
      let palaceStars = []
      for (const star of palace.stars) {
        const impact = STAR_IMPACT[star] || { career: 0, love: 0, health: 0 }
        palaceScore += impact[dim] || 0
        palaceStars.push(star)
      }
      score += (palaceScore - 50) * weight
      if (weight >= 0.2) {
        keyPalace = palaceName
        keyStars = palaceStars
      }
    }
    return { score: clampScore(score), keyPalace, keyStars, palaces }
  }

  const career = calcDimension('career')
  const love = calcDimension('love')
  const health = calcDimension('health')

  // === 推理文本 ===
  const careerDetail = buildCareerDetail(career, palaces)
  const loveDetail = buildLoveDetail(love, palaces)
  const healthDetail = buildHealthDetail(health, palaces)

  const dimensions = {
    career: createDimension(
      career.score,
      career.score >= 70 ? 'peak' : career.score <= 50 ? 'falling' : 'stable',
      careerDetail,
      buildAdvice('事业', career.score),
    ),
    love: createDimension(
      love.score,
      love.score >= 70 ? 'rising' : love.score <= 50 ? 'falling' : 'stable',
      loveDetail,
      buildAdvice('爱情', love.score),
    ),
    health: createDimension(
      health.score,
      health.score >= 70 ? 'peak' : health.score <= 50 ? 'trough' : 'stable',
      healthDetail,
      buildAdvice('健康', health.score),
    ),
  }

  return {
    engine: 'ziwei',
    engineName: '紫微斗数',
    dimensions,
    confidence: 0.75,
    reasoning: [
      `命宫落于${mingGong},身宫落于${shenGong}`,
      `紫微星位于${ziweiPositions.紫微}宫,主${ZIWEI_STARS.紫微.desc}`,
      `官禄宫主星:${palaces.官禄宫.stars.join('、') || '无主星'}`,
      `夫妻宫主星:${palaces.夫妻宫.stars.join('、') || '无主星'}`,
      `疾厄宫主星:${palaces.疾厄宫.stars.join('、') || '无主星'}`,
    ],
    meta: {
      mingGong,
      shenGong,
      palaces,
      ziweiPositions,
      lunarDay,
    },
  }
}

function buildCareerDetail(career, palaces) {
  const stars = palaces.官禄宫.stars
  if (stars.length === 0) {
    return '官禄宫无主星坐守,事业需依靠自身努力逐步积累,前期可能进展较缓。'
  }
  const starInfo = stars.map(s => `${s}(${ZIWEI_STARS[s]?.desc || ''})`).join('、')
  if (career.score >= 75) {
    return `官禄宫有${starInfo}吉星入驻,事业发展有龙头之象,易获领导赏识,事业运强。`
  } else if (career.score >= 60) {
    return `官禄宫得${starInfo}等星拱照,事业稳步上升,有贵人扶持,宜稳中求进。`
  } else if (career.score >= 45) {
    return `官禄宫有${starInfo}星,事业有起伏,需要主动把握机会。`
  } else {
    return `官禄宫有${starInfo}等星带煞,事业发展可能遇阻,需耐心应对。`
  }
}

function buildLoveDetail(love, palaces) {
  const stars = palaces.夫妻宫.stars
  if (stars.length === 0) {
    return '夫妻宫无主星,感情需靠缘分牵引,不强求,自然发展。'
  }
  const starInfo = stars.map(s => `${s}(${ZIWEI_STARS[s]?.desc || ''})`).join('、')
  if (love.score >= 75) {
    return `夫妻宫有${starInfo}桃花入驻,异性缘佳,感情运旺盛,有相遇良缘之象。`
  } else if (love.score >= 60) {
    return `夫妻宫得${starInfo}拱照,感情较稳定,宜珍惜眼前人。`
  } else if (love.score >= 45) {
    return `夫妻宫有${starInfo},感情有波折,需要双方共同经营。`
  } else {
    return `夫妻宫有${starInfo}带煞,感情上需谨慎,避免冲动决定。`
  }
}

function buildHealthDetail(health, palaces) {
  const stars = palaces.疾厄宫.stars
  if (stars.length === 0) {
    return '疾厄宫无主星,健康状态整体平稳,需注意日常保养。'
  }
  const starInfo = stars.map(s => `${s}(${ZIWEI_STARS[s]?.desc || ''})`).join('、')
  if (health.score >= 75) {
    return `疾厄宫有${starInfo}主星,身体素质较好,精力充沛,长寿之象。`
  } else if (health.score >= 60) {
    return `疾厄宫得${starInfo}拱护,健康整体良好,小毛病少。`
  } else if (health.score >= 45) {
    return `疾厄宫有${starInfo},健康需关注,建议定期体检。`
  } else {
    return `疾厄宫有${starInfo}带煞,需特别注意健康,提防慢性问题。`
  }
}

function buildAdvice(dimension, score) {
  if (score >= 75) return `${dimension}运势佳,宜主动把握机会,顺势而上。`
  if (score >= 60) return `${dimension}运势平稳,可稳中求进,顺势而为。`
  if (score >= 45) return `${dimension}需多用心经营,建议广结善缘,稳健行事。`
  return `${dimension}暂处低势,宜守不宜攻,修心养性,静待时机。`
}
