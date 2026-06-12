import { useState, useRef, useCallback } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Layout from '../components/Layout'
import type { LucideIcon } from 'lucide-react'
import {
  /* role tab icons */
  Stethoscope,
  HeartPulse,
  Wrench,
  Brush,
  /* header */
  Users,
  /* positive perk icons */
  Crown,
  Zap,
  Award,
  Moon,
  Sparkles,
  Crosshair,
  Hand,
  ListChecks,
  Sun,
  Star,
  Shield,
  GraduationCap,
  Timer,
  Search,
  MessageCircle,
  Sparkle,
  Dumbbell,
  Target,
  /* negative perk icons */
  Bed,
  AlertTriangle,
  Clock,
  Brain,
  AlertOctagon,
  Meh,
  EyeOff,
  UserX,
  BatteryWarning,
  Lock,
  Trash2,
  CloudRain,
  /* misc */
  ChevronDown,
  Lightbulb,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DoctorRank {
  rank: number
  name: string
  enName: string
  abbr: string
  abilities: string[]
  requirements: string
  color: string
}

interface PositivePerk {
  name: string
  enName: string
  desc: string
  importance: string
  icon: string
}

interface NegativePerk {
  name: string
  enName: string
  desc: string
  icon: string
}

interface RoleInfo {
  key: string
  label: string
  Icon: LucideIcon
  iconColor: string
  title: string
  description: string
  stats: { label: string; value: string }[]
  responsibilities: string[]
  skills: { name: string; desc: string; stars: number }[]
}

interface RecruitingTip {
  title: string
  content: string
}

/* ------------------------------------------------------------------ */
/*  Icon mapping: perk.icon -> Lucide component                        */
/* ------------------------------------------------------------------ */

const positiveIconMap: Record<string, LucideIcon> = {
  Crown,
  Zap,
  Award,
  Moon,
  Sparkles,
  Crosshair,
  Hand,
  ListChecks,
  Sun,
  Star,
  Shield,
  GraduationCap,
  Timer,
  Search,
  MessageCircle,
  Sparkle,
  Dumbbell,
  Target,
}

const negativeIconMap: Record<string, LucideIcon> = {
  Bed,
  AlertTriangle,
  Clock,
  Brain,
  AlertOctagon,
  Meh,
  EyeOff,
  UserX,
  BatteryWarning,
  Lock,
  Trash2,
  CloudRain,
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const positivePerks: PositivePerk[] = [
  { name: '好老板', enName: 'Good Boss', desc: '员工满意度+2/天', importance: '必带', icon: 'Crown' },
  { name: '好学', enName: 'Fast Learner', desc: '技能提升速度+25%', importance: '推荐', icon: 'Zap' },
  { name: '敬业', enName: 'Dedicated', desc: '工作满意度下降-50%', importance: '推荐', icon: 'Award' },
  { name: '夜猫子', enName: 'Night Owl', desc: '夜班效率+20%', importance: '可选', icon: 'Moon' },
  { name: '魅力', enName: 'Charismatic', desc: '患者满意度+10%', importance: '可选', icon: 'Sparkles' },
  { name: '精确', enName: 'Precise', desc: '诊断准确率+15%', importance: '推荐', icon: 'Crosshair' },
  { name: '稳手', enName: 'Steady Hands', desc: '手术成功率+10%', importance: '推荐', icon: 'Hand' },
  { name: '有条理', enName: 'Organized', desc: '检查安排效率+20%', importance: '可选', icon: 'ListChecks' },
  { name: '乐观', enName: 'Optimistic', desc: '团队士气+5%', importance: '可选', icon: 'Sun' },
  { name: '专家', enName: 'Specialist', desc: '专科诊断速度+15%', importance: '推荐', icon: 'Star' },
  { name: '抗压', enName: 'Resilient', desc: '压力下效率不降低', importance: '可选', icon: 'Shield' },
  { name: '导师', enName: 'Mentor', desc: '带教时学员成长+20%', importance: '可选', icon: 'GraduationCap' },
  { name: '快手', enName: 'Speedy', desc: '操作速度+15%', importance: '推荐', icon: 'Timer' },
  { name: '细心', enName: 'Detail-Oriented', desc: '误诊率-10%', importance: '推荐', icon: 'Search' },
  { name: '沟通', enName: 'Communicator', desc: '患者沟通效率+20%', importance: '可选', icon: 'MessageCircle' },
  { name: '清洁习惯', enName: 'Clean', desc: '感染控制+10%', importance: '可选', icon: 'Sparkle' },
  { name: '强健', enName: 'Strong', desc: '体力劳动效率+20%', importance: '可选', icon: 'Dumbbell' },
  { name: '专注', enName: 'Focused', desc: '连续工作不疲劳时间+30%', importance: '推荐', icon: 'Target' },
]

const negativePerks: NegativePerk[] = [
  { name: '懒惰', enName: 'Lazy', desc: '工作效率-30%', icon: 'Bed' },
  { name: '笨拙', enName: 'Clumsy', desc: '手术失误率+15%', icon: 'AlertTriangle' },
  { name: '迟缓', enName: 'Slow', desc: '移动速度-20%', icon: 'Clock' },
  { name: '健忘', enName: 'Forgetful', desc: '忘记检查安排', icon: 'Brain' },
  { name: '暴躁', enName: 'Grumpy', desc: '患者满意度-10%', icon: 'AlertOctagon' },
  { name: '紧张', enName: 'Nervous', desc: '手术成功率-10%', icon: 'Meh' },
  { name: '马虎', enName: 'Sloppy', desc: '误诊率+15%', icon: 'EyeOff' },
  { name: '社恐', enName: 'Anti-Social', desc: '患者沟通效率-20%', icon: 'UserX' },
  { name: '体弱', enName: 'Weak', desc: '容易疲劳', icon: 'BatteryWarning' },
  { name: '固执', enName: 'Stubborn', desc: '不接受培训', icon: 'Lock' },
  { name: '邋遢', enName: 'Messy', desc: '感染风险+10%', icon: 'Trash2' },
  { name: '悲观', enName: 'Pessimistic', desc: '团队士气-5%', icon: 'CloudRain' },
]

const doctorRanks: DoctorRank[] = [
  {
    rank: 1,
    name: '实习医',
    enName: 'Intern',
    abbr: 'IN',
    abilities: ['基础诊断', '简单治疗'],
    requirements: '初始等级',
    color: '#8BC34A',
  },
  {
    rank: 2,
    name: '住院医',
    enName: 'Resident',
    abbr: 'RE',
    abilities: ['选择专科方向', '管理住院病人', '进行常规手术'],
    requirements: '累计工作30天',
    color: '#4CAF50',
  },
  {
    rank: 3,
    name: '主治医',
    enName: 'Attending',
    abbr: 'AT',
    abilities: ['高级诊断技能', '复杂治疗方案', '带教下级医生'],
    requirements: '累计工作90天',
    color: 'var(--clinical-blue)',
  },
  {
    rank: 4,
    name: '进修医',
    enName: 'Fellow',
    abbr: 'FE',
    abilities: ['高级专科诊疗', '鉴别诊断', '疑难病例处理'],
    requirements: '累计工作180天',
    color: '#9C27B0',
  },
  {
    rank: 5,
    name: '主任医',
    enName: 'Specialist',
    abbr: 'SP',
    abilities: ['顶级诊断能力', '全部手术权限', '科室管理'],
    requirements: '累计工作365天',
    color: 'var(--amber-warning)',
  },
]

const roles: RoleInfo[] = [
  {
    key: 'doctor',
    label: '医生',
    Icon: Stethoscope,
    iconColor: 'var(--clinical-blue)',
    title: '医生',
    description:
      '医院的核心诊断和治疗人员。医生负责检查患者、安排化验、解读结果、进行手术和开具治疗方案。每位医生都有专业技能，决定他们可以在哪些科室工作。',
    stats: [
      { label: '专科方向', value: '8+学科' },
      { label: '技能范围', value: '1-5星级' },
      { label: '工作班次', value: '8小时轮班' },
      { label: '月薪范围', value: '$3K-$8K' },
    ],
    responsibilities: [
      '接诊并诊断患者',
      '安排适当的检查和化验',
      '解读检查结果',
      '进行手术操作',
      '开具治疗方案',
      '管理住院患者',
    ],
    skills: [
      { name: '诊断', desc: '疾病识别速度和准确率', stars: 5 },
      { name: '手术', desc: '手术室操作精度和速度', stars: 5 },
      { name: '心脏科', desc: '心脏疾病专业知识', stars: 5 },
      { name: '神经科', desc: '脑部和神经系统专长', stars: 4 },
      { name: '研究', desc: '对医院研究项目的贡献', stars: 3 },
      { name: '教学', desc: '培训初级员工的能力', stars: 3 },
    ],
  },
  {
    key: 'nurse',
    label: '护士',
    Icon: HeartPulse,
    iconColor: 'var(--ekg-crimson)',
    title: '护士',
    description:
      '护士提供床边护理、管理药物、协助手术、监测生命体征，并在科室之间转运患者。她们对保持患者稳定和舒适至关重要。',
    stats: [
      { label: '护理类型', value: '综合/外科/ICU' },
      { label: '技能范围', value: '1-5星级' },
      { label: '患者/护士', value: '最多6人' },
      { label: '月薪范围', value: '$2K-$5K' },
    ],
    responsibilities: [
      '提供床边护理',
      '管理药物发放',
      '协助手术操作',
      '监测生命体征',
      '转运患者',
      '记录护理日志',
    ],
    skills: [
      { name: '护理', desc: '床边治疗质量', stars: 5 },
      { name: '外科协助', desc: '手术室配合效率', stars: 4 },
      { name: 'ICU护理', desc: '重症患者管理', stars: 5 },
      { name: '药物管理', desc: '用药准确性', stars: 4 },
    ],
  },
  {
    key: 'tech',
    label: '医技',
    Icon: Wrench,
    iconColor: 'var(--amber-warning)',
    title: '医技人员',
    description:
      '医技人员负责操作和维护医院的各种专业医疗设备，包括放射科、检验科和理疗科的设备。他们确保诊断设备正常运行并产出准确结果。',
    stats: [
      { label: '专业领域', value: '放射/检验/理疗' },
      { label: '技能范围', value: '1-5星级' },
      { label: '设备/人员', value: '最多10台' },
      { label: '月薪范围', value: '$2K-$4K' },
    ],
    responsibilities: [
      '操作医疗影像设备',
      '进行实验室检测',
      '维护医疗设备',
      '记录检查结果',
      '校准精密仪器',
      '协助诊断工作',
    ],
    skills: [
      { name: '影像技术', desc: 'X光/CT/MRI操作', stars: 5 },
      { name: '检验技术', desc: '血液/生化分析', stars: 5 },
      { name: '设备维护', desc: '设备保养和维修', stars: 4 },
      { name: '理疗技术', desc: '康复治疗方案执行', stars: 3 },
    ],
  },
  {
    key: 'support',
    label: '后勤',
    Icon: Brush,
    iconColor: '#66BB6A',
    title: '后勤人员',
    description:
      '后勤人员负责维持整个医院的清洁和卫生。他们打扫房间、处理危险废物、补充物资，并预防院内感染。对声誉和安全至关重要。',
    stats: [
      { label: '工作任务', value: '清洁/补充/处理' },
      { label: '技能影响', value: '速度+彻底性' },
      { label: '管理区域', value: '最多15间' },
      { label: '月薪范围', value: '$1K-$2.5K' },
    ],
    responsibilities: [
      '清洁病房和公共区域',
      '处理医疗废物',
      '补充物资和药品',
      '预防院内感染',
      '维护环境卫生',
      '消毒手术区域',
    ],
    skills: [
      { name: '清洁速度', desc: '完成清洁的时间效率', stars: 5 },
      { name: '感染控制', desc: '降低院内感染风险', stars: 5 },
      { name: '物资管理', desc: '库存管理和补充效率', stars: 3 },
    ],
  },
]

const recruitingTips: RecruitingTip[] = [
  {
    title: '专科优先',
    content:
      '全科医生虽然通用，但在高容量科室中，拥有4-5星专业技能的专业医生能显著提高诊断速度和准确率。优先考虑专科能力而非通用技能。',
  },
  {
    title: '平衡排班',
    content:
      '避免白天人手过多而夜间人手不足。紧急情况全天都可能发生。使用排班计划确保夜间每个科室至少有一名医生和两名护士。',
  },
  {
    title: '培训胜于招聘',
    content:
      '送员工参加培训课程比高薪招聘高星级替代者更便宜。尽早建造培训室，并在低流量期间轮换员工参加培训。',
  },
  {
    title: '后勤是声誉保险',
    content:
      '肮脏的房间和溢出的垃圾会严重影响医院声誉。每10-12间房间至少配备一名后勤人员。优先处理高流量区域（候诊室、病房）。',
  },
  {
    title: '接待瓶颈扼杀效率',
    content:
      '卡在接待处的患者就是未被治疗的患者。在扩建科室之前先增加接待台。每个接待台每天处理15-20名患者是最佳比例。',
  },
]

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function StarRating({ count, max = 5 }: { count: number; max?: number }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={14}
          fill={i < count ? 'var(--amber-warning)' : 'none'}
          color={i < count ? 'var(--amber-warning)' : 'var(--border-subtle)'}
        />
      ))}
    </div>
  )
}

