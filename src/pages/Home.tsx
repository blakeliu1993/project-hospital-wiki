import { useRef, useEffect, memo } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Layout from '../components/Layout'
import {
  Stethoscope,
  Bug,
  Thermometer,
  Microscope,
  Users,
  Building2,
  Settings,
  Map,
  Download,
  Puzzle,
  AlertTriangle,
  Trophy,
  ChevronRight,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ─────────────────────── EKG Canvas (isolated, memoized) ─────────────────────── */
const EKGCanvas = memo(function EKGCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    let width = 0
    let height = 0

    function resize() {
      const parent = canvas!.parentElement
      if (!parent) return
      const dpr = window.devicePixelRatio || 1
      width = parent.clientWidth
      height = parent.clientHeight
      canvas!.width = width * dpr
      canvas!.height = height * dpr
      ctx!.scale(dpr, dpr)
    }

    let currentX = 0
    const speed = 2

    function animate() {
      if (!ctx || !canvas) return

      // Fade trail
      ctx.fillStyle = 'rgba(244, 246, 248, 0.06)'
      ctx.fillRect(0, 0, width, height)

      const baseline = height / 2
      const scale = Math.min(width, height) / 400
      const segmentWidth = 100 * scale

      if (currentX < width + segmentWidth) {
        ctx.save()
        ctx.beginPath()

        // P wave
        const sx = currentX
        ctx.moveTo(sx, baseline)
        ctx.lineTo(sx + 10 * scale, baseline)
        ctx.lineTo(sx + 15 * scale, baseline - 10 * scale)
        ctx.lineTo(sx + 20 * scale, baseline)

        // PR segment
        ctx.lineTo(sx + 30 * scale, baseline)

        // QRS complex
        ctx.lineTo(sx + 35 * scale, baseline + 5 * scale)
        ctx.lineTo(sx + 40 * scale, baseline - 50 * scale)
        ctx.lineTo(sx + 45 * scale, baseline + 10 * scale)
        ctx.lineTo(sx + 50 * scale, baseline)

        // ST segment
        ctx.lineTo(sx + 60 * scale, baseline)

        // T wave
        ctx.lineTo(sx + 68 * scale, baseline - 15 * scale)
        ctx.lineTo(sx + 76 * scale, baseline)

        ctx.lineTo(sx + segmentWidth, baseline)

        ctx.strokeStyle = '#D94F4F'
        ctx.lineWidth = 2.5
        ctx.shadowColor = 'rgba(217, 79, 79, 0.3)'
        ctx.shadowBlur = 6
        ctx.stroke()
        ctx.shadowBlur = 0
        ctx.restore()

        currentX += speed
      } else {
        currentX = 0
        ctx.fillStyle = 'rgba(244, 246, 248, 0.35)'
        ctx.fillRect(0, 0, width, height)
        // eslint-disable-next-line no-console
        console.log('Patient admitted. Monitoring vitals...')
      }

      animId = requestAnimationFrame(animate)
    }

    resize()
    ctx.fillStyle = '#F4F6F8'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    currentX = 0
    animate()

    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
      }}
    />
  )
})

/* ─────────────────────── Stat Counter ─────────────────────── */
const stats = [
  { target: 13, suffix: '', label: '科室' },
  { target: 200, suffix: '+', label: '症状' },
  { target: 100, suffix: '+', label: '疾病' },
  { target: 50, suffix: '+', label: '检查与治疗' },
]

