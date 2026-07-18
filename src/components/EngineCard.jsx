import { ENGINES } from '../engines'
import { DIMENSIONS, DIMENSION_LABEL } from '../engines/schema'

const STATUS_LABEL = {
  pending: 'Waiting',
  running: 'Interpreting',
  done: 'Complete',
}

export default function EngineCard({ engineKey, verdict, status = 'pending', isSpeaking, critique }) {
  const config = ENGINES[engineKey]
  if (!config) return null

  return (
    <article
      className={`engine-card ${isSpeaking ? 'engine-card--speaking' : ''}`}
      style={{ '--engine-color': config.color }}
    >
      <div className="engine-card__head">
        <span className="engine-card__icon" aria-hidden="true">{config.icon}</span>
        <div className="engine-card__identity">
          <h3>{config.name}</h3>
          <p>{config.desc}</p>
        </div>
        <span className={`engine-card__status engine-card__status--${status}`}>
          {status === 'running' && <Spinner />}
          {status === 'done' && <span aria-hidden="true">✓</span>}
          {STATUS_LABEL[status] || status}
        </span>
      </div>

      {verdict && status === 'done' && (
        <div className="engine-card__scores">
          {DIMENSIONS.map(dimension => {
            const value = verdict.dimensions?.[dimension]
            return (
              <div key={dimension}>
                <span>{DIMENSION_LABEL[dimension]}</span>
                <strong>{value?.score ?? '—'}</strong>
              </div>
            )
          })}
        </div>
      )}

      {isSpeaking && critique && <p className="engine-card__voice">{critique}</p>}
    </article>
  )
}

function Spinner() {
  return <span className="engine-card__spinner" aria-hidden="true" />
}
