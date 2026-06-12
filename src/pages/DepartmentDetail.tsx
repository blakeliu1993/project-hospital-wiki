import { useRef, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowLeft, Siren, ScanLine, HeartPulse, Scissors,
  Stethoscope, Bug, AlertTriangle, Users, Beaker, Bed, Activity,
  Bone, Heart, Brain, Building2, Microscope,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Department Detail Data                                             */
/* ------------------------------------------------------------------ */

interface RoomDetail {
  name: string
  size: string
  function: string
  equipment: string[]
  staff: string
}

interface DependencyNode {
  id: string
  name: string
  relation: 'input' | 'output' | 'self' | 'parallel'
  description: string
}

interface DeptDetail {
  id: string
  name: string
  enName: string
  icon: React.ElementType
  image: string
  type: string
  description: string
  longDesc: string
  rooms: RoomDetail[]
  dependencies: DependencyNode[]
  relatedDiseases: { name: string; id: string }[]
  relatedExams: { name: string; id: string }[]
  tips: string[]
}

const deptDetailsMap: Record<string, DeptDetail> = {
  emergency: {
    id: 'emergency',
    name: '急诊科',
    enName: 'Emergency Department',
    icon: Siren,
    image: '/dept-emergency.jpg',
    type: '基础',
    description: '医院的主要入口，负责接收所有步行和救护车送来的病人',
    longDesc: '急诊科是医院的第一个接触点。所有步行病人和救护车送来的病人都会先到达这里。急诊科医生负责初步诊断、分诊和紧急处理。科室配备创伤中心和观察室，可以处理各种急性病症。急诊科的能力直接影响医院的声誉和病人满意度。',
    rooms: [
      { name: '创伤中心', size: '6x6', function: '处理严重创伤和急救', equipment: ['除颤器', '急救推车', '担架', '呼吸机'], staff: '急诊医生+护士' },
      { name: '诊室', size: '4x4', function: '初步诊断和分诊', equipment: ['诊察床', '听诊器', '血压计'], staff: '急诊医生' },
      { name: '观察室', size: '5x5', function: '短期观察待确诊病人', equipment: ['病床', '心电监护', '输液架'], staff: '护士' },
      { name: '候诊区', size: '6x4', function: '病人等候区', equipment: ['座椅', '饮水机', '信息屏'], staff: '无需' },
    ],
    dependencies: [
      { id: 'patient', name: '病人到达', relation: 'input', description: '步行/救护车/直升机' },
      { id: 'emergency', name: '急诊科', relation: 'self', description: '初步诊断+分诊' },
      { id: 'radiology', name: '放射科', relation: 'output', description: '需要X光/CT检查' },
      { id: 'laboratory', name: '检验科', relation: 'output', description: '需要血液/生化检验' },
      { id: 'surgery', name: '外科', relation: 'output', description: '需手术病人转诊' },
      { id: 'icu', name: 'ICU', relation: 'output', description: '危重病人转入' },
      { id: 'internal', name: '内科', relation: 'output', description: '非手术病人转诊' },
    ],
    relatedDiseases: [
      { name: '急性阑尾炎', id: 'appendicitis' },
      { name: '心肌梗死', id: 'mi' },
      { name: '严重创伤', id: 'trauma' },
      { name: '脑卒中', id: 'stroke' },
    ],
    relatedExams: [
      { name: '问诊', id: 'interview' },
      { name: '体格检查', id: 'physical' },
      { name: 'X光检查', id: 'xray' },
      { name: '血液检查', id: 'blood' },
    ],
    tips: [
      '急诊科是医院的"门面"，效率直接影响声誉',
      '建议优先升级急诊科的诊断设备',
      '分诊护士的技能影响病人流向效率',
      '创伤中心需要24小时有人值班',
    ],
  },
  radiology: {
    id: 'radiology',
    name: '放射科',
    enName: 'Radiology Department',
    icon: ScanLine,
    image: '/dept-radiology.jpg',
    type: '基础',
    description: '提供X光、CT、MRI等影像学检查服务',
    longDesc: '放射科是医院诊断系统的核心支撑科室。它为几乎所有其他科室提供影像学检查服务，包括X光、CT扫描、MRI和超声检查。放射科医生的诊断能力直接影响其他科室的确诊速度和准确率。由于需求量大，放射科常常是全院的瓶颈科室。',
    rooms: [
      { name: 'X光室', size: '5x5', function: '骨骼和胸部X光成像', equipment: ['X光机', '防护屏', '阅片灯'], staff: '放射技师' },
      { name: 'CT室', size: '6x6', function: '断层扫描成像', equipment: ['CT扫描仪', '造影剂注射器'], staff: '放射技师+医生' },
      { name: 'MRI室', size: '7x7', function: '磁共振成像', equipment: ['MRI设备', '屏蔽门', '专用推车'], staff: '放射技师' },
      { name: '暗房', size: '3x3', function: '胶片冲洗和存档', equipment: ['冲洗设备', '存储柜'], staff: '技术员' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '急诊病人需要影像检查' },
      { id: 'orthopedics', name: '骨科', relation: 'input', description: '骨折病人需要X光' },
      { id: 'surgery', name: '外科', relation: 'input', description: '术前需要影像评估' },
      { id: 'radiology', name: '放射科', relation: 'self', description: '执行影像检查' },
      { id: 'cardiology', name: '心脏科', relation: 'input', description: '心超和血管造影' },
      { id: 'neurology', name: '神经内科', relation: 'input', description: '脑部CT/MRI' },
      { id: 'all_depts', name: '全院科室', relation: 'output', description: '提供诊断报告' },
    ],
    relatedDiseases: [
      { name: '股骨骨折', id: 'fracture' },
      { name: '肺炎', id: 'pneumonia' },
      { name: '脑卒中', id: 'stroke' },
      { name: '胆囊结石', id: 'gallstones' },
    ],
    relatedExams: [
      { name: 'X光检查', id: 'xray' },
      { name: 'CT扫描', id: 'ct' },
      { name: 'MRI检查', id: 'mri' },
      { name: '超声检查', id: 'ultrasound' },
    ],
    tips: [
      '放射科是全院的瓶颈，建议尽早扩建',
      'CT和MRI设备非常昂贵，需要合理规划预算',
      '放射技师数量决定检查吞吐量',
      '建议将放射科放在医院中心位置以减少病人移动距离',
    ],
  },
  surgery: {
    id: 'surgery',
    name: '普通外科',
    enName: 'General Surgery',
    icon: Scissors,
    image: '/dept-surgery.jpg',
    type: '基础',
    description: '专注于腹部器官的各类手术治疗',
    longDesc: '普通外科是医院的核心收入科室之一。负责腹部器官（胃、肠、肝、胆、胰、脾等）的手术治疗。外科手术室需要配备完整的手术团队（主刀医生、麻醉师、手术护士），是医院中人员和设备投入最大的科室之一。手术收入是医院盈利的主要来源。',
    rooms: [
      { name: '手术室', size: '8x8', function: '执行手术操作', equipment: ['手术台', '麻醉机', '手术灯', '器械台', '电刀'], staff: '外科医生+麻醉师+护士' },
      { name: '术前准备室', size: '4x4', function: '术前准备和麻醉诱导', equipment: ['准备床', '监护设备'], staff: '护士' },
      { name: '恢复室', size: '5x5', function: '术后观察和恢复', equipment: ['恢复床', '监护仪', '吸氧设备'], staff: '护士' },
      { name: '外科病房', size: '6x6', function: '住院病人护理', equipment: ['病床', '呼叫系统', '输液架'], staff: '护士' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '转诊需手术病人' },
      { id: 'radiology', name: '放射科', relation: 'input', description: '术前影像检查' },
      { id: 'laboratory', name: '检验科', relation: 'input', description: '术前血液检验' },
      { id: 'surgery', name: '普通外科', relation: 'self', description: '执行手术治疗' },
      { id: 'icu', name: 'ICU', relation: 'output', description: '术后危重病人转入' },
      { id: 'pharmacy', name: '药房', relation: 'input', description: '术后用药(DLC)' },
    ],
    relatedDiseases: [
      { name: '急性阑尾炎', id: 'appendicitis' },
      { name: '胆囊结石', id: 'gallstones' },
      { name: '肠梗阻', id: 'ileus' },
      { name: '胃溃疡穿孔', id: 'perforation' },
    ],
    relatedExams: [
      { name: '手术', id: 'surgery' },
      { name: 'CT扫描', id: 'ct' },
      { name: '血液检查', id: 'blood' },
      { name: '超声检查', id: 'ultrasound' },
    ],
    tips: [
      '手术室是医院最大的收入来源',
      '建议配置多个手术室以提高吞吐量',
      '外科医生需要最高技能等级',
      '麻醉师 shortage 会严重影响手术效率',
    ],
  },
  icu: {
    id: 'icu',
    name: '重症监护室',
    enName: 'ICU',
    icon: HeartPulse,
    image: '/dept-icu.jpg',
    type: '基础',
    description: '为危重病人提供生命支持和持续监护',
    longDesc: 'ICU是医院中最高级别的护理单元，专门为危重病人提供全天候的生命支持和监护。ICU配备先进的生命支持设备，包括呼吸机、心电监护仪和输液泵。ICU医生需要具备处理多系统衰竭和复杂并发症的能力。ICU的运营质量直接反映医院的综合救治水平。',
    rooms: [
      { name: 'ICU病房', size: '6x6', function: '危重病人监护和治疗', equipment: ['ICU病床', '呼吸机', '心电监护仪', '除颤器', '输液泵'], staff: 'ICU医生+专科护士' },
      { name: '护士站', size: '4x4', function: '监护中心和工作站', equipment: ['中央监护系统', '电脑', '通讯设备'], staff: 'ICU护士' },
      { name: '设备间', size: '3x3', function: '备用设备存放', equipment: ['备用呼吸机', '便携设备', '急救药品'], staff: '技术员' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '危重急诊病人转入' },
      { id: 'surgery', name: '外科', relation: 'input', description: '术后危重病人转入' },
      { id: 'cardiology', name: '心脏科', relation: 'input', description: '心功能衰竭病人' },
      { id: 'icu', name: 'ICU', relation: 'self', description: '持续监护+生命支持' },
      { id: 'laboratory', name: '检验科', relation: 'input', description: '频繁血液检验' },
      { id: 'internal', name: '内科', relation: 'output', description: '稳定后转回普通病房' },
    ],
    relatedDiseases: [
      { name: '心肌梗死', id: 'mi' },
      { name: '严重创伤', id: 'trauma' },
      { name: '多器官衰竭', id: 'mof' },
      { name: '呼吸衰竭', id: 'rf' },
    ],
    relatedExams: [
      { name: '心电图', id: 'ecg' },
      { name: '血液检查', id: 'blood' },
      { name: '血气分析', id: 'abg' },
      { name: '呼吸机监测', id: 'vent' },
    ],
    tips: [
      'ICU护士:病人比例建议1:1或1:2',
      '呼吸机是ICU最核心的设备',
      'ICU病人死亡率直接影响医院声誉',
      '建议ICU靠近手术室和急诊科',
    ],
  },
  internal: {
    id: 'internal',
    name: '内科',
    enName: 'Internal Medicine',
    icon: Stethoscope,
    image: '/dept-emergency.jpg',
    type: '基础',
    description: '非手术疾病的诊断和治疗',
    longDesc: '内科是处理非手术性疾病的综合科室，涵盖呼吸、消化、内分泌、肾脏等多个亚专业。内科医生依赖详细的病史采集、体格检查和实验室检查来进行诊断。内科是接诊量最大的科室之一，需要配备充足的诊室和检查设备。',
    rooms: [
      { name: '内科诊室', size: '4x4', function: '门诊诊断', equipment: ['诊察床', '听诊器', '血压计', '检眼镜'], staff: '内科医生' },
      { name: '检查室', size: '4x4', function: '心电图和肺功能', equipment: ['心电图机', '肺功能仪'], staff: '技师' },
      { name: '治疗室', size: '4x4', function: '注射和小治疗', equipment: ['治疗床', '药品柜', '注射设备'], staff: '护士' },
      { name: '内科病房', size: '6x6', function: '住院治疗', equipment: ['病床', '呼叫系统', '监护设备'], staff: '护士' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '非手术急诊病人转诊' },
      { id: 'laboratory', name: '检验科', relation: 'input', description: '需要大量检验' },
      { id: 'radiology', name: '放射科', relation: 'input', description: '需要影像检查' },
      { id: 'internal', name: '内科', relation: 'self', description: '诊断+药物治疗' },
      { id: 'cardiology', name: '心脏科', relation: 'output', description: '心脏病转诊' },
      { id: 'pharmacy', name: '药房', relation: 'input', description: '药物处方(DLC)' },
    ],
    relatedDiseases: [
      { name: '肺炎', id: 'pneumonia' },
      { name: '糖尿病酮症', id: 'dka' },
      { name: '胃溃疡', id: 'ulcer' },
      { name: '哮喘', id: 'asthma' },
    ],
    relatedExams: [
      { name: '问诊', id: 'interview' },
      { name: '血液检查', id: 'blood' },
      { name: '心电图', id: 'ecg' },
      { name: '内窥镜', id: 'endo' },
    ],
    tips: [
      '内科是门诊量最大的科室',
      '内科医生需要广泛的诊断技能',
      '建议配备多个诊室以分流病人',
      '内科转诊率高，需要与其他科室协调',
    ],
  },
  infectious: {
    id: 'infectious',
    name: '传染科',
    enName: 'Infectious Diseases',
    icon: Bug,
    image: '/dept-infectious.jpg',
    type: 'DLC',
    description: '传染病诊断、隔离治疗和疫情控制（DLC内容）',
    longDesc: '传染科是Hospital Services DLC新增的核心科室之一。专门处理各类传染病的诊断、隔离治疗和疫情控制。传染科配备隔离病房、PCR实验室和消毒设施。科室最大的挑战是处理疫情爆发事件，需要快速隔离感染者、追踪接触者并实施防控措施。',
    rooms: [
      { name: '隔离病房', size: '6x6', function: '隔离治疗传染病人', equipment: ['负压系统', '隔离门', '专用通风', '消毒设备'], staff: '传染病医生+护士(防护服)' },
      { name: 'PCR实验室', size: '4x4', function: '病原体核酸检测', equipment: ['PCR仪', '生物安全柜', '离心机'], staff: '检验技师' },
      { name: '消毒室', size: '3x3', function: '器械和废物消毒', equipment: ['高压灭菌器', '紫外线消毒', '废物处理'], staff: '技术员' },
      { name: '发热门诊', size: '4x4', function: '发热病人筛查', equipment: ['体温计', '快速检测', '防护设备'], staff: '筛查护士' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '疑似传染病筛查' },
      { id: 'laboratory', name: '检验科', relation: 'parallel', description: '协助病原体检测' },
      { id: 'infectious', name: '传染科', relation: 'self', description: '隔离+治疗+疫情控制' },
      { id: 'all_depts', name: '全院', relation: 'output', description: '疫情预警和防控指导' },
    ],
    relatedDiseases: [
      { name: 'COVID-19', id: 'covid' },
      { name: '结核病', id: 'tb' },
      { name: '流感', id: 'flu' },
      { name: 'MRSA感染', id: 'mrsa' },
    ],
    relatedExams: [
      { name: 'PCR检测', id: 'pcr' },
      { name: '血液培养', id: 'culture' },
      { name: '快速抗原检测', id: 'antigen' },
    ],
    tips: [
      '隔离病房必须配备负压系统',
      '疫情爆发时需要快速扩大隔离容量',
      '医护人员必须穿防护服才能进入隔离区',
      '传染科需要独立的通风系统',
    ],
  },
  traumatology: {
    id: 'traumatology',
    name: '创伤科',
    enName: 'Traumatology Department',
    icon: AlertTriangle,
    image: '/dept-trauma.jpg',
    type: 'DLC',
    description: '严重创伤处理和直升机急救系统（DLC内容）',
    longDesc: '创伤科是Traumatology DLC的核心内容。专门处理严重创伤病例，包括多发性骨折、烧伤和重大事故伤员。创伤科最大的特色是直升机急救系统——直升机可以将院外严重创伤患者直接运送到医院，这些患者通常病情更重、收入更高。创伤科需要最高效的团队协作。',
    rooms: [
      { name: '创伤中心', size: '6x6', function: '创伤急救和稳定', equipment: ['急救推车', '除颤器', '便携式X光', '输血设备'], staff: '创伤科医生+护士' },
      { name: '直升机坪', size: '8x8', function: '直升机起降（屋顶）', equipment: ['停机坪标记', '导航灯', '加油设施'], staff: '地勤人员' },
      { name: '烧伤病房', size: '6x6', function: '烧伤专科治疗', equipment: ['烧伤治疗床', '消毒设备', '植皮设备'], staff: '烧伤专科医生+护士' },
      { name: '加护病房', size: '6x6', function: '创伤后重症监护', equipment: ['监护设备', '呼吸机', '输液泵'], staff: 'ICU护士' },
    ],
    dependencies: [
      { id: 'helicopter', name: '直升机', relation: 'input', description: '院外严重创伤运送' },
      { id: 'emergency', name: '急诊科', relation: 'input', description: '转诊创伤病人' },
      { id: 'radiology', name: '放射科', relation: 'input', description: '创伤影像评估' },
      { id: 'surgery', name: '外科', relation: 'output', description: '需手术创伤转诊' },
      { id: 'traumatology', name: '创伤科', relation: 'self', description: '创伤急救+稳定' },
      { id: 'icu', name: 'ICU', relation: 'output', description: '危重创伤转入' },
    ],
    relatedDiseases: [
      { name: '严重创伤', id: 'trauma' },
      { name: '烧伤', id: 'burn' },
      { name: '多发性骨折', id: 'polytrauma' },
      { name: '颅脑外伤', id: 'tbi' },
    ],
    relatedExams: [
      { name: 'CT扫描', id: 'ct' },
      { name: 'X光检查', id: 'xray' },
      { name: '血液检查', id: 'blood' },
      { name: '超声(FAST)', id: 'fast' },
    ],
    tips: [
      '直升机运送的患者收入最高但病情最重',
      '创伤科医生需要高外科手术技能',
      '烧伤病房需要特殊的消毒环境',
      '建议创伤科靠近手术室',
    ],
  },
  // ── 骨科 ──
  orthopedics: {
    id: 'orthopedics', name: '骨科', enName: 'Orthopedics', icon: Bone, image: '/dept-trauma.jpg', type: '基础',
    description: '骨骼肌肉系统疾病和创伤的专科治疗',
    longDesc: '骨科是专门处理骨骼、关节、肌肉和韧带疾病的科室。骨科医生负责诊断和治疗骨折、关节疾病、脊柱问题等。骨科高度依赖影像学检查（X光、CT、MRI），并与创伤科紧密合作处理严重创伤病例。骨科手术包括骨折复位、关节置换和脊柱手术等。',
    rooms: [
      { name: '骨科诊室', size: '4x4', function: '门诊诊断和复查', equipment: ['诊察床', 'X光阅片灯', '关节检查工具'], staff: '骨科医生' },
      { name: '石膏室', size: '3x3', function: '骨折固定和石膏制作', equipment: ['石膏绷带', '石膏刀', '固定支架'], staff: '骨科技师' },
      { name: '康复室', size: '5x5', function: '术后康复训练', equipment: ['康复器械', '理疗设备', '平行杠'], staff: '康复师' },
      { name: '骨科病房', size: '6x6', function: '住院病人护理', equipment: ['病床', '牵引架', '助行器'], staff: '护士' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '骨折急诊病人转诊' },
      { id: 'radiology', name: '放射科', relation: 'input', description: '需要X光/CT/MRI影像' },
      { id: 'orthopedics', name: '骨科', relation: 'self', description: '诊断+手术+康复' },
      { id: 'surgery', name: '外科', relation: 'output', description: '复杂骨科手术转诊' },
      { id: 'traumatology', name: '创伤科', relation: 'parallel', description: '严重创伤协作处理' },
    ],
    relatedDiseases: [
      { name: '股骨骨折', id: 'fracture' },
      { name: '髋关节骨折', id: 'hip-fracture' },
      { name: '膝关节韧带损伤', id: 'acl' },
      { name: '骨质疏松性骨折', id: 'osteoporosis' },
    ],
    relatedExams: [
      { name: 'X光检查', id: 'xray' },
      { name: 'MRI检查', id: 'mri' },
      { name: '石膏固定', id: 'cast' },
    ],
    tips: [
      '骨科是X光检查的最大需求科室',
      '建议骨科紧邻放射科布置',
      '康复室可以加速病人出院',
      '骨质疏松患者容易反复骨折',
    ],
  },
  // ── 心脏科 ──
  cardiology: {
    id: 'cardiology', name: '心脏科', enName: 'Cardiology', icon: Heart, image: '/dept-icu.jpg', type: '基础',
    description: '心脏和心血管系统疾病的诊断与治疗',
    longDesc: '心脏科专注于心脏和血管疾病的诊断与治疗。心脏科医生需要处理从心律失常到心肌梗死等各种心血管急症。科室配备心电图机、心超设备和导管室，可进行介入性心脏手术。心脏科与急诊科和ICU紧密合作，因为心血管急症往往需要跨科室联合救治。',
    rooms: [
      { name: '心脏诊室', size: '4x4', function: '心血管门诊诊断', equipment: ['心电图机', '血压计', '听诊器'], staff: '心脏科医生' },
      { name: '心电图室', size: '3x3', function: '心电图检查', equipment: ['12导联心电图机', '动态心电监护'], staff: '技师' },
      { name: '导管室', size: '6x6', function: '介入性心脏手术', equipment: ['血管造影机', '导管设备', '心电监护'], staff: '心脏科医生+技师' },
      { name: '心脏病房', size: '6x6', function: '心血管住院病人护理', equipment: ['监护病床', '心电监护', '除颤器'], staff: '护士' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '心梗等心血管急症转诊' },
      { id: 'radiology', name: '放射科', relation: 'input', description: '心脏CT和血管造影' },
      { id: 'laboratory', name: '检验科', relation: 'input', description: '心肌酶等血液检查' },
      { id: 'cardiology', name: '心脏科', relation: 'self', description: '诊断+介入治疗' },
      { id: 'icu', name: 'ICU', relation: 'output', description: '心功能衰竭病人转入' },
      { id: 'surgery', name: '外科', relation: 'output', description: '需开胸手术转诊' },
    ],
    relatedDiseases: [
      { name: '心肌梗死', id: 'mi' },
      { name: '心房颤动', id: 'afib' },
      { name: '心力衰竭', id: 'chf' },
      { name: '主动脉夹层', id: 'aortic' },
    ],
    relatedExams: [
      { name: '心电图', id: 'ecg' },
      { name: '超声心动图', id: 'echo' },
      { name: '血管造影', id: 'angio' },
    ],
    tips: [
      '心脏科是除颤器使用最频繁的科室',
      '导管室投资大但收入高',
      '建议心脏科靠近ICU和急诊科',
      '心电图技师需要独立配置',
    ],
  },
  // ── 神经内科 ──
  neurology: {
    id: 'neurology', name: '神经内科', enName: 'Neurology', icon: Brain, image: '/dept-radiology.jpg', type: '基础',
    description: '神经系统疾病的诊断和治疗',
    longDesc: '神经内科专注于大脑、脊髓和周围神经系统疾病的诊断与治疗。神经内科医生处理脑卒中、癫痫、帕金森病、阿尔茨海默病等复杂神经系统疾病。科室依赖MRI和CT等高级影像学检查，以及EEG等电生理学检查。神经内科的诊断通常较为复杂，需要较高的医生技能等级。',
    rooms: [
      { name: '神经诊室', size: '4x4', function: '神经系统门诊诊断', equipment: ['神经检查工具', '反射锤', '眼底镜'], staff: '神经内科医生' },
      { name: 'EEG室', size: '3x3', function: '脑电图检查', equipment: ['EEG设备', '电极帽', '放大器'], staff: '技师' },
      { name: '肌电图室', size: '3x3', function: '肌电图和神经传导检查', equipment: ['肌电图仪', '神经刺激器'], staff: '技师' },
      { name: '神经病房', size: '6x6', function: '神经系统疾病住院护理', equipment: ['病床', '监护设备', '防跌倒设施'], staff: '护士' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '脑卒中等神经急症转诊' },
      { id: 'radiology', name: '放射科', relation: 'input', description: '脑部CT/MRI影像' },
      { id: 'laboratory', name: '检验科', relation: 'input', description: '腰椎穿刺脑脊液检查' },
      { id: 'neurology', name: '神经内科', relation: 'self', description: '复杂神经疾病诊断' },
      { id: 'icu', name: 'ICU', relation: 'output', description: '重症神经病人转入' },
    ],
    relatedDiseases: [
      { name: '脑卒中', id: 'stroke' },
      { name: '癫痫发作', id: 'epilepsy' },
      { name: '帕金森病', id: 'parkinson' },
      { name: '阿尔茨海默病', id: 'alzheimer' },
    ],
    relatedExams: [
      { name: 'MRI检查', id: 'mri' },
      { name: 'CT扫描', id: 'ct' },
      { name: 'EEG', id: 'eeg' },
      { name: '腰椎穿刺', id: 'lp' },
    ],
    tips: [
      '神经内科是MRI检查的主要需求科室',
      '脑卒中救治需要极速响应',
      'EEG技师需要专业培训',
      '建议神经内科靠近放射科',
    ],
  },
  // ── 行政科 (DLC) ──
  admin: {
    id: 'admin', name: '行政科', enName: 'Administration', icon: Building2, image: '/dept-surgery.jpg', type: 'DLC',
    description: '医院行政管理、培训和零售服务（DLC内容）',
    longDesc: '行政科是Hospital Services DLC新增的后勤支持科室。它不直接参与病人治疗，但对医院运营效率至关重要。行政科包含研修室（员工培训）、药房（药品销售）、礼品店和食堂（增加收入）以及经理办公室。行政科的存在可以显著提升员工技能水平和医院整体盈利能力。',
    rooms: [
      { name: '经理办公室', size: '4x4', function: '医院行政管理', equipment: ['办公桌', '电脑', '文件柜'], staff: '行政经理' },
      { name: '研修室', size: '5x5', function: '员工培训进修', equipment: ['投影仪', '培训设备', '模拟器'], staff: '培训师' },
      { name: '药房', size: '4x4', function: '药品销售和配发', equipment: ['药柜', '电脑', '处方系统'], staff: '药剂师' },
      { name: '礼品店', size: '3x3', function: '出售礼品增加收入', equipment: ['货架', '收银台', '展示柜'], staff: '店员' },
      { name: '食堂', size: '5x5', function: '提供餐饮服务', equipment: ['厨房设备', '餐桌', '收银系统'], staff: '厨师+服务员' },
    ],
    dependencies: [
      { id: 'all_staff', name: '全院员工', relation: 'input', description: '员工培训和满意度管理' },
      { id: 'all_depts', name: '全院科室', relation: 'input', description: '药品供应支持' },
      { id: 'admin', name: '行政科', relation: 'self', description: '培训+零售+管理' },
    ],
    relatedDiseases: [],
    relatedExams: [],
    tips: [
      '药房是额外的收入来源',
      '研修室可以提升所有员工技能',
      '礼品店和食堂增加患者满意度',
      '行政科需要购买Hospital Services DLC',
    ],
  },
  // ── 病理科 (DLC) ──
  pathology: {
    id: 'pathology', name: '病理科', enName: 'Pathology', icon: Microscope, image: '/dept-radiology.jpg', type: 'DLC',
    description: '尸检和疾病病理分析（DLC内容）',
    longDesc: '病理科是Hospital Services DLC新增的诊断支持科室。病理科医生通过解剖和组织学分析来确定疾病的精确性质和死因。尸检系统可以帮助医院分析死亡原因、改进治疗方案并提升医院声誉。病理科虽然不直接治疗病人，但其诊断结果对改进整体医疗质量至关重要。',
    rooms: [
      { name: '尸检室', size: '6x6', function: '尸体解剖和死因分析', equipment: ['解剖台', '显微镜', '组织处理设备'], staff: '病理科医生' },
      { name: '标本储存室', size: '3x3', function: '组织和标本保存', equipment: ['冷藏柜', '标本架', '甲醛储存'], staff: '技术员' },
      { name: '分析室', size: '4x4', function: '病理切片分析', equipment: ['显微镜', '染色设备', '图像分析系统'], staff: '病理科医生' },
    ],
    dependencies: [
      { id: 'all_depts', name: '全院科室', relation: 'input', description: '死亡病例病理分析需求' },
      { id: 'laboratory', name: '检验科', relation: 'parallel', description: '检验数据交叉验证' },
      { id: 'pathology', name: '病理科', relation: 'self', description: '尸检+病理诊断' },
    ],
    relatedDiseases: [],
    relatedExams: [
      { name: '病理活检', id: 'biopsy' },
      { name: '尸检', id: 'autopsy' },
    ],
    tips: [
      '尸检可以发现隐藏症状提高诊断水平',
      '病理科对提升医院声誉有帮助',
      '病理科医生需要高解剖学技能',
      '需要购买Hospital Services DLC解锁',
    ],
  },
}

/* ------------------------------------------------------------------ */
/*  Dependency Flow Diagram Component                                  */
/* ------------------------------------------------------------------ */

function DependencyFlow({ nodes }: { nodes: DependencyNode[] }) {
  const selfNode = nodes.find((n) => n.relation === 'self')
  const inputNodes = nodes.filter((n) => n.relation === 'input')
  const outputNodes = nodes.filter((n) => n.relation === 'output' || n.relation === 'parallel')

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        padding: '24px',
        marginTop: '24px',
      }}
    >
      <h3
        style={{
          fontFamily: "'Rubik', system-ui, sans-serif",
          fontWeight: 500,
          fontSize: '20px',
          color: 'var(--deep-blue)',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <Activity size={20} color="var(--clinical-blue)" />
        依赖流程图
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Input Row */}
        {inputNodes.length > 0 && (
          <div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase' as const,
                letterSpacing: '1px',
                color: 'var(--text-secondary)',
                marginBottom: '10px',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              输入依赖 — 从哪些科室接收病人/需求
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                justifyContent: 'center',
              }}
            >
              {inputNodes.map((node) => (
                <FlowNode key={node.id} node={node} type="input" />
              ))}
            </div>
          </div>
        )}

        {/* Arrows pointing down */}
        {inputNodes.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
            }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} style={{
                  width: '2px',
                  height: '6px',
                  backgroundColor: 'var(--clinical-blue)',
                  opacity: 1 - i * 0.25,
                  borderRadius: '1px',
                }} />
              ))}
            </div>
          </div>
        )}

        {/* Self (Center) Node */}
        {selfNode && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                backgroundColor: 'var(--clinical-blue)',
                color: '#fff',
                padding: '14px 28px',
                borderRadius: '12px',
                textAlign: 'center',
                minWidth: '180px',
                boxShadow: '0 4px 16px rgba(74,126,187,0.30)',
              }}
            >
              <div style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontWeight: 500,
                fontSize: '16px',
              }}>
                {selfNode.name}
              </div>
              <div style={{
                fontSize: '12px',
                opacity: 0.9,
                marginTop: '4px',
                fontFamily: "'Lato', sans-serif",
              }}>
                {selfNode.description}
              </div>
            </div>
          </div>
        )}

        {/* Arrows pointing down */}
        {outputNodes.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
            }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} style={{
                  width: '2px',
                  height: '6px',
                  backgroundColor: 'var(--ekg-crimson)',
                  opacity: 1 - i * 0.25,
                  borderRadius: '1px',
                }} />
              ))}
            </div>
          </div>
        )}

        {/* Output Row */}
        {outputNodes.length > 0 && (
          <div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase' as const,
                letterSpacing: '1px',
                color: 'var(--text-secondary)',
                marginBottom: '10px',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              输出流向 — 将病人/结果转往哪些科室
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                justifyContent: 'center',
              }}
            >
              {outputNodes.map((node) => (
                <FlowNode key={node.id} node={node} type="output" />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div
        style={{
          marginTop: '20px',
          paddingTop: '16px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          gap: '20px',
          justifyContent: 'center',
          flexWrap: 'wrap',
        }}
      >
        <LegendItem color="var(--clinical-blue)" label="输入依赖" />
        <LegendItem color="var(--clinical-blue)" filled label="当前科室" />
        <LegendItem color="var(--ekg-crimson)" label="输出流向" />
      </div>
    </div>
  )
}

function FlowNode({ node, type }: { node: DependencyNode; type: 'input' | 'output' }) {
  const isParallel = node.relation === 'parallel'
  const borderColor = type === 'input'
    ? (isParallel ? 'var(--amber-warning)' : 'var(--clinical-blue)')
    : 'var(--ekg-crimson)'
  const bgColor = type === 'input'
    ? (isParallel ? 'rgba(232,168,56,0.08)' : 'rgba(74,126,187,0.06)')
    : 'rgba(217,79,79,0.06)'

  return (
    <div
      style={{
        backgroundColor: bgColor,
        border: `1.5px solid ${borderColor}`,
        borderRadius: '10px',
        padding: '10px 16px',
        textAlign: 'center',
        minWidth: '120px',
      }}
    >
      <div style={{
        fontWeight: 600,
        fontSize: '13px',
        color: 'var(--text-primary)',
        fontFamily: "'Lato', sans-serif",
      }}>
        {node.name}
      </div>
      <div style={{
        fontSize: '11px',
        color: 'var(--text-secondary)',
        marginTop: '3px',
        fontFamily: "'Lato', sans-serif",
      }}>
        {node.description}
      </div>
    </div>
  )
}

function LegendItem({ color, label, filled }: { color: string; label: string; filled?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{
        width: '12px',
        height: '12px',
        borderRadius: '3px',
        backgroundColor: filled ? color : 'transparent',
        border: `2px solid ${color}`,
      }} />
      <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontFamily: "'Lato', sans-serif" }}>
        {label}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Room Detail Card                                                   */