function StatsBar() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const numberRefs = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      numberRefs.current.forEach((el, i) => {
        if (!el) return
        const obj = { val: 0 }
        gsap.to(obj, {
          val: stats[i].target,
          duration: 1.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            once: true,
          },
          delay: i * 0.15,
          onUpdate: () => {
            el.textContent = Math.round(obj.val) + stats[i].suffix
          },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={sectionRef}
      style={{
        backgroundColor: 'var(--bg-panel)',
        padding: '24px 32px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 'clamp(24px, 5vw, 64px)',
        flexWrap: 'wrap',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      {stats.map((stat, i) => (
        <div key={stat.label} style={{ textAlign: 'center' }}>
          <span
            ref={(el) => { numberRefs.current[i] = el }}
            style={{
              display: 'block',
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: '36px',
              color: 'var(--deep-blue)',
              lineHeight: 1.2,
            }}
          >
            0{stat.suffix}
          </span>
          <span
            style={{
              fontSize: '13px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
            }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ─────────────────────── Portal Cards ─────────────────────── */
const portalCards = [
  { icon: Stethoscope, title: '科室', desc: '急诊科、外科、心脏科等 13 个专业科室', count: '13', path: '/departments' },
  { icon: Bug, title: '疾病', desc: '从普通感冒到罕见病症的完整目录', count: '100+', path: '/diseases' },
  { icon: Thermometer, title: '症状', desc: '患者症状及其临床表现的完整手册', count: '200+', path: '/diseases' },
  { icon: Microscope, title: '检查', desc: '实验室检测、影像学和体格检查', count: '50+', path: '/examinations' },
  { icon: Users, title: '员工', desc: '医生、护士、清洁工和接待员', count: '8', path: '/staff' },
  { icon: Building2, title: '建筑与房间', desc: '建造指南、房间类型和设备布局', count: '25+', path: '/departments' },
  { icon: Settings, title: '游戏机制', desc: '声誉、保险、患者流动和 AI 行为', count: '12', path: '/mechanics' },
  { icon: Map, title: '攻略', desc: '从第一家诊所到繁忙医院', count: '6', path: '/guide' },
  { icon: Download, title: 'DLC', desc: '四个扩展包的详细介绍', count: '4', path: '/dlc' },
  { icon: Puzzle, title: '模组', desc: '社区创作内容展示', count: '20+', path: '/mods' },
  { icon: AlertTriangle, title: '事件', desc: '随机紧急情况和灾难场景', count: '8', path: '/mechanics' },
  { icon: Trophy, title: '成就', desc: '所有 Steam 成就及解锁方法', count: '40', path: '/about' },
]

function CategoryPortalGrid() {
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!gridRef.current) return
      const cards = gridRef.current.querySelectorAll('.portal-card')
      gsap.from(cards, {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 80%',
          once: true,
        },
      })
    }, gridRef)

    return () => ctx.revert()
  }, [])

  return (
    <div style={{ padding: '64px 0' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}
      >
        <h2
          style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '24px',
            color: 'var(--deep-blue)',
            letterSpacing: '-0.3px',
            margin: 0,
          }}
        >
          浏览百科
        </h2>
        <Link
          to="/departments"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '14px',
            color: 'var(--clinical-blue)',
            textDecoration: 'none',
            fontFamily: "'Lato', sans-serif",
          }}
        >
          查看全部 <ChevronRight size={14} />
        </Link>
      </div>

      <div
        ref={gridRef}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        {portalCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.title}
              to={card.path}
              className="portal-card"
              style={{
                display: 'block',
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '16px',
                textDecoration: 'none',
                transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                willChange: 'transform',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(30, 42, 58, 0.10)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-sidebar)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '12px',
                  color: 'var(--clinical-blue)',
                }}
              >
                <Icon size={20} />
              </div>
              <h3
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: '16px',
                  color: 'var(--clinical-blue)',
                  margin: '0 0 6px',
                }}
              >
                {card.title}
              </h3>
              <p
                style={{
                  fontSize: '14px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                  margin: '0 0 12px',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {card.desc}
              </p>
              <span
                style={{
                  display: 'inline-block',
                  backgroundColor: 'rgba(74, 126, 187, 0.10)',
                  color: 'var(--clinical-blue)',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase' as const,
                  letterSpacing: '0.8px',
                  padding: '4px 10px',
                  borderRadius: '12px',
                }}
              >
                {card.count} 篇文章
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

/* ─────────────────────── News Sidebar ─────────────────────── */
const newsItems = [
  {
    date: '2026年1月15日',
    title: 'Traumatology DLC 深度解析',
    preview: '最新扩展包的灾难场景和烧伤治疗机制攻略。',
  },
  {
    date: '2026年1月8日',
    title: '模组推荐：真实诊断系统',
    preview: '这个热门社区模组用真实医学知识重做了诊断系统。',
  },
  {
    date: '2025年12月20日',
    title: '版本 1.2.23358 更新说明',
    preview: '最新更新包含新的房间模板和员工 AI 改进。',
  },
  {
    date: '2025年12月12日',
    title: '社区挑战：1000 名患者',
    preview: '你能治疗 1000 名患者而不出一次事故吗？',
  },
  {
    date: '2025年11月28日',
    title: '新手指南已更新',
    preview: '完全重写的新手入门教程，包含新截图和技巧。',
  },
]

function NewsSidebar() {
  const sidebarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sidebarRef.current) return
      gsap.from(sidebarRef.current, {
        x: 16,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sidebarRef.current,
          start: 'top 85%',
          once: true,
        },
      })
      const items = sidebarRef.current.querySelectorAll('.news-item')
      gsap.from(items, {
        opacity: 0,
        y: 10,
        duration: 0.4,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sidebarRef.current,
          start: 'top 85%',
          once: true,
        },
      })
    }, sidebarRef)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={sidebarRef}
      style={{
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        padding: '16px',
        maxHeight: '600px',
        overflowY: 'auto',
        minWidth: '280px',
        width: '320px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '16px',
        }}
      >
        <h3
          style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '18px',
            color: 'var(--deep-blue)',
            margin: 0,
          }}
        >
          最新动态
        </h3>
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: 'var(--ekg-crimson)',
            display: 'inline-block',
            animation: 'pulse-dot 1.5s infinite',
          }}
        />
      </div>

      {newsItems.map((item, i) => (
        <div
          key={i}
          className="news-item"
          style={{
            paddingBottom: '12px',
            marginBottom: '12px',
            borderBottom: i < newsItems.length - 1 ? '1px solid var(--border-subtle)' : undefined,
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase' as const,
              color: 'var(--text-secondary)',
              letterSpacing: '0.5px',
            }}
          >
            {item.date}
          </span>
          <h4
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: 'var(--clinical-blue)',
              margin: '4px 0',
              lineHeight: 1.4,
            }}
          >
            {item.title}
          </h4>
          <p
            style={{
              fontSize: '13px',
              color: 'var(--text-secondary)',
              margin: 0,
              lineHeight: 1.4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.preview}
          </p>
        </div>
      ))}

      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  )
}

