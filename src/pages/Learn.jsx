import { useState } from 'react'

const TOPICS = [
  {
    id: 'structure',
    number: '01',
    title: 'The six-line structure',
    subtitle: 'A moment arranged from ground to sky',
    summary: 'A hexagram is read from the first line at the bottom to the sixth at the top. Position matters as much as whether a line is yin or yang.',
    details: [
      ['Why bottom to top?', 'The image is imagined as something growing: the first line is an impulse entering the world; the sixth is its furthest consequence.'],
      ['What does a line mean?', 'A line is a relationship between position and energy. Yin receives and adapts; yang initiates and asserts. Neither is automatically fortunate.'],
    ],
  },
  {
    id: 'trigrams',
    number: '02',
    title: 'The eight trigrams',
    subtitle: 'Eight images, not eight fixed answers',
    summary: 'Heaven, earth, thunder, wind, water, fire, mountain, and lake are patterns of movement. Their value changes with context.',
    details: [
      ['How are two trigrams read?', 'The lower trigram often describes the inner condition or foundation; the upper describes the visible field or direction of expression.'],
      ['Why avoid literalism?', 'Water may suggest risk, depth, flow, or persistence. The useful meaning comes from its relationship to the question and the other trigram.'],
    ],
  },
  {
    id: 'roles',
    number: '03',
    title: 'The relational roles',
    subtitle: 'Choosing what in the cast represents the matter',
    summary: 'Traditional Liu Yao assigns roles such as authority, resources, peers, support, and relief. The selected role should match the nature of the question.',
    details: [
      ['Why is role selection important?', 'The same hexagram can answer different questions differently. Selecting a role tells the reading which relationship deserves attention.'],
      ['Is one role always enough?', 'Complex situations may involve more than one role. A careful reader names the primary role and keeps secondary forces visible.'],
    ],
  },
  {
    id: 'movement',
    number: '04',
    title: 'Moving lines',
    subtitle: 'Where a stable pattern begins to turn',
    summary: 'A moving line marks the least settled part of the cast. It is a hinge between current conditions and the pattern that may emerge.',
    details: [
      ['Does movement mean danger?', 'No. Movement means change is active. Whether it helps depends on position, relationship, timing, and the question being asked.'],
      ['How should it influence a decision?', 'Treat it as a prompt to identify the assumption most likely to change. Look for real-world evidence around that hinge.'],
    ],
  },
  {
    id: 'ethics',
    number: '05',
    title: 'Interpretation with humility',
    subtitle: 'Symbolism should widen agency, not replace it',
    summary: 'A responsible reading distinguishes reflection from fact, gives uncertainty a name, and never substitutes for professional care.',
    details: [
      ['What makes a reading responsible?', 'It explains how an interpretation was formed, avoids guaranteed outcomes, and leaves the user with choices they can evaluate.'],
      ['When should divination stop?', 'Medical, legal, financial, and safety concerns require qualified help. Symbolic reflection may accompany that help, never replace it.'],
    ],
  },
]

export default function Learn() {
  const [active, setActive] = useState(TOPICS[0].id)
  const [openDetail, setOpenDetail] = useState('0')
  const topic = TOPICS.find(item => item.id === active)

  return (
    <div>
      <section className="page-section learning-hero">
        <div className="container">
          <p className="section-kicker">Field notes · Liu Yao foundations</p>
          <h1 className="display-section">Learn the grammar beneath the symbol.</h1>
          <p className="text-muted">
            Tradition becomes useful when its concepts can be explained without a veil.
            These notes translate the method into contemporary English while preserving its structure.
          </p>
        </div>
      </section>

      <section className="page-section page-section--light">
        <div className="container learning-layout">
          <nav className="learning-nav" aria-label="Learning topics">
            {TOPICS.map(item => (
              <button
                type="button"
                className={active === item.id ? 'active' : ''}
                onClick={() => { setActive(item.id); setOpenDetail('0') }}
                key={item.id}
              >
                <span>{item.number}</span>
                <div><strong>{item.title}</strong><small>{item.subtitle}</small></div>
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </nav>

          <article className="learning-article" key={topic.id}>
            <header>
              <span>{topic.number}</span>
              <p className="section-kicker">Foundational concept</p>
              <h2>{topic.title}</h2>
              <p>{topic.summary}</p>
            </header>

            <div className="concept-diagram" aria-label="Six lines rising from foundation to consequence">
              {['Consequence', 'Expression', 'Threshold', 'Context', 'Response', 'Impulse'].map((label, index) => (
                <div key={label}><span>{6 - index}</span><i className={index % 2 ? 'yin' : ''} /><strong>{label}</strong></div>
              ))}
            </div>

            <div className="learning-accordions">
              {topic.details.map(([question, answer], index) => {
                const isOpen = openDetail === String(index)
                return (
                  <div className={isOpen ? 'open' : ''} key={question}>
                    <button type="button" onClick={() => setOpenDetail(isOpen ? '' : String(index))} aria-expanded={isOpen}>
                      <span>{question}</span><span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && <p>{answer}</p>}
                  </div>
                )
              })}
            </div>

            <aside className="learning-note">
              <span>Keep in view</span>
              <p>A symbol becomes meaningful through relationship: to its position, to the question, and to what is already true in the user’s life.</p>
            </aside>
          </article>
        </div>
      </section>
    </div>
  )
}
