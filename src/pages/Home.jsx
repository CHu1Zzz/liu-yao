import { Link } from 'react-router-dom'

const schools = [
  {
    number: '01',
    glyph: '甲子',
    title: '八字命理',
    description: '从四柱、十神与岁运中识别长期结构，回答趋势、资源与人生阶段。',
    status: 'ACTIVE',
  },
  {
    number: '02',
    glyph: '紫垣',
    title: '紫微斗数',
    description: '以十二宫与星曜结构审视事业、关系及人生议题的重心变化。',
    status: 'ACTIVE',
  },
  {
    number: '03',
    glyph: '䷀',
    title: '六爻纳甲',
    description: '基于当下问题起卦，以世应、六亲、动变判断事件走向与条件。',
    status: 'ACTIVE',
  },
  {
    number: '04',
    glyph: '九宫',
    title: '奇门遁甲',
    description: '从九宫、八门与时空关系分析具体选择、行动窗口和局势优劣。',
    status: 'NEXT',
  },
  {
    number: '05',
    glyph: '体用',
    title: '梅花易数',
    description: '以时间或数字成卦，通过体用生克聚焦近期事件与应期信号。',
    status: 'NEXT',
  },
  {
    number: '06',
    glyph: 'XVII',
    title: '塔罗象征',
    description: '借由牌阵与象征关系补充心理动因、盲点与可实践的行动建议。',
    status: 'ACTIVE',
  },
]

const process = [
  {
    step: 'I',
    symbol: '⌁',
    title: '提出问题',
    description: '明确主题、现实选项与时间范围，系统先检查输入质量。',
  },
  {
    step: 'II',
    symbol: '六',
    title: '独立推演',
    description: '各体系只读取标准化输入，互不参考彼此的结论。',
  },
  {
    step: 'III',
    symbol: '≠',
    title: '对齐证据',
    description: '系统按主题与时间窗整理支持、反对和条件性意见。',
  },
  {
    step: 'IV',
    symbol: '合',
    title: '形成合参',
    description: '呈现方向、置信度与关键分歧，不把复杂判断压成一句吉凶。',
  },
]

export default function Home() {
  return (
    <div className="home">
      <section className="home-hero">
        <div className="container home-hero__grid">
          <div className="home-hero__copy animate-fade-up">
            <span className="home-hero__status">Four engines live · Two in development</span>
            <p className="section-kicker">Six traditions · One evidence trail</p>
            <h1 className="home-hero__title">
              六派看见
              <span>同一问题</span>
            </h1>
            <p className="home-hero__lead">
              八字、紫微、六爻、奇门、梅花与塔罗分别推演。
              我们对齐时间与证据，保留分歧，给你一份可追溯的合参报告。
            </p>
            <div className="home-hero__actions">
              <Link to="/integrated" className="btn-primary">
                开始合参体验 <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
              <a href="#methodology" className="btn-secondary">
                了解方法
              </a>
            </div>
            <div className="home-hero__proof" aria-label="产品原则">
              <span>独立引擎</span>
              <span>结果可复现</span>
              <span>分歧不隐藏</span>
            </div>
          </div>

          <OracleVisual />
        </div>
      </section>

      <section className="trust-rail" aria-label="产品能力">
        <div className="container trust-rail__inner">
          {[
            ['6', '传统体系统一协议'],
            ['4', '现有确定性引擎'],
            ['100%', '结构化证据链'],
            ['0', '不强行抹平分歧'],
          ].map(([value, label]) => (
            <div className="trust-stat" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="page-section" id="methodology">
        <div className="container">
          <div className="section-heading">
            <p className="section-kicker">The council</p>
            <h2 className="display-section">六种视角，各自成立</h2>
            <p className="text-muted">
              命理结构、易学事件与象征叙事各有边界。系统只在适用范围内使用它们，
              不用一个答案覆盖所有问题。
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

      <section className="page-section page-section--light">
        <div className="container">
          <div className="section-heading section-heading--center">
            <p className="section-kicker">How it works</p>
            <h2 className="display-section">不是投票，是合参</h2>
            <p className="text-muted">
              系统区分“方向一致”与“判断可靠”，让用户看见结论从哪里来。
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

      <section className="page-section">
        <div className="container">
          <div className="consensus-panel">
            <div className="consensus-panel__copy">
              <p className="section-kicker">Consensus, with dissent</p>
              <h2 className="display-section">一致意见之外，分歧更有价值</h2>
              <p>
                同一个选择可能短期有利、长期承压。合参报告会拆开主题、时间与条件，
                同时保留少数意见，而不是输出模糊的平均分。
              </p>
              <Link to="/integrated" className="btn-secondary">
                查看合参流程 <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="consensus-panel__report" aria-label="合参报告示意">
              <p className="section-kicker">Reading 0246 · Preview</p>
              {[
                ['行动窗口', 78, '较强'],
                ['资源条件', 64, '中等'],
                ['长期稳定', 42, '分歧'],
                ['输入质量', 88, '良好'],
              ].map(([label, width, value]) => (
                <div className="report-row" key={label}>
                  <span className="report-row__label">{label}</span>
                  <span className="report-row__track" aria-hidden="true">
                    <span style={{ width: `${width}%` }} />
                  </span>
                  <span className="report-row__value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <div className="closing-cta__inner">
          <p className="section-kicker">Begin a reading</p>
          <h2 className="display-section">让问题变得更清楚</h2>
          <p>
            当前体验由四个已接入引擎完成；奇门与梅花将在通过规则验证后加入，
            不用占位结果冒充正式判断。
          </p>
          <Link to="/integrated" className="btn-primary">
            开始合参体验 <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}

function OracleVisual() {
  const nodes = ['八字', '紫微', '六爻', '奇门', '梅花', '塔罗']
  return (
    <div className="oracle-visual animate-fade-up animate-fade-up--delay-2" aria-label="六派合参星盘视觉">
      <span className="hero-coordinate hero-coordinate--top">N 31°14′ · E 121°28′</span>
      <span className="hero-coordinate hero-coordinate--bottom">READING / 2026.07</span>
      <div className="oracle-visual__halo" aria-hidden="true" />
      <div className="oracle-visual__orbit" aria-hidden="true">
        {nodes.map(node => <span className="oracle-node" key={node}>{node}</span>)}
      </div>
      <div className="oracle-visual__core" aria-hidden="true">
        <strong>合</strong>
        <small>Consensus</small>
      </div>

      <div className="artifact-card artifact-card--hex" aria-hidden="true">
        <div className="artifact-card__label"><span>Liu Yao</span><span>䷿</span></div>
        <div className="hex-lines">
          <span className="hex-line hex-line--solid" />
          <span className="hex-line" />
          <span className="hex-line hex-line--solid" />
          <span className="hex-line" />
          <span className="hex-line" />
          <span className="hex-line hex-line--solid" />
        </div>
      </div>

      <div className="artifact-card artifact-card--qimen" aria-hidden="true">
        <div className="artifact-card__label"><span>Qi Men</span><span>九宫</span></div>
        <div className="qimen-grid">
          {['巽', '离', '坤', '震', '中', '兑', '艮', '坎', '乾'].map(item => <span key={item}>{item}</span>)}
        </div>
      </div>

      <div className="artifact-card artifact-card--tarot" aria-hidden="true">
        <div className="artifact-card__label"><span>Tarot</span><span>XVII</span></div>
        <div className="tarot-glyph">✦</div>
      </div>
    </div>
  )
}
