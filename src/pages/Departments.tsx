import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  AlertTriangle, ScanLine, FlaskConical, HeartPulse, Scissors,
  Stethoscope, Bone, Heart, Brain, Bug, Siren, Building2,
  Microscope, ArrowRight,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Types & Data                                                       */
/* ------------------------------------------------------------------ */

interface Department {
  id: string
  name: string
  enName: string
  icon: React.ElementType
  image: string
  type: string
  function: string
  rooms: string[]
  equipment: string[]
  unlock: string
}

const baseDepartments: Department[] = [
  { id: 'emergency', name: '急诊科', enName: 'Emergency Department', icon: Siren, image: '/dept-emergency.jpg', type: '基础', function: '医院主要入口，处理急性病患和分诊', rooms: ['创伤中心', '诊室', '观察室', '候诊区'], equipment: ['除颤器', '担架', '急救推车'], unlock: '初始可用' },
  { id: 'radiology', name: '放射科', enName: 'Radiology Department', icon: ScanLine, image: '/dept-radiology.jpg', type: '基础', function: '提供X光、CT、MRI等影像学检查', rooms: ['X光室', 'CT室', 'MRI室', '暗房'], equipment: ['X光机', 'CT扫描仪', 'MRI设备'], unlock: '初始可用' },
  { id: 'laboratory', name: '检验科', enName: 'Medical Laboratories', icon: FlaskConical, image: '/dept-icu.jpg', type: '基础', function: '血液、生化、微生物等检验分析', rooms: ['血液实验室', '生化实验室', '微生物实验室', '采样室'], equipment: ['离心机', '显微镜', '分析仪'], unlock: '初始可用' },
  { id: 'icu', name: '重症监护室', enName: 'ICU', icon: HeartPulse, image: '/dept-icu.jpg', type: '基础', function: '危重病人生命支持和持续监护', rooms: ['ICU病房', '护士站', '设备间'], equipment: ['呼吸机', '心电监护仪', '输液泵'], unlock: '急诊科运营后' },
  { id: 'surgery', name: '普通外科', enName: 'General Surgery', icon: Scissors, image: '/dept-surgery.jpg', type: '基础', function: '腹部器官各类手术治疗', rooms: ['手术室', '术前准备室', '恢复室', '外科病房'], equipment: ['手术台', '麻醉机', '手术灯'], unlock: '完成保险目标#1' },
  { id: 'internal', name: '内科', enName: 'Internal Medicine', icon: Stethoscope, image: '/dept-emergency.jpg', type: '基础', function: '非手术疾病的诊断和治疗', rooms: ['内科诊室', '检查室', '治疗室', '内科病房'], equipment: ['心电图机', '血压计', '听诊器'], unlock: '完成保险目标#2' },
  { id: 'orthopedics', name: '骨科', enName: 'Orthopedics', icon: Bone, image: '/dept-trauma.jpg', type: '基础', function: '骨骼肌肉系统疾病和创伤', rooms: ['骨科诊室', '石膏室', '康复室', '骨科病房'], equipment: ['X光机', '石膏设备', '康复器械'], unlock: '完成保险目标#3' },
  { id: 'cardiology', name: '心脏科', enName: 'Cardiology', icon: Heart, image: '/dept-icu.jpg', type: '基础', function: '心脏和心血管系统疾病', rooms: ['心脏诊室', '心电图室', '导管室', '心脏病房'], equipment: ['心电图机', '除颤器', '心超设备'], unlock: '完成保险目标#4' },
  { id: 'neurology', name: '神经内科', enName: 'Neurology', icon: Brain, image: '/dept-radiology.jpg', type: '基础', function: '神经系统疾病诊断和治疗', rooms: ['神经诊室', 'EEG室', '肌电图室', '神经病房'], equipment: ['EEG设备', '肌电图仪', '反射锤'], unlock: '完成保险目标#5' },
]

const dlcDepartments: Department[] = [
  { id: 'infectious', name: '传染科', enName: 'Infectious Diseases', icon: Bug, image: '/dept-infectious.jpg', type: 'DLC', function: '传染病诊断、隔离治疗和疫情控制', rooms: ['隔离病房', 'PCR实验室', '消毒室', '发热门诊'], equipment: ['PCR仪', '生物安全柜', '消毒设备'], unlock: '购买传染科DLC' },
  { id: 'traumatology', name: '创伤科', enName: 'Traumatology', icon: AlertTriangle, image: '/dept-trauma.jpg', type: 'DLC', function: '严重创伤处理和直升机急救', rooms: ['创伤中心', '直升机坪', '烧伤病房', '加护病房'], equipment: ['直升机停机坪', '烧伤治疗设备', '生命支持'], unlock: '购买创伤科DLC' },
  { id: 'admin', name: '行政科', enName: 'Administration', icon: Building2, image: '/dept-surgery.jpg', type: 'DLC', function: '医院行政管理、培训、零售服务', rooms: ['经理办公室', '研修室', '药房', '礼品店', '食堂'], equipment: ['办公设备', '培训设施'], unlock: '购买医院服务DLC' },
  { id: 'pathology', name: '病理科', enName: 'Pathology', icon: Microscope, image: '/dept-radiology.jpg', type: 'DLC', function: '尸检和死因分析', rooms: ['尸检室', '标本储存室', '分析室'], equipment: ['解剖台', '显微镜', '冷藏设备'], unlock: '购买医院服务DLC' },
]

