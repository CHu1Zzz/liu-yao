import { ENGINES } from '../engines'
import { DIMENSION_LABEL } from '../engines/schema'

const DIMENSION_COPY = {
  career: {
    noun: 'direction and work',
    strong: 'The field is open enough for deliberate movement, especially where skill, timing, and responsibility meet.',
    balanced: 'The path is workable, but it asks for sequence rather than force: clarify the next commitment before widening the horizon.',
    cautious: 'The reading favours consolidation. Protect attention, reduce avoidable risk, and let the next step earn its own momentum.',
    action: 'Choose one decision that can be tested within the next thirty days, and name the evidence that would make you continue or stop.',
  },
  love: {
    noun: 'connection and intimacy',
    strong: 'There is room for warmth and honest reciprocity, provided desire is matched by attention to boundaries and pace.',
    balanced: 'The relationship field is neither closed nor effortless. What matters now is the quality of the conversation beneath the visible outcome.',
    cautious: 'The reading asks for spaciousness. Do not use urgency to manufacture certainty; observe whether care is mutual and consistent.',
    action: 'Replace one assumption with a direct, compassionate question, then judge the answer by behaviour as well as words.',
  },
  health: {
    noun: 'rhythm and wellbeing',
    strong: 'The pattern suggests usable vitality, best protected through steadiness rather than overextension.',
    balanced: 'Energy appears serviceable but sensitive to rhythm. Small habits will reveal more than dramatic short-lived corrections.',
    cautious: 'The reading points toward restoration and restraint. Treat fatigue or discomfort as information, not as a verdict.',
    action: 'Protect sleep, recovery, and one sustainable routine; seek qualified medical care for symptoms or concerns.',
  },
}

const ENGINE_LENS = {
  bazi: {
    label: 'BaZi',
    lens: 'long-term structure',
    method: 'It reads the birth pattern as a map of capacity, season, and recurring pressure.',
    evidence: verdict => {
      const pillars = verdict.meta?.pillars
      if (!pillars) return 'The calculation compares the day-master pattern with the seasonal balance of the four pillars.'
      return 'The calculation is anchored in the four pillars and the day-master balance, then translated into a long-range tendency.'
    },
  },
  ziwei: {
    label: 'Zi Wei Dou Shu',
    lens: 'life-domain emphasis',
    method: 'It examines how symbolic stars gather around the life palace and the domain most relevant to the question.',
    evidence: verdict => {
      const life = verdict.meta?.mingGong
      const body = verdict.meta?.shenGong
      return life && body
        ? 'The chart locates the Life Palace and Body Palace, then tests how the palace governing this topic is supported or strained.'
        : 'The score reflects the relationship between the Life Palace and the palace governing this topic.'
    },
  },
  liuyao: {
    label: 'Liu Yao',
    lens: 'present conditions',
    method: 'It treats the cast hexagram as a snapshot of forces already moving in the situation.',
    evidence: verdict => {
      const hex = verdict.meta?.hex
      return hex
        ? `The cast combines ${romanizeTrigram(hex.upperGua)} above ${romanizeTrigram(hex.lowerGua)}, with line ${hex.dongYao} marked as the point of change.`
        : 'The cast weighs the upper and lower trigrams, the changing line, and the role assigned to the question.'
    },
  },
  tarot: {
    label: 'Tarot',
    lens: 'symbolic psychology',
    method: 'It reads the spread as a narrative of inherited context, present attention, and emerging possibility.',
    evidence: verdict => {
      const cards = verdict.meta?.draw
      if (!cards?.length) return 'The spread compares the symbolic movement from past through present into future.'
      return `The spread moves through ${cards.map(card => englishCardName(card)).join(', ')}, creating a three-part narrative rather than a single omen.`
    },
  },
}

const CARD_NAMES = {
  愚者: 'The Fool', 魔术师: 'The Magician', 女祭司: 'The High Priestess', 皇后: 'The Empress',
  皇帝: 'The Emperor', 教皇: 'The Hierophant', 恋人: 'The Lovers', 战车: 'The Chariot',
  力量: 'Strength', 隐士: 'The Hermit', 命运之轮: 'Wheel of Fortune', 正义: 'Justice',
  倒吊人: 'The Hanged Man', 死神: 'Death', 节制: 'Temperance', 恶魔: 'The Devil',
  高塔: 'The Tower', 星星: 'The Star', 月亮: 'The Moon', 太阳: 'The Sun',
  审判: 'Judgement', 世界: 'The World',
}

