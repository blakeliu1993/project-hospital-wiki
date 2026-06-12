import { useRef, useEffect } from 'react'
import Layout from '../components/Layout'
import {
  Info,
  Building2,
  Calendar,
  Monitor,
  Download,
  Globe,
  MessageCircle,
  Users,
  ExternalLink,
  Cpu,
} from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const keyFacts = [
  { label: '开发商', value: 'Oxymoron Games' },
  { label: '发行商', value: 'Oxymoron Games' },
  { label: '发布日期', value: '2018年10月30日' },
  { label: '平台', value: 'PC (Windows)' },
  { label: '类型', value: '模拟、管理、策略' },
  { label: 'ESRB分级', value: '青少年级' },
  { label: 'Steam价格', value: '$24.99' },
  { label: 'DLC数量', value: '4个 (3付费 + 1免费)' },
  { label: 'Metacritic', value: '78/100' },
  { label: 'Steam评价', value: '特别好评 (89%)' },
]

const devFacts = [
  { icon: Calendar, label: '成立时间', value: '2015年' },
  { icon: Building2, label: '地点', value: '布拉格, 捷克共和国' },
  { icon: Users, label: '团队规模', value: '8-12名开发者' },
  { icon: Monitor, label: '其他作品', value: 'Project Hospital (2018) — 处女作' },
  { icon: MessageCircle, label: '社交', value: 'Steam, Discord, Twitter' },
]

const timeline = [
  {
    year: '2018',
    version: 'v1.0',
    type: 'major',
    events: [
      'Project Hospital 正式发布',
      '13个基础科室完整可用',
      '100+真实疾病、200+症状',
    ],
  },
  {
    year: '2019',
    version: 'v1.1',
    type: 'major',
    events: [
      '医生模式DLC (免费) — 扮演医生直接诊疗',
      '医院服务DLC — 管理清洁、餐饮、安保',
      '大量UI改进和Bug修复',
    ],
  },
  {
    year: '2020',
    version: 'v1.1.5',
    type: 'major',
    events: [
      '传染科DLC — 新增传染性疾病和隔离机制',
      '创伤科DLC — 大规模伤亡事件和分诊系统',
      '模组API重大改进',
    ],
  },
  {
    year: '2021-2024',
    version: 'v1.2.x',
    type: 'patch',
    events: [
      '持续补丁更新和性能优化',
      '社区模组生态蓬勃发展',
      'Steam Workshop整合',
    ],
  },
  {
    year: '2025',
    version: 'Patch 43',
    type: 'major',
    events: [
      '最新补丁：UI改进、AI优化',
      '新房间模板系统',
      '员工AI寻路大幅改进',
    ],
  },
]

const systemRequirements = [
  { item: '操作系统', min: 'Windows 7/8/10 64位', rec: 'Windows 10/11 64位' },
  { item: '处理器', min: 'Intel Core i3-3210 / AMD FX-4350', rec: 'Intel Core i5-4590 / AMD Ryzen 3 1200' },
  { item: '内存', min: '4 GB RAM', rec: '8 GB RAM' },
  { item: '显卡', min: 'NVIDIA GTX 650 / AMD Radeon HD 7750', rec: 'NVIDIA GTX 960 / AMD Radeon R9 280' },
  { item: 'DirectX', min: '版本 11', rec: '版本 11' },
  { item: '存储空间', min: '2 GB 可用空间', rec: '4 GB 可用空间 (含DLC)' },
  { item: '声卡', min: '兼容DirectX', rec: '兼容DirectX' },
]

const communityLinks = [
  { icon: Download, name: 'Steam商店', url: 'store.steampowered.com' },
  { icon: Globe, name: '官方论坛', url: 'forums.oxymorongames.com' },
  { icon: ExternalLink, name: 'Reddit', url: 'reddit.com/r/ProjectHospital' },
  { icon: MessageCircle, name: 'Discord', url: 'discord.gg/projecthospital' },
  { icon: Users, name: '中文社区', url: '中文玩家QQ群 / B站' },
]

