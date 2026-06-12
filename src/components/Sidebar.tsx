import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

interface SectionState {
  [key: string]: boolean
}

const defaultOpenSections: SectionState = {
  nav: true,
  wiki: true,
  guide: false,
}

function getInitialSectionState(): SectionState {
  try {
    const saved = localStorage.getItem('sidebar_sections')
    if (saved) return JSON.parse(saved)
  } catch { /* ignore */ }
  return { ...defaultOpenSections }
}

interface NavSection {
  key: string
  title: string
  items: { label: string; path: string }[]
}

const sections: NavSection[] = [
  {
    key: 'nav',
    title: '导航',
    items: [
      { label: '首页', path: '/' },
      { label: '百科总览', path: '/departments' },
      { label: '攻略指南', path: '/guide' },
    ],
  },
  {
    key: 'wiki',
    title: '百科',
    items: [
      { label: '科室', path: '/departments' },
      { label: '疾病', path: '/diseases' },
      { label: '检查', path: '/examinations' },
      { label: '员工', path: '/staff' },
      { label: '机制', path: '/mechanics' },
    ],
  },
  {
    key: 'guide',
    title: '指南',
    items: [
      { label: '入门攻略', path: '/guide' },
      { label: 'DLC', path: '/dlc' },
      { label: '模组', path: '/mods' },
      { label: '关于', path: '/about' },
    ],
  },
]

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [openSections, setOpenSections] = useState<SectionState>(getInitialSectionState)

  useEffect(() => {
    localStorage.setItem('sidebar_sections', JSON.stringify(openSections))
  }, [openSections])

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <aside
      style={{
        position: 'fixed',
        top: '56px',
        left: 0,
        bottom: 0,
        width: '280px',
        backgroundColor: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-subtle)',
        zIndex: 45,
        overflowY: 'auto',
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s cubic-bezier(0.45, 0.05, 0.55, 0.95)',
      }}
    >
      <div style={{ padding: '16px 0' }}>
        {sections.map((section) => (
          <div key={section.key} style={{ marginBottom: '8px' }}>
            <button
              onClick={() => toggleSection(section.key)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 20px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase' as const,
                letterSpacing: '1.5px',
                color: 'var(--text-secondary)',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              <span>{section.title}</span>
              <ChevronDown
                size={14}
                style={{
                  transform: openSections[section.key] ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.3s cubic-bezier(0.45, 0.05, 0.55, 0.95)',
                }}
              />
            </button>

            <div
              style={{
                maxHeight: openSections[section.key] ? '400px' : '0',
                overflow: 'hidden',
                transition: 'max-height 0.3s cubic-bezier(0.45, 0.05, 0.55, 0.95)',
              }}
            >
              {section.items.map((item) => (
                <NavLink
                  key={item.path + item.label}
                  to={item.path}
                  onClick={() => onClose()}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    isActive ? 'sidebar-link sidebar-link--active' : 'sidebar-link'
                  }
                  style={({ isActive }) => ({
                    display: 'block',
                    padding: '8px 20px 8px 22px',
                    fontSize: '14px',
                    color: isActive ? 'var(--clinical-blue)' : 'var(--deep-blue)',
                    textDecoration: 'none',
                    fontFamily: "'Lato', sans-serif",
                    borderLeft: isActive ? '2px solid var(--clinical-blue)' : '2px solid transparent',
                    transition: 'color 0.2s cubic-bezier(0.25, 0.1, 0.25, 1), border-left-color 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  })}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>
    </aside>
  )
}