const TRIGRAM_NAMES = {
  乾: 'Qian / Heaven', 坤: 'Kun / Earth', 震: 'Zhen / Thunder', 巽: 'Xun / Wind',
  坎: 'Kan / Water', 离: 'Li / Fire', 艮: 'Gen / Mountain', 兑: 'Dui / Lake',
}

export function plainDimensionReading(dimension, score) {
  const copy = DIMENSION_COPY[dimension]
  if (score >= 66) return copy.strong
  if (score >= 50) return copy.balanced
  return copy.cautious
}

export function dimensionAction(dimension) {
  return DIMENSION_COPY[dimension].action
}

export function engineInterpretation(engineKey, dimension, verdict) {
  const lens = ENGINE_LENS[engineKey]
  const value = verdict?.dimensions?.[dimension] || { score: 50, trend: 'stable' }
  const score = value.score ?? 50
  return {
    engine: engineKey,
    engineName: lens?.label || ENGINES[engineKey]?.name || engineKey,
    score,
    trend: value.trend || 'stable',
    lens: lens?.lens || 'independent lens',
    method: lens?.method || 'It contributes an independent reading of the same question.',
    evidence: lens?.evidence?.(verdict) || 'Its position is derived from the structured engine output.',
    explanation: plainDimensionReading(dimension, score),
  }
}

export function buildDimensionReport(dimension, consensus, initialVerdicts) {
  const score = consensus?.score ?? 50
  const sourceReadings = Object.keys(initialVerdicts || {}).map(key =>
    engineInterpretation(key, dimension, initialVerdicts[key])
  )
  const high = [...sourceReadings].sort((a, b) => b.score - a.score)[0]
  const low = [...sourceReadings].sort((a, b) => a.score - b.score)[0]
  const agreement = consensus?.agreement ?? 0
  const agreementText = agreement >= 0.8
    ? 'The traditions converge closely.'
    : agreement >= 0.6
      ? 'The traditions share a direction but differ on intensity.'
      : 'The traditions disagree meaningfully, so the minority view deserves attention.'

  return {
    title: DIMENSION_LABEL[dimension],
    score,
    overview: plainDimensionReading(dimension, score),
    agreementText,
    tension: high && low
      ? `${high.engineName} sees the most room for movement (${high.score}), while ${low.engineName} advises the greatest restraint (${low.score}). The distance between them is part of the answer, not noise to hide.`
      : 'The available traditions were aligned into a single, reviewable view.',
    action: dimensionAction(dimension),
    sourceReadings,
  }
}

export function debatePosition(engineKey, dimension, verdict, mode = 'position') {
  const reading = engineInterpretation(engineKey, dimension, verdict)
  if (mode === 'challenge') {
    return `${reading.engineName} resists an overly confident reading of ${DIMENSION_LABEL[dimension].toLowerCase()}. From the lens of ${reading.lens}, a score of ${reading.score} suggests that conditions must be earned rather than assumed.`
  }
  if (mode === 'revision') {
    return `${reading.engineName} revises its estimate after comparing time horizon and evidence, while keeping its ${reading.lens} distinct.`
  }
  return `${reading.engineName} places ${DIMENSION_LABEL[dimension].toLowerCase()} at ${reading.score}. Through ${reading.lens}, ${reading.explanation}`
}

function romanizeTrigram(value) {
  return TRIGRAM_NAMES[value] || 'an unnamed trigram'
}

function englishCardName(card) {
  const suitNames = { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' }
  const courtNames = { 侍从: 'Page', 骑士: 'Knight', 皇后: 'Queen', 国王: 'King' }
  const minorName = card.suit
    ? `${card.number === 1 ? 'Ace' : card.number || courtNames[card.court] || 'Court'} of ${suitNames[card.suit] || 'an unnamed suit'}`
    : null
  const base = card.en || CARD_NAMES[card.name] || minorName || 'an unnamed card'
  return card.reversed ? `${base} reversed` : base
}
