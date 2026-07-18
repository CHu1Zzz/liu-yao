import { Link } from 'react-router-dom'
import orreryVisual from '../assets/arcana-consensus-orrery.svg'

const schools = [
  {
    number: '01',
    glyph: '☯',
    title: 'BaZi · Four Pillars',
    description: 'Reads the architecture beneath a life: season, capacity, recurring pressure, and the long horizon of change.',
    status: 'LIVE',
  },
  {
    number: '02',
    glyph: '✦',
    title: 'Zi Wei Dou Shu',
    description: 'Maps symbolic stars across life domains, revealing where attention gathers and where choices carry unusual weight.',
    status: 'LIVE',
  },
  {
    number: '03',
    glyph: '☰',
    title: 'Liu Yao',
    description: 'Casts the present moment into six lines, tracing the forces already moving inside a specific question.',
    status: 'LIVE',
  },
  {
    number: '04',
    glyph: '▦',
    title: 'Qi Men Dun Jia',
    description: 'Examines timing, orientation, and strategic position to ask not only what is possible, but when movement is wise.',
    status: 'IN STUDY',
  },
  {
    number: '05',
    glyph: '◇',
    title: 'Mei Hua Yi Shu',
    description: 'Turns number and moment into pattern, seeking the subtle relationship between essence, use, and response.',
    status: 'IN STUDY',
  },
  {
    number: '06',
    glyph: 'XVII',
    title: 'Tarot',
    description: 'Adds a symbolic and psychological mirror: motive, shadow, possibility, and the story a choice is becoming.',
    status: 'LIVE',
  },
]

const process = [
  {
    step: 'I',
    symbol: '◇',
    title: 'Shape the question',
    description: 'A reading begins by giving uncertainty a boundary: the choice, the horizon, and the life it may touch.',
  },
  {
    step: 'II',
    symbol: '04',
    title: 'Read independently',
    description: 'Each active tradition receives the same brief and forms its view without seeing another school’s answer.',
  },
  {
    step: 'III',
    symbol: '≠',
    title: 'Make tension visible',
    description: 'Agreement, dissent, and changes of position are recorded as a sequence you can revisit—not hidden in an average.',
  },
  {
    step: 'IV',
    symbol: 'ONE',
    title: 'Form a living synthesis',
    description: 'The report offers direction, confidence, minority views, and one grounded action without pretending the future is fixed.',
  },
]

const principles = [
  ['Independence', 'Each tradition speaks before it listens.'],
  ['Traceability', 'Every conclusion keeps the path that formed it.'],
  ['Humility', 'Dissent remains visible when certainty would be dishonest.'],
]

