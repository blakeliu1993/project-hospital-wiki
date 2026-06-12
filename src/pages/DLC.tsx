import { useRef, useState, useEffect } from 'react'
import Layout from '../components/Layout'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import {
  CheckCircle2,
  Building2,
  Bug,
  DoorOpen,
  Settings,
  Download,
  Star,
  ChevronRight,
  Award,
  Stethoscope,
  Heart,
  ShieldAlert,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const dlcs = [
  {
    id: 'doctor-mode',
    name: '医生模式',
    enName: 'Doctor Mode',
    price: '免费',
    priceType: 'free' as const,
    releaseDate: '2019年6月',
    features: [
      '第一人称手动诊断',
      '三种难度模式',
      '角色编辑器',
      '8项新成就',
      '专属保险公司 Oopsee Corp',
      '从实习生到科室主任的职业晋升',
      '独立存档系统',
    ],
    newDepartments: 0,
    newDiseases: 0,
    newMechanics: ['手动诊断', '角色编辑', '职业晋升'],
    newRooms: 0,
    achievements: 8,
    recommendation: '必下载',
    description:
      '从管理者的办公室走进白大褂。医生模式让你扮演一位个体医生，亲手诊断患者、开具检查、执行手术。完全免费，是完全不同的游戏体验视角。',
    color: '#4A7EBB',
  },
  {
    id: 'hospital-services',
    name: '医院服务',
    enName: 'Hospital Services',
    price: '付费',
    priceType: 'paid' as const,
    releaseDate: '2019年8月',
    features: [
      '行政科（5种新房间）',
      '病理科（尸检系统）',
      '研修室（员工培训）',
      '随机事件系统',
      '礼品店 / 食堂 / 药房',
      '保险索赔处理',
      '管理报告仪表盘',
    ],
    newDepartments: 2,
    newDiseases: 20,
    newMechanics: ['尸检', '员工培训', '随机事件', '零售服务'],
    newRooms: 8,
    achievements: 5,
    recommendation: '最优先',
    description:
      '医院服务DLC添加了将诊所转变为真正机构所需的管理深度。处理HR、财务、保险索赔，在新的病理科调查患者死亡原因。对于专注于管理模拟的玩家来说必不可少。',
    color: '#9C27B0',
  },
  {
    id: 'infectious',
    name: '传染科',
    enName: 'Department of Infectious Diseases',
    price: '付费',
    priceType: 'paid' as const,
    releaseDate: '2020年12月',
    features: [
      '全新传染科科室',
      '65种传染病诊断',
      '隔离病房系统',
      '疫情爆发机制',
      'PCR检测',
      '流行病学追踪',
    ],
    newDepartments: 1,
    newDiseases: 65,
    newMechanics: ['隔离', '疫情', 'PCR检测', '传染病传播'],
    newRooms: 6,
    achievements: 6,
    recommendation: '推荐',
    description:
      '当神秘疫情袭击你的城市，你的医院成为前线。传染科DLC引入了传染患者、隔离协议、消毒机制和专门控制扩散的全新科室。',
    color: '#D94F4F',
  },
  {
    id: 'traumatology',
    name: '创伤科',
    enName: 'Traumatology Department',
    price: '付费',
    priceType: 'paid' as const,
    releaseDate: '2020年3月',
    features: [
      '全新创伤科科室',
      '35种创伤诊断',
      '直升机急救系统',
      '烧伤病房',
      '可见伤口动画',
      '严重创伤处理',
    ],
    newDepartments: 1,
    newDiseases: 35,
    newMechanics: ['直升机', '烧伤治疗', '创伤评分', '急救响应'],
    newRooms: 7,
    achievements: 5,
    recommendation: '推荐',
    description:
      '大规模伤亡、烧伤受害者、直升机 arrivals。创伤科DLC用灾难场景将你的医院推到极限，需要快速分诊、专业创伤护理和钢铁般的神经。',
    color: '#E8A838',
  },
]

const comparisonRows = [
  { label: '价格', key: 'price' as const },
  { label: '新科室', key: 'newDepartments' as const, icon: Building2 },
  { label: '新疾病', key: 'newDiseases' as const, icon: Bug },
  { label: '新房间', key: 'newRooms' as const, icon: DoorOpen },
  { label: '新机制', key: 'newMechanics' as const, icon: Settings, isList: true },
  { label: '新成就', key: 'achievements' as const, icon: Award },
  { label: '推荐度', key: 'recommendation' as const, icon: Star },
]

const dlcIcons = [Stethoscope, ShieldAlert, Bug, Heart]

const bundleSteps = [
  {
    step: 1,
    title: '医生模式',
    subtitle: '免费必下载',
    desc: '免费提供全新游戏模式，零风险体验第一人称诊断',
    color: '#4CAF50',
  },
  {
    step: 2,
    title: '医院服务',
    subtitle: '最优先购买',
    desc: '增加管理深度，尸检系统和员工培训极大丰富游戏性',
    color: '#9C27B0',
  },
  {
    step: 3,
    title: '传染科 / 创伤科',
    subtitle: '按兴趣选购',
    desc: '传染科适合喜欢挑战的玩家，创伤科适合喜欢紧张刺激的玩家',
    color: '#E8A838',
  },
]

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function DLC() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeDlc, setActiveDlc] = useState<string | null>(null)

  const scrollToDlc = (id: string) => {
    setActiveDlc(id)
    const el = document.getElementById(`dlc-${id}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  /* GSAP scroll animations */
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('.dlc-section').forEach((section) => {
        gsap.from(section, {
          y: 24,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
          },
        })
      })

      gsap.utils.toArray<HTMLElement>('.dlc-stagger-group').forEach((group) => {
        const children = group.querySelectorAll('.dlc-stagger')
        if (children.length) {
          gsap.from(children, {
            y: 20,
            opacity: 0,
            duration: 0.4,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
            },
          })
        }
      })
    },
    { scope: containerRef }
  )

  /* Track which DLC is in viewport for selector highlighting */
  useEffect(() => {
    const handleScroll = () => {
      for (const dlc of dlcs) {
        const el = document.getElementById(`dlc-${dlc.id}`)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 140 && rect.bottom > 140) {
            setActiveDlc(dlc.id)
            return
          }
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <Layout>
      <div ref={containerRef} style={{ backgroundColor: 'var(--bg-primary)' }}>
        {/* ============ HEADER ============ */}
        <div style={{ padding: '40px 32px 0', maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                backgroundColor: 'rgba(74,126,187,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--clinical-blue)',
              }}
            >
              <Download size={24} />
            </div>
            <h1
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '48px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                letterSpacing: '-0.5px',
              }}
            >
              DLC指南
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '32px' }}>
            4个官方扩展包的完整内容解析
          </p>
        </div>

        {/* ============ MAIN CONTENT ============ */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 32px 32px' }}>

          {/* ── DLC Selector Bar ── */}
          <div
            className="dlc-section dlc-stagger-group"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '48px',
            }}
          >
            {dlcs.map((dlc, i) => {
              const Icon = dlcIcons[i]
              const isActive = activeDlc === dlc.id
              return (
                <button
                  key={dlc.id}
                  onClick={() => scrollToDlc(dlc.id)}
                  className="dlc-stagger"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: isActive
                      ? `2px solid ${dlc.color}`
                      : '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '20px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.2s ease',
                    boxShadow: isActive ? `0 4px 16px ${dlc.color}20` : 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = `0 8px 24px rgba(30,42,58,0.10)`
                    if (!isActive) e.currentTarget.style.borderColor = dlc.color
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = isActive ? `0 4px 16px ${dlc.color}20` : 'none'
                    if (!isActive) e.currentTarget.style.borderColor = 'var(--border-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <Icon size={20} style={{ color: dlc.color }} />
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: '12px',
                        backgroundColor: dlc.priceType === 'free' ? 'rgba(76,175,80,0.15)' : 'rgba(232,168,56,0.15)',
                        color: dlc.priceType === 'free' ? '#4CAF50' : 'var(--amber-warning)',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {dlc.price === '免费' ? '免费' : '付费'}
                    </span>
                  </div>
                  <h3
                    style={{
                      fontFamily: "'Rubik', system-ui, sans-serif",
                      fontSize: '16px',
                      fontWeight: 500,
                      color: 'var(--deep-blue)',
                      marginBottom: '4px',
                    }}
                  >
                    {dlc.name}
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                    {dlc.enName}
                  </p>
                  <div style={{ fontSize: '12px', color: 'var(--clinical-blue)' }}>
                    +{dlc.newDepartments > 0 ? `${dlc.newDepartments} 科室, ` : ''}
                    +{dlc.newDiseases > 0 ? `${dlc.newDiseases} 疾病, ` : ''}
                    +{dlc.newMechanics.length} 机制
                  </div>
                </button>
              )
            })}
          </div>

          {/* ── DLC Detail Cards ── */}
          {dlcs.map((dlc, dlcIndex) => {
            const Icon = dlcIcons[dlcIndex]
            return (
              <section
                id={`dlc-${dlc.id}`}
                key={dlc.id}
                className="dlc-section"
                style={{ marginBottom: '40px' }}
              >
                <div
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                  }}
                >
                  {/* Card Header */}
                  <div
                    style={{
                      background: `linear-gradient(135deg, ${dlc.color}15 0%, var(--bg-panel) 60%)`,
                      padding: '28px 28px 20px',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '10px',
                            backgroundColor: `${dlc.color}20`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: dlc.color,
                          }}
                        >
                          <Icon size={24} />
                        </div>
                        <div>
                          <h2
                            style={{
                              fontFamily: "'Rubik', system-ui, sans-serif",
                              fontSize: '24px',
                              fontWeight: 500,
                              color: 'var(--deep-blue)',
                              marginBottom: '2px',
                            }}
                          >
                            {dlc.name}
                          </h2>
                          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                            {dlc.enName} · {dlc.releaseDate}
                          </p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span
                          style={{
                            padding: '4px 14px',
                            borderRadius: '20px',
                            backgroundColor: dlc.priceType === 'free' ? 'rgba(76,175,80,0.15)' : 'rgba(232,168,56,0.15)',
                            color: dlc.priceType === 'free' ? '#4CAF50' : 'var(--amber-warning)',
                            fontFamily: "'Rubik', sans-serif",
                            fontSize: '16px',
                            fontWeight: 700,
                          }}
                        >
                          {dlc.price}
                        </span>
                        <span
                          style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            backgroundColor: `${dlc.color}15`,
                            color: dlc.color,
                            fontSize: '12px',
                            fontWeight: 700,
                          }}
                        >
                          {dlc.recommendation}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: '28px', display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '32px' }}>
                    {/* Left Column */}
                    <div>
                      <p
                        style={{
                          fontSize: '15px',
                          lineHeight: 1.7,
                          color: 'var(--text-primary)',
                          marginBottom: '24px',
                        }}
                      >
                        {dlc.description}
                      </p>

                      <h3
                        style={{
                          fontFamily: "'Rubik', system-ui, sans-serif",
                          fontSize: '18px',
                          fontWeight: 500,
                          color: 'var(--deep-blue)',
                          marginBottom: '14px',
                        }}
                      >
                        包含内容
                      </h3>
                      <ul
                        className="dlc-stagger-group"
                        style={{
                          listStyle: 'none',
                          padding: 0,
                          margin: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        {dlc.features.map((f) => (
                          <li
                            key={f}
                            className="dlc-stagger"
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '10px',
                              fontSize: '14px',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <CheckCircle2
                              size={18}
                              style={{
                                color: '#4CAF50',
                                flexShrink: 0,
                                marginTop: '1px',
                              }}
                            />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Right Column */}
                    <div>
                      {/* Content Summary */}
                      <div
                        style={{
                          backgroundColor: 'var(--bg-sidebar)',
                          borderRadius: '8px',
                          padding: '20px',
                          marginBottom: '20px',
                        }}
                      >
                        <h4
                          style={{
                            fontFamily: "'Rubik', system-ui, sans-serif",
                            fontSize: '14px',
                            fontWeight: 500,
                            color: 'var(--deep-blue)',
                            marginBottom: '14px',
                          }}
                        >
                          内容概要
                        </h4>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '14px',
                          }}
                        >
                          <StatBox icon={Building2} label="新科室" value={dlc.newDepartments} />
                          <StatBox icon={Bug} label="新疾病" value={dlc.newDiseases} />
                          <StatBox icon={DoorOpen} label="新房间" value={dlc.newRooms} />
                          <StatBox icon={Settings} label="新机制" value={dlc.newMechanics.length} />
                          <StatBox icon={Award} label="新成就" value={dlc.achievements} />
                        </div>
                      </div>

                      {/* Screenshots Placeholder */}
                      <div>
                        <h4
                          style={{
                            fontFamily: "'Rubik', system-ui, sans-serif",
                            fontSize: '14px',
                            fontWeight: 500,
                            color: 'var(--deep-blue)',
                            marginBottom: '10px',
                          }}
                        >
                          预览
                        </h4>
                        <div
                          className="dlc-stagger-group"
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '8px',
                          }}
                        >
                          {[1, 2, 3, 4].map((n) => (
                            <div
                              key={n}
                              className="dlc-stagger"
                              style={{
                                aspectRatio: '16/10',
                                borderRadius: '6px',
                                backgroundColor: `${dlc.color}15`,
                                border: `1px solid ${dlc.color}25`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '11px',
                                color: dlc.color,
                                fontWeight: 500,
                              }}
                            >
                              {dlc.name} #{n}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )
          })}

          {/* ── Comparison Table ── */}
          <section className="dlc-section" style={{ marginBottom: '48px' }}>
            <h2
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '24px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '20px',
              }}
            >
              DLC 横向对比
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '14px',
                  backgroundColor: 'var(--bg-panel)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
                    <th
                      style={{
                        padding: '14px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '1.5px',
                        color: 'var(--text-secondary)',
                        borderBottom: '1px solid var(--border-subtle)',
                        minWidth: '120px',
                      }}
                    >
                      特性
                    </th>
                    {dlcs.map((dlc) => (
                      <th
                        key={dlc.id}
                        style={{
                          padding: '14px 16px',
                          textAlign: 'center',
                          fontSize: '13px',
                          fontWeight: 500,
                          color: 'var(--deep-blue)',
                          borderBottom: '1px solid var(--border-subtle)',
                          minWidth: '140px',
                        }}
                      >
                        {dlc.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, ri) => (
                    <tr
                      key={row.label}
                      style={{
                        backgroundColor: ri % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)',
                      }}
                    >
                      <td
                        style={{
                          padding: '12px 16px',
                          fontWeight: 700,
                          color: 'var(--text-secondary)',
                          borderBottom: '1px solid var(--border-subtle)',
                        }}
                      >
                        {row.label}
                      </td>
                      {dlcs.map((dlc) => {
                        const val = dlc[row.key]
                        if (row.isList && Array.isArray(val)) {
                          return (
                            <td
                              key={dlc.id}
                              style={{
                                padding: '12px 16px',
                                textAlign: 'center',
                                borderBottom: '1px solid var(--border-subtle)',
                                fontSize: '13px',
                              }}
                            >
                              {val.join(', ')}
                            </td>
                          )
                        }
                        if (row.key === 'price') {
                          return (
                            <td
                              key={dlc.id}
                              style={{
                                padding: '12px 16px',
                                textAlign: 'center',
                                borderBottom: '1px solid var(--border-subtle)',
                                fontWeight: 700,
                                color: dlc.priceType === 'free' ? '#4CAF50' : 'var(--text-primary)',
                              }}
                            >
                              {String(val)}
                            </td>
                          )
                        }
                        if (row.key === 'newMechanics') {
                          return (
                            <td
                              key={dlc.id}
                              style={{
                                padding: '12px 16px',
                                textAlign: 'center',
                                borderBottom: '1px solid var(--border-subtle)',
                                fontSize: '13px',
                              }}
                            >
                              {(val as string[]).join(', ')}
                            </td>
                          )
                        }
                        if (row.key === 'recommendation') {
                          const color =
                            val === '必下载'
                              ? '#4CAF50'
                              : val === '最优先'
                                ? '#9C27B0'
                                : 'var(--clinical-blue)'
                          return (
                            <td
                              key={dlc.id}
                              style={{
                                padding: '12px 16px',
                                textAlign: 'center',
                                borderBottom: '1px solid var(--border-subtle)',
                              }}
                            >
                              <span
                                style={{
                                  padding: '3px 10px',
                                  borderRadius: '12px',
                                  backgroundColor: `${color}15`,
                                  color: color,
                                  fontSize: '12px',
                                  fontWeight: 700,
                                }}
                              >
                                {String(val)}
                              </span>
                            </td>
                          )
                        }
                        return (
                          <td
                            key={dlc.id}
                            style={{
                              padding: '12px 16px',
                              textAlign: 'center',
                              borderBottom: '1px solid var(--border-subtle)',
                            }}
                          >
                            {typeof val === 'number' && val > 0 ? (
                              <>
                                <strong style={{ fontFamily: "'Rubik', sans-serif", fontSize: '16px', color: 'var(--deep-blue)' }}>
                                  {val}
                                </strong>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginLeft: '2px' }}>
                                  {row.key === 'newDiseases' ? '+' : ''}
                                </span>
                              </>
                            ) : (
                              <XCircleIcon />
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ── Bundle Recommendation ── */}
          <section className="dlc-section" style={{ marginBottom: '48px' }}>
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(74,126,187,0.08) 0%, rgba(74,126,187,0.03) 100%)',
                border: '1px solid var(--clinical-blue)',
                borderRadius: '8px',
                padding: '32px',
                textAlign: 'center',
              }}
            >
              <h2
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '24px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                  marginBottom: '8px',
                }}
              >
                完整体验组合包
              </h2>
              <p
                style={{
                  fontSize: '15px',
                  color: 'var(--text-primary)',
                  maxWidth: '600px',
                  margin: '0 auto 28px',
                  lineHeight: 1.6,
                }}
              >
                三个付费DLC一起购买共添加4个新科室、120+新疾病，将 Project Hospital 转变为真正的医疗模拟 masterpiece。
              </p>

              {/* Purchase Steps */}
              <div
                className="dlc-stagger-group"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  maxWidth: '600px',
                  margin: '0 auto 24px',
                  textAlign: 'left',
                }}
              >
                {bundleSteps.map((step) => (
                  <div
                    key={step.step}
                    className="dlc-stagger"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '16px 20px',
                      backgroundColor: 'var(--bg-panel)',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: `${step.color}20`,
                        color: step.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: "'Rubik', sans-serif",
                        fontWeight: 700,
                        fontSize: '14px',
                        flexShrink: 0,
                      }}
                    >
                      {step.step}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <strong style={{ fontSize: '15px', color: 'var(--deep-blue)' }}>{step.title}</strong>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '10px',
                            backgroundColor: `${step.color}15`,
                            color: step.color,
                            fontSize: '11px',
                            fontWeight: 700,
                          }}
                        >
                          {step.subtitle}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0', lineHeight: 1.4 }}>
                        {step.desc}
                      </p>
                    </div>
                    <ChevronRight size={16} style={{ color: 'var(--border-subtle)', flexShrink: 0 }} />
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '16px',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontFamily: "'Rubik', sans-serif",
                    fontSize: '20px',
                    fontWeight: 700,
                    color: '#4CAF50',
                  }}
                >
                  DLC完整组合：约 $24.99
                </span>
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(76,175,80,0.15)',
                    color: '#4CAF50',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  节省 ~$5
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  )
}

/* ------------------------------------------------------------------ */
/*  SUB-COMPONENTS                                                     */
/* ------------------------------------------------------------------ */

function StatBox({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>
  label: string
  value: number
}) {
  return (
    <div style={{ textAlign: 'center' }}>
      <Icon size={16} style={{ color: 'var(--clinical-blue)', margin: '0 auto 4px' }} />
      <div
        style={{
          fontFamily: "'Rubik', sans-serif",
          fontSize: '22px',
          fontWeight: 500,
          color: 'var(--deep-blue)',
        }}
      >
        {value > 0 ? `${value}${label === '新疾病' ? '+' : ''}` : '—'}
      </div>
      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{label}</div>
    </div>
  )
}

function XCircleIcon() {
  return (
    <span
      style={{
        display: 'inline-block',
        width: '18px',
        height: '18px',
        borderRadius: '50%',
        border: '2px solid var(--border-subtle)',
        color: 'var(--border-subtle)',
        fontSize: '12px',
        lineHeight: '14px',
        textAlign: 'center',
      }}
    >
      —
    </span>
  )
}
