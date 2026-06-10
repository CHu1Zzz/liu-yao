// 塔罗牌基础数据
// 78 张: 22 大阿尔克那 + 56 小阿尔克那

// 大阿尔克那 (Major Arcana)
export const MAJOR_ARCANA = [
  { id: 0, name: '愚者', en: 'The Fool', wuXing: '风', upright: '新开始、纯真、自由', reversed: '鲁莽、犹豫、不负责任' },
  { id: 1, name: '魔术师', en: 'The Magician', wuXing: '水星', upright: '创造力、技能、行动力', reversed: '操控、欺骗、才能浪费' },
  { id: 2, name: '女祭司', en: 'The High Priestess', wuXing: '月亮', upright: '直觉、潜意识、智慧', reversed: '忽视直觉、秘密泄露' },
  { id: 3, name: '皇后', en: 'The Empress', wuXing: '金星', upright: '丰盛、滋养、母性、爱情', reversed: '依赖、过度保护、创造力受阻' },
  { id: 4, name: '皇帝', en: 'The Emperor', wuXing: '白羊', upright: '权威、领导、稳定、事业', reversed: '专制、固执、权力滥用' },
  { id: 5, name: '教皇', en: 'The Hierophant', wuXing: '金牛', upright: '传统、信仰、教导', reversed: '叛逆、虚伪、教条' },
  { id: 6, name: '恋人', en: 'The Lovers', wuXing: '双子', upright: '爱情、关系、选择、价值观', reversed: '失衡、错误选择、关系不和' },
  { id: 7, name: '战车', en: 'The Chariot', wuXing: '巨蟹', upright: '胜利、决心、行动、突破', reversed: '失控、缺乏方向' },
  { id: 8, name: '力量', en: 'Strength', wuXing: '狮子', upright: '勇气、内在力量、耐心', reversed: '软弱、自我怀疑' },
  { id: 9, name: '隐者', en: 'The Hermit', wuXing: '处女', upright: '内省、寻求真理、独处', reversed: '孤立、拒绝建议' },
  { id: 10, name: '命运之轮', en: 'Wheel of Fortune', wuXing: '木星', upright: '转变、机遇、循环', reversed: '厄运、抗拒改变' },
  { id: 11, name: '正义', en: 'Justice', wuXing: '天秤', upright: '公正、真理、因果', reversed: '不公、逃避责任' },
  { id: 12, name: '倒吊人', en: 'The Hanged Man', wuXing: '海王', upright: '放下、换位、新视角', reversed: '停滞、牺牲无意义' },
  { id: 13, name: '死神', en: 'Death', wuXing: '天蝎', upright: '结束、转变、新生', reversed: '抗拒改变、停滞' },
  { id: 14, name: '节制', en: 'Temperance', wuXing: '射手', upright: '平衡、调和、耐心', reversed: '失衡、过度、不耐烦' },
  { id: 15, name: '恶魔', en: 'The Devil', wuXing: '摩羯', upright: '束缚、欲望、执着', reversed: '解脱、打破束缚' },
  { id: 16, name: '塔', en: 'The Tower', wuXing: '火星', upright: '突变、崩塌、启示', reversed: '避免灾难、抗拒改变' },
  { id: 17, name: '星星', en: 'The Star', wuXing: '水瓶', upright: '希望、灵感、疗愈', reversed: '失望、信心不足' },
  { id: 18, name: '月亮', en: 'The Moon', wuXing: '双鱼', upright: '幻象、直觉、潜意识', reversed: '释放恐惧、真相浮现' },
  { id: 19, name: '太阳', en: 'The Sun', wuXing: '太阳', upright: '成功、快乐、活力', reversed: '短暂的乌云' },
  { id: 20, name: '审判', en: 'Judgement', wuXing: '冥王', upright: '觉醒、宽恕、转变', reversed: '自我怀疑、错过机会' },
  { id: 21, name: '世界', en: 'The World', wuXing: '土星', upright: '完成、圆满、成就', reversed: '未完成、缺乏闭合' },
]

// 小阿尔克那 (Minor Arcana) - 简化为四组各14张,实际可只取关键张
export const SUIT_INFO = {
  wands: { name: '权杖', element: '火', theme: '行动、事业、创造力、能量' },
  cups: { name: '圣杯', element: '水', theme: '情感、爱情、关系、直觉' },
  swords: { name: '宝剑', element: '风', theme: '思想、沟通、冲突、真相' },
  pentacles: { name: '星币', element: '土', theme: '物质、金钱、健康、实际' },
}

// 数字含义
const NUMBER_MEANING = {
  1: '新开始',
  2: '平衡与选择',
  3: '成长与扩展',
  4: '稳定与基础',
  5: '冲突与变化',
  6: '和谐与成功',
  7: '内省与坚持',
  8: '力量与进展',
  9: '完成与接近',
  10: '终结与新循环',
}

const COURT_CARDS = ['侍从', '骑士', '皇后', '国王']

