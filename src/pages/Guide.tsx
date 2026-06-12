import { useState, useRef, useEffect } from 'react'
import Layout from '../components/Layout'
import { Map, Clock, Target, Lightbulb, ChevronDown } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface ChapterData {
  id: number
  title: string
  subtitle: string
  time: string
  objectives: string[]
  steps: { title: string; content: string }[]
  proTip: string
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const chapters: ChapterData[] = [
  {
    id: 1,
    title: '初入医院',
    subtitle: '首日建设顺序、必做事项、常见错误',
    time: '2-3 小时',
    objectives: [
      '建造功能完整的急诊科室',
      '招聘第一位医生和护士',
      '成功治疗10位病人',
      '实现月度正现金流',
    ],
    steps: [
      { title: '选择地点', content: '从最小的可用地块(20×20)开始。你不需要太多空间——你需要的是钱。更大的地块伴随更高的物业税，会让初创诊所入不敷出。' },
      { title: '建造基础设施', content: '按以下顺序建造房间：接待处(4×4) → 医生办公室(4×4) → 候诊室(4×4) → 洗手间(2×3)。将候诊室放在接待处和医生办公室之间，以最小化病人行走距离。' },
      { title: '雇佣首批员工', content: '雇佣一名医生(诊断技能2星+)和一名护士。暂时不需要担心专科方向。将两人都设置为8小时日班。薪资预算：每月约$4,000。' },
      { title: '签署第一份保险合约', content: '接受默认的MediCare Basic合约。每次治疗支付$200，每天发送15位病人——非常适合学习游戏机制。' },
    ],
    proTip: '不要把房间建得比必要大。一个4×4的医生办公室和8×8的治疗效果一样好，但建造和维护成本只有一半。',
  },
  {
    id: 2,
    title: '科室建设',
    subtitle: '建设顺序、升级条件、布局原则',
    time: '3-4 小时',
    objectives: [
      '建造普通外科科室',
      '雇佣一名外科医生(外科技能3星+)',
      '成功完成5台手术',
      '建造放射科用于术前影像',
    ],
    steps: [
      { title: '何时扩展', content: '等到银行里有$100,000且连续3个月正现金流后再扩展。手术很昂贵——仅手术室就需要$25,000建造费，还需要专业设备。' },
      { title: '先建放射科', content: '在手术室之前，先建造X光室(6×6, $15,000)。外科医生需要术前影像来执行大多数手术。没有它，手术成功率会大幅下降。' },
      { title: '建造手术室', content: '最小尺寸：8×8格。必需设备：手术台($8,000)、麻醉机($5,000)、手术灯($3,000)、器械托盘($2,000)。手术室总建造成本：约$25,000设备费 + 建设费。' },
      { title: '术前术后准备', content: '添加术前病房(病人准备手术)和术后病房(恢复监护)。两者最小都是6×6，需要带心电监护仪的ICU床位。' },
    ],
    proTip: '安排在医生的高峰时段进行手术（避开换班时间）。手术中途被打断的外科医生并发症率显著更高。',
  },
  {
    id: 3,
    title: '人员管理',
    subtitle: '招聘技巧、培训系统、首席医生',
    time: '4-5 小时',
    objectives: [
      '解锁并建造心脏病学科室',
      '解锁并建造神经学科室',
      '解锁并建造骨科科室',
      '为每个科室雇佣专科医生(3星+)',
    ],
    steps: [
      { title: '声誉门槛', content: '专科科室在特定声誉等级解锁：心脏病科(25)、神经科(35)、骨科(20)。专注于治疗成功率和病人满意度来快速提升。' },
      { title: '优先心脏病科', content: '心脏病科是最赚钱的专科。建造：心脏病办公室(4×4) → 超声心动图室(6×6) → CCU病房(6×6)。雇佣3星+的心脏病专家。' },
      { title: '神经科', content: '神经科需要昂贵的设备(EEG: $12,000, EMG: $10,000)，但治疗高付费疾病。在心脏病科盈利后再建造。' },
      { title: '骨科', content: '最"动手"的专科，有石膏室和理疗。设备成本较低但需要更多楼层空间用于康复区域。' },
    ],
    proTip: '不要同时建造三个专科。先选一个，让它盈利，然后再扩展。财务过度分散是导致医院破产的第一原因。',
  },
  {
    id: 4,
    title: '诊断精通',
    subtitle: '诊断流程、检查策略、X+n疗法',
    time: '3-4 小时',
    objectives: [
      '建立ICU重症监护室',
      '设置行政功能(HR、财务)',
      '优化员工排班实现24/7覆盖',
      '达到75+声誉',
    ],
    steps: [
      { title: '重症监护室', content: '在声誉50时解锁。建造ICU病房(6×8)，配备机械呼吸机。雇佣重症监护专家(专科医生)和ICU培训护士。' },
      { title: '行政部门(DLC: 医院服务)', content: '如果你有DLC，建造HR和财务办公室。HR负责招聘和培训；财务负责管理保险索赔并生成报告。' },
      { title: '班次优化', content: '切换到三班制：日班(06:00-14:00)、晚班(14:00-22:00)、夜班(22:00-06:00)。确保每班次每个科室至少有1名医生+2名护士。' },
      { title: '保险策略', content: '随着声誉提升，放弃低付费保险公司，签订高级合约(GoldenCross、NeuroCare Plus)。保持2-3份活跃合约以维持稳定的病人流量。' },
    ],
    proTip: '建造专用培训室，每周轮换一名员工参加课程。一名5星员工的价值是2星员工的3倍，但薪资只有1.5倍。',
  },
  {
    id: 5,
    title: '经济运营',
    subtitle: '保险策略、扩展节奏、盈利方法',
    time: '4-6 小时',
    objectives: [
      '完成医院服务管理挑战',
      '应对传染病爆发事件',
      '在群体伤亡灾难场景中生存',
      '完成医生模式实习',
    ],
    steps: [
      { title: 'DLC内容概览', content: 'Project Hospital有4个DLC扩展包，为游戏添加新科室、疾病类型和玩法模式。每个DLC都有独特的挑战和机制。' },
      { title: '医院服务', content: '管理医院的日常运营，包括清洁、餐饮和安保服务。保持高服务满意度以提升整体声誉。' },
      { title: '传染性疾病', content: '建立隔离病房，制定感染控制协议。快速识别和隔离传染病人以防止疫情爆发。' },
      { title: '创伤科', content: '处理大规模伤亡事件，建立分流系统。优先处理最紧急的病例以最大化生存率。' },
    ],
    proTip: 'DLC内容丰富了游戏体验，建议先掌握基础游戏再尝试DLC挑战。',
  },
  {
    id: 6,
    title: '进阶技巧',
    subtitle: '依赖链优化、护士分离、挑战模式',
    time: '持续进行',
    objectives: [
      '在同一医院建造所有13个科室',
      '连续30天维持95+声誉',
      '银行达到$100万+',
      '连续60天零可避免死亡',
    ],
    steps: [
      { title: '科室布局优化', content: '通过精心规划楼层布局来最小化病人行走时间。将高频科室放在中心位置，相关科室相邻放置以减少运输时间。' },
      { title: '员工阵容完美化', content: '打造梦之队：招聘、培训和留住5星专科医生。使用培训室持续提升员工技能，提供有竞争力的薪资防止被挖角。' },
      { title: '财务精通', content: '掌握保险合约轮换策略、设备折旧规划和扩展时机。在声誉高峰期签订最赚钱的合约。' },
      { title: '危机管理', content: '应对同时发生的灾难、员工罢工和设备故障。建立应急基金和备用人员池来处理突发情况。' },
    ],
    proTip: '建立专科化的护士团队——将诊断护士和治疗护士分开，可以大幅提升效率和病人吞吐量。',
  },
]

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */
function ProgressBar({ chapters }: { chapters: ChapterData[] }) {
  return (
    <div style={{ marginBottom: '40px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        maxWidth: '800px',
        margin: '0 auto',
      }}>
        {/* Connecting line */}
        <div style={{
          position: 'absolute',
          top: '15px',
          left: '30px',
          right: '30px',
          height: '3px',
          backgroundColor: 'var(--border-subtle)',
          zIndex: 0,
          borderRadius: '2px',
        }} />

        {chapters.map((ch) => (
          <div
            key={ch.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              zIndex: 1,
              position: 'relative',
            }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#4A7EBB',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: "'Lato', sans-serif",
              fontSize: '13px',
              fontWeight: 700,
              border: '2px solid #4A7EBB',
            }}>
              {ch.id}
            </div>
            <span style={{
              fontFamily: "'Lato', sans-serif",
              fontSize: '11px',
              color: 'var(--text-secondary)',
              textAlign: 'center',
              maxWidth: '70px',
              lineHeight: 1.2,
            }}>
              {ch.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ChapterSection({ chapter, isOpen, onToggle }: {
  chapter: ChapterData
  isOpen: boolean
  onToggle: () => void
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (sectionRef.current && isOpen) {
      gsap.fromTo(
        contentRef.current,
        { height: 0, opacity: 0 },
        { height: 'auto', opacity: 1, duration: 0.4, ease: 'power2.out' }
      )
    }
  }, [isOpen])

  return (
    <div
      ref={sectionRef}
      style={{
        marginBottom: '16px',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: 'var(--bg-panel)',
        willChange: 'transform',
      }}
    >
      {/* Chapter header bar */}
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          backgroundColor: 'rgba(74,126,187,0.06)',
          border: 'none',
          borderLeft: '4px solid var(--clinical-blue)',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '12px',
            fontWeight: 700,
            textTransform: 'uppercase',
            color: 'var(--clinical-blue)',
            letterSpacing: '1.5px',
            marginBottom: '4px',
          }}>
            第{chapter.id}章
          </div>
          <div style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '20px',
            color: 'var(--deep-blue)',
            marginBottom: '4px',
          }}>
            {chapter.title}
          </div>
          <div style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '13px',
            color: 'var(--text-secondary)',
          }}>
            {chapter.subtitle}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontFamily: "'Lato', sans-serif",
            fontSize: '12px',
            color: 'var(--text-secondary)',
          }}>
            <Clock size={12} />
            {chapter.time}
          </span>
          <ChevronDown
            size={18}
            color="var(--text-secondary)"
            style={{
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s cubic-bezier(0.45, 0.05, 0.55, 0.95)',
            }}
          />
        </div>
      </button>

      {/* Expandable content */}
      {isOpen && (
        <div
          ref={contentRef}
          style={{
            padding: '20px',
            overflow: 'hidden',
          }}
        >
          {/* Objectives Box */}
          <div style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '20px',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '12px',
            }}>
              <Target size={16} color="var(--clinical-blue)" />
              <h4 style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontWeight: 500,
                fontSize: '16px',
                color: 'var(--deep-blue)',
                margin: 0,
              }}>
                章节目标
              </h4>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '8px',
            }}>
              {chapter.objectives.map((obj, objIdx) => (
                <div
                  key={objIdx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: "'Lato', sans-serif",
                    fontSize: '14px',
                    color: 'var(--text-primary)',
                  }}
                >
                  <input
                    type="checkbox"
                    readOnly
                    style={{
                      width: '16px',
                      height: '16px',
                      accentColor: 'var(--clinical-blue)',
                      cursor: 'default',
                    }}
                  />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Step-by-step guide */}
          <div style={{ marginBottom: '20px' }}>
            {chapter.steps.map((step, idx) => (
              <div key={idx} style={{ marginBottom: '16px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '6px',
                }}>
                  <span style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--clinical-blue)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: "'Lato', sans-serif",
                    fontSize: '12px',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}>
                    {idx + 1}
                  </span>
                  <h5 style={{
                    fontFamily: "'Rubik', system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: '15px',
                    color: 'var(--deep-blue)',
                    margin: 0,
                  }}>
                    {step.title}
                  </h5>
                </div>
                <p style={{
                  fontFamily: "'Lato', sans-serif",
                  fontSize: '15px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.7,
                  margin: 0,
                  paddingLeft: '32px',
                  maxWidth: '720px',
                }}>
                  {step.content}
                </p>
              </div>
            ))}
          </div>

          {/* Pro Tip Box */}
          <div style={{
            backgroundColor: 'rgba(232,168,56,0.06)',
            borderLeft: '3px solid var(--amber-warning)',
            borderRadius: '0 8px 8px 0',
            padding: '14px 18px',
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
          }}>
            <Lightbulb size={16} color="#E8A838" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <span style={{
                fontFamily: "'Lato', sans-serif",
                fontSize: '13px',
                fontWeight: 700,
                color: '#E8A838',
              }}>
                专业提示：
              </span>
              <span style={{
                fontFamily: "'Lato', sans-serif",
                fontSize: '13px',
                color: 'var(--text-primary)',
                lineHeight: 1.6,
                marginLeft: '4px',
              }}>
                {chapter.proTip}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */
