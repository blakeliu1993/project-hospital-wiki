import { useState, useRef, useEffect, useMemo } from 'react'
import Layout from '../components/Layout'
import { Star, Download, Puzzle, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface ModItem {
  id: number
  name: string
  author: string
  category: string
  tags: string[]
  desc: string
  compatibility: string
  rating: number
  downloads: string
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const allMods: ModItem[] = [
  { id: 1, name: 'Health Economy', author: 'Community', category: '必备', tags: ['功能增强', '上限扩展'], desc: '扩展员工上限(200→1337)、楼层限制、保险公司数量', compatibility: '全版本', rating: 5, downloads: '50K+' },
  { id: 2, name: 'Bedside Examinations', author: 'Community', category: '必备', tags: ['功能增强', '诊断'], desc: '增加床边检查功能，减轻诊断室负担', compatibility: '全版本', rating: 5, downloads: '45K+' },
  { id: 3, name: 'Realistic Collapses', author: 'Community', category: '必备', tags: ['真实感', '难度'], desc: '更真实的病人发病频率和严重度', compatibility: '全版本', rating: 4, downloads: '30K+' },
  { id: 4, name: 'ENT Department', author: 'ModTeam', category: '新科室', tags: ['DLC级', 'CRP依赖'], desc: '添加耳鼻喉科全新科室', compatibility: '1.2+', rating: 4, downloads: '15K+' },
  { id: 5, name: 'Oncology Department', author: 'ModTeam', category: '新科室', tags: ['DLC级', 'CRP依赖'], desc: '添加肿瘤科全新科室', compatibility: '1.2+', rating: 4, downloads: '12K+' },
  { id: 6, name: 'Share Patients', author: 'Community', category: '功能增强', tags: ['便利'], desc: '允许在科室间共享病人', compatibility: '全版本', rating: 4, downloads: '20K+' },
  { id: 7, name: 'Better AI', author: 'AI modders', category: '功能增强', tags: ['AI', '优化'], desc: '改进员工AI寻路和工作逻辑', compatibility: '1.2+', rating: 3, downloads: '18K+' },
  { id: 8, name: 'More Floors', author: 'Builder', category: '功能增强', tags: ['建筑'], desc: '增加更多楼层上限', compatibility: '全版本', rating: 3, downloads: '10K+' },
  { id: 9, name: 'Custom Events', author: 'EventMod', category: '其他', tags: ['事件'], desc: '添加自定义随机事件', compatibility: '1.1+', rating: 3, downloads: '8K+' },
  { id: 10, name: 'Maternity Ward', author: 'RP mods', category: '新科室', tags: ['CRP依赖'], desc: '添加妇产科科室', compatibility: '1.2+', rating: 4, downloads: '14K+' },
  { id: 11, name: 'Urology Department', author: 'ModTeam', category: '新科室', tags: ['CRP依赖'], desc: '添加泌尿外科科室', compatibility: '1.2+', rating: 3, downloads: '9K+' },
  { id: 12, name: 'Plastic Surgery', author: 'Cosmetic', category: '新科室', tags: ['CRP依赖'], desc: '添加整形外科科室', compatibility: '1.2+', rating: 3, downloads: '7K+' },
]

const filterTabs = ['全部', '必备', '功能增强', '新科室', '经济', '其他']

const sortOptions = [
  { label: '推荐度', key: 'rating' },
  { label: '下载量', key: 'downloads' },
  { label: '最近更新', key: 'id' },
] as const

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
function getCategoryStyle(cat: string) {
  switch (cat) {
    case '必备': return { bg: 'rgba(74,126,187,0.10)', text: '#4A7EBB', border: '#4A7EBB' }
    case '功能增强': return { bg: 'rgba(76,175,80,0.10)', text: '#4CAF50', border: '#4CAF50' }
    case '新科室': return { bg: 'rgba(156,39,176,0.10)', text: '#9C27B0', border: '#9C27B0' }
    case '经济': return { bg: 'rgba(232,168,56,0.10)', text: '#E8A838', border: '#E8A838' }
    default: return { bg: 'rgba(91,111,130,0.10)', text: '#5B6F82', border: '#5B6F82' }
  }
}

function parseDownloads(d: string): number {
  const n = parseFloat(d.replace(/[^0-9.]/g, ''))
  if (d.includes('K')) return n * 1000
  if (d.includes('M')) return n * 1000000
  return n
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={12}
          fill={s <= rating ? '#E8A838' : 'transparent'}
          stroke={s <= rating ? '#E8A838' : '#DDE2E8'}
          strokeWidth={2}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function Mods() {
  const [activeTab, setActiveTab] = useState('全部')
  const [sortBy, setSortBy] = useState<typeof sortOptions[number]['key']>('rating')
  const headerRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const installRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    let list = activeTab === '全部' ? [...allMods] : allMods.filter((m) => m.category === activeTab)
    list.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating || parseDownloads(b.downloads) - parseDownloads(a.downloads)
      if (sortBy === 'downloads') return parseDownloads(b.downloads) - parseDownloads(a.downloads)
      return b.id - a.id
    })
    return list
  }, [activeTab, sortBy])

  /* GSAP ScrollTrigger */
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.from(headerRef.current.children, {
          y: 16, opacity: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out',
        })
      }
      if (controlsRef.current) {
        gsap.from(controlsRef.current, {
          y: 12, opacity: 0, duration: 0.4, delay: 0.3, ease: 'power2.out',
        })
      }
      if (gridRef.current) {
        gsap.from(gridRef.current.children, {
          y: 24, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out',
          scrollTrigger: { trigger: gridRef.current, start: 'top 85%' },
        })
      }
      if (installRef.current) {
        gsap.from(installRef.current.children, {
          y: 24, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
          scrollTrigger: { trigger: installRef.current, start: 'top 85%' },
        })
      }
    })
    return () => ctx.revert()
  }, [filtered])

  return (
    <Layout>
      <div style={{ padding: '40px 32px', maxWidth: '1200px' }}>
        {/* Page Header */}
        <div ref={headerRef}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Puzzle size={28} color="#4A7EBB" />
            <h1 style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: 'clamp(32px, 4vw, 48px)',
              letterSpacing: '-0.5px',
              color: 'var(--deep-blue)',
              margin: 0,
            }}>
              模组推荐
            </h1>
          </div>
          <p style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '16px',
            color: 'var(--text-secondary)',
            marginBottom: '24px',
          }}>
            社区制作的必备Mod与安装指南
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <div
          ref={controlsRef}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '24px',
            padding: '16px',
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
          }}
        >
          {/* Filter tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', flex: 1 }}>
            {filterTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: activeTab === tab ? '#4A7EBB' : 'var(--border-subtle)',
                  backgroundColor: activeTab === tab ? 'rgba(74,126,187,0.10)' : 'var(--bg-panel)',
                  color: activeTab === tab ? '#4A7EBB' : 'var(--text-secondary)',
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Sort dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontFamily: "'Lato', sans-serif" }}>
              排序：
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--text-primary)',
                fontFamily: "'Lato', sans-serif",
                fontSize: '13px',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {sortOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Mod Cards Grid */}
        <div
          ref={gridRef}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '16px',
            marginBottom: '40px',
          }}
        >
          {filtered.map((mod) => {
            const catStyle = getCategoryStyle(mod.category)
            return (
              <div
                key={mod.id}
                style={{
                  backgroundColor: 'var(--bg-panel)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease',
                  willChange: 'transform',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(30,42,58,0.10)'
                  e.currentTarget.style.borderColor = catStyle.border
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                  e.currentTarget.style.borderColor = 'var(--border-subtle)'
                }}
              >
                {/* Card thumbnail area */}
                <div style={{
                  height: '100px',
                  backgroundColor: 'var(--bg-sidebar)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}>
                  <Puzzle size={40} color="#4A7EBB" opacity={0.4} />
                  <span style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    backgroundColor: catStyle.bg,
                    color: catStyle.text,
                    fontFamily: "'Lato', sans-serif",
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.5px',
                    border: `1px solid ${catStyle.border}`,
                  }}>
                    {mod.category}
                  </span>
                </div>

                {/* Card body */}
                <div style={{ padding: '16px' }}>
                  <h3 style={{
                    fontFamily: "'Rubik', system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: '16px',
                    color: 'var(--deep-blue)',
                    margin: '0 0 4px 0',
                  }}>
                    {mod.name}
                  </h3>
                  <p style={{
                    fontFamily: "'Lato', sans-serif",
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    margin: '0 0 10px 0',
                  }}>
                    by {mod.author}
                  </p>

                  {/* Tags */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '10px' }}>
                    {mod.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '10px',
                          backgroundColor: 'var(--bg-sidebar)',
                          color: 'var(--text-secondary)',
                          fontFamily: "'Lato', sans-serif",
                          fontSize: '11px',
                          fontWeight: 700,
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Description */}
                  <p style={{
                    fontFamily: "'Lato', sans-serif",
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    margin: '0 0 12px 0',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {mod.desc}
                  </p>

                  {/* Compatibility */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    marginBottom: '12px',
                  }}>
                    <CheckCircle size={12} color="#4CAF50" />
                    <span style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '12px',
                      color: '#4CAF50',
                      fontWeight: 700,
                    }}>
                      {mod.compatibility}
                    </span>
                  </div>
                </div>

                {/* Card footer */}
                <div style={{
                  backgroundColor: 'var(--bg-sidebar)',
                  padding: '10px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Download size={12} color="var(--text-secondary)" />
                    <span style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                    }}>
                      {mod.downloads}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <StarRating rating={mod.rating} />
                    <span style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#E8A838',
                    }}>
                      {mod.rating}.0
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Installation Guide Section */}
        <div ref={installRef}>
          <div style={{
            borderTop: '2px solid var(--border-subtle)',
            paddingTop: '40px',
            marginTop: '24px',
          }}>
            <h2 style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: '24px',
              color: 'var(--deep-blue)',
              marginBottom: '8px',
              letterSpacing: '-0.3px',
            }}>
              安装指南
            </h2>
            <p style={{
              fontFamily: "'Lato', sans-serif",
              fontSize: '14px',
              color: 'var(--text-secondary)',
              marginBottom: '24px',
            }}>
              三种方式安装模组，推荐使用Steam Workshop
            </p>

            {/* Three method cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}>
              {/* Steam Workshop */}
              <div style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '24px',
                position: 'relative',
              }}>
                <span style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(76,175,80,0.10)',
                  color: '#4CAF50',
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '11px',
                  fontWeight: 700,
                  border: '1px solid #4CAF50',
                }}>
                  最简单
                </span>
                <h3 style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: '16px',
                  color: 'var(--deep-blue)',
                  margin: '0 0 12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <ExternalLink size={18} color="var(--clinical-blue)" />
                  Steam Workshop
                </h3>
                <ol style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '14px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.7,
                  paddingLeft: '18px',
                  margin: 0,
                }}>
                  <li>打开Steam库中的Project Hospital</li>
                  <li>点击社区中心的&quot;Workshop&quot;</li>
                  <li>浏览并订阅需要的模组</li>
                  <li>启动游戏，模组自动下载安装</li>
                </ol>
              </div>

              {/* Manual Installation */}
              <div style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '24px',
                position: 'relative',
              }}>
                <span style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(232,168,56,0.10)',
                  color: '#E8A838',
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '11px',
                  fontWeight: 700,
                  border: '1px solid #E8A838',
                }}>
                  最大控制
                </span>
                <h3 style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: '16px',
                  color: 'var(--deep-blue)',
                  margin: '0 0 12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <Puzzle size={18} color="var(--clinical-blue)" />
                  手动安装
                </h3>
                <ol style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '14px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.7,
                  paddingLeft: '18px',
                  margin: 0,
                }}>
                  <li>从信任来源下载模组文件</li>
                  <li>解压到 …/Project Hospital/Mods/ 目录</li>
                  <li>在游戏内的模组管理器中启用</li>
                  <li>重启游戏以应用更改</li>
                </ol>
              </div>

              {/* PH Mod Manager */}
              <div style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '24px',
                position: 'relative',
              }}>
                <span style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(74,126,187,0.10)',
                  color: '#4A7EBB',
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '11px',
                  fontWeight: 700,
                  border: '1px solid #4A7EBB',
                }}>
                  推荐
                </span>
                <h3 style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: '16px',
                  color: 'var(--deep-blue)',
                  margin: '0 0 12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <Download size={18} color="var(--deep-blue)" />
                  PH Mod Manager
                </h3>
                <ol style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '14px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.7,
                  paddingLeft: '18px',
                  margin: 0,
                }}>
                  <li>下载社区制作的PH Mod Manager</li>
                  <li>启动工具并浏览模组数据库</li>
                  <li>一键安装，自动解决依赖关系</li>
                  <li>自动更新并检测冲突</li>
                </ol>
              </div>
            </div>

            {/* CRP Warning Box */}
            <div style={{
              backgroundColor: 'rgba(217,79,79,0.06)',
              borderLeft: '3px solid #D94F4F',
              borderRadius: '0 8px 8px 0',
              padding: '16px 20px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
            }}>
              <AlertTriangle size={18} color="#D94F4F" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <p style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#D94F4F',
                  margin: '0 0 6px 0',
                }}>
                  CRP依赖提醒
                </p>
                <p style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.6,
                  margin: 0,
                }}>
                  许多新科室模组需要 Community Resources Pack (CRP) 作为前置依赖。
                  安装前请确认已订阅CRP，并检查模组与游戏版本的兼容性。
                  建议在安装新模组前备份存档。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
