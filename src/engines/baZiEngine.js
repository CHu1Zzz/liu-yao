// 八字命理引擎
// 输入：生辰 + 问题
// 输出：统一 schema

import { getFourPillars, getDayMasterStrength, getYongShen, GAN_WU_XING, ZHI_WU_XING, DI_ZHI } from '../data/baZi'
import { createDimension, clampScore, trendFromText } from './schema'

// 八字核心思路：
// - 日主代表命主
// - 用神代表所喜所忌
// - 财星(男) / 官杀(女) 代表事业与权力
// - 官杀(男) / 财星(女) + 桃花 代表感情
// - 印星(生日) 与比劫 代表健康与精气

const WU_XING_LIST = ['金', '木', '水', '火', '土']

// 给定八字与问题，产出对各维度的评价
export function analyzeBaZi(pillars, question) {
  const dayGan = pillars.day.gan
  const dayWx = GAN_WU_XING[dayGan]
  const strength = getDayMasterStrength(pillars)
  const yongShen = getYongShen(strength, dayWx)
  const q = (question || '').toLowerCase()

  // === 事业：看官杀、印星 ===
  // 身旺喜官杀：事业佳；身弱见官杀：压力大
  // 食伤生财：通过才能创造财富
  let careerScore = 60
  let careerDetail = ''
  let careerAdvice = ''
  if (strength >= 65) {
    careerScore += 18
    careerDetail = '日主身旺，能担财官，事业上有担当力、决策力。'
    careerAdvice = '宜主动争取机会，可承担更重要职责。'
  } else if (strength <= 35) {
    careerScore -= 8
    careerDetail = '日主偏弱，承担过重责任时易感到吃力。'
    careerAdvice = '宜借力使力，寻找合作伙伴与支持者。'
  } else {
    careerDetail = '日主中和，事业有平稳上升空间。'
    careerAdvice = '稳扎稳打，可考虑在擅长领域深耕。'
  }

  // 调候与五行流通
  const monthZhi = pillars.month.zhi
  const monthWx = ZHI_WU_XING[monthZhi]
  if (monthWx === dayWx || isSheng(monthWx, dayWx)) {
    careerScore += 8
    careerDetail += '月令生扶日主，事业发展有天时之利。'
  }

  // === 爱情：看财星(男) 或 官杀(女)，再综合日支与桃花 ===
  // 男命以财星为妻星，女命以官杀为夫星
  const isFemale = isLikelyFemale(dayGan, pillars, q)  // 简化判断
  let loveScore = 55
  let loveDetail = ''
  let loveAdvice = ''
  if (isFemale) {
    // 女命：看官杀(夫星)
    if (strength >= 60) {
      loveScore += 15
      loveDetail = '日主旺而能任官杀，姻缘中能得助益，感情运势较佳。'
      loveAdvice = '择偶时注重精神共鸣，可选择稳重可靠的伴侣。'
    } else {
      loveScore -= 5
      loveDetail = '日主偏弱，感情中易受对方影响，宜建立自我边界。'
      loveAdvice = '可先稳固自我内核，再考虑进入亲密关系。'
    }
  } else {
    // 男命：看财星
    if (strength >= 60) {
      loveScore += 10
      loveDetail = '身旺能任财星，情感上具有主动与吸引的能力。'
      loveAdvice = '主动表达的同时注意给对方空间。'
    } else {
      loveScore -= 8
      loveDetail = '身弱财星过旺易有压力感，感情进展可能较缓。'
      loveAdvice = '宜培养共同成长的关系，慎选财务牵连。'
    }
  }

  // 桃花星(子午卯酉)
  const tianGan = [pillars.year.gan, pillars.month.gan, pillars.day.gan, pillars.hour.gan]
  const diZhi = [pillars.year.zhi, pillars.month.zhi, pillars.day.zhi, pillars.hour.zhi]
  const peachBlossom = ['子', '午', '卯', '酉']
  const hasPeach = diZhi.some(z => peachBlossom.includes(z))
  if (hasPeach) loveScore += 6

  // === 健康：看五行平衡与日主旺衰 ===
  let healthScore = 65
  let healthDetail = ''
  let healthAdvice = ''
  if (strength >= 70) {
    healthScore += 8
    healthDetail = '日主偏旺，气血充沛，精力较为旺盛。'
    healthAdvice = '注意控制情绪，避免过刚易折。'
  } else if (strength <= 30) {
    healthScore -= 12
    healthDetail = '日主偏弱，气血运行不够充盈，需注意养生。'
    healthAdvice = '规律作息，适当进补，避免过劳。'
  } else {
    healthDetail = '日主中和，身体状态整体平稳。'
    healthAdvice = '保持良好生活习惯即可。'
  }

  // 五行缺失或过旺
  const wxCount = countWuXing(pillars)
  const missing = WU_XING_LIST.filter(w => wxCount[w] === 0)
  if (missing.length > 0) {
    healthScore -= missing.length * 3
    healthDetail += `五行缺${missing.join('、')},对应脏腑功能可能偏弱。`
  }

  // === 综合产出 ===
  const dimensions = {
    career: createDimension(
      clampScore(careerScore),
      careerScore >= 70 ? 'rising' : careerScore <= 50 ? 'falling' : 'stable',
      careerDetail,
      careerAdvice,
    ),
    love: createDimension(
      clampScore(loveScore),
      loveScore >= 70 ? 'rising' : loveScore <= 50 ? 'falling' : 'stable',
      loveDetail,
      loveAdvice,
    ),
    health: createDimension(
      clampScore(healthScore),
      healthScore >= 70 ? 'peak' : healthScore <= 50 ? 'trough' : 'stable',
      healthDetail,
      healthAdvice,
    ),
  }

  return {
    engine: 'bazi',
    engineName: '八字命理',
    dimensions,
    confidence: 0.78,
    reasoning: [
      `日主为${dayGan}(${dayWx}),生于${pillars.month.zhi}月`,
      `日主旺衰指数:${strength}分,${yongShen.desc}`,
      `用神为${yongShen.name},喜${yongShen.wuXing}之气`,
      `根据用神推断事业、感情、健康三个维度的吉凶趋势`,
    ],
    meta: {
      pillars,
      dayGan,
      dayMaster: `${dayGan}${GAN_WU_XING[dayGan]}`,
      strength,
      yongShen: yongShen.name,
      isFemale,
    },
  }
}

function isSheng(from, to) {
  const m = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' }
  return m[from] === to
}

// 简化的性别判断：实际应由用户提供
// 这里根据问题关键词和日干奇偶作为占位
function isLikelyFemale(dayGan, pillars, question) {
  if (question.includes('女') || question.includes('她')) return true
  if (question.includes('男') || question.includes('他')) return false
  return null  // 未知
}

function countWuXing(pillars) {
  const c = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 }
  const allGan = [pillars.year.gan, pillars.month.gan, pillars.day.gan, pillars.hour.gan]
  const allZhi = [pillars.year.zhi, pillars.month.zhi, pillars.day.zhi, pillars.hour.zhi]
  for (const g of allGan) c[GAN_WU_XING[g]]++
  for (const z of allZhi) c[ZHI_WU_XING[z]]++
  return c
}

// 主入口
export function runBaZiEngine({ birth, question }) {
  const { year, month, day, hour } = birth
  const pillars = getFourPillars(year, month, day, hour)
  return analyzeBaZi(pillars, question)
}