export default function Guide() {
  const [openChapter, setOpenChapter] = useState<number | null>(1)
  const headerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const chaptersRef = useRef<HTMLDivElement>(null)

  const toggleChapter = (id: number) => {
    setOpenChapter((prev) => (prev === id ? null : id))
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.from(headerRef.current.children, {
          y: 16, opacity: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out',
        })
      }
      if (progressRef.current) {
        gsap.from(progressRef.current, {
          y: 12, opacity: 0, duration: 0.5, delay: 0.3, ease: 'power2.out',
        })
      }
      if (chaptersRef.current) {
        gsap.from(chaptersRef.current.children, {
          y: 24, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out',
          scrollTrigger: { trigger: chaptersRef.current, start: 'top 80%' },
        })
      }
    })
    return () => ctx.revert()
  }, [])

  return (
    <Layout>
      <div style={{ padding: '40px 32px', maxWidth: '1200px' }}>
        {/* Page Header */}
        <div ref={headerRef}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Map size={28} color="#4A7EBB" />
            <h1 style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: 'clamp(32px, 4vw, 48px)',
              letterSpacing: '-0.5px',
              color: 'var(--deep-blue)',
              margin: 0,
            }}>
              攻略指南
            </h1>
          </div>
          <p style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: '16px',
            color: 'var(--text-secondary)',
            marginBottom: '24px',
          }}>
            从新手院长到医学大师的进阶之路 — 预计总游戏时间：15-20小时
          </p>
        </div>

        {/* Progress Bar */}
        <div ref={progressRef}>
          <ProgressBar chapters={chapters} />
        </div>

        {/* Chapter Sections */}
        <div ref={chaptersRef}>
          {chapters.map((chapter) => (
            <ChapterSection
              key={chapter.id}
              chapter={chapter}
              isOpen={openChapter === chapter.id}
              onToggle={() => toggleChapter(chapter.id)}
            />
          ))}
        </div>
      </div>
    </Layout>
  )
}