const credits = {
  lead: ['WikiAdmin', 'MedSimFan', 'HospitalBuilder'],
  data: ['SymptomTracker', 'DiagnosisPro', 'RoomPlanner'],
  tech: ['CodeNurse', 'UIHealer'],
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */
function TimelineItem({ item, index }: { item: typeof timeline[0]; index: number }) {
  const isMajor = item.type === 'major'
  return (
    <div style={{ display: 'flex', gap: '20px', position: 'relative' }}>
      {/* Node */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{
          width: isMajor ? '14px' : '10px',
          height: isMajor ? '14px' : '10px',
          borderRadius: '50%',
          backgroundColor: isMajor ? '#4A7EBB' : 'var(--bg-panel)',
          border: isMajor ? '2px solid #4A7EBB' : '2px solid #4A7EBB',
          marginTop: '6px',
          flexShrink: 0,
          zIndex: 1,
        }} />
        {index < timeline.length - 1 && (
          <div style={{
            width: '2px',
            flex: 1,
            backgroundColor: 'var(--border-subtle)',
            marginTop: '4px',
          }} />
        )}
      </div>

      {/* Content Card */}
      <div style={{
        flex: 1,
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <h4 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '16px',
            color: 'var(--deep-blue)',
            margin: 0,
          }}>
            {item.year}
          </h4>
          <span style={{
            padding: '2px 8px',
            borderRadius: '10px',
            backgroundColor: isMajor ? 'rgba(74,126,187,0.10)' : 'var(--bg-sidebar)',
            color: isMajor ? '#4A7EBB' : 'var(--text-secondary)',
            fontFamily: "'Lato', sans-serif",
            fontSize: '11px',
            fontWeight: 700,
            border: `1px solid ${isMajor ? '#4A7EBB' : 'var(--border-subtle)'}`,
          }}>
            {item.version}
          </span>
        </div>
        <ul style={{
          margin: 0,
          paddingLeft: '16px',
          fontFamily: "'Lato', sans-serif",
          fontSize: '13px',
          color: 'var(--text-primary)',
          lineHeight: 1.7,
        }}>
          {item.events.map((ev, i) => (
            <li key={i}>{ev}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */
export default function About() {
  const headerRef = useRef<HTMLDivElement>(null)
  const overviewRef = useRef<HTMLDivElement>(null)
  const devRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)
  const sysreqRef = useRef<HTMLDivElement>(null)
  const communityRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.from(headerRef.current.children, {
          y: 16, opacity: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out',
        })
      }
      if (overviewRef.current) {
        gsap.from(overviewRef.current, {
          y: 24, opacity: 0, duration: 0.5, ease: 'power2.out',
          scrollTrigger: { trigger: overviewRef.current, start: 'top 80%' },
        })
      }
      if (devRef.current) {
        gsap.from(devRef.current.children, {
          y: 24, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out',
          scrollTrigger: { trigger: devRef.current, start: 'top 80%' },
        })
      }
      if (timelineRef.current) {
        gsap.from(timelineRef.current.querySelectorAll('.timeline-row'), {
          x: 16, opacity: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out',
          scrollTrigger: { trigger: timelineRef.current, start: 'top 80%' },
        })
      }
      if (sysreqRef.current) {
        gsap.from(sysreqRef.current, {
          y: 24, opacity: 0, duration: 0.5, ease: 'power2.out',
          scrollTrigger: { trigger: sysreqRef.current, start: 'top 80%' },
        })
      }
      if (communityRef.current) {
        gsap.from(communityRef.current.children, {
          y: 16, opacity: 0, duration: 0.3, stagger: 0.05, ease: 'power2.out',
          scrollTrigger: { trigger: communityRef.current, start: 'top 80%' },
        })
      }
    })
    return () => ctx.revert()
  }, [])

  return (
    <Layout>
      <div style={{ padding: '40px 32px', maxWidth: '1200px' }}>
        {/* Page Header */}
        <div ref={headerRef} style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Info size={28} color="#4A7EBB" />
            <h1 style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: 'clamp(32px, 4vw, 48px)',
              letterSpacing: '-0.5px',
              color: 'var(--deep-blue)',
              margin: 0,
            }}>
              关于
            </h1>
          </div>
          <p style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '16px',
            color: 'var(--text-secondary)',
          }}>
            《医院计划》与这个Wiki
          </p>
        </div>

        {/* Section 1: Game Overview */}
        <div ref={overviewRef}>
          <div style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '24px',
            marginBottom: '32px',
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px',
            }}>
              {/* Left: Description */}
              <div>
                <h2 style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: '24px',
                  color: 'var(--deep-blue)',
                  marginBottom: '12px',
                  letterSpacing: '-0.3px',
                }}>
                  游戏概览
                </h2>
                <div style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '15px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.7,
                  marginBottom: '16px',
                }}>
                  <p style={{ margin: '0 0 12px 0' }}>
                    Project Hospital 是一款由 Oxymoron Games 开发和发行的医院管理与模拟游戏。
                    于2018年10月30日在PC平台发布，玩家扮演医院管理员——负责从建造房间、
                    雇佣员工到诊断疾病和进行手术的方方面面。
                  </p>
                  <p style={{ margin: '0 0 12px 0' }}>
                    该游戏以其医学准确性著称，包含100多种真实世界疾病、200多种症状，
                    以及50多种按照实际临床实践建模的检查程序。
                    四个可下载内容包通过新科室、疾病类型和玩法模式扩展了游戏。
                  </p>
                  <p style={{ margin: 0 }}>
                    Project Hospital 吸引了 Theme Hospital 和 Two Point Hospital 等管理模拟游戏的粉丝，
                    但以其更现实、数据驱动的医疗模拟方法脱颖而出。
                  </p>
                </div>

                {/* Buy Links */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <a
                    href="https://store.steampowered.com/app/535930/Project_Hospital/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '10px 20px',
                      borderRadius: '6px',
                      backgroundColor: '#4A7EBB',
                      color: '#fff',
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '14px',
                      fontWeight: 700,
                      textDecoration: 'none',
                      transition: 'background-color 0.2s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#3d6fa8' }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4A7EBB' }}
                  >
                    <Download size={16} />
                    在Steam购买
                  </a>
                  <a
                    href="https://www.gog.com/game/project_hospital"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '10px 20px',
                      borderRadius: '6px',
                      backgroundColor: 'var(--bg-panel)',
                      color: 'var(--clinical-blue)',
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '14px',
                      fontWeight: 700,
                      textDecoration: 'none',
                      border: '1px solid var(--clinical-blue)',
                      transition: 'background-color 0.2s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(74,126,187,0.10)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-panel)' }}
                  >
                    <ExternalLink size={16} />
                    GOG商店
                  </a>
                </div>
              </div>

              {/* Right: Key Facts */}
              <div style={{
                backgroundColor: 'var(--bg-sidebar)',
                borderRadius: '8px',
                padding: '16px',
              }}>
                <h3 style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: '16px',
                  color: 'var(--deep-blue)',
                  marginBottom: '12px',
                }}>
                  关键信息
                </h3>
                {keyFacts.map((fact, i) => (
                  <div
                    key={fact.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: i < keyFacts.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    }}
                  >
                    <span style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                    }}>
                      {fact.label}
                    </span>
                    <span style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '14px',
                      fontWeight: 700,
                      color: 'var(--deep-blue)',
                    }}>
                      {fact.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Developer Profile */}
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '24px',
            color: 'var(--deep-blue)',
            marginBottom: '16px',
            letterSpacing: '-0.3px',
          }}>
            开发商：Oxymoron Games
          </h2>
          <p style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '15px',
            color: 'var(--text-primary)',
            lineHeight: 1.7,
            maxWidth: '680px',
            marginBottom: '20px',
          }}>
            Oxymoron Games 是一家位于捷克共和国的独立游戏开发工作室。
            由一群热爱系统驱动游戏玩法的模拟游戏爱好者创立，
            工作室的首款作品 Project Hospital 在管理模拟游戏类型中成为了一部热门作品。
          </p>
          <p style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '15px',
            color: 'var(--text-primary)',
            lineHeight: 1.7,
            maxWidth: '680px',
            marginBottom: '20px',
          }}>
            该工作室以其对发售后支持的承诺著称，在最初发布后持续提供超过3年的免费更新和补丁。
            Oxymoron Games 在Steam论坛和Discord上保持活跃，
            定期与社区互动以获取反馈和功能建议。
          </p>

          <div ref={devRef} style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '12px',
          }}>
            {devFacts.map((fact) => {
              const Icon = fact.icon
              return (
                <div
                  key={fact.label}
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <Icon size={22} color="#4A7EBB" />
                  <div>
                    <div style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                    }}>
                      {fact.label}
                    </div>
                    <div style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '14px',
                      fontWeight: 700,
                      color: 'var(--deep-blue)',
                    }}>
                      {fact.value}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Section 3: Version History Timeline */}
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '24px',
            color: 'var(--deep-blue)',
            marginBottom: '20px',
            letterSpacing: '-0.3px',
          }}>
            版本历史
          </h2>
          <div ref={timelineRef}>
            {timeline.map((item, index) => (
              <div key={item.year} className="timeline-row">
                <TimelineItem item={item} index={index} />
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: System Requirements */}
        <div ref={sysreqRef} style={{ marginBottom: '32px' }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '24px',
            color: 'var(--deep-blue)',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            letterSpacing: '-0.3px',
          }}>
            <Cpu size={22} color="#4A7EBB" />
            系统要求
          </h2>
          <div style={{
            overflowX: 'auto',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontFamily: "'Lato', sans-serif",
              fontSize: '14px',
              backgroundColor: 'var(--bg-panel)',
            }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                    color: 'var(--text-secondary)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}>
                    项目
                  </th>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                    color: 'var(--text-secondary)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}>
                    最低配置
                  </th>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                    color: 'var(--text-secondary)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}>
                    推荐配置
                  </th>
                </tr>
              </thead>
              <tbody>
                {systemRequirements.map((req, i) => (
                  <tr
                    key={req.item}
                    style={{
                      backgroundColor: i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(74,126,187,0.04)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)' }}
                  >
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-primary)',
                      fontWeight: 700,
                      borderBottom: '1px solid var(--border-subtle)',
                    }}>
                      {req.item}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}>
                      {req.min}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-primary)',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}>
                      {req.rec}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 5: Community & Credits */}
        <div>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '24px',
            color: 'var(--deep-blue)',
            marginBottom: '16px',
            letterSpacing: '-0.3px',
          }}>
            社区资源
          </h2>

          {/* Community Links Grid */}
          <div ref={communityRef} style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '10px',
            marginBottom: '24px',
          }}>
            {communityLinks.map((link) => {
              const Icon = link.icon
              return (
                <a
                  key={link.name}
                  href={`https://${link.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    textDecoration: 'none',
                    transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease, border-color 0.2s ease',
                    willChange: 'transform',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(30,42,58,0.10)'
                    e.currentTarget.style.borderColor = 'var(--clinical-blue)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.borderColor = 'var(--border-subtle)'
                  }}
                >
                  <Icon size={22} color="#4A7EBB" />
                  <div>
                    <div style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '14px',
                      fontWeight: 700,
                      color: 'var(--clinical-blue)',
                    }}>
                      {link.name}
                    </div>
                    <div style={{
                      fontFamily: "'Lato', sans-serif",
                      fontSize: '11px',
                      color: 'var(--text-secondary)',
                    }}>
                      {link.url}
                    </div>
                  </div>
                </a>
              )
            })}
          </div>

          {/* Wiki Credits Box */}
          <div style={{
            backgroundColor: 'rgba(74,126,187,0.04)',
            borderRadius: '8px',
            padding: '20px',
          }}>
            <h3 style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: '16px',
              color: 'var(--deep-blue)',
              marginBottom: '8px',
            }}>
              Wiki贡献者
            </h3>
            <p style={{
              fontFamily: "'Lato', sans-serif",
              fontSize: '14px',
              color: 'var(--text-primary)',
              lineHeight: 1.6,
              marginBottom: '12px',
            }}>
              这个Wiki是由Project Hospital粉丝维护的社区驱动项目。
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '8px',
              marginBottom: '12px',
            }}>
              <div>
                <span style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                }}>
                  主编：
                </span>
                <span style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                }}>
                  {credits.lead.join(', ')}
                </span>
              </div>
              <div>
                <span style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                }}>
                  数据贡献：
                </span>
                <span style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                }}>
                  {credits.data.join(', ')}
                </span>
              </div>
              <div>
                <span style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                }}>
                  技术支持：
                </span>
                <span style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                }}>
                  {credits.tech.join(', ')}
                </span>
              </div>
            </div>
            <p style={{
              fontFamily: "'Lato', sans-serif",
              fontSize: '13px',
              color: 'var(--clinical-blue)',
              margin: 0,
            }}>
              想要贡献？加入我们的Discord或通过Wiki系统提交编辑。
            </p>
          </div>
        </div>
      </div>
    </Layout>
  )
}
