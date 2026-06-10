// 八字(四柱)基础数据

// 天干
export const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']

// 地支
export const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

// 天干五行
export const GAN_WU_XING = {
  甲: '木', 乙: '木',
  丙: '火', 丁: '火',
  戊: '土', 己: '土',
  庚: '金', 辛: '金',
  壬: '水', 癸: '水',
}

// 地支五行
export const ZHI_WU_XING = {
  子: '水', 亥: '水',
  寅: '木', 卯: '木',
  巳: '火', 午: '火',
  申: '金', 酉: '金',
  辰: '土', 戌: '土', 丑: '土', 未: '土',
}

// 地支藏干(主气)
export const ZHI_CANG_GAN = {
  子: '癸',
  丑: '己',
  寅: '甲',
  卯: '乙',
  辰: '戊',
  巳: '丙',
  午: '丁',
  未: '己',
  申: '庚',
  酉: '辛',
  戌: '戊',
  亥: '壬',
}

// 地支藏干(完整)
export const ZHI_CANG_GAN_FULL = {
  子: ['癸'],
  丑: ['己', '癸', '辛'],
  寅: ['甲', '丙', '戊'],
  卯: ['乙'],
  辰: ['戊', '乙', '癸'],
  巳: ['丙', '庚', '戊'],
  午: ['丁', '己'],
  未: ['己', '丁', '乙'],
  申: ['庚', '壬', '戊'],
  酉: ['辛'],
  戌: ['戊', '辛', '丁'],
  亥: ['壬', '甲'],
}

// 地支阴阳
export const ZHI_YIN_YANG = {
  子: '阳', 丑: '阴', 寅: '阳', 卯: '阴', 辰: '阳', 巳: '阴',
  午: '阳', 未: '阴', 申: '阳', 酉: '阴', 戌: '阳', 亥: '阴',
}

// 天干阴阳
export const GAN_YIN_YANG = {
  甲: '阳', 乙: '阴', 丙: '阳', 丁: '阴', 戊: '阳',
  己: '阴', 庚: '阳', 辛: '阴', 壬: '阳', 癸: '阴',
}

// 时辰
export const HOURS = [
  { name: '子时', start: 23, end: 1 },
  { name: '丑时', start: 1, end: 3 },
  { name: '寅时', start: 3, end: 5 },
  { name: '卯时', start: 5, end: 7 },
  { name: '辰时', start: 7, end: 9 },
  { name: '巳时', start: 9, end: 11 },
  { name: '午时', start: 11, end: 13 },
  { name: '未时', start: 13, end: 15 },
  { name: '申时', start: 15, end: 17 },
  { name: '酉时', start: 17, end: 19 },
  { name: '戌时', start: 19, end: 21 },
  { name: '亥时', start: 21, end: 23 },
]

// 简化：直接根据小时数返回地支
export function hourToZhi(hour) {
  // 23-00 → 子, 1-2 → 丑
  const idx = Math.floor(((hour + 1) / 2)) % 12
  return DI_ZHI[idx]
}

// 节气月份(简化：以立春作为年的开始，以每月中气为月支)
// 立春 2月4日前后，惊蛰 3月6日，清明 4月5日，立夏 5月6日...
// 简化：直接以农历月或公历月推算
export const SOLAR_TERMS = [
  { name: '立春', month: 2, dayStart: 4, zhi: '寅' },
  { name: '惊蛰', month: 3, dayStart: 6, zhi: '卯' },
  { name: '清明', month: 4, dayStart: 5, zhi: '辰' },
  { name: '立夏', month: 5, dayStart: 6, zhi: '巳' },
  { name: '芒种', month: 6, dayStart: 6, zhi: '午' },
  { name: '小暑', month: 7, dayStart: 7, zhi: '未' },
  { name: '立秋', month: 8, dayStart: 7, zhi: '申' },
  { name: '白露', month: 9, dayStart: 8, zhi: '酉' },
  { name: '寒露', month: 10, dayStart: 8, zhi: '戌' },
  { name: '立冬', month: 11, dayStart: 7, zhi: '亥' },
  { name: '大雪', month: 12, dayStart: 7, zhi: '子' },
  { name: '小寒', month: 1, dayStart: 6, zhi: '丑' },
]

// 根据公历月日得到月支
export function monthToZhi(month, day) {
  // 检查是否过节气
  for (let i = 0; i < SOLAR_TERMS.length; i++) {
    const t = SOLAR_TERMS[i]
    if (t.month === month && day >= t.dayStart) {
      return t.zhi
    }
  }
  // 否则用前一个节气
  let prev = SOLAR_TERMS[SOLAR_TERMS.length - 1]
  for (let i = 0; i < SOLAR_TERMS.length; i++) {
    if (SOLAR_TERMS[i].month > month) {
      prev = SOLAR_TERMS[(i - 1 + SOLAR_TERMS.length) % SOLAR_TERMS.length]
      break
    }
  }
  // 简化：若月份小于第一个节气，返回前一个
  for (let i = 0; i < SOLAR_TERMS.length; i++) {
    if (SOLAR_TERMS[i].month > month) {
      prev = SOLAR_TERMS[(i - 1 + SOLAR_TERMS.length) % SOLAR_TERMS.length]
      return prev.zhi
    }
  }
  return prev.zhi
}