/* ------------------------------------------------------------------ */

function RoomCard({ room }: { room: RoomDetail }) {
  return (
    <div
      style={{
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        padding: '16px',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = '0 6px 16px rgba(30,42,58,0.08)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <h4 style={{
          fontFamily: "'Rubik', system-ui, sans-serif",
          fontWeight: 500,
          fontSize: '15px',
          color: 'var(--deep-blue)',
          margin: 0,
        }}>
          {room.name}
        </h4>
        <span style={{
          backgroundColor: 'var(--bg-sidebar)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '6px',
          padding: '2px 8px',
          fontSize: '11px',
          color: 'var(--text-secondary)',
          fontFamily: "'Lato', sans-serif",
          fontWeight: 600,
        }}>
          {room.size}
        </span>
      </div>
      <p style={{
        fontSize: '13px',
        color: 'var(--text-secondary)',
        marginBottom: '10px',
        lineHeight: 1.5,
        fontFamily: "'Lato', sans-serif",
      }}>
        {room.function}
      </p>
      <div style={{ marginBottom: '8px' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.5px', fontFamily: "'Lato', sans-serif" }}>
          设备: {' '}
        </span>
        <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontFamily: "'Lato', sans-serif" }}>
          {room.equipment.join('、')}
        </span>
      </div>
      <div>
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.5px', fontFamily: "'Lato', sans-serif" }}>
          人员: {' '}
        </span>
        <span style={{ fontSize: '12px', color: 'var(--clinical-blue)', fontFamily: "'Lato', sans-serif" }}>
          {room.staff}
        </span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Main Detail Page                                                   */
/* ------------------------------------------------------------------ */

export default function DepartmentDetail() {
  const { id } = useParams<{ id: string }>()
  const containerRef = useRef<HTMLDivElement>(null)

  const dept = useMemo(() => {
    if (!id) return null
    return deptDetailsMap[id] || null
  }, [id])

  /* Generic fallback detail for departments not yet in the map */
  const genericDept: DeptDetail = useMemo(() => ({
    id: id || 'unknown',
    name: id ? (id.charAt(0).toUpperCase() + id.slice(1)) : '未知科室',
    enName: 'Department Info',
    icon: Building2,
    image: '/dept-surgery.jpg',
    type: '基础',
    description: '该科室的详细信息正在完善中...',
    longDesc: '我们正在努力补充该科室的详细介绍、房间配置、依赖关系和游戏攻略。请稍后再访问，或通过下方链接查看其他已完善的科室页面。',
    rooms: [
      { name: '诊室', size: '4x4', function: '门诊诊断', equipment: ['诊察床', '基础设备'], staff: '医生' },
      { name: '病房', size: '6x6', function: '住院治疗', equipment: ['病床', '监护设备'], staff: '护士' },
    ],
    dependencies: [
      { id: 'emergency', name: '急诊科', relation: 'input', description: '病人转诊' },
      { id: id || 'self', name: '该科室', relation: 'self', description: '诊断+治疗' },
    ],
    relatedDiseases: [],
    relatedExams: [],
    tips: [
      '该科室信息正在完善中，请稍后再访问',
      '您可以查看其他已完善的科室页面',
      '如有建议欢迎反馈',
    ],
  }), [id])

  useGSAP(
    () => {
      if (!dept) return
      gsap.from('.detail-header', { y: 24, opacity: 0, duration: 0.5, ease: 'power2.out' })
      gsap.from('.detail-section', {
        y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: '.detail-section', start: 'top 85%' },
      })
    },
    { scope: containerRef, dependencies: [id] }
  )

  const isKnownDept = dept !== null
  const displayDept = dept ?? genericDept
  const Icon = displayDept.icon

  return (
    <Layout>
      <div ref={containerRef} style={{ padding: '40px 32px', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Back Link */}
        <div className="detail-header" style={{ marginBottom: '20px' }}>
          <Link
            to="/departments"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--clinical-blue)',
              textDecoration: 'none',
              fontSize: '14px',
              fontFamily: "'Lato', sans-serif",
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={16} />
            返回科室列表
          </Link>
        </div>

        {/* Info Banner for Unknown Departments */}
        {!isKnownDept && (
          <div className="detail-header" style={{
            backgroundColor: 'rgba(232,168,56,0.1)',
            border: '1px solid rgba(232,168,56,0.3)',
            borderRadius: '12px',
            padding: '16px 24px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(232,168,56,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Activity size={20} color="var(--amber-warning)" />
            </div>
            <div>
              <div style={{
                fontFamily: "'Rubik', system-ui, sans-serif",
                fontWeight: 500,
                fontSize: '15px',
                color: 'var(--deep-blue)',
                marginBottom: '2px',
              }}>
                科室信息完善中
              </div>
              <div style={{
                fontSize: '13px',
                color: 'var(--text-secondary)',
                fontFamily: "'Lato', sans-serif",
              }}>
                该科室的详细数据正在补充中，当前显示为通用模板。请查看其他已完善的科室页面获取完整信息。
              </div>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <div
          className="detail-header"
          style={{
            position: 'relative',
            borderRadius: '12px',
            overflow: 'hidden',
            marginBottom: '32px',
            backgroundColor: 'var(--deep-blue)',
          }}
        >
          <img
            src={displayDept.image}
            alt={`${displayDept.name}游戏截图`}
            style={{
              width: '100%',
              height: '280px',
              objectFit: 'cover',
              opacity: 0.5,
            }}
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(30,42,58,0.3) 0%, rgba(30,42,58,0.85) 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: '28px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(8px)',
              }}>
                <Icon size={22} color="#fff" />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h1 style={{
                    fontFamily: "'Rubik', system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: '32px',
                    color: '#fff',
                    margin: 0,
                    letterSpacing: '-0.5px',
                  }}>
                    {displayDept.name}
                  </h1>
                  <span style={{
                    backgroundColor: displayDept.type === 'DLC' ? 'rgba(232,168,56,0.8)' : 'rgba(74,126,187,0.6)',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase' as const,
                    letterSpacing: '0.8px',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontFamily: "'Lato', sans-serif",
                  }}>
                    {displayDept.type === 'DLC' ? 'DLC' : '基础'}
                  </span>
                </div>
                <span style={{
                  fontSize: '14px',
                  color: 'rgba(255,255,255,0.7)',
                  fontFamily: "'Lato', sans-serif",
                }}>
                  {displayDept.enName}
                </span>
              </div>
            </div>
            <p style={{
              fontSize: '15px',
              color: 'rgba(255,255,255,0.8)',
              maxWidth: '700px',
              lineHeight: 1.6,
              margin: 0,
              fontFamily: "'Lato', sans-serif",
            }}>
              {displayDept.description}
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="detail-section" style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          padding: '24px',
          marginBottom: '24px',
        }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '20px',
            color: 'var(--deep-blue)',
            marginBottom: '12px',
            marginTop: 0,
          }}>
            科室介绍
          </h2>
          <p style={{
            fontSize: '15px',
            color: 'var(--text-primary)',
            lineHeight: 1.7,
            margin: 0,
            fontFamily: "'Lato', sans-serif",
          }}>
            {displayDept.longDesc}
          </p>
        </div>

        {/* Dependency Flow Diagram */}
        <div className="detail-section">
          <DependencyFlow nodes={displayDept.dependencies} />
        </div>

        {/* Rooms Detail */}
        <div className="detail-section" style={{ marginTop: '32px' }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '20px',
            color: 'var(--deep-blue)',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Bed size={20} color="var(--clinical-blue)" />
            房间详解
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
          }}>
            {displayDept.rooms.map((room) => (
              <RoomCard key={room.name} room={room} />
            ))}
          </div>
        </div>

        {/* Related Diseases */}
        <div className="detail-section" style={{ marginTop: '32px' }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '20px',
            color: 'var(--deep-blue)',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Beaker size={20} color="var(--clinical-blue)" />
            相关疾病
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {displayDept.relatedDiseases.map((d) => (
              <Link
                key={d.id}
                to="/diseases"
                style={{
                  backgroundColor: 'rgba(217,79,79,0.08)',
                  border: '1px solid rgba(217,79,79,0.2)',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  color: 'var(--ekg-crimson)',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: 600,
                  fontFamily: "'Lato', sans-serif",
                  transition: 'background-color 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.15)' }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.08)' }}
              >
                {d.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Related Examinations */}
        <div className="detail-section" style={{ marginTop: '24px' }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '20px',
            color: 'var(--deep-blue)',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <ScanLine size={20} color="var(--clinical-blue)" />
            常用检查
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {displayDept.relatedExams.map((e) => (
              <Link
                key={e.id}
                to="/examinations"
                style={{
                  backgroundColor: 'rgba(74,126,187,0.08)',
                  border: '1px solid rgba(74,126,187,0.2)',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  color: 'var(--clinical-blue)',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: 600,
                  fontFamily: "'Lato', sans-serif",
                  transition: 'background-color 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(74,126,187,0.15)' }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(74,126,187,0.08)' }}
              >
                {e.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Pro Tips */}
        <div className="detail-section" style={{
          marginTop: '32px',
          marginBottom: '40px',
          backgroundColor: 'rgba(232,168,56,0.06)',
          border: '1px solid rgba(232,168,56,0.2)',
          borderRadius: '8px',
          padding: '20px 24px',
        }}>
          <h2 style={{
            fontFamily: "'Rubik', system-ui, sans-serif",
            fontWeight: 500,
            fontSize: '18px',
            color: 'var(--deep-blue)',
            marginBottom: '12px',
            marginTop: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Users size={18} color="var(--amber-warning)" />
            专家提示
          </h2>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {displayDept.tips.map((tip, i) => (
              <li key={i} style={{
                fontSize: '14px',
                color: 'var(--text-primary)',
                lineHeight: 1.7,
                marginBottom: '6px',
                fontFamily: "'Lato', sans-serif",
              }}>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  )
}
