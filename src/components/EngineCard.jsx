// 引擎卡片:展示某个流派的产出

import { ENGINES } from '../engines'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'

export default function EngineCard({ engineKey, verdict, status, isSpeaking, critique, onClick, active }) {
  if (!verdict) return null
  const config = ENGINES[engineKey]
  if (!config) return null

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--color-white)',
        borderRadius: 'var(--radius-lg)',
        padding: 24,
        border: active ? `2px solid ${config.color}` : '1px solid var(--color-hairline)',
        boxShadow: active ? 'var(--shadow-card-hover)' : 'var(--shadow-card)',
        transition: 'all 0.3s',
        position: 'relative',
        cursor: onClick ? 'pointer' : 'default',
        opacity: status === 'pending' ? 0.4 : status === 'running' ? 0.7 : 1,
      }}
    >
      {/* 头部 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44,
          borderRadius: '50%',
          background: config.color,
          color: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20,
          fontWeight: 600,
        }}>{config.icon}</div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{config.name}</h3>
          <p style={{ fontSize: 12, color: 'var(--color-ink-48)', margin: 0 }}>{config.desc}</p>
        </div>
        {status === 'running' && <Spinner color={config.color} />}
        {status === 'done' && <span style={{ fontSize: 20 }}>✓</span>}
      </div>

      {/* 三维分数 */}
      {verdict && status === 'done' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {DIMENSIONS.map(dim => {
            const d = verdict.dimensions[dim]
            return (
              <div key={dim} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--color-ink-muted)' }}>{DIMENSION_LABEL[dim]}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: config.color }}>{d.score} 分</span>
              </div>
            )
          })}
        </div>
      )}

      {/* 正在发言 */}
      {isSpeaking && critique && (
        <div style={{
          marginTop: 12,
          padding: 12,
          background: 'var(--color-parchment)',
          borderRadius: 8,
          fontSize: 13,
          color: 'var(--color-ink)',
          lineHeight: 1.5,
          borderLeft: `3px solid ${config.color}`,
        }}>
          💬 {critique}
        </div>
      )}
    </div>
  )
}

function Spinner({ color }) {
  return (
    <div style={{
      width: 16, height: 16,
      border: `2px solid ${color}30`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