export default function Home() {
  return (
    <div className="home">
      <section className="home-hero">
        <div className="container home-hero__grid">
          <div className="home-hero__copy animate-fade-up">
            <span className="home-hero__status">Four engines live · Two traditions in study</span>
            <p className="section-kicker">Six traditions · One evidence trail</p>
            <h1 className="home-hero__title">
              The future is not
              <span>one voice.</span>
            </h1>
            <p className="home-hero__lead">
              Where one tradition sees structure, another sees timing, motive, or change.
              Arcana Consensus lets them disagree—then shows you the path toward a clearer choice.
            </p>
            <div className="home-hero__actions">
              <Link to="/integrated" className="btn-primary">
                Begin a reading <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
              <a href="#methodology" className="btn-secondary">Explore the method</a>
            </div>
            <div className="home-hero__proof" aria-label="Product principles">
              <span>Independent lenses</span>
              <span>Reviewable reasoning</span>
              <span>Dissent preserved</span>
            </div>
          </div>

          <OracleVisual />
        </div>
      </section>

      <section className="trust-rail" aria-label="Reading capabilities">
        <div className="container trust-rail__inner">
          {[
            ['06', 'traditions in one council'],
            ['04', 'deterministic engines live'],
            ['02', 'reviewable reasoning rounds'],
            ['∞', 'room for honest uncertainty'],
          ].map(([value, label]) => (
            <div className="trust-stat" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="page-section home-manifesto">
        <div className="container home-manifesto__grid">
          <div>
            <p className="section-kicker">A quieter kind of clarity</p>
            <h2 className="display-section">A reading should reveal its reasoning, not demand your belief.</h2>
          </div>
          <div className="home-manifesto__principles">
            {principles.map(([title, description], index) => (
              <article key={title}>
                <span>0{index + 1}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section page-section--light" id="methodology">
        <div className="container">
          <div className="section-heading">
            <p className="section-kicker">The council</p>
            <h2 className="display-section">Six ways of seeing.<br />None mistaken for the whole.</h2>
            <p className="text-muted">
              Destiny structure, event divination, strategic timing, and symbolic psychology each have a boundary.
              The council respects those boundaries before it seeks common ground.
            </p>
          </div>
          <div className="school-grid">
            {schools.map(school => (
              <article className="school-card" key={school.number}>
                <span className="school-card__number">{school.number}</span>
                <span className="school-card__tag">{school.status}</span>
                <div className="school-card__glyph" aria-hidden="true">{school.glyph}</div>
                <h3>{school.title}</h3>
                <p>{school.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-heading section-heading--center">
            <p className="section-kicker">The path of a reading</p>
            <h2 className="display-section">Not a vote. A conversation with a memory.</h2>
            <p className="text-muted">
              The process keeps both the answer and the movement that shaped it, so you can return to the moment where the traditions parted.
            </p>
          </div>
          <div className="process-grid">
            {process.map(item => (
              <article className="process-card" key={item.step}>
                <div className="process-card__top">
                  <span className="process-card__step">{item.step}</span>
                  <span className="process-card__symbol" aria-hidden="true">{item.symbol}</span>
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section page-section--light">
        <div className="container">
          <div className="consensus-panel">
            <div className="consensus-panel__copy">
              <p className="section-kicker">Consensus, with dissent</p>
              <h2 className="display-section">The minority view may hold the question you have not asked yet.</h2>
              <p>
                A choice can be promising in the near term and costly over time. The report separates direction,
                intensity, and uncertainty—then preserves the school that saw the matter differently.
              </p>
              <Link to="/integrated" className="btn-secondary">
                See the reading experience <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="consensus-panel__report" aria-label="Sample consensus report">
              <p className="section-kicker">Reading 0246 · A living record</p>
              {[
                ['Opening to act', 78, 'Strong'],
                ['Conditions in place', 64, 'Emerging'],
                ['Long-range stability', 42, 'Contested'],
                ['Question clarity', 88, 'Clear'],
              ].map(([label, width, value]) => (
                <div className="report-row" key={label}>
                  <span className="report-row__label">{label}</span>
                  <span className="report-row__track" aria-hidden="true"><span style={{ width: `${width}%` }} /></span>
                  <span className="report-row__value">{value}</span>
                </div>
              ))}
              <div className="sample-dissent">
                <span>Minority note</span>
                <p>Timing appears open, but the long horizon asks for one more proof before commitment.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <div className="closing-cta__inner">
          <p className="section-kicker">Begin where certainty ends</p>
          <h2 className="display-section">Let the question become more honest.</h2>
          <p>
            Four verified engines are available today. Qi Men and Mei Hua will enter the council only after their rules and explanations meet the same standard.
          </p>
          <Link to="/integrated" className="btn-primary">
            Begin a reading <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}

function OracleVisual() {
  return (
    <figure className="oracle-artwork animate-fade-up animate-fade-up--delay-2">
      <div className="oracle-artwork__aura" aria-hidden="true" />
      <img
        src={orreryVisual}
        alt="An intricate celestial orrery connecting BaZi, Zi Wei, Liu Yao, Qi Men, Mei Hua, and Tarot around a consensus chamber"
      />
      <figcaption>
        <span>THE ARCANA ORRERY</span>
        <span>Six lenses orbit one question</span>
      </figcaption>
    </figure>
  )
}