/* ─────────────────────── Footer Data Hubs ─────────────────────── */
const footerHubs = [
  {
    title: '游戏系统',
    items: [
      { label: '诊断', path: '/mechanics' },
      { label: '治疗', path: '/diseases' },
      { label: '声誉', path: '/mechanics' },
      { label: '经济', path: '/mechanics' },
      { label: '建筑', path: '/departments' },
      { label: '员工', path: '/staff' },
    ],
  },
  {
    title: '内容分类',
    items: [
      { label: '科室', path: '/departments' },
      { label: '疾病', path: '/diseases' },
      { label: '检查', path: '/examinations' },
      { label: '物品', path: '/examinations' },
      { label: 'NPC', path: '/staff' },
    ],
  },
  {
    title: '资源',
    items: [
      { label: 'Steam 商店', href: '#' },
      { label: '官方论坛', href: '#' },
      { label: 'Wiki 编辑指南', path: '/guide' },
      { label: '常见问题', path: '/guide' },
    ],
  },
]

function FooterDataHubs() {
  const hubsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!hubsRef.current) return
      const cols = hubsRef.current.querySelectorAll('.hub-column')
      gsap.from(cols, {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: hubsRef.current,
          start: 'top 90%',
          once: true,
        },
      })
    }, hubsRef)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={hubsRef}
      style={{
        backgroundColor: 'var(--deep-blue)',
        padding: '64px 32px 32px',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '40px',
        }}
      >
        {footerHubs.map((hub) => (
          <div key={hub.title} className="hub-column">
            <h4
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontWeight: 500,
                fontSize: '14px',
                textTransform: 'uppercase' as const,
                letterSpacing: '1px',
                color: '#fff',
                marginBottom: '16px',
              }}
            >
              {hub.title}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {hub.items.map((item) => (
                <li key={item.label} style={{ marginBottom: '8px' }}>
                  {'href' in item ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: 'rgba(255,255,255,0.65)',
                        textDecoration: 'none',
                        fontSize: '14px',
                        transition: 'color 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#fff'
                        e.currentTarget.style.textDecoration = 'underline'
                        e.currentTarget.style.textDecorationColor = 'var(--ekg-crimson)'
                        e.currentTarget.style.textUnderlineOffset = '3px'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'rgba(255,255,255,0.65)'
                        e.currentTarget.style.textDecoration = 'none'
                      }}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      to={item.path || '#'}
                      style={{
                        color: 'rgba(255,255,255,0.65)',
                        textDecoration: 'none',
                        fontSize: '14px',
                        transition: 'color 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#fff'
                        e.currentTarget.style.textDecoration = 'underline'
                        e.currentTarget.style.textDecorationColor = 'var(--ekg-crimson)'
                        e.currentTarget.style.textUnderlineOffset = '3px'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'rgba(255,255,255,0.65)'
                        e.currentTarget.style.textDecoration = 'none'
                      }}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─────────────────────── Hero Section ─────────────────────── */
function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const headline = heroRef.current?.querySelector('.hero-headline')
      const subline = heroRef.current?.querySelector('.hero-subline')
      const searchBar = heroRef.current?.querySelector('.hero-search')

      if (headline) {
        gsap.from(headline, { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out', delay: 0 })
      }
      if (subline) {
        gsap.from(subline, { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out', delay: 0.4 })
      }
      if (searchBar) {
        gsap.from(searchBar, { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out', delay: 0.6 })
      }
    }, heroRef)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={heroRef}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '480px',
        height: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#F4F6F8',
      }}
    >
      <EKGCanvas />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          padding: '0 24px',
          maxWidth: '600px',
        }}
      >
        <h1
          className="hero-headline"
          style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: 'clamp(36px, 5vw, 64px)',
            color: 'var(--clinical-blue)',
            letterSpacing: '-0.5px',
            lineHeight: 1.15,
            margin: '0 0 16px',
          }}
        >
          医院计划 Wiki
        </h1>
        <p
          className="hero-subline"
          style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '18px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            maxWidth: '560px',
            margin: '0 auto 24px',
          }}
        >
          最全面的医院模拟游戏百科，由玩家社区维护
        </p>
        <div
          className="hero-search"
          style={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <input
            type="text"
            placeholder="搜索症状、疾病、科室..."
            style={{
              width: '400px',
              maxWidth: '90vw',
              height: '40px',
              borderRadius: '20px',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-panel)',
              padding: '0 20px',
              fontSize: '14px',
              fontFamily: "'Lato', sans-serif",
              color: 'var(--text-primary)',
              outline: 'none',
              transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--clinical-blue)'
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(74, 126, 187, 0.15)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          />
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────── Home Page ─────────────────────── */
export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <HeroSection />

      {/* Stats Bar */}
      <StatsBar />

      {/* Portal Grid + News Sidebar */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: '24px',
          backgroundColor: 'var(--bg-primary)',
          padding: '0 32px',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <CategoryPortalGrid />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            paddingTop: '64px',
          }}
          className="news-sidebar-wrapper"
        >
          <NewsSidebar />
        </div>
      </div>

      {/* Footer Data Hubs */}
      <FooterDataHubs />

      <style>{`
        @media (max-width: 1023px) {
          .news-sidebar-wrapper {
            display: none !important;
          }
        }
      `}</style>
    </Layout>
  )
}