const allDepartments = [...baseDepartments, ...dlcDepartments]

/* ------------------------------------------------------------------ */
/*  Department Card — with game screenshot image                       */
/* ------------------------------------------------------------------ */

function DepartmentCard({ dept, isDlc }: { dept: Department; isDlc?: boolean }) {
  const Icon = dept.icon
  const navigate = useNavigate()
  return (
    <div
      className="dept-card"
      onClick={() => navigate(`/departments/${dept.id}`)}
      style={{
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        overflow: 'hidden',
        transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease',
        willChange: 'transform',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.transform = 'translateY(-3px)'
        el.style.boxShadow = '0 8px 24px rgba(30,42,58,0.10)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.transform = 'translateY(0)'
        el.style.boxShadow = 'none'
      }}
    >
      {/* Game Screenshot Image */}
      <div style={{ position: 'relative', height: '140px', overflow: 'hidden' }}>
        <img
          src={dept.image}
          alt={`${dept.name}游戏截图`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.3s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.05)' }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
        />
        {/* Gradient overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(30,42,58,0) 40%, rgba(30,42,58,0.7) 100%)',
        }} />
        {/* Department name on image */}
        <div style={{
          position: 'absolute',
          bottom: '8px',
          left: '12px',
          right: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Icon size={16} color="var(--clinical-blue)" strokeWidth={2} />
          </div>
          <div>
            <div style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: '15px',
              color: '#fff',
              textShadow: '0 1px 3px rgba(0,0,0,0.5)',
              lineHeight: 1.2,
            }}>
              {dept.name}
            </div>
            <div style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.8)',
              fontFamily: "'Lato', sans-serif",
            }}>
              {dept.enName}
            </div>
          </div>
        </div>
        {/* Type badge */}
        <div style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
        }}>
          <span
            style={{
              backgroundColor: isDlc ? 'rgba(232,168,56,0.85)' : 'rgba(74,126,187,0.85)',
              color: '#fff',
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase' as const,
              letterSpacing: '0.8px',
              padding: '3px 10px',
              borderRadius: '12px',
              fontFamily: "'Lato', sans-serif",
            }}
          >
            {isDlc ? 'DLC' : '基础'}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            marginBottom: '12px',
            fontFamily: "'Lato', sans-serif",
            flex: 1,
          }}
        >
          {dept.function}
        </p>

        {/* Required Rooms */}
        <div style={{ marginBottom: '10px' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase' as const,
              letterSpacing: '1px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              display: 'block',
              marginBottom: '5px',
            }}
          >
            核心房间
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {dept.rooms.map((room) => (
              <span
                key={room}
                style={{
                  backgroundColor: 'var(--bg-sidebar)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '6px',
                  padding: '2px 8px',
                  fontSize: '11px',
                  color: 'var(--text-primary)',
                  fontFamily: "'Lato', sans-serif",
                }}
              >
                {room}
              </span>
            ))}
          </div>
        </div>

        {/* Key Equipment */}
        <div style={{ marginBottom: '10px' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase' as const,
              letterSpacing: '1px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              display: 'block',
              marginBottom: '5px',
            }}
          >
            关键设备
          </span>
          <span
            style={{
              fontSize: '12px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
            }}
          >
            {dept.equipment.join('、')}
          </span>
        </div>

        {/* Unlock Condition + CTA */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 10px',
            backgroundColor: 'var(--bg-sidebar)',
            borderRadius: '6px',
            marginTop: 'auto',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--clinical-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            <span
              style={{
                fontSize: '11px',
                color: 'var(--text-secondary)',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              {dept.unlock}
            </span>
          </div>
          <ArrowRight size={14} color="var(--clinical-blue)" />
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Quick Reference Table                                              */
/* ------------------------------------------------------------------ */

function QuickReferenceTable() {
  return (
    <div className="quick-ref-section" style={{ marginTop: '48px' }}>
      <h2
        style={{
          fontFamily: "'Rubik', system-ui, sans-serif",
          fontWeight: 500,
          fontSize: '24px',
          color: 'var(--deep-blue)',
          marginBottom: '20px',
          letterSpacing: '-0.3px',
        }}
      >
        快速参考表
      </h2>

      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: "'Lato', sans-serif",
            fontSize: '14px',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
              {['科室', '类型', '主要功能', '核心房间', '关键设备'].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '12px 16px',
                    textAlign: 'left' as const,
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase' as const,
                    letterSpacing: '1.5px',
                    color: 'var(--text-secondary)',
                    borderBottom: '1px solid var(--border-subtle)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allDepartments.map((dept, i) => {
              const Icon = dept.icon
              return (
                <tr
                  key={dept.id}
                  style={{
                    backgroundColor: i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)',
                    transition: 'background-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(74,126,187,0.04)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)'
                  }}
                >
                  <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--bg-sidebar)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Icon size={14} color="var(--clinical-blue)" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--deep-blue)' }}>{dept.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{dept.enName}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span
                      style={{
                        backgroundColor: dept.type === 'DLC' ? 'rgba(232,168,56,0.12)' : 'rgba(74,126,187,0.10)',
                        color: dept.type === 'DLC' ? 'var(--amber-warning)' : 'var(--clinical-blue)',
                        fontSize: '10px',
                        fontWeight: 700,
                        textTransform: 'uppercase' as const,
                        letterSpacing: '0.8px',
                        padding: '3px 10px',
                        borderRadius: '12px',
                      }}
                    >
                      {dept.type === 'DLC' ? 'DLC' : '基础'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', maxWidth: '280px' }}>
                    {dept.function}
                  </td>
                  <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {dept.rooms.slice(0, 3).map((r) => (
                        <span
                          key={r}
                          style={{
                            backgroundColor: 'var(--bg-sidebar)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '4px',
                            padding: '2px 6px',
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {r}
                        </span>
                      ))}
                      {dept.rooms.length > 3 && (
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          +{dept.rooms.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    {dept.equipment.join('、')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function Departments() {
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.from('.dept-header', { y: 24, opacity: 0, duration: 0.5, ease: 'power2.out' })

      gsap.from('.base-section-title', {
        y: 16, opacity: 0, duration: 0.5, delay: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: '.base-section-title', start: 'top 85%' },
      })

      gsap.from('.base-grid .dept-card', {
        y: 24, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger: '.base-grid', start: 'top 80%' },
      })

      gsap.from('.dlc-section-title', {
        y: 16, opacity: 0, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.dlc-section-title', start: 'top 85%' },
      })

      gsap.from('.dlc-grid .dept-card', {
        y: 24, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger: '.dlc-grid', start: 'top 80%' },
      })

      gsap.from('.quick-ref-section', {
        y: 16, opacity: 0, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.quick-ref-section', start: 'top 85%' },
      })
    },
    { scope: containerRef }
  )

  return (
    <Layout>
      <div ref={containerRef} style={{ padding: '40px 32px', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Page Header */}
        <div className="dept-header" style={{ marginBottom: '40px' }}>
          <h1 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500, fontSize: '48px', color: 'var(--deep-blue)',
            marginBottom: '8px', letterSpacing: '-0.5px', lineHeight: 1.2,
          }}>
            科室百科
          </h1>
          <p style={{
            fontSize: '16px', color: 'var(--text-secondary)',
            maxWidth: '600px', fontFamily: "'Lato', sans-serif", lineHeight: 1.6,
          }}>
            《医院计划》全部13个科室的完整资料 — 包含房间、设备与解锁条件
          </p>
        </div>

        {/* Section: Base 9 Departments */}
        <div className="base-section-title" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500, fontSize: '24px', color: 'var(--deep-blue)',
              letterSpacing: '-0.3px', margin: 0,
            }}>
              基础科室
            </h2>
            <span style={{
              backgroundColor: 'rgba(74,126,187,0.10)', color: 'var(--clinical-blue)',
              fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' as const,
              letterSpacing: '0.8px', padding: '3px 10px', borderRadius: '12px',
              fontFamily: "'Lato', sans-serif",
            }}>
              9个
            </span>
          </div>
        </div>

        <div className="base-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '16px',
          marginBottom: '48px',
        }}>
          {baseDepartments.map((dept) => (
            <DepartmentCard key={dept.id} dept={dept} />
          ))}
        </div>

        {/* Section: DLC 4 Departments */}
        <div className="dlc-section-title" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500, fontSize: '24px', color: 'var(--deep-blue)',
              letterSpacing: '-0.3px', margin: 0,
            }}>
              DLC扩展科室
            </h2>
            <span style={{
              backgroundColor: 'rgba(232,168,56,0.12)', color: 'var(--amber-warning)',
              fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' as const,
              letterSpacing: '0.8px', padding: '3px 10px', borderRadius: '12px',
              fontFamily: "'Lato', sans-serif",
            }}>
              4个
            </span>
          </div>
        </div>

        <div className="dlc-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '16px',
          marginBottom: '48px',
        }}>
          {dlcDepartments.map((dept) => (
            <DepartmentCard key={dept.id} dept={dept} isDlc />
          ))}
        </div>

        {/* Quick Reference Table */}
        <QuickReferenceTable />
      </div>
    </Layout>
  )
}
