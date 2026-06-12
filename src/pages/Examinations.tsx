import { useState, useRef, useCallback, useMemo } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Layout from '../components/Layout'
import {
  Microscope,
  Activity,
  Scan,
  Droplets,
  Stethoscope,
  Scissors,
  Wrench,
  Clock,
  DollarSign,
  Building2,
  Filter,
  LayoutGrid,
  Table2,
  ChevronDown,
  X,
  Search,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface Examination {
  id: number
  name: string
  enName: string
  type: string
  dept: string
  cost: number
  time: string
  symptoms: string[]
  equipment: string
  image: string
  dlc?: boolean
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const examinations: Examination[] = [
  { id: 1, name: '问诊', enName: 'Interview', type: '基础', dept: '全部', cost: 0, time: '5分钟', symptoms: ['主观症状', '病史'], equipment: '无需', image: '/dept-emergency.jpg' },
  { id: 2, name: '体格检查', enName: 'Physical Exam', type: '基础', dept: '全部', cost: 50, time: '10分钟', symptoms: ['可见体征', '触诊发现'], equipment: '听诊器', image: '/dept-emergency.jpg' },
  { id: 3, name: 'X光检查', enName: 'X-Ray', type: '影像学', dept: '放射科', cost: 150, time: '15分钟', symptoms: ['骨折', '肺部病变', '异物'], equipment: 'X光机', image: '/exam-xray.jpg' },
  { id: 4, name: 'CT扫描', enName: 'CT Scan', type: '影像学', dept: '放射科', cost: 500, time: '20分钟', symptoms: ['内伤', '脑出血', '肿瘤'], equipment: 'CT扫描仪', image: '/exam-ct.jpg' },
  { id: 5, name: 'MRI检查', enName: 'MRI', type: '影像学', dept: '放射科', cost: 800, time: '30分钟', symptoms: ['软组织损伤', '神经病变', '脊髓损伤'], equipment: 'MRI设备', image: '/exam-ct.jpg' },
  { id: 6, name: '超声检查', enName: 'Ultrasound', type: '影像学', dept: '放射科', cost: 200, time: '15分钟', symptoms: ['腹部异常', '心脏功能', '妊娠'], equipment: '超声仪', image: '/exam-xray.jpg' },
  { id: 7, name: '血液检查', enName: 'Blood Test', type: '实验室', dept: '检验科', cost: 100, time: '30分钟', symptoms: ['感染', '贫血', '电解质紊乱'], equipment: '采血设备', image: '/exam-lab.jpg' },
  { id: 8, name: '生化分析', enName: 'Biochemistry', type: '实验室', dept: '检验科', cost: 200, time: '45分钟', symptoms: ['肝功能异常', '肾功能异常', '血糖异常'], equipment: '生化分析仪', image: '/exam-lab.jpg' },
  { id: 9, name: '心电图', enName: 'ECG/EKG', type: '特殊', dept: '心脏科', cost: 100, time: '10分钟', symptoms: ['心律失常', '心肌缺血', '心梗'], equipment: '心电图机', image: '/dept-icu.jpg' },
  { id: 10, name: 'PCR检测', enName: 'PCR Test', type: '实验室', dept: '传染科', cost: 300, time: '2小时', symptoms: ['病毒感染', '细菌感染', 'COVID-19'], equipment: 'PCR仪', image: '/exam-lab.jpg', dlc: true },
  { id: 11, name: '手术', enName: 'Surgery', type: '治疗', dept: '外科', cost: 2000, time: '1-3小时', symptoms: ['需手术治疗疾病'], equipment: '手术室全套', image: '/exam-surgery.jpg' },
  { id: 12, name: '内窥镜检查', enName: 'Endoscopy', type: '特殊', dept: '内科', cost: 400, time: '30分钟', symptoms: ['消化道出血', '胃溃疡', '肠道病变'], equipment: '内窥镜', image: '/exam-surgery.jpg' },
  { id: 13, name: '腰椎穿刺', enName: 'Lumbar Puncture', type: '特殊', dept: '神经内科', cost: 300, time: '20分钟', symptoms: ['脑膜炎', '蛛网膜下腔出血', '神经系统感染'], equipment: '穿刺针套装', image: '/dept-icu.jpg' },
  { id: 14, name: '血管造影', enName: 'Angiography', type: '影像学', dept: '心脏科', cost: 1200, time: '45分钟', symptoms: ['血管狭窄', '动脉瘤', '冠心病'], equipment: '血管造影设备', image: '/exam-ct.jpg' },
  { id: 15, name: '病理活检', enName: 'Biopsy', type: '实验室', dept: '病理科', cost: 500, time: '1小时', symptoms: ['肿瘤', '组织病变'], equipment: '活检针/手术', image: '/exam-lab.jpg', dlc: true },
  { id: 16, name: '除颤', enName: 'Defibrillation', type: '治疗', dept: '急诊科', cost: 300, time: '5分钟', symptoms: ['心室颤动', '心脏骤停'], equipment: '除颤器', image: '/exam-surgery.jpg' },
  { id: 17, name: '输血', enName: 'Blood Transfusion', type: '治疗', dept: '急诊科', cost: 400, time: '30分钟', symptoms: ['大出血', '严重贫血', '休克'], equipment: '血袋/输液设备', image: '/exam-surgery.jpg' },
  { id: 18, name: '石膏固定', enName: 'Plaster Cast', type: '治疗', dept: '骨科', cost: 150, time: '20分钟', symptoms: ['骨折', '骨裂'], equipment: '石膏绷带', image: '/exam-xray.jpg' },
]

const tabs = ['全部检查', '基础检查', '影像学', '实验室', '特殊检查', '治疗程序'] as const
type TabType = (typeof tabs)[number]

const typeColorMap: Record<string, string> = {
  '基础': '#4A7EBB',
  '影像学': '#2C4A70',
  '实验室': '#E8A838',
  '特殊': '#D94F4F',
  '治疗': '#8B4513',
}

const tabFilterMap: Record<TabType, string> = {
  '全部检查': '全部',
  '基础检查': '基础',
  '影像学': '影像学',
  '实验室': '实验室',
  '特殊检查': '特殊',
  '治疗程序': '治疗',
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
function typeToIcon(type: string) {
  switch (type) {
    case '基础': return <Activity size={14} />
    case '影像学': return <Scan size={14} />
    case '实验室': return <Droplets size={14} />
    case '特殊': return <Stethoscope size={14} />
    case '治疗': return <Scissors size={14} />
    default: return <Microscope size={14} />
  }
}

function getTimeMinutes(time: string): number {
  if (time.includes('小时')) {
    const h = parseFloat(time.replace(/[^0-9.]/g, ''))
    return Math.round(h * 60)
  }
  const m = parseInt(time.replace(/[^0-9]/g, ''), 10)
  return isNaN(m) ? 0 : m
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function Examinations() {
  const [activeTab, setActiveTab] = useState<TabType>('全部检查')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [sortBy, setSortBy] = useState<'name' | 'cost' | 'time'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [deptFilter, setDeptFilter] = useState<string>('全部')
  const [searchText, setSearchText] = useState('')

  const containerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLDivElement>(null)
  const comparisonRef = useRef<HTMLDivElement>(null)

  /* ---- filtering & sorting ---- */
  const filtered = useMemo(() => {
    let data = [...examinations]

    // tab filter
    if (activeTab !== '全部检查') {
      const targetType = tabFilterMap[activeTab]
      data = data.filter((d) => d.type === targetType)
    }

    // dept filter
    if (deptFilter !== '全部') {
      data = data.filter((d) => d.dept === deptFilter)
    }

    // search
    if (searchText.trim()) {
      const q = searchText.toLowerCase()
      data = data.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.enName.toLowerCase().includes(q) ||
          d.symptoms.some((s) => s.toLowerCase().includes(q)),
      )
    }

    // sort
    data.sort((a, b) => {
      let cmp = 0
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name)
      else if (sortBy === 'cost') cmp = a.cost - b.cost
      else if (sortBy === 'time') cmp = getTimeMinutes(a.time) - getTimeMinutes(b.time)
      return sortDir === 'asc' ? cmp : -cmp
    })

    return data
  }, [activeTab, deptFilter, searchText, sortBy, sortDir])

  const allDepts = useMemo(() => {
    const set = new Set(examinations.map((e) => e.dept))
    return ['全部', ...Array.from(set).sort()]
  }, [])

  const activeFiltersCount = useMemo(() => {
    let c = 0
    if (activeTab !== '全部检查') c++
    if (deptFilter !== '全部') c++
    if (searchText.trim()) c++
    return c
  }, [activeTab, deptFilter, searchText])

  const clearFilters = useCallback(() => {
    setActiveTab('全部检查')
    setDeptFilter('全部')
    setSearchText('')
  }, [])

  const handleSort = useCallback(
    (col: 'name' | 'cost' | 'time') => {
      if (sortBy === col) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortBy(col)
        setSortDir('asc')
      }
    },
    [sortBy],
  )

  /* ---- GSAP animations ---- */
  useGSAP(
    () => {
      // header entrance
      if (headerRef.current) {
        const els = headerRef.current.querySelectorAll('.anim-header')
        gsap.from(els, {
          y: 24,
          opacity: 0,
          duration: 0.5,
          stagger: 0.15,
          ease: 'power2.out',
        })
      }

      // tabs entrance
      const tabsEl = containerRef.current?.querySelector('.anim-tabs')
      if (tabsEl) {
        gsap.from(tabsEl, {
          y: 16,
          opacity: 0,
          duration: 0.5,
          delay: 0.3,
          ease: 'power2.out',
        })
      }
    },
    { scope: containerRef },
  )

  useGSAP(
    () => {
      if (viewMode !== 'grid' || !gridRef.current) return
      const cards = gridRef.current.querySelectorAll('.exam-card')
      if (cards.length === 0) return
      gsap.from(cards, {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: gridRef, dependencies: [viewMode, activeTab, filtered.map((f) => f.id).join(',')] },
  )

  useGSAP(
    () => {
      if (viewMode !== 'table' || !tableRef.current) return
      const rows = tableRef.current.querySelectorAll('.exam-row')
      if (rows.length === 0) return
      gsap.from(rows, {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.04,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: tableRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: tableRef, dependencies: [viewMode, activeTab, filtered.map((f) => f.id).join(',')] },
  )

  useGSAP(
    () => {
      if (!comparisonRef.current) return
      gsap.from(comparisonRef.current, {
        y: 16,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: comparisonRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope: comparisonRef },
  )

  /* ---- render helpers ---- */
  const renderSortIcon = (col: 'name' | 'cost' | 'time') => {
    if (sortBy !== col) return null
    return (
      <ChevronDown
        size={14}
        style={{
          display: 'inline-block',
          marginLeft: '4px',
          transform: sortDir === 'desc' ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s ease',
          verticalAlign: 'middle',
        }}
      />
    )
  }

  return (
    <Layout>
      <div ref={containerRef} style={{ padding: '40px 32px', maxWidth: '1200px' }}>
        {/* ====== HEADER ====== */}
        <div ref={headerRef} style={{ marginBottom: '32px' }}>
          <div className="anim-header" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Microscope size={32} style={{ color: 'var(--clinical-blue)' }} />
            <h1
              style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontWeight: 500,
                fontSize: '48px',
                color: 'var(--deep-blue)',
                letterSpacing: '-0.5px',
                margin: 0,
              }}
            >
              检查项目
            </h1>
          </div>
          <p
            className="anim-header"
            style={{
              fontFamily: "'Lato', sans-serif",
              fontSize: '16px',
              color: 'var(--text-secondary)',
              margin: 0,
              marginBottom: '24px',
            }}
          >
            50+种诊断与治疗方法的完整参考
          </p>
          {/* Stats info */}
          <div
            className="anim-header"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: 'var(--bg-panel)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
            }}
          >
            <span style={{ color: 'var(--deep-blue)', fontWeight: 700 }}>共18项检查</span>
            <span style={{ color: 'var(--border-subtle)' }}>|</span>
            <span>数据更新于 Patch 43 (2025年6月)</span>
          </div>
        </div>

        {/* ====== TABS ====== */}
        <div
          className="anim-tabs"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: '24px',
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '12px 20px',
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontWeight: 500,
                fontSize: '16px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                color: activeTab === tab ? 'var(--clinical-blue)' : 'var(--text-secondary)',
                borderBottom: activeTab === tab ? '2px solid var(--clinical-blue)' : '2px solid transparent',
                transition: 'color 0.2s ease, border-color 0.2s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                if (activeTab !== tab) e.currentTarget.style.color = 'var(--deep-blue)'
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab) e.currentTarget.style.color = 'var(--text-secondary)'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ====== FILTER BAR ====== */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '16px',
            padding: '16px',
            backgroundColor: 'var(--bg-panel)',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={16} style={{ color: 'var(--text-secondary)' }} />
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              筛选
            </span>
          </div>

          {/* dept filter */}
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            style={{
              height: '36px',
              borderRadius: '6px',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-primary)',
              fontFamily: "'Lato', sans-serif",
              fontSize: '14px',
              padding: '0 28px 0 12px',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {allDepts.map((d) => (
              <option key={d} value={d}>
                {d === '全部' ? '全部科室' : d}
              </option>
            ))}
          </select>

          {/* search */}
          <div style={{ position: 'relative', flex: '1 1 200px', minWidth: '180px', maxWidth: '320px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="搜索检查名称或症状..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                height: '36px',
                width: '100%',
                borderRadius: '20px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontFamily: "'Lato', sans-serif",
                fontSize: '14px',
                padding: '0 16px 0 36px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* view toggle */}
            <div
              style={{
                display: 'flex',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                overflow: 'hidden',
              }}
            >
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  border: 'none',
                  backgroundColor: viewMode === 'grid' ? 'var(--clinical-blue)' : 'var(--bg-panel)',
                  color: viewMode === 'grid' ? '#fff' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease, color 0.2s ease',
                }}
                aria-label="网格视图"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('table')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  border: 'none',
                  borderLeft: '1px solid var(--border-subtle)',
                  backgroundColor: viewMode === 'table' ? 'var(--clinical-blue)' : 'var(--bg-panel)',
                  color: viewMode === 'table' ? '#fff' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease, color 0.2s ease',
                }}
                aria-label="表格视图"
              >
                <Table2 size={16} />
              </button>
            </div>

            {/* clear filters */}
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  height: '36px',
                  padding: '0 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-panel)',
                  color: 'var(--ekg-crimson)',
                  fontSize: '13px',
                  fontFamily: "'Lato', sans-serif",
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease',
                }}
              >
                <X size={14} />
                清除筛选 ({activeFiltersCount})
              </button>
            )}
          </div>
        </div>

        {/* ====== RESULTS COUNT ====== */}
        <div style={{ marginBottom: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          共 <strong style={{ color: 'var(--deep-blue)' }}>{filtered.length}</strong> 项检查
        </div>

        {/* ====== GRID VIEW ====== */}
        {viewMode === 'grid' && (
          <div
            ref={gridRef}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '16px',
            }}
          >
            {filtered.map((exam) => {
              const accentColor = typeColorMap[exam.type] || 'var(--clinical-blue)'
              return (
                <div
                  key={exam.id}
                  className="exam-card"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    willChange: 'transform',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(30,42,58,0.12)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {/* Game-style image */}
                  <div
                    style={{
                      height: '120px',
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <img
                      src={exam.image}
                      alt={exam.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                      loading="lazy"
                    />
                    {/* Gradient overlay for seamless transition to card body */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '40px',
                        background: 'linear-gradient(transparent, var(--bg-panel))',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>

                  <div style={{ padding: '0 16px 16px' }}>
                    {/* name row */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div>
                        <h3
                          style={{
                            fontFamily: "'Rubik', system-ui, sans-serif",
                            fontWeight: 500,
                            fontSize: '17px',
                            color: 'var(--deep-blue)',
                            margin: 0,
                            lineHeight: 1.3,
                          }}
                        >
                          {exam.name}
                        </h3>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{exam.enName}</span>
                      </div>
                      {exam.dlc && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.8px',
                            color: 'var(--amber-warning)',
                            backgroundColor: 'rgba(232,168,56,0.10)',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          DLC
                        </span>
                      )}
                    </div>

                    {/* tags */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.8px',
                          color: accentColor,
                          backgroundColor: accentColor + '1A',
                          padding: '4px 10px',
                          borderRadius: '12px',
                        }}
                      >
                        {typeToIcon(exam.type)}
                        {exam.type}
                      </span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.8px',
                          color: 'var(--clinical-blue)',
                          backgroundColor: 'rgba(74,126,187,0.10)',
                          padding: '4px 10px',
                          borderRadius: '12px',
                        }}
                      >
                        <Building2 size={12} />
                        {exam.dept}
                      </span>
                    </div>

                    {/* divider */}
                    <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)', margin: '8px 0' }} />

                    {/* stats row */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '8px',
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                        fontFamily: "'Lato', sans-serif",
                        marginBottom: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <DollarSign size={13} style={{ color: 'var(--clinical-blue)' }} />
                        <span>
                          {exam.cost === 0 ? '免费' : `$${exam.cost}`}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} style={{ color: 'var(--clinical-blue)' }} />
                        <span>{exam.time}</span>
                      </div>
                    </div>

                    {/* symptoms */}
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                        可检测:
                      </span>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '4px' }}>
                        {exam.symptoms.map((s) => (
                          <span
                            key={s}
                            style={{
                              fontSize: '11px',
                              color: 'var(--text-primary)',
                              backgroundColor: 'var(--bg-sidebar)',
                              padding: '2px 8px',
                              borderRadius: '10px',
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* equipment */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      <Wrench size={13} style={{ color: 'var(--text-secondary)' }} />
                      设备: {exam.equipment}
                    </div>
                  </div>

                  {/* Bottom accent bar */}
                  <div style={{ height: '3px', backgroundColor: accentColor }} />
                </div>
              )
            })}
          </div>
        )}

        {/* ====== TABLE VIEW ====== */}
        {viewMode === 'table' && (
          <div
            ref={tableRef}
            style={{
              backgroundColor: 'var(--bg-panel)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
                    {[
                      { key: 'name' as const, label: '检查名称' },
                      { key: 'type' as const, label: '类型' },
                      { key: 'dept' as const, label: '科室' },
                      { key: 'cost' as const, label: '费用' },
                      { key: 'time' as const, label: '时间' },
                      { key: 'symptoms' as const, label: '可检测症状', sortable: false },
                      { key: 'equipment' as const, label: '所需设备', sortable: false },
                    ].map((col) => (
                      <th
                        key={col.key}
                        onClick={() => col.sortable !== false && handleSort(col.key as 'name' | 'cost' | 'time')}
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontFamily: "'Lato', sans-serif",
                          fontWeight: 700,
                          fontSize: '12px',
                          textTransform: 'uppercase',
                          letterSpacing: '1.5px',
                          color: 'var(--text-secondary)',
                          borderBottom: '1px solid var(--border-subtle)',
                          cursor: col.sortable !== false ? 'pointer' : 'default',
                          whiteSpace: 'nowrap',
                          userSelect: 'none',
                        }}
                      >
                        {col.label}
                        {col.sortable !== false && renderSortIcon(col.key as 'name' | 'cost' | 'time')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((exam, idx) => {
                    const accentColor = typeColorMap[exam.type] || 'var(--clinical-blue)'
                    return (
                      <tr
                        key={exam.id}
                        className="exam-row"
                        style={{
                          backgroundColor: idx % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)',
                          transition: 'background-color 0.15s ease',
                          cursor: 'default',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(74,126,187,0.04)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            idx % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)'
                        }}
                      >
                        <td style={{ padding: '12px 16px', fontSize: '14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <img
                              src={exam.image}
                              alt=""
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '6px',
                                objectFit: 'cover',
                                flexShrink: 0,
                              }}
                              loading="lazy"
                            />
                            <div>
                              <div style={{ fontWeight: 500, color: 'var(--deep-blue)' }}>{exam.name}</div>
                              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{exam.enName}</div>
                              {exam.dlc && (
                                <span
                                  style={{
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    color: 'var(--amber-warning)',
                                    backgroundColor: 'rgba(232,168,56,0.10)',
                                    padding: '1px 6px',
                                    borderRadius: '8px',
                                    marginTop: '2px',
                                    display: 'inline-block',
                                  }}
                                >
                                  DLC
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.8px',
                              color: accentColor,
                              backgroundColor: accentColor + '1A',
                              padding: '4px 10px',
                              borderRadius: '12px',
                            }}
                          >
                            {typeToIcon(exam.type)}
                            {exam.type}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--text-primary)' }}>
                          {exam.dept}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--text-primary)' }}>
                          {exam.cost === 0 ? '免费' : `$${exam.cost}`}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--text-primary)' }}>
                          {exam.time}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            {exam.symptoms.map((s) => (
                              <span
                                key={s}
                                style={{
                                  fontSize: '11px',
                                  color: 'var(--text-primary)',
                                  backgroundColor: 'var(--bg-sidebar)',
                                  padding: '2px 8px',
                                  borderRadius: '10px',
                                }}
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {exam.equipment}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ====== COMPARISON TABLE SECTION ====== */}
        <div ref={comparisonRef} style={{ marginTop: '64px' }}>
          <h2
            style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: '24px',
              color: 'var(--deep-blue)',
              letterSpacing: '-0.3px',
              marginBottom: '8px',
            }}
          >
            效率对比
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
            按费用和时间对比各项检查，优化诊断工作流程
          </p>

          <div
            style={{
              backgroundColor: 'var(--bg-panel)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-sidebar)' }}>
                    <th style={thStyle}>检查项目</th>
                    <th style={thStyle}>类型</th>
                    <th style={thStyle}>科室</th>
                    <th style={thStyle}>费用</th>
                    <th style={thStyle}>时间</th>
                    <th style={thStyle}>费用/分钟比</th>
                  </tr>
                </thead>
                <tbody>
                  {examinations
                    .slice()
                    .sort((a, b) => a.cost - b.cost)
                    .map((exam, idx) => {
                      const accentColor = typeColorMap[exam.type] || 'var(--clinical-blue)'
                      const mins = getTimeMinutes(exam.time)
                      const ratio = mins > 0 ? (exam.cost / mins).toFixed(1) : '-'
                      return (
                        <tr
                          key={exam.id}
                          style={{
                            backgroundColor: idx % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-primary)',
                          }}
                        >
                          <td style={tdStyle}>
                            <div style={{ fontWeight: 500, color: 'var(--deep-blue)' }}>{exam.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{exam.enName}</div>
                          </td>
                          <td style={tdStyle}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.8px',
                                color: accentColor,
                                backgroundColor: accentColor + '1A',
                                padding: '4px 10px',
                                borderRadius: '12px',
                              }}
                            >
                              {typeToIcon(exam.type)}
                              {exam.type}
                            </span>
                          </td>
                          <td style={tdStyle}>{exam.dept}</td>
                          <td style={tdStyle}>{exam.cost === 0 ? '免费' : `$${exam.cost}`}</td>
                          <td style={tdStyle}>{exam.time}</td>
                          <td style={tdStyle}>
                            <span
                              style={{
                                fontWeight: 500,
                                color:
                                  ratio !== '-' && parseFloat(ratio) > 20
                                    ? 'var(--ekg-crimson)'
                                    : ratio !== '-' && parseFloat(ratio) < 5
                                      ? 'var(--clinical-blue)'
                                      : 'var(--text-primary)',
                              }}
                            >
                              {ratio === '-' ? '-' : `$${ratio}/min`}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

/* ----- static styles ----- */
const thStyle: React.CSSProperties = {
  padding: '12px 16px',
  textAlign: 'left',
  fontFamily: "'Lato', sans-serif",
  fontWeight: 700,
  fontSize: '12px',
  textTransform: 'uppercase',
  letterSpacing: '1.5px',
  color: 'var(--text-secondary)',
  borderBottom: '1px solid var(--border-subtle)',
  whiteSpace: 'nowrap',
}

const tdStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '14px',
  color: 'var(--text-primary)',
  fontFamily: "'Lato', sans-serif",
  borderBottom: '1px solid var(--border-subtle)',
}
