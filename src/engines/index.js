// 引擎注册表
import { runBaZiEngine } from './baZiEngine'
import { runZiWeiEngine } from './ziWeiEngine'
import { runTarotEngine } from './tarotEngine'
import { runLiuYaoEngine } from './liuYaoEngine'

export const ENGINES = {
  bazi: {
    name: '八字命理',
    fullName: '子平八字',
    color: '#d97706',  // 暖橙
    icon: '☯',
    desc: '根据出生年月日时推算四柱',
    needsBirth: true,
    needsQuestion: false,
    run: runBaZiEngine,
  },
  ziwei: {
    name: '紫微斗数',
    fullName: '紫微斗数',
    color: '#7c3aed',  // 紫
    icon: '✦',
    desc: '十二宫与十四主星排盘',
    needsBirth: true,
    needsQuestion: false,
    run: runZiWeiEngine,
  },
  liuyao: {
    name: '六爻',
    fullName: '六爻纳甲',
    color: '#0891b2',  // 青
    icon: '☰',
    desc: '周易六爻占卜',
    needsBirth: false,
    needsQuestion: true,
    run: runLiuYaoEngine,
  },
  tarot: {
    name: '塔罗',
    fullName: '塔罗牌',
    color: '#be185d',  // 玫红
    icon: '☆',
    desc: '78 张神秘牌阵解读',
    needsBirth: false,
    needsQuestion: true,
    run: runTarotEngine,
  },
}

export const ENGINE_KEYS = Object.keys(ENGINES)

// 运行所有引擎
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
          career: { score: 50, trend: 'stable', detail: '引擎运行异常', advice: '请重试' },
          love: { score: 50, trend: 'stable', detail: '引擎运行异常', advice: '请重试' },
          health: { score: 50, trend: 'stable', detail: '引擎运行异常', advice: '请重试' },
        },
        confidence: 0.5,
        reasoning: ['运行异常: ' + e.message],
        meta: {},
      }
    }
  }
  return results
}
