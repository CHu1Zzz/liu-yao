import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  { path: '/', label: 'Home' },
  { path: '/divination', label: 'Liu Yao Cast' },
  { path: '/learn', label: 'Field Notes' },
  { path: '/practice', label: 'Practice' },
  { path: '/integrated', label: 'Begin a Reading', featured: true },
]

export default function Header() {
  const location = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [location.pathname])

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link to="/" className="nav__brand" aria-label="Arcana Consensus home">
          <span className="nav__mark" aria-hidden="true">AC</span>
          <span className="nav__brand-copy">
            <span className="nav__logo">Arcana Consensus</span>
            <small>Six lenses · One clear record</small>
          </span>
        </Link>

        <button
          className="nav__menu"
          type="button"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          onClick={() => setOpen(value => !value)}
        >
          <MenuIcon open={open} />
        </button>

        <nav aria-label="Primary navigation">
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
