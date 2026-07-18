import { ENGINES } from '../engines'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'

const statusLabel = {
  pending: '等待',
  running: '推演中',
  done: '已完成',
}

export default function EngineCard({ engineKey, verdict, status = 'pending', isSpeaking, critique, onClick, active }) {
  const config = ENGINES[engineKey]
  if (!config) return null

  return (
    <article
      className="card"
      onClick={onClick}
      style={{
        position: 'relative',
        padding: 22,
        borderColor: active || isSpeaking ? `${config.color}66` : undefined,
        cursor: onClick ? 'pointer' : 'default',
        opacity: status === 'pending' ? 0.58 : 1,
        transition: 'opacity 180ms ease, border-color 180ms ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
        <span
          style={{
            display: 'grid',
            width: 42,
            height: 42,
            flex: '0 0 auto',
            placeItems: 'center',
            border: `1px solid ${config.color}66`,
            borderRadius: '50%',
            background: `${config.color}16`,
            color: config.color,
            fontFamily: 'var(--font-display)',
            fontSize: 18,
          }}
        >
          {config.icon}
        </span>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 650 }}>{config.name}</h3>
          <p className="text-caption">{config.desc}</p>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: status === 'done' ? 'var(--color-jade)' : 'var(--color-ink-48)', fontSize: 11 }}>
          {status === 'running' && <Spinner color={config.color} />}
          {status === 'done' && <span aria-hidden="true">✓</span>}
          {statusLabel[status] || status}
        </span>
      </div>

      {verdict && status === 'done' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 18 }}>
          {DIMENSIONS.map(dimension => {
            const value = verdict.dimensions?.[dimension]
            return (
              <div key={dimension} style={{ padding: '10px 8px', borderRadius: 10, background: 'rgba(255,255,255,.025)', textAlign: 'center' }}>
                <span className="text-caption" style={{ display: 'block', marginBottom: 3 }}>{DIMENSION_LABEL[dimension]}</span>
                <strong style={{ color: config.color, fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 400 }}>
                  {value?.score ?? '—'}
                </strong>
              </div>
            )
          })}
        </div>
      )}

      {isSpeaking && critique && (
        <p style={{ marginTop: 14, paddingTop: 13, borderTop: `1px solid ${config.color}40`, color: 'var(--color-ink-muted)', fontSize: 12, lineHeight: 1.65 }}>
          {critique}
        </p>
      )}
    </article>
  )
}

function Spinner({ color }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 12,
        height: 12,
        border: `1.5px solid ${color}35`,
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'spin .8s linear infinite',
      }}
    />
  )
}