// 年干支：以立春为界
export function yearGanZhi(year, month, day) {
  // 若在立春前，年份减一
  let realYear = year
  if (month === 1 || (month === 2 && day < 4)) {
    realYear = year - 1
  }
  const ganIndex = (realYear - 4) % 10
  const zhiIndex = (realYear - 4) % 12
  return {
    gan: TIAN_GAN[(ganIndex + 10) % 10],
    zhi: DI_ZHI[(zhiIndex + 12) % 12],
  }
}

// 月干支：年上起月法
// 甲己之年丙作首，乙庚之岁戊为头
// 丙辛必定寻庚起，丁壬壬位顺行流
// 戊癸之年何方发，甲寅之上好推求
const YEAR_TO_MONTH_GAN = {
  甲: 2, 己: 2,  // 丙
  乙: 4, 庚: 4,  // 戊
  丙: 6, 辛: 6,  // 庚
  丁: 8, 壬: 8,  // 壬
  戊: 0, 癸: 0,  // 甲
}

export function monthGanZhi(year, month, day) {
  const monthZhi = monthToZhi(month, day)
  const yearGan = yearGanZhi(year, month, day).gan
  const startGanIdx = YEAR_TO_MONTH_GAN[yearGan]
  const zhiIdx = DI_ZHI.indexOf(monthZhi)
  return {
    gan: TIAN_GAN[(startGanIdx + zhiIdx) % 10],
    zhi: monthZhi,
  }
}

// 日干支：基准 2000-01-07 是甲子(0)
// 这里采用简化算法：以2000-01-01为参考(戊午日，序号54)
const REF_DATE = new Date(2000, 0, 1)  // 2000-01-01
const REF_GANZHI_INDEX = 54  // 戊午

export function dayGanZhi(year, month, day) {
  const target = new Date(year, month - 1, day)
  const diff = Math.round((target - REF_DATE) / (1000 * 60 * 60 * 24))
  const idx = ((REF_GANZHI_INDEX + diff) % 60 + 60) % 60
  return {
    gan: TIAN_GAN[idx % 10],
    zhi: DI_ZHI[idx % 12],
  }
}

// 时干支：日上起时
// 甲己还加甲，乙庚丙作初
// 丙辛从戊起，丁壬庚子居
// 戊癸何方发，壬子是真途
const DAY_TO_HOUR_GAN = {
  甲: 0, 己: 0,  // 子时起甲
  乙: 2, 庚: 2,  // 丙
  丙: 4, 辛: 4,  // 戊
  丁: 6, 壬: 6,  // 庚
  戊: 8, 癸: 8,  // 壬
}

export function hourGanZhi(year, month, day, hour) {
  const dayGan = dayGanZhi(year, month, day).gan
  const zhi = hourToZhi(hour)
  const startGanIdx = DAY_TO_HOUR_GAN[dayGan]
  const zhiIdx = DI_ZHI.indexOf(zhi)
  return {
    gan: TIAN_GAN[(startGanIdx + zhiIdx) % 10],
    zhi,
  }
}

// 计算四柱
export function getFourPillars(year, month, day, hour) {
  return {
    year: yearGanZhi(year, month, day),
    month: monthGanZhi(year, month, day),
    day: dayGanZhi(year, month, day),
    hour: hourGanZhi(year, month, day, hour),
  }
}

// 纳音五行(简版)
const NAYIN = {
  '甲子': '金', '乙丑': '金', '丙寅': '火', '丁卯': '火', '戊辰': '木', '己巳': '木',
  '庚午': '土', '辛未': '土', '壬申': '金', '癸酉': '金', '甲戌': '火', '乙亥': '火',
  '丙子': '水', '丁丑': '水', '戊寅': '土', '己卯': '土', '庚辰': '金', '辛巳': '金',
  '壬午': '木', '癸未': '木', '甲申': '水', '乙酉': '水', '丙戌': '土', '丁亥': '土',
  '戊子': '火', '己丑': '火', '庚寅': '木', '辛卯': '木', '壬辰': '水', '癸巳': '水',
  '甲午': '金', '乙未': '金', '丙申': '火', '丁酉': '火', '戊戌': '木', '己亥': '木',
  '庚子': '土', '辛丑': '土', '壬寅': '金', '癸卯': '金', '甲辰': '火', '乙巳': '火',
  '丙午': '水', '丁未': '水', '戊申': '土', '己酉': '土', '庚戌': '木', '辛亥': '木',
  '壬子': '木', '癸丑': '木', '甲寅': '水', '乙卯': '水', '丙辰': '土', '丁巳': '土',
  '戊午': '火', '己未': '火', '庚申': '木', '辛酉': '木', '壬戌': '水', '癸亥': '水',
}

