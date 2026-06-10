import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero hero--light">
        <div className="animate-fade-up">
          <p className="hero__eyebrow">多流派整合 · 共同议事</p>
          <h1 className="hero__title">玄机共占</h1>
          <p className="hero__subtitle">
            八字 · 紫微 · 六爻 · 塔罗 四大流派<br />
            自动起卦 · 互相辩论 · 达成共识
          </p>
          <div className="hero__actions">
            <Link to="/integrated" className="btn-primary">开启四派议事</Link>
            <Link to="/divination" className="btn-secondary">单派六爻</Link>
          </div>
        </div>
      </section>

      {/* Four Schools */}
      <section className="page-section page-section--dark">
        <div className="container">
          <h2 className="display-section" style={{ textAlign: 'center', marginBottom: 16, color: '#fff' }}>
            四派共聚
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', textAlign: 'center', marginBottom: 48 }}>
            不同流派,不同视角,共寻答案
          </p>
          <div className="feature-grid--3">
            {[
              { icon: '☯', title: '八字命理', desc: '根据出生年月日时推算四柱,以日主旺衰论命', tag: '子平' },
              { icon: '✦', title: '紫微斗数', desc: '十二宫与十四主星排盘,定命宫与身宫格局', tag: '星系' },
              { icon: '☰', title: '六爻占卜', desc: '周易六爻,动变神煞,用神世应俱全', tag: '古典' },
              { icon: '☆', title: '塔罗牌', desc: '78 张神秘牌阵,过去·现在·未来三时位', tag: '西方' },
            ].map(({ icon, title, desc, tag }) => (
              <div key={title} className="card--dark" style={{ textAlign: 'center', padding: '40px 24px' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>{icon}</div>
                <h3 className="display-card" style={{ marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5, marginBottom: 20 }}>{desc}</p>
                <span className="method-card__tag">{tag}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="page-section page-section--white">
        <div className="container">
          <h2 className="display-section" style={{ textAlign: 'center', marginBottom: 48 }}>
            议事流程
          </h2>
          <div className="feature-grid--3">
            {[
              { step: '01', title: '输入信息', desc: '提供生辰八字与想问之事,系统据此启动各派' },
              { step: '02', title: '四派起卦', desc: '八字排盘、紫微安星、六爻摇卦、塔罗抽牌' },
              { step: '03', title: '互相辩论', desc: '观点不一则展开辩论,各陈依据,逐步让步' },
              { step: '04', title: '达成共识', desc: '加权综合四派观点,产出事业·爱情·健康三个维度' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
                <div style={{
                  fontSize: 14, fontWeight: 600, color: 'var(--color-primary)',
                  letterSpacing: '0.1em', marginBottom: 12,
                }}>STEP {step}</div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.5 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three Dimensions */}
      <section className="page-section page-section--light">
        <div className="container">
          <h2 className="display-section" style={{ textAlign: 'center', marginBottom: 16 }}>
            三大维度
          </h2>
          <p style={{ fontSize: 17, color: 'var(--color-ink-muted)', textAlign: 'center', marginBottom: 48 }}>
            每一维度都由四派共同论证
          </p>
          <div className="feature-grid--3">
            {[
              { icon: '⚒', title: '事业', desc: '官禄宫·官杀·卦象事业爻·权杖牌,综合作答' },
              { icon: '♥', title: '爱情', desc: '夫妻宫·桃花·妻财·圣杯牌,共同推演' },
              { icon: '☤', title: '健康', desc: '疾厄宫·五行平衡·身宫·星币牌,综合判断' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
                <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.5 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="page-section page-section--dark" style={{ padding: '100px 24px', textAlign: 'center' }}>
        <div className="container--narrow">
          <h2 className="display-section" style={{ color: '#fff', marginBottom: 16 }}>立即体验</h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', marginBottom: 40 }}>
            让四大流派为你的问题共聚一堂
          </p>
          <Link to="/integrated" className="btn-primary" style={{ fontSize: 17 }}>
            开启四派议事
          </Link>
        </div>
      </section>
    </div>
  )
}
