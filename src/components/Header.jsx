import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  { path: '/', label: '首页' },
  { path: '/divination', label: '六爻起卦' },
  { path: '/learn', label: '术数知识' },
  { path: '/practice', label: '互动练习' },
  { path: '/integrated', label: '开始合参', featured: true },
]

export default function Header() {
  const location = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [location.pathname])

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link to="/" className="nav__brand" aria-label="Arcana Consensus 首页">
          <span className="nav__mark" aria-hidden="true">合</span>
          <span className="nav__brand-copy">
            <span className="nav__logo">玄机共占</span>
            <small>Arcana Consensus</small>
          </span>
        </Link>

        <button
          className="nav__menu"
          type="button"
          aria-label={open ? '关闭导航' : '打开导航'}
          aria-expanded={open}
          onClick={() => setOpen(value => !value)}
        >
          <MenuIcon open={open} />
        </button>

        <nav aria-label="主导航">
          <ul className={`nav__links ${open ? 'nav__links--open' : ''}`}>
            {links.map(({ path, label, featured }) => {
              const active = location.pathname === path
              return (
                <li key={path}>
                  <Link
                    to={path}
                    aria-current={active ? 'page' : undefined}
                    className={[
                      'nav__link',
                      active ? 'nav__link--active' : '',
                      featured ? 'nav__link--featured' : '',
                    ].filter(Boolean).join(' ')}
                  >
                    {label}
                    {featured && <span aria-hidden="true">↗</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}

function MenuIcon({ open }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d={open ? 'M4 4l10 10M14 4L4 14' : 'M3 5.5h12M3 12.5h12'}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.4"
      />
    </svg>
  )
}
