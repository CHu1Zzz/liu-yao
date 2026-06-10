// 维度分数条组件

import { DIMENSION_LABEL } from '../engines/schema'

const TREND_LABEL = {
  rising: '↑ 上升',
  peak: '↑ 高峰',
  stable: '→ 平稳',
  falling: '↓ 下降',
  trough: '↓ 低谷',
}

const TREND_COLOR = {
  rising: '#10b981',
  peak: '#059669',
  stable: '#6b7280',
  falling: '#f59e0b',
  trough: '#dc2626',
}

export default function DimensionBar({ dimension, score, trend, agreement, sources, onClick, active }) {
  const dimLabel = DIMENSION_LABEL[dimension]
  const color = TREND_COLOR[trend] || TREND_COLOR.stable
  const trendText = TREND_LABEL[trend] || '→ 平稳'

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--color-white)',
        borderRadius: 'var(--radius-md)',
        padding: '20px 24px',
        cursor: onClick ? 'pointer' : 'default',
        border: active ? '2px solid var(--color-primary)' : '1px solid var(--color-hairline)',
        transition: 'all 0.2s',
        boxShadow: active ? 'var(--shadow-card-hover)' : 'var(--shadow-card)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div>
          <span style={{ fontSize: 16, fontWeight: 600, marginRight: 12 }}>{dimLabel}</span>
          <span style={{ fontSize: 12, color: 'var(--color-ink-48)' }}>{trendText}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontSize: 28, fontWeight: 600, color }}>{score}</span>
          <span style={{ fontSize: 13, color: 'var(--color-ink-48)' }}>/100</span>
        </div>
      </div>
      {/* 进度条 */}
      <div style={{
        position: 'relative',
        height: 8,
        background: 'var(--color-parchment)',
        borderRadius: 999,
        overflow: 'hidden',
        marginBottom: 10,
      }}>
        <div style={{
          position: 'absolute',
          top: 0, left: 0, bottom: 0,
          width: `${score}%`,
          background: `linear-gradient(90deg, ${color}, ${color}dd)`,
          borderRadius: 999,
          transition: 'width 0.6s ease',
        }} />
      </div>
      {/* 共识度 */}
      {agreement !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--color-ink-48)' }}>
          <span>各派共识度:</span>
          <div style={{
            flex: 1, maxWidth: 120,
            height: 4,
            background: 'var(--color-parchment)',
            borderRadius: 999,
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${agreement * 100}%`,
              height: '100%',
              background: agreement > 0.8 ? '#10b981' : agreement > 0.6 ? '#f59e0b' : '#dc2626',
              transition: 'width 0.6s',
            }} />
          </div>
          <span style={{ fontWeight: 500 }}>{Math.round(agreement * 100)}%</span>
        </div>
      )}
      {/* 列出各派分数 */}
      {sources && sources.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
          {sources.map(s => (
            <span key={s.engine} style={{
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 999,
              background: 'var(--color-parchment)',
              color: 'var(--color-ink-muted)',
            }}>
              {s.engineName}: <strong style={{ color: 'var(--color-ink)' }}>{s.score}</strong>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
