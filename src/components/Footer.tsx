import { Link } from 'react-router-dom'

interface FooterLink {
  label: string
  href?: string
  to?: string
  external?: boolean
}

interface FooterColumn {
  title: string
  links: FooterLink[]
}

const columns: FooterColumn[] = [
  {
    title: '社区资源',
    links: [
      { label: 'Steam 商店页面', href: 'https://store.steampowered.com/app/868360/Project_Hospital/', external: true },
      { label: '官方论坛', href: 'https://forum.oxymorongames.com/', external: true },
      { label: '开发博客', href: 'https://www.oxymorongames.com/', external: true },
      { label: '中文玩家群', href: '#' },
    ],
  },
  {
    title: '站内导航',
    links: [
      { label: '科室百科', to: '/departments' },
      { label: '疾病大全', to: '/diseases' },
      { label: '检查项目', to: '/examinations' },
      { label: '员工系统', to: '/staff' },
      { label: '新手指南', to: '/guide' },
    ],
  },
  {
    title: '关于本站',
    links: [
      { label: '游戏介绍', to: '/about' },
      { label: '更新日志', to: '/about' },
      { label: '使用协议', to: '/about' },
      { label: '隐私说明', to: '/about' },
    ],
  },
]

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: 'var(--deep-blue)',
        color: 'rgba(255,255,255,0.65)',
        padding: '64px 32px 24px',
        marginLeft: '0',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '40px',
          marginBottom: '40px',
        }}
      >
        {columns.map((col) => (
          <div key={col.title}>
            <h4
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontWeight: 500,
                fontSize: '14px',
                letterSpacing: '1px',
                color: '#fff',
                marginBottom: '16px',
              }}
            >
              {col.title}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {col.links.map((link) => (
                <li key={link.label} style={{ marginBottom: '8px' }}>
                  {link.to ? (
                    <Link
                      to={link.to}
                      style={{
                        color: 'rgba(255,255,255,0.65)',
                        textDecoration: 'none',
                        fontSize: '14px',
                        transition: 'color 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget
                        el.style.color = '#fff'
                        el.style.textDecoration = 'underline'
                        el.style.textDecorationColor = 'var(--ekg-crimson)'
                        el.style.textUnderlineOffset = '3px'
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget
                        el.style.color = 'rgba(255,255,255,0.65)'
                        el.style.textDecoration = 'none'
                      }}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      style={{
                        color: 'rgba(255,255,255,0.65)',
                        textDecoration: 'none',
                        fontSize: '14px',
                        transition: 'color 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget
                        el.style.color = '#fff'
                        el.style.textDecoration = 'underline'
                        el.style.textDecorationColor = 'var(--ekg-crimson)'
                        el.style.textUnderlineOffset = '3px'
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget
                        el.style.color = 'rgba(255,255,255,0.65)'
                        el.style.textDecoration = 'none'
                      }}
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div
        style={{
          borderTop: '1px solid rgba(255,255,255,0.1)',
          paddingTop: '24px',
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
          &copy; 2026 医院计划 Wiki · 本Wiki由玩家社区维护，内容仅供参考
        </p>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
          Project Hospital &copy; Oxymoron Games
        </p>
      </div>
    </footer>
  )
}
