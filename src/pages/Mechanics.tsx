import { useRef, useState, useEffect } from 'react'
import Layout from '../components/Layout'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import {
  TrendingUp,
  DollarSign,
  Users,
  Building2,
  Clock,
  Star,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Activity,
  Briefcase,
  Stethoscope,
  Microscope,
  Pill,
  Home,
  DoorOpen,
  Phone,
  Zap,
  Sun,
  Moon,
  Lightbulb,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const insuranceCompanies = [
  { name: 'Basic Care', payout: '70%', patients: 8, unlock: '初始' },
  { name: 'MediGroup', payout: '85%', patients: 12, unlock: '声誉★★' },
  { name: 'HealthFirst', payout: '95%', patients: 15, unlock: '声誉★★★' },
  { name: 'LifeShield', payout: '100%', patients: 18, unlock: '声誉★★★★' },
  { name: 'Overcure Inc.', payout: '150%', patients: 25, unlock: '完成所有保险目标', highlight: true },
  { name: 'Oopsee Corp', payout: '120%', patients: 20, unlock: '医生模式DLC' },
  { name: 'TraumaCare', payout: '110%', patients: 16, unlock: '创伤科DLC' },
  { name: 'InfectoShield', payout: '110%', patients: 16, unlock: '传染科DLC' },
  { name: 'AdminPlus', payout: '130%', patients: 22, unlock: '医院服务DLC' },
]

const roomTypes = [
  { name: '诊室', enName: 'Doctor Office', type: '诊断', size: '4x4', equipment: ['诊察床', '办公桌', '文件柜'] },
  { name: '病房', enName: 'Regular Ward', type: '住院', size: '6x6', equipment: ['病床', '床头柜', '椅子'] },
  { name: 'HDU', enName: 'High Dependency', type: '住院', size: '6x6', equipment: ['监护病床', '生命体征监测仪'] },
  { name: 'ICU病房', enName: 'ICU Ward', type: '重症监护', size: '6x6', equipment: ['ICU病床', '呼吸机', '心电监护'] },
  { name: '手术室', enName: 'Operating Room', type: '手术', size: '8x8', equipment: ['手术台', '麻醉机', '手术灯', '器械台'] },
  { name: 'X光室', enName: 'X-Ray Room', type: '影像', size: '5x5', equipment: ['X光机', '防护屏'] },
  { name: 'CT室', enName: 'CT Room', type: '影像', size: '6x6', equipment: ['CT扫描仪'] },
  { name: 'MRI室', enName: 'MRI Room', type: '影像', size: '7x7', equipment: ['MRI设备', '屏蔽门'] },
  { name: '实验室', enName: 'Laboratory', type: '检验', size: '5x5', equipment: ['显微镜', '分析仪', '离心机'] },
  { name: '护士站', enName: 'Nurses Station', type: '支持', size: '4x4', equipment: ['电脑', '通讯设备', '药品柜'] },
  { name: '创伤中心', enName: 'Trauma Center', type: '急诊', size: '6x6', equipment: ['急救推车', '除颤器', '担架'] },
  { name: '隔离病房', enName: 'Isolation Ward', type: '传染', size: '6x6', equipment: ['负压系统', '消毒设备', '专用洗手间'], dlc: true },
]

const reputationFactors = [
  { factor: '治疗成功率', weight: '30%', desc: '成功治愈的患者百分比', improve: '雇佣高技能医生，建设专科部门' },
  { factor: '患者满意度', weight: '25%', desc: '患者整体幸福感', improve: '缩短等待时间，保持设施清洁，舒适的候诊室' },
  { factor: '设施质量', weight: '20%', desc: '房间设备等级和装饰', improve: '升级设备，添加装饰品，维护房间' },
  { factor: '员工幸福感', weight: '15%', desc: '员工士气和留任率', improve: '合理薪酬，休息室，合理的轮班时长' },
  { factor: '死亡率', weight: '10%', desc: '(负面因素) 死亡患者数', improve: '更好的诊断，ICU容量，专科医生可用性' },
]

const reputationLevels = [
  { level: '0-25', label: '较差', color: '#D94F4F', patients: '5-8/天', insurers: '1家', modifier: '收入 x0.7' },
  { level: '26-50', label: '一般', color: '#E8A838', patients: '10-15/天', insurers: '2家', modifier: '收入 x1.0' },
  { level: '51-75', label: '良好', color: '#4CAF50', patients: '18-25/天', insurers: '3家', modifier: '收入 x1.3' },
  { level: '76-100', label: '卓越', color: '#2E7D32', patients: '28-35/天', insurers: '全部', modifier: '收入 x1.6' },
]

const flowSteps = [
  { icon: DoorOpen, label: '入院', desc: '患者通过救护车、步行或转诊到达' },
  { icon: Phone, label: '分诊', desc: '登记信息，验证保险，分配优先级' },
  { icon: Stethoscope, label: '检查', desc: '医生进行初步诊查，开具检查单' },
  { icon: Microscope, label: '检验', desc: '实验室、影像或专科会诊' },
  { icon: Activity, label: '诊断', desc: '根据检验结果确定病因' },
  { icon: Pill, label: '治疗', desc: '开药、手术或住院治疗' },
  { icon: Home, label: '出院', desc: '治愈出院、转院或住院观察' },
]

const incomeSources = [
  { label: '保险赔付', value: 55, color: '#4A7EBB' },
  { label: '患者自付', value: 20, color: '#4CAF50' },
  { label: '政府补贴', value: 15, color: '#E8A838' },
  { label: '零售服务', value: 10, color: '#9C27B0' },
]

const patientThreats = [
  { level: '低', color: '#4CAF50', bg: 'rgba(76,175,80,0.1)', desc: '稳定患者，常规诊疗流程' },
  { level: '中', color: '#E8A838', bg: 'rgba(232,168,56,0.1)', desc: '需优先处理，可能恶化' },
  { level: '高', color: '#D94F4F', bg: 'rgba(217,79,79,0.1)', desc: '紧急处理，立即送往ICU/手术室' },
]

const buildingTips = [
  { title: '蓝色房间法则', desc: '诊断类房间（蓝色标记）应尽量靠近候诊区，减少患者行走距离。' },
  { title: '垂直布局', desc: '将相关科室安排在同一楼层，手术室和ICU应在同一区域。' },
  { title: '预留扩展空间', desc: '在科室之间预留空间以便未来连接扩展，拆除墙壁成本高昂。' },
  { title: '走廊宽度', desc: '主走廊至少3格宽，防止患者高峰期拥堵，长走廊旁放置座椅。' },
]

const timeShiftTips = [
  { title: '三班倒制度', desc: '护士站需要24小时覆盖，设置早班(06-14)、中班(14-22)、夜班(22-06)。' },
  { title: '医生弹性排班', desc: '门诊医生08:00-18:00工作，住院医生需要轮班覆盖夜间。' },
  { title: '休息区规划', desc: '每层楼至少设置一个员工休息室，疲劳的员工效率下降50%。' },
]

const navItems = [
  { id: 'overview', label: '概述', icon: Activity },
  { id: 'reputation', label: '声誉系统', icon: TrendingUp },
  { id: 'economy', label: '经济系统', icon: DollarSign },
  { id: 'patient-flow', label: '病人流程', icon: Users },
  { id: 'building', label: '建筑系统', icon: Building2 },
  { id: 'time', label: '时间系统', icon: Clock },
]

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function Mechanics() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeSection, setActiveSection] = useState('overview')
  const [reputationValue, setReputationValue] = useState(60)

  /* Sticky nav active-section tracking */
  useEffect(() => {
    const handleScroll = () => {
      const sectionIds = navItems.map((n) => n.id)
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i])
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 140) {
            setActiveSection(sectionIds[i])
            return
          }
        }
      }
      setActiveSection('overview')
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  /* GSAP scroll animations */
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('.mech-section').forEach((section) => {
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

      /* Stagger children with .mech-stagger */
      gsap.utils.toArray<HTMLElement>('.mech-stagger-group').forEach((group) => {
        const children = group.querySelectorAll('.mech-stagger')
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

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const conicGradient = incomeSources
    .reduce(
      (acc, s, i, arr) => {
        const prev = acc.pos
        const next = prev + s.value
        acc.str += `${s.color} ${prev}% ${next}%${i < arr.length - 1 ? ', ' : ''}`
        acc.pos = next
        return acc
      },
      { str: '', pos: 0 }
    )
    .str

  const currentLevel = reputationLevels.find(
    (l) => {
      const [min, max] = l.level.split('-').map(Number)
      return reputationValue >= min && reputationValue <= max
    }
  )

  return (
    <Layout>
      <div ref={containerRef} style={{ backgroundColor: 'var(--bg-primary)' }}>
        {/* ============ HEADER ============ */}
        <div style={{ padding: '40px 32px 0', maxWidth: '1200px', margin: '0 auto' }}>
          <h1
            style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontSize: '48px',
              fontWeight: 500,
              color: 'var(--deep-blue)',
              marginBottom: '8px',
              letterSpacing: '-0.5px',
            }}
          >
            游戏机制
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '24px' }}>
            核心系统运作原理与优化策略
          </p>
        </div>

        {/* ============ STICKY SUB-NAV ============ */}
        <div
          style={{
            position: 'sticky',
            top: '56px',
            zIndex: 40,
            backgroundColor: 'var(--bg-panel)',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '0 32px',
          }}
        >
          <div
            style={{
              maxWidth: '1200px',
              margin: '0 auto',
              display: 'flex',
              gap: '4px',
              overflowX: 'auto',
              scrollbarWidth: 'none',
            }}
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 16px',
                    fontFamily: "'Lato', sans-serif",
                    fontSize: '13px',
                    fontWeight: 400,
                    color: isActive ? 'var(--clinical-blue)' : 'var(--text-secondary)',
                    background: 'none',
                    border: 'none',
                    borderBottom: isActive ? '2px solid var(--clinical-blue)' : '2px solid transparent',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'color 0.2s ease, border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.color = 'var(--clinical-blue)'
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'
                  }}
                >
                  <Icon size={14} />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* ============ MAIN CONTENT ============ */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px' }}>

          {/* ── Overview ── */}
          <section id="overview" className="mech-section" style={{ marginBottom: '64px' }}>
            <h2
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '28px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '20px',
              }}
            >
              概述
            </h2>
            <p
              style={{
                fontSize: '15px',
                lineHeight: 1.7,
                maxWidth: '720px',
                marginBottom: '24px',
              }}
            >
              Project Hospital 的核心机制涵盖了声誉管理、经济运营、患者诊疗流程、建筑规划和人员调度五大系统。
              理解这些系统的交互关系是打造高效医院的关键。本页详细解析每个子系统的工作原理，并提供经过验证的优化策略。
            </p>
            <div
              className="mech-stagger-group"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '16px',
              }}
            >
              {navItems.slice(1).map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollTo(item.id)}
                    className="mech-stagger"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '20px',
                      backgroundColor: 'var(--bg-panel)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-3px)'
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(30,42,58,0.10)'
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
                        borderRadius: '8px',
                        backgroundColor: 'rgba(74,126,187,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--clinical-blue)',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3
                        style={{
                          fontFamily: "'Rubik', system-ui, sans-serif",
                          fontSize: '16px',
                          fontWeight: 500,
                          color: 'var(--deep-blue)',
                          marginBottom: '4px',
                        }}
                      >
                        {item.label}
                      </h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        {item.id === 'reputation' && '管理医院声誉，吸引更多患者与高赔付保险公司'}
                        {item.id === 'economy' && '平衡收入与支出，优化保险合约组合'}
                        {item.id === 'patient-flow' && '优化从入院到出院的每个环节'}
                        {item.id === 'building' && '科室布局、房间类型与建筑策略'}
                        {item.id === 'time' && '掌握昼夜循环与班次管理'}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* ── Reputation System ── */}
          <section id="reputation" className="mech-section" style={{ marginBottom: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(74,126,187,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--clinical-blue)',
                }}
              >
                <TrendingUp size={20} />
              </div>
              <h2
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '28px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                }}
              >
                声誉系统
              </h2>
            </div>

            <p style={{ fontSize: '15px', lineHeight: 1.7, maxWidth: '720px', marginBottom: '28px' }}>
              医院声誉（0-100）决定了每日患者数量、可签约的保险公司以及治疗费用定价权。
              声誉由五个加权因素综合计算，每日午夜更新。
            </p>

            {/* Formula */}
            <div
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '24px',
                marginBottom: '28px',
              }}
            >
              <h3
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '18px',
                  fontWeight: 500,
                  color: 'var(--clinical-blue)',
                  marginBottom: '16px',
                }}
              >
                声誉计算公式
              </h3>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '20px',
                  color: 'var(--deep-blue)',
                  marginBottom: '24px',
                }}
              >
                <span style={{ padding: '6px 14px', backgroundColor: 'rgba(74,126,187,0.1)', borderRadius: '6px' }}>
                  患者满意度
                </span>
                <span style={{ color: 'var(--clinical-blue)' }}>+</span>
                <span style={{ padding: '6px 14px', backgroundColor: 'rgba(76,175,80,0.1)', borderRadius: '6px' }}>
                  员工满意度
                </span>
                <span style={{ color: 'var(--clinical-blue)' }}>+</span>
                <span style={{ padding: '6px 14px', backgroundColor: 'rgba(232,168,56,0.1)', borderRadius: '6px' }}>
                  治愈率
                </span>
                <span style={{ color: 'var(--clinical-blue)' }}>=</span>
                <Star size={20} style={{ color: 'var(--amber-warning)' }} />
                <span style={{ fontWeight: 500 }}>医院声誉</span>
              </div>

              {/* Interactive gauge */}
              <div style={{ marginBottom: '16px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                  }}
                >
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>拖动调整声誉值</span>
                  <span
                    style={{
                      fontFamily: "'Rubik', sans-serif",
                      fontSize: '20px',
                      fontWeight: 500,
                      color: currentLevel?.color || 'var(--deep-blue)',
                    }}
                  >
                    {reputationValue}
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', marginLeft: '8px' }}>
                      {currentLevel?.label}
                    </span>
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={reputationValue}
                  onChange={(e) => setReputationValue(Number(e.target.value))}
                  style={{ width: '100%', cursor: 'pointer' }}
                />
                <div
                  style={{
                    height: '12px',
                    borderRadius: '6px',
                    background: 'linear-gradient(to right, #D94F4F 0%, #D94F4F 25%, #E8A838 50%, #4CAF50 75%, #2E7D32 100%)',
                    marginTop: '8px',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      left: `${reputationValue}%`,
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#fff',
                      border: '3px solid var(--deep-blue)',
                      transform: 'translateX(-50%)',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                    }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                  }}
                >
                  <span>0</span>
                  <span>25</span>
                  <span>50</span>
                  <span>75</span>
                  <span>100</span>
                </div>
              </div>

              {currentLevel && (
                <div
                  style={{
                    padding: '12px 16px',
                    backgroundColor: 'rgba(74,126,187,0.06)',
                    borderLeft: '3px solid var(--clinical-blue)',
                    borderRadius: '0 8px 8px 0',
                    fontSize: '14px',
                  }}
                >
                  <strong>当前效果：</strong>每日患者 {currentLevel.patients}，可用保险公司 {currentLevel.insurers}，收入倍率 {currentLevel.modifier}
                </div>
              )}
            </div>

            {/* Factors Table */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              声誉影响因素
            </h3>
            <div style={{ overflowX: 'auto', marginBottom: '28px' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '14px',
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
                    <th style={thStyle}>因素</th>
                    <th style={thStyle}>权重</th>
                    <th style={thStyle}>描述</th>
                    <th style={thStyle}>优化方法</th>
                  </tr>
                </thead>
                <tbody>
                  {reputationFactors.map((f, i) => (
                    <tr
                      key={f.factor}
                      style={{
                        backgroundColor: i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(74,126,187,0.04)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)'
                      }}
                    >
                      <td style={tdStyle}>
                        <strong>{f.factor}</strong>
                      </td>
                      <td style={tdStyle}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '2px 10px',
                            borderRadius: '12px',
                            backgroundColor: 'rgba(74,126,187,0.1)',
                            color: 'var(--clinical-blue)',
                            fontWeight: 700,
                            fontSize: '12px',
                          }}
                        >
                          {f.weight}
                        </span>
                      </td>
                      <td style={tdStyle}>{f.desc}</td>
                      <td style={tdStyle}>{f.improve}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Reputation Levels Table */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              声誉等级效果
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
                    <th style={thStyle}>等级</th>
                    <th style={thStyle}>范围</th>
                    <th style={thStyle}>每日患者</th>
                    <th style={thStyle}>保险公司</th>
                    <th style={thStyle}>收入倍率</th>
                  </tr>
                </thead>
                <tbody>
                  {reputationLevels.map((l, i) => (
                    <tr
                      key={l.level}
                      style={{
                        backgroundColor: i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)',
                      }}
                    >
                      <td style={tdStyle}>
                        <span
                          style={{
                            display: 'inline-block',
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            backgroundColor: l.color,
                            marginRight: '8px',
                          }}
                        />
                        <strong>{l.label}</strong>
                      </td>
                      <td style={tdStyle}>{l.level}</td>
                      <td style={tdStyle}>{l.patients}</td>
                      <td style={tdStyle}>{l.insurers}</td>
                      <td style={tdStyle}>{l.modifier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ── Economy System ── */}
          <section id="economy" className="mech-section" style={{ marginBottom: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(76,175,80,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4CAF50',
                }}
              >
                <DollarSign size={20} />
              </div>
              <h2
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '28px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                }}
              >
                经济系统
              </h2>
            </div>

            <p style={{ fontSize: '15px', lineHeight: 1.7, maxWidth: '720px', marginBottom: '28px' }}>
              保险公司是医院的主要收入来源。每家公司每天发送固定数量的患者，并为每次成功治疗支付固定费率。
              声誉越高的医院可以解锁赔付更高的保险公司合约。你最多可同时维持 3 份活跃保险合约。
            </p>

            {/* Income Breakdown */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '24px',
                marginBottom: '32px',
              }}
            >
              {/* Pie chart */}
              <div
                style={{
                  backgroundColor: 'var(--bg-panel)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '24px',
                }}
              >
                <h3
                  style={{
                    fontFamily: "'Rubik', system-ui, sans-serif",
                    fontSize: '16px',
                    fontWeight: 500,
                    color: 'var(--deep-blue)',
                    marginBottom: '16px',
                  }}
                >
                  收入来源分布
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                  <div
                    style={{
                      width: '140px',
                      height: '140px',
                      borderRadius: '50%',
                      background: `conic-gradient(${conicGradient})`,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {incomeSources.map((s) => (
                      <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '2px',
                            backgroundColor: s.color,
                            display: 'inline-block',
                          }}
                        />
                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{s.label}</span>
                        <strong style={{ fontSize: '13px', color: 'var(--deep-blue)' }}>{s.value}%</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Financial tip */}
              <div
                style={{
                  backgroundColor: 'rgba(74,126,187,0.06)',
                  border: '1px solid var(--clinical-blue)',
                  borderRadius: '8px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Lightbulb size={18} style={{ color: 'var(--clinical-blue)' }} />
                  <h3
                    style={{
                      fontFamily: "'Rubik', system-ui, sans-serif",
                      fontSize: '16px',
                      fontWeight: 500,
                      color: 'var(--clinical-blue)',
                    }}
                  >
                    财务建议
                  </h3>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    '早期不要解雇低赔付保险公司 — 患者数量有助于训练员工和积累声誉',
                    '优先签约患者数量多的保险，而非单患者赔付最高的',
                    'Overcure Inc. 虽然赔付150%，但需要完成所有保险目标才能解锁',
                    'DLC保险公司通常提供更好的赔付率和特色服务',
                  ].map((tip) => (
                    <li key={tip} style={{ display: 'flex', gap: '8px', fontSize: '13px', lineHeight: 1.5 }}>
                      <ChevronRight size={14} style={{ color: 'var(--clinical-blue)', flexShrink: 0, marginTop: '2px' }} />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Insurance Table */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              保险公司对比
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
                    <th style={thStyle}>保险公司</th>
                    <th style={thStyle}>赔付率</th>
                    <th style={thStyle}>每日患者</th>
                    <th style={thStyle}>解锁条件</th>
                  </tr>
                </thead>
                <tbody>
                  {insuranceCompanies.map((ic, i) => (
                    <tr
                      key={ic.name}
                      style={{
                        backgroundColor: ic.highlight
                          ? 'rgba(232,168,56,0.06)'
                          : i % 2 === 0
                            ? 'var(--bg-panel)'
                            : 'var(--bg-primary)',
                      }}
                    >
                      <td style={tdStyle}>
                        <strong>{ic.name}</strong>
                        {ic.highlight && (
                          <span
                            style={{
                              marginLeft: '8px',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              backgroundColor: 'rgba(232,168,56,0.15)',
                              color: 'var(--amber-warning)',
                              fontSize: '11px',
                              fontWeight: 700,
                            }}
                          >
                            最佳
                          </span>
                        )}
                      </td>
                      <td style={tdStyle}>
                        <strong
                          style={{
                            color:
                              parseInt(ic.payout) >= 130
                                ? '#4CAF50'
                                : parseInt(ic.payout) >= 100
                                  ? 'var(--amber-warning)'
                                  : 'var(--clinical-blue)',
                          }}
                        >
                          {ic.payout}
                        </strong>
                      </td>
                      <td style={tdStyle}>{ic.patients}</td>
                      <td style={{ ...tdStyle, fontSize: '13px', color: 'var(--text-secondary)' }}>{ic.unlock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ── Patient Flow ── */}
          <section id="patient-flow" className="mech-section" style={{ marginBottom: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(217,79,79,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--ekg-crimson)',
                }}
              >
                <Users size={20} />
              </div>
              <h2
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '28px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                }}
              >
                病人流程
              </h2>
            </div>

            <p style={{ fontSize: '15px', lineHeight: 1.7, maxWidth: '720px', marginBottom: '28px' }}>
              患者从入院到出院经历完整的诊疗流程。每个环节都可能出现瓶颈，理解这些节点是优化医院运营的关键。
            </p>

            {/* Flow Diagram */}
            <div
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '32px 24px',
                marginBottom: '28px',
                overflowX: 'auto',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: '700px',
                }}
              >
                {flowSteps.map((step, i) => {
                  const Icon = step.icon
                  return (
                    <div key={step.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div
                        className="mech-stagger"
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <div
                          style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '50%',
                            backgroundColor:
                              i % 2 === 0 ? 'var(--clinical-blue)' : 'var(--bg-panel)',
                            border:
                              i % 2 === 0
                                ? '2px solid var(--clinical-blue)'
                                : '2px solid var(--clinical-blue)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: i % 2 === 0 ? '#fff' : 'var(--clinical-blue)',
                          }}
                        >
                          <Icon size={24} />
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div
                            style={{
                              fontSize: '12px',
                              fontWeight: 700,
                              color: 'var(--deep-blue)',
                              marginBottom: '2px',
                            }}
                          >
                            {step.label}
                          </div>
                          <div style={{ fontSize: '10px', color: 'var(--text-secondary)', maxWidth: '80px', lineHeight: 1.3 }}>
                            {step.desc}
                          </div>
                        </div>
                      </div>
                      {i < flowSteps.length - 1 && (
                        <ChevronRight size={18} style={{ color: 'var(--border-subtle)', flexShrink: 0 }} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Threat Levels */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              威胁等级
            </h3>
            <div
              className="mech-stagger-group"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
                marginBottom: '28px',
              }}
            >
              {patientThreats.map((t) => (
                <div
                  key={t.level}
                  className="mech-stagger"
                  style={{
                    padding: '20px',
                    borderRadius: '8px',
                    backgroundColor: t.bg,
                    border: `1px solid ${t.color}30`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <AlertTriangle size={16} style={{ color: t.color }} />
                    <strong style={{ color: t.color, fontSize: '14px' }}>{t.level}威胁</strong>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>{t.desc}</p>
                </div>
              ))}
            </div>

            {/* Collapse / Emergency */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              急救与突发事件处理
            </h3>
            <div
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '24px',
              }}
            >
              <ol style={{ paddingLeft: '20px', margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  '保持至少1间空闲手术室和2张ICU床位以应对突发重症患者',
                  '创伤科DLC启用后，直升机急救会带来批量重症患者，需提前准备',
                  '传染科DLC的疫情爆发时，立即启用隔离病房并暂停接收非急诊患者',
                  '设置"急救优先"策略：威胁等级为"高"的患者自动插队到队列最前',
                  '定期检查患者等待队列，等待时间过长的患者满意度会急剧下降',
                ].map((step, i) => (
                  <li key={i} style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ── Building System ── */}
          <section id="building" className="mech-section" style={{ marginBottom: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(156,39,176,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#9C27B0',
                }}
              >
                <Building2 size={20} />
              </div>
              <h2
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '28px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                }}
              >
                建筑系统
              </h2>
            </div>

            <p style={{ fontSize: '15px', lineHeight: 1.7, maxWidth: '720px', marginBottom: '28px' }}>
              合理规划科室布局是高效医院的基石。每种房间类型有特定的最小尺寸和设备要求，
              从基础的诊室到专业的手术室，每个空间都需要精心设计。
            </p>

            {/* Room Types Grid */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              房间类型一览
            </h3>
            <div
              className="mech-stagger-group"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '16px',
                marginBottom: '32px',
              }}
            >
              {roomTypes.map((room) => (
                <div
                  key={room.name}
                  className="mech-stagger"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '16px',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                    cursor: 'default',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(30,42,58,0.10)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong style={{ fontSize: '14px', color: 'var(--deep-blue)' }}>{room.name}</strong>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '12px',
                          backgroundColor: 'rgba(74,126,187,0.1)',
                          color: 'var(--clinical-blue)',
                          fontSize: '11px',
                          fontWeight: 700,
                        }}
                      >
                        {room.type}
                      </span>
                      {room.dlc && (
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '12px',
                            backgroundColor: 'rgba(232,168,56,0.15)',
                            color: 'var(--amber-warning)',
                            fontSize: '11px',
                            fontWeight: 700,
                          }}
                        >
                          DLC
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    {room.enName} · {room.size} 格
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {room.equipment.map((eq) => (
                      <span
                        key={eq}
                        style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          backgroundColor: 'var(--bg-sidebar)',
                          fontSize: '11px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Clinic → Hospitalization upgrade */}
            <div
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '24px',
                marginBottom: '28px',
              }}
            >
              <h3
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '18px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                  marginBottom: '16px',
                }}
              >
                门诊 → 住院升级条件
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { step: '第一步', desc: '建设基础诊室(4x4) + 护士站(4x4) + 候诊区' },
                  { step: '第二步', desc: '解锁普通病房(6x6)，至少2张病床' },
                  { step: '第三步', desc: '建设HDU高依赖病房(6x6)处理中等重症' },
                  { step: '第四步', desc: '建设手术室(8x8)开展外科手术' },
                  { step: '第五步', desc: '建设ICU病房(6x6)处理危重症 + 生命支持设备' },
                ].map((item) => (
                  <div key={item.step} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(74,126,187,0.1)',
                        color: 'var(--clinical-blue)',
                        fontSize: '12px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.step}
                    </span>
                    <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Layout Tips */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              布局优化建议
            </h3>
            <div
              className="mech-stagger-group"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '16px',
              }}
            >
              {buildingTips.map((tip) => (
                <div
                  key={tip.title}
                  className="mech-stagger"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '20px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <CheckCircle2 size={16} style={{ color: '#4CAF50' }} />
                    <strong style={{ fontSize: '14px', color: 'var(--deep-blue)' }}>{tip.title}</strong>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    {tip.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Time System ── */}
          <section id="time" className="mech-section" style={{ marginBottom: '40px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(232,168,56,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--amber-warning)',
                }}
              >
                <Clock size={20} />
              </div>
              <h2
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '28px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                }}
              >
                时间系统
              </h2>
            </div>

            <p style={{ fontSize: '15px', lineHeight: 1.7, maxWidth: '720px', marginBottom: '28px' }}>
              游戏采用实时昼夜循环系统。门诊和住院部门有不同的运营时段，合理安排员工班次确保24小时不间断服务。
            </p>

            {/* Day/Night Cycle */}
            <div
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '32px',
                marginBottom: '28px',
              }}
            >
              <h3
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontSize: '18px',
                  fontWeight: 500,
                  color: 'var(--deep-blue)',
                  marginBottom: '24px',
                  textAlign: 'center',
                }}
              >
                昼夜循环与部门运营时段
              </h3>

              {/* Timeline */}
              <div style={{ position: 'relative', marginBottom: '32px' }}>
                {/* Hour markers */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  {['00:00', '06:00', '12:00', '18:00', '24:00'].map((h) => (
                    <span key={h} style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {h}
                    </span>
                  ))}
                </div>

                {/* Clinic bar */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <Sun size={14} style={{ color: 'var(--amber-warning)' }} />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--deep-blue)' }}>门诊服务</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>08:00 — 18:00</span>
                  </div>
                  <div style={{ height: '24px', backgroundColor: 'var(--bg-sidebar)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: '41.7%',
                        marginLeft: '33.3%',
                        backgroundColor: 'var(--amber-warning)',
                        borderRadius: '4px',
                        opacity: 0.8,
                      }}
                    />
                  </div>
                </div>

                {/* Hospitalization bar */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <Moon size={14} style={{ color: 'var(--clinical-blue)' }} />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--deep-blue)' }}>住院服务</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>24小时全天候</span>
                  </div>
                  <div style={{ height: '24px', backgroundColor: 'var(--bg-sidebar)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: '100%',
                        backgroundColor: 'var(--clinical-blue)',
                        borderRadius: '4px',
                        opacity: 0.6,
                      }}
                    />
                  </div>
                </div>

                {/* Emergency bar */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <Zap size={14} style={{ color: 'var(--ekg-crimson)' }} />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--deep-blue)' }}>急诊服务</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>24小时全天候</span>
                  </div>
                  <div style={{ height: '24px', backgroundColor: 'var(--bg-sidebar)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: '100%',
                        backgroundColor: 'var(--ekg-crimson)',
                        borderRadius: '4px',
                        opacity: 0.5,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Hours comparison */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: 'var(--bg-sidebar)',
                    borderRadius: '8px',
                    textAlign: 'center',
                  }}
                >
                  <Sun size={20} style={{ color: 'var(--amber-warning)', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>门诊时间</div>
                  <div style={{ fontFamily: "'Rubik', sans-serif", fontSize: '18px', fontWeight: 500, color: 'var(--deep-blue)' }}>
                    08:00 - 18:00
                  </div>
                </div>
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: 'var(--bg-sidebar)',
                    borderRadius: '8px',
                    textAlign: 'center',
                  }}
                >
                  <Moon size={20} style={{ color: 'var(--clinical-blue)', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>住院时间</div>
                  <div style={{ fontFamily: "'Rubik', sans-serif", fontSize: '18px', fontWeight: 500, color: 'var(--deep-blue)' }}>
                    24 / 7
                  </div>
                </div>
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: 'var(--bg-sidebar)',
                    borderRadius: '8px',
                    textAlign: 'center',
                  }}
                >
                  <Zap size={20} style={{ color: 'var(--ekg-crimson)', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>急诊时间</div>
                  <div style={{ fontFamily: "'Rubik', sans-serif", fontSize: '18px', fontWeight: 500, color: 'var(--deep-blue)' }}>
                    24 / 7
                  </div>
                </div>
              </div>
            </div>

            {/* Shift Management */}
            <h3
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 500,
                color: 'var(--deep-blue)',
                marginBottom: '12px',
              }}
            >
              班次管理建议
            </h3>
            <div
              className="mech-stagger-group"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '16px',
                marginBottom: '24px',
              }}
            >
              {timeShiftTips.map((tip) => (
                <div
                  key={tip.title}
                  className="mech-stagger"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '20px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <Briefcase size={16} style={{ color: 'var(--clinical-blue)' }} />
                    <strong style={{ fontSize: '14px', color: 'var(--deep-blue)' }}>{tip.title}</strong>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    {tip.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Tip box */}
            <div
              style={{
                padding: '16px 20px',
                backgroundColor: 'rgba(74,126,187,0.06)',
                borderLeft: '3px solid var(--clinical-blue)',
                borderRadius: '0 8px 8px 0',
                fontSize: '14px',
                lineHeight: 1.6,
              }}
            >
              <strong style={{ color: 'var(--clinical-blue)' }}>时间加速技巧：</strong>
              游戏支持1x/2x/3x速度切换。在日常运营时使用2x加速，突发事件或手术时切换回1x确保精准操控。
              夜间时段可加速至3x，因为门诊关闭后仅住院患者需要关注。
            </div>
          </section>
        </div>
      </div>
    </Layout>
  )
}

/* ------------------------------------------------------------------ */
/*  STYLE HELPERS                                                      */
/* ------------------------------------------------------------------ */

const thStyle: React.CSSProperties = {
  padding: '12px 16px',
  textAlign: 'left',
  fontSize: '12px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '1.5px',
  color: 'var(--text-secondary)',
  borderBottom: '1px solid var(--border-subtle)',
}

const tdStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderBottom: '1px solid var(--border-subtle)',
}