// 创建小阿尔克那的卡(简版 - 只取 ace 到 10 加上宫廷)
function buildMinorArcana() {
  const cards = []
  for (const [suit, info] of Object.entries(SUIT_INFO)) {
    // 数字牌 1-10
    for (let n = 1; n <= 10; n++) {
      const meaning = NUMBER_MEANING[n] || ''
      cards.push({
        suit,
        number: n,
        name: `${info.name}${n === 1 ? 'Ace' : n}`,
        cn: `${info.name}${n}`,
        wuXing: info.element,
        theme: info.theme,
        upright: `${info.theme}之${meaning}`,
        reversed: `${meaning}受阻或失衡`,
      })
    }
    // 宫廷牌
    for (const court of COURT_CARDS) {
      cards.push({
        suit,
        court,
        name: `${info.name}${court}`,
        cn: `${info.name}${court}`,
        wuXing: info.element,
        theme: info.theme,
        upright: `${info.theme}中的${court}能量`,
        reversed: `${court}能量失衡`,
      })
    }
  }
  return cards
}

export const MINOR_ARCANA = buildMinorArcana()

// 全部 78 张
export const ALL_CARDS = [
  ...MAJOR_ARCANA.map(c => ({ ...c, type: 'major' })),
  ...MINOR_ARCANA.map(c => ({ ...c, type: 'minor' })),
]

// 牌面对各维度的影响分数
const CARD_DIMENSION_IMPACT = {
  // 大阿尔克那
  '愚者':         { career: 0,  love: 5,  health: 5 },
  '魔术师':       { career: 15, love: 5,  health: 3 },
  '女祭司':       { career: 5,  love: 5,  health: 8 },
  '皇后':         { career: 5,  love: 18, health: 10 },
  '皇帝':         { career: 18, love: -3, health: 8 },
  '教皇':         { career: 8,  love: 3,  health: 3 },
  '恋人':         { career: 5,  love: 20, health: 5 },
  '战车':         { career: 18, love: 5,  health: 8 },
  '力量':         { career: 10, love: 8,  health: 15 },
  '隐者':         { career: 0,  love: -5, health: 5 },
  '命运之轮':     { career: 8,  love: 8,  health: 5 },
  '正义':         { career: 12, love: 5,  health: 5 },
  '倒吊人':       { career: -3, love: -3, health: 0 },
  '死神':         { career: -8, love: -10, health: -5 },
  '节制':         { career: 5,  love: 8,  health: 12 },
  '恶魔':         { career: 0,  love: -5, health: -8 },
  '塔':           { career: -12,love: -12,health: -10 },
  '星星':         { career: 5,  love: 12, health: 10 },
  '月亮':         { career: -3, love: -3, health: -5 },
  '太阳':         { career: 15, love: 15, health: 12 },
  '审判':         { career: 8,  love: 5,  health: 8 },
  '世界':         { career: 12, love: 10, health: 8 },
  // 元素套牌(简化处理)
  '权杖':         { career: 12, love: 5,  health: 5 },
  '圣杯':         { career: 0,  love: 15, health: 0 },
  '宝剑':         { career: 5,  love: -5, health: 0 },
  '星币':         { career: 8,  love: 0,  health: 10 },
}

// 计算每张牌对三维度的影响(根据数字/角色)
function getCardImpact(card, reversed) {
  // 大阿尔克那
  if (card.type === 'major') {
    const base = CARD_DIMENSION_IMPACT[card.name] || { career: 0, love: 0, health: 0 }
    return reversed
      ? { career: -base.career, love: -base.love, health: -base.health }
      : base
  }
  // 小阿尔克那: 根据套牌和数字/角色计算
  const suitImpact = CARD_DIMENSION_IMPACT[
    card.suit === 'wands' ? '权杖' :
    card.suit === 'cups' ? '圣杯' :
    card.suit === 'swords' ? '宝剑' : '星币'
  ] || { career: 0, love: 0, health: 0 }
  // 数字影响
  let numFactor = 1
  if (card.number) {
    if (card.number <= 3) numFactor = 0.7
    else if (card.number <= 7) numFactor = 1
    else numFactor = 1.3
  } else if (card.court) {
    // 宫廷牌
    numFactor = 0.9
  }
  return reversed
    ? {
        career: -suitImpact.career * numFactor,
        love: -suitImpact.love * numFactor,
        health: -suitImpact.health * numFactor,
      }
    : {
        career: suitImpact.career * numFactor,
        love: suitImpact.love * numFactor,
        health: suitImpact.health * numFactor,
      }
}

// 抽取三张牌(过去/现在/未来)
export function drawThreeCards() {
  const shuffled = [...ALL_CARDS].sort(() => Math.random() - 0.5)
  const draw = []
  for (let i = 0; i < 3; i++) {
    const card = shuffled[i]
    const reversed = Math.random() < 0.3  // 30% 概率逆位
    draw.push({ ...card, reversed, position: ['过去', '现在', '未来'][i] })
  }
  return draw
}

export { getCardImpact }
