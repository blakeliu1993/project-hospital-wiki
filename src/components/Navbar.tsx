import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Menu, X } from 'lucide-react'

interface NavbarProps {
  onMenuClick: () => void
  sidebarOpen: boolean
}

export default function Navbar({ onMenuClick, sidebarOpen }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '56px',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        transition: 'background-color 0.3s ease, backdrop-filter 0.3s ease',
        backgroundColor: scrolled ? 'rgba(30, 42, 58, 0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={onMenuClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: 'none',
            background: scrolled ? 'rgba(255,255,255,0.1)' : 'rgba(30,42,58,0.06)',
            cursor: 'pointer',
            color: scrolled ? '#fff' : 'var(--text-primary)',
            transition: 'background-color 0.2s ease, color 0.2s ease',
          }}
          aria-label="Toggle menu"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link
          to="/"
          style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontSize: '20px',
            fontWeight: 500,
            color: 'var(--clinical-blue)',
            textDecoration: 'none',
            letterSpacing: '-0.3px',
          }}
        >
          医院计划 Wiki
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: 'none',
            background: scrolled ? 'rgba(255,255,255,0.1)' : 'rgba(30,42,58,0.06)',
            cursor: 'pointer',
            color: scrolled ? '#fff' : 'var(--text-primary)',
            transition: 'background-color 0.2s ease, color 0.2s ease',
          }}
          aria-label="Search"
        >
          <Search size={18} />
        </button>
      </div>
    </nav>
  )
}