// 十神关系
// 以日干为"我"，与其他干支的五行阴阳关系
const SHI_SHEN_MAP = {
  // [日干五行][其他干五行] = [同五行阳, 同五行阴, 我生, 生我, 我克, 克我]
  // 木日主: 甲乙 - 金(财)、水(印)、火(食伤)、土(官杀)、木(比劫)
}

export function getShiShen(dayGan, otherGan) {
  if (!dayGan || !otherGan) return ''
  const dayWx = GAN_WU_XING[dayGan]
  const otherWx = GAN_WU_XING[otherGan]
  const dayYy = GAN_YIN_YANG[dayGan]
  const otherYy = GAN_YIN_YANG[otherGan]
  const sameYinYang = dayYy === otherYy

  if (dayWx === otherWx) {
    return sameYinYang ? '比肩' : '劫财'
  }
  if (dayWx === '木') {
    if (otherWx === '火') return sameYinYang ? '食神' : '伤官'
    if (otherWx === '土') return sameYinYang ? '偏财' : '正财'
    if (otherWx === '金') return sameYinYang ? '七杀' : '正官'
    if (otherWx === '水') return sameYinYang ? '偏印' : '正印'
  }
  if (dayWx === '火') {
    if (otherWx === '土') return sameYinYang ? '食神' : '伤官'
    if (otherWx === '金') return sameYinYang ? '偏财' : '正财'
    if (otherWx === '水') return sameYinYang ? '七杀' : '正官'
    if (otherWx === '木') return sameYinYang ? '偏印' : '正印'
  }
  if (dayWx === '土') {
    if (otherWx === '金') return sameYinYang ? '食神' : '伤官'
    if (otherWx === '水') return sameYinYang ? '偏财' : '正财'
    if (otherWx === '木') return sameYinYang ? '七杀' : '正官'
    if (otherWx === '火') return sameYinYang ? '偏印' : '正印'
  }
  if (dayWx === '金') {
    if (otherWx === '水') return sameYinYang ? '食神' : '伤官'
    if (otherWx === '木') return sameYinYang ? '偏财' : '正财'
    if (otherWx === '火') return sameYinYang ? '七杀' : '正官'
    if (otherWx === '土') return sameYinYang ? '偏印' : '正印'
  }
  if (dayWx === '水') {
    if (otherWx === '木') return sameYinYang ? '食神' : '伤官'
    if (otherWx === '火') return sameYinYang ? '偏财' : '正财'
    if (otherWx === '土') return sameYinYang ? '七杀' : '正官'
    if (otherWx === '金') return sameYinYang ? '偏印' : '正印'
  }
  return ''
}

// 测算日主旺衰（简化：月令为旺，得到更多同类五行支持则更强）
export function getDayMasterStrength(pillars) {
  const dayGan = pillars.day.gan
  const dayWx = GAN_WU_XING[dayGan]
  const monthZhi = pillars.month.zhi
  const monthZhiWx = ZHI_WU_XING[monthZhi]

  let score = 50
  // 月令为同一五行或生我：旺
  if (monthZhiWx === dayWx) score += 25  // 比和
  else if (isSheng(monthZhiWx, dayWx)) score += 30  // 月令生我
  else if (isKe(dayWx, monthZhiWx)) score += 10  // 我克月令
  else if (isSheng(dayWx, monthZhiWx)) score -= 10  // 我生月令(泄)
  else if (isKe(monthZhiWx, dayWx)) score -= 20  // 月令克我

  // 统计四柱中同类和生我者的数量
  const allZhi = [pillars.year.zhi, pillars.month.zhi, pillars.day.zhi, pillars.hour.zhi]
  const allGan = [pillars.year.gan, pillars.month.gan, pillars.hour.gan]
  for (const z of allZhi) {
    const wx = ZHI_WU_XING[z]
    if (wx === dayWx) score += 5
    else if (isSheng(wx, dayWx)) score += 3
    else if (isKe(wx, dayWx)) score -= 3
  }
  for (const g of allGan) {
    const wx = GAN_WU_XING[g]
    if (wx === dayWx) score += 4
    else if (isSheng(wx, dayWx)) score += 3
    else if (isKe(wx, dayWx)) score -= 3
  }

  return Math.max(0, Math.min(100, score))
}

function isSheng(from, to) {
  const map = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' }
  return map[from] === to
}
function isKe(from, to) {
  const map = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' }
  return map[from] === to
}

// 用神 (简版)
export function getYongShen(dayMasterStrength, dayWx) {
  if (dayMasterStrength >= 60) {
    // 身旺：喜克、泄、耗
    return { name: '官杀', wuXing: ke(dayWx), desc: '身旺用官杀' }
  } else if (dayMasterStrength <= 40) {
    // 身弱：喜生、扶
    return { name: '印比', wuXing: sheng(dayWx), desc: '身弱用印比' }
  } else {
    // 中和：看月令
    return { name: '中和', wuXing: dayWx, desc: '日主中和' }
  }
}

function ke(wx) {
  const m = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' }
  return m[wx]
}
function sheng(wx) {
  const m = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' }
  return m[wx]
}
