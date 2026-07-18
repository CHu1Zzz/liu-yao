import { DIMENSION_LABEL } from '../engines/schema'

const TREND_LABEL = {
  rising: 'Opening',
  peak: 'Strong',
  stable: 'Steady',
  falling: 'Narrowing',
  trough: 'Restorative',
}

export default function DimensionBar({ dimension, score, trend, agreement, sources, onClick, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-selected={active}
      role="tab"
      className={`dimension-tab ${active ? 'dimension-tab--active' : ''}`}
    >
      <span className="dimension-tab__meta">
        <span>{DIMENSION_LABEL[dimension]}</span>
        <small>{TREND_LABEL[trend] || 'Steady'} · {Math.round((agreement ?? 0) * 100)}% alignment</small>
      </span>
      <span className="dimension-tab__score">{score}<small>/100</small></span>
      <span className="dimension-tab__track" aria-hidden="true">
        <span style={{ width: `${score}%` }} />
      </span>
      <span className="dimension-tab__sources">
        {sources?.map(source => <span key={source.engine}>{source.engineName} {source.score}</span>)}
      </span>
      <span className="dimension-tab__action">{active ? 'Viewing analysis' : 'Open analysis'} <span aria-hidden="true">→</span></span>
    </button>
  )
}
