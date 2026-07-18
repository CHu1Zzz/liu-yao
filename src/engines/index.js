import { runBaZiEngine } from './baZiEngine'
import { runZiWeiEngine } from './ziWeiEngine'
import { runTarotEngine } from './tarotEngine'
import { runLiuYaoEngine } from './liuYaoEngine'

export const ENGINES = {
  bazi: {
    name: 'BaZi',
    fullName: 'BaZi · Four Pillars',
    color: '#d19a56',
    icon: '☯',
    desc: 'Long-range structure from the Four Pillars',
    needsBirth: true,
    needsQuestion: false,
    run: runBaZiEngine,
  },
  ziwei: {
    name: 'Zi Wei',
    fullName: 'Zi Wei Dou Shu',
    color: '#9d86d7',
    icon: '✦',
    desc: 'Life domains mapped through symbolic palaces',
    needsBirth: true,
    needsQuestion: false,
    run: runZiWeiEngine,
  },
  liuyao: {
    name: 'Liu Yao',
    fullName: 'Liu Yao · Six Lines',
    color: '#63aeb9',
    icon: '☰',
    desc: 'Present conditions revealed through a cast',
    needsBirth: false,
    needsQuestion: true,
    run: runLiuYaoEngine,
  },
  tarot: {
    name: 'Tarot',
    fullName: 'Tarot Symbolic Reading',
    color: '#c97892',
    icon: '☆',
    desc: 'A symbolic narrative across three cards',
    needsBirth: false,
    needsQuestion: true,
    run: runTarotEngine,
  },
}

export const ENGINE_KEYS = Object.keys(ENGINES)

export function runAllEngines({ birth, question, liuyaoMethod }) {
  const results = {}
  for (const key of ENGINE_KEYS) {
    try {
      const opts = { question }
      if (ENGINES[key].needsBirth) opts.birth = birth
      if (key === 'liuyao' && liuyaoMethod) opts.method = liuyaoMethod
      const result = ENGINES[key].run(opts)
      results[key] = result
    } catch (e) {
      results[key] = {
        engine: key,
        engineName: ENGINES[key].name,
        error: e.message,
        dimensions: {
          career: { score: 50, trend: 'stable', detail: 'The engine could not complete this reading.', advice: 'Please try again.' },
          love: { score: 50, trend: 'stable', detail: 'The engine could not complete this reading.', advice: 'Please try again.' },
          health: { score: 50, trend: 'stable', detail: 'The engine could not complete this reading.', advice: 'Please try again.' },
        },
        confidence: 0.5,
        reasoning: ['Engine error: ' + e.message],
        meta: {},
      }
    }
  }
  return results
}