function ImportanceBadge({ level }: { level: string }) {
  const colorMap: Record<string, string> = {
    必带: 'var(--amber-warning)',
    推荐: 'var(--clinical-blue)',
    可选: '#8B8B8B',
  }
  const bgMap: Record<string, string> = {
    必带: 'rgba(232,168,56,0.12)',
    推荐: 'rgba(74,126,187,0.12)',
    可选: 'rgba(139,139,139,0.10)',
  }
  const c = colorMap[level] || 'var(--text-secondary)'
  const bg = bgMap[level] || 'var(--bg-sidebar)'
  return (
    <span
      style={{
        fontSize: '10px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.8px',
        color: c,
        backgroundColor: bg,
        padding: '3px 10px',
        borderRadius: '12px',
        whiteSpace: 'nowrap',
        border: `1px solid ${c}30`,
      }}
    >
      {level}
    </span>
  )
}

function PerkIcon({
  iconName,
  variant,
}: {
  iconName: string
  variant: 'positive' | 'negative'
}) {
  const IconComp =
    variant === 'positive'
      ? positiveIconMap[iconName] || Star
      : negativeIconMap[iconName] || AlertTriangle

  const bgColor =
    variant === 'positive'
      ? 'rgba(76,175,80,0.12)'
      : 'rgba(217,79,79,0.10)'
  const iconColor =
    variant === 'positive' ? '#4CAF50' : 'var(--ekg-crimson)'

  return (
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <IconComp size={22} color={iconColor} strokeWidth={2} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function Staff() {
  const [activeRole, setActiveRole] = useState<string>('doctor')
  const [openTip, setOpenTip] = useState<number | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const roleTabsRef = useRef<HTMLDivElement>(null)
  const roleDetailRef = useRef<HTMLDivElement>(null)
  const rankRef = useRef<HTMLDivElement>(null)
  const positiveRef = useRef<HTMLDivElement>(null)
  const negativeRef = useRef<HTMLDivElement>(null)
  const tipsRef = useRef<HTMLDivElement>(null)

  const activeRoleData = roles.find((r) => r.key === activeRole) || roles[0]

  const toggleTip = useCallback((idx: number) => {
    setOpenTip((prev) => (prev === idx ? null : idx))
  }, [])

  /* ---- GSAP animations ---- */
  useGSAP(
    () => {
      if (headerRef.current) {
        const els = headerRef.current.querySelectorAll('.anim-header')
        gsap.from(els, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: 'power2.out',
        })
      }

      if (roleTabsRef.current) {
        gsap.from(roleTabsRef.current, {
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
      if (!roleDetailRef.current) return
      gsap.from(roleDetailRef.current, {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      })
    },
    { scope: containerRef, dependencies: [activeRole] },
  )

  useGSAP(
    () => {
      if (!rankRef.current) return
      const cards = rankRef.current.querySelectorAll('.rank-card')
      gsap.from(cards, {
        y: 30,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: rankRef.current,
          start: 'top 85%',
        },
      })
    },
    { scope: containerRef },
  )

  useGSAP(
    () => {
      if (!positiveRef.current) return
      const cards = positiveRef.current.querySelectorAll('.perk-card')
      gsap.from(cards, {
        y: 24,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: positiveRef.current,
          start: 'top 85%',
        },
      })
    },
    { scope: containerRef },
  )

  useGSAP(
    () => {
      if (!negativeRef.current) return
      const cards = negativeRef.current.querySelectorAll('.perk-card')
      gsap.from(cards, {
        y: 24,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: negativeRef.current,
          start: 'top 85%',
        },
      })
    },
    { scope: containerRef },
  )

  useGSAP(
    () => {
      if (!tipsRef.current) return
      const items = tipsRef.current.querySelectorAll('.tip-item')
      gsap.from(items, {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: tipsRef.current,
          start: 'top 85%',
        },
      })
    },
    { scope: containerRef },
  )

  /* ---- Render ---- */
  return (
    <Layout>
      <div ref={containerRef}>
        {/* ====== Header ====== */}
        <div
          ref={headerRef}
          style={{
            background: 'linear-gradient(135deg, var(--deep-blue) 0%, var(--clinical-blue) 100%)',
            padding: '48px 24px 56px',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Decorative circles */}
          <div
            style={{
              position: 'absolute',
              top: '-40px',
              right: '-40px',
              width: 160,
              height: 160,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.04)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-60px',
              left: '-60px',
              width: 200,
              height: 200,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.03)',
            }}
          />

          <div
            className="anim-header"
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Users size={30} color="#fff" />
          </div>
          <h1
            className="anim-header"
            style={{
              color: '#fff',
              fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontWeight: 600,
              marginBottom: 8,
              letterSpacing: '-0.5px',
            }}
          >
            员工系统
          </h1>
          <p
            className="anim-header"
            style={{
              color: 'rgba(255,255,255,0.75)',
              fontSize: '1rem',
              maxWidth: 560,
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            合理配置和管理员工是医院运营的核心，了解每个职业的特点、晋升路径和特性搭配
          </p>
        </div>

        {/* ====== Main Content ====== */}
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '32px 20px 64px',
          }}
        >
          {/* ---- Role Tabs ---- */}
          <div
            ref={roleTabsRef}
            style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              justifyContent: 'center',
              marginBottom: 28,
              marginTop: -40,
              position: 'relative',
              zIndex: 2,
            }}
          >
            {roles.map((role) => {
              const isActive = activeRole === role.key
              const Icon = role.Icon
              return (
                <button
                  key={role.key}
                  onClick={() => setActiveRole(role.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 22px',
                    borderRadius: 10,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    fontFamily: 'inherit',
                    transition: 'all 0.25s ease',
                    backgroundColor: isActive ? role.iconColor : 'var(--bg-panel)',
                    color: isActive ? '#fff' : 'var(--text-secondary)',
                    boxShadow: isActive
                      ? `0 4px 14px ${role.iconColor}40`
                      : '0 2px 6px rgba(0,0,0,0.06)',
                  }}
                >
                  <Icon size={18} />
                  {role.label}
                </button>
              )
            })}
          </div>

          {/* ---- Role Detail Card ---- */}
          <div
            ref={roleDetailRef}
            style={{
              backgroundColor: 'var(--bg-panel)',
              borderRadius: 14,
              padding: '28px 32px',
              marginBottom: 40,
              boxShadow: '0 2px 12px rgba(30,42,58,0.06)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 16,
                marginBottom: 20,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  backgroundColor: `${activeRoleData.iconColor}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <activeRoleData.Icon
                  size={26}
                  color={activeRoleData.iconColor}
                />
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h2
                  style={{
                    fontSize: '1.35rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: 6,
                  }}
                >
                  {activeRoleData.title}
                </h2>
                <p
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.92rem',
                    lineHeight: 1.6,
                  }}
                >
                  {activeRoleData.description}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 12,
                marginBottom: 24,
              }}
            >
              {activeRoleData.stats.map((s) => (
                <div
                  key={s.label}
                  style={{
                    backgroundColor: 'var(--bg-sidebar)',
                    borderRadius: 10,
                    padding: '12px 16px',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: 4,
                    }}
                  >
                    {s.label}
                  </div>
                  <div
                    style={{
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Responsibilities & Skills */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 24,
              }}
            >
              {/* Responsibilities */}
              <div>
                <h3
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: 12,
                    letterSpacing: '0.3px',
                  }}
                >
                  工作职责
                </h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {activeRoleData.responsibilities.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 0',
                        fontSize: '0.88rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <div
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          backgroundColor: activeRoleData.iconColor,
                          flexShrink: 0,
                        }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Skills */}
              <div>
                <h3
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: 12,
                    letterSpacing: '0.3px',
                  }}
                >
                  核心技能
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activeRoleData.skills.map((skill) => (
                    <div
                      key={skill.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            marginBottom: 2,
                          }}
                        >
                          {skill.name}
                        </div>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {skill.desc}
                        </div>
                      </div>
                      <StarRating count={skill.stars} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ---- Doctor Promotion Timeline (only show for doctor role) ---- */}
          {activeRole === 'doctor' && (
            <div ref={rankRef} style={{ marginBottom: 48 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: 'rgba(74,126,187,0.10)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <TrendingUp size={18} color="var(--clinical-blue)" />
                </div>
                <h2
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}
                >
                  医生晋升路径
                </h2>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 16,
                }}
              >
                {doctorRanks.map((rank) => (
                  <div
                    key={rank.rank}
                    className="rank-card"
                    style={{
                      backgroundColor: 'var(--bg-panel)',
                      borderRadius: 12,
                      padding: '22px 20px',
                      border: `2px solid ${rank.color}25`,
                      position: 'relative',
                      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-3px)'
                      e.currentTarget.style.boxShadow =
                        '0 8px 24px rgba(30,42,58,0.10)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 14,
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        color: rank.color,
                        backgroundColor: `${rank.color}15`,
                        padding: '2px 8px',
                        borderRadius: 8,
                      }}
                    >
                      {rank.abbr}
                    </div>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        backgroundColor: `${rank.color}18`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 12,
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: rank.color,
                        fontFamily: 'Rubik, sans-serif',
                      }}
                    >
                      {rank.rank}
                    </div>
                    <h3
                      style={{
                        fontSize: '1.05rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        marginBottom: 2,
                      }}
                    >
                      {rank.name}
                    </h3>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        marginBottom: 10,
                        fontStyle: 'italic',
                      }}
                    >
                      {rank.enName}
                    </div>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: rank.color,
                        fontWeight: 600,
                        marginBottom: 8,
                        padding: '3px 8px',
                        backgroundColor: `${rank.color}10`,
                        borderRadius: 6,
                        display: 'inline-block',
                      }}
                    >
                      {rank.requirements}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 4,
                      }}
                    >
                      {rank.abilities.map((a) => (
                        <span
                          key={a}
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-secondary)',
                            backgroundColor: 'var(--bg-sidebar)',
                            padding: '3px 8px',
                            borderRadius: 6,
                          }}
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---- Positive Perks ---- */}
          <div ref={positiveRef} style={{ marginBottom: 48 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: 'rgba(76,175,80,0.10)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TrendingUp size={18} color="#4CAF50" />
              </div>
              <div>
                <h2
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    display: 'inline',
                  }}
                >
                  正面特性
                </h2>
                <span
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    marginLeft: 10,
                  }}
                >
                  招聘时优先选择，可大幅提升工作效率
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 14,
              }}
            >
              {positivePerks.map((perk) => (
                <div
                  key={perk.enName}
                  className="perk-card"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    borderRadius: 12,
                    padding: '18px 18px 16px',
                    border: '1.5px solid rgba(76,175,80,0.25)',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                    cursor: 'default',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow =
                      '0 6px 20px rgba(30,42,58,0.08)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                    }}
                  >
                    <PerkIcon iconName={perk.icon} variant="positive" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          marginBottom: 2,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                          }}
                        >
                          {perk.name}
                        </span>
                        <ImportanceBadge level={perk.importance} />
                      </div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-secondary)',
                          fontStyle: 'italic',
                          marginBottom: 4,
                        }}
                      >
                        {perk.enName}
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: '#4CAF50',
                          fontWeight: 500,
                        }}
                      >
                        {perk.desc}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ---- Negative Perks ---- */}
          <div ref={negativeRef} style={{ marginBottom: 48 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: 'rgba(217,79,79,0.10)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TrendingDown size={18} color="var(--ekg-crimson)" />
              </div>
              <div>
                <h2
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    display: 'inline',
                  }}
                >
                  负面特性
                </h2>
                <span
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    marginLeft: 10,
                  }}
                >
                  招聘时应尽量避免，会显著影响工作表现
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 14,
              }}
            >
              {negativePerks.map((perk) => (
                <div
                  key={perk.enName}
                  className="perk-card"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    borderRadius: 12,
                    padding: '18px 18px 16px',
                    border: '1.5px solid rgba(217,79,79,0.25)',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                    cursor: 'default',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow =
                      '0 6px 20px rgba(30,42,58,0.08)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                    }}
                  >
                    <PerkIcon iconName={perk.icon} variant="negative" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          marginBottom: 2,
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                          }}
                        >
                          {perk.name}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-secondary)',
                          fontStyle: 'italic',
                          marginBottom: 4,
                        }}
                      >
                        {perk.enName}
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: 'var(--ekg-crimson)',
                          fontWeight: 500,
                        }}
                      >
                        {perk.desc}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ---- Recruiting Tips (Accordion) ---- */}
          <div ref={tipsRef}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: 'rgba(232,168,56,0.10)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Lightbulb size={18} color="var(--amber-warning)" />
              </div>
              <h2
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                招聘建议
              </h2>
            </div>

            <div
              style={{
                backgroundColor: 'var(--bg-panel)',
                borderRadius: 12,
                border: '1px solid var(--border-subtle)',
                overflow: 'hidden',
              }}
            >
              {recruitingTips.map((tip, idx) => {
                const isOpen = openTip === idx
                return (
                  <div
                    key={idx}
                    className="tip-item"
                    style={{
                      borderBottom:
                        idx < recruitingTips.length - 1
                          ? '1px solid var(--border-subtle)'
                          : 'none',
                    }}
                  >
                    <button
                      onClick={() => toggleTip(idx)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '16px 20px',
                        backgroundColor: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        textAlign: 'left',
                      }}
                    >
                      <span>{tip.title}</span>
                      <ChevronDown
                        size={18}
                        color="var(--text-secondary)"
                        style={{
                          transition: 'transform 0.3s ease',
                          transform: isOpen
                            ? 'rotate(180deg)'
                            : 'rotate(0deg)',
                          flexShrink: 0,
                        }}
                      />
                    </button>
                    <div
                      style={{
                        maxHeight: isOpen ? 200 : 0,
                        overflow: 'hidden',
                        transition: 'max-height 0.35s ease',
                      }}
                    >
                      <p
                        style={{
                          padding: '0 20px 16px',
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.65,
                        }}
                      >
                        {tip.content}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
