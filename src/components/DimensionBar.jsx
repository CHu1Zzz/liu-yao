import { DIMENSION_LABEL } from '../engines/schema'

const trendLabel = {
  rising: '上升',
  peak: '高位',
  stable: '平稳',
  falling: '放缓',
  trough: '低位',
}

const trendColor = {
  rising: '#86bba4',
  peak: '#c9a86a',
  stable: '#aaa59b',
  falling: '#d0a36b',
  trough: '#d67b72',
}

export default function DimensionBar({ dimension, score, trend, agreement, sources, onClick, active }) {
  const color = trendColor[trend] || trendColor.stable

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="card"
      style={{
        width: '100%',
        padding: '20px 22px',
        borderColor: active ? 'rgba(201,168,106,.55)' : undefined,
        color: 'var(--color-ink)',
        cursor: onClick ? 'pointer' : 'default',
        textAlign: 'left',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <strong style={{ fontFamily: 'var(--font-body)', fontSize: 14 }}>{DIMENSION_LABEL[dimension]}</strong>
          <span style={{ marginLeft: 10, color, fontSize: 11 }}>{trendLabel[trend] || '平稳'}</span>
        </div>
        <div>
          <strong style={{ color, fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 400 }}>{score}</strong>
          <span className="text-caption"> / 100</span>
        </div>
      </div>

      <div style={{ height: 3, margin: '12px 0', overflow: 'hidden', borderRadius: 99, background: 'rgba(255,255,255,.07)' }}>
        <span style={{ display: 'block', width: `${score}%`, height: '100%', borderRadius: 99, background: color, transition: 'width .6s ease' }} />
      </div>

      {agreement !== undefined && (
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-ink-48)', fontSize: 11 }}>
          <span>原型共识度</span>
          <span>{Math.round(agreement * 100)}%</span>
        </div>
      )}

      {sources?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
          {sources.map(source => (
            <span key={source.engine} style={{ padding: '4px 8px', border: '1px solid rgba(255,255,255,.07)', borderRadius: 99, color: 'var(--color-ink-muted)', fontSize: 10 }}>
              {source.engineName} {source.score}
            </span>
          ))}
        </div>
      )}
    </button>
  )
}
