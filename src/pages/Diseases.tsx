import { useState, useRef, useMemo, useEffect } from 'react'
import Layout from '../components/Layout'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Search, Star, Scissors, AlertTriangle, Activity, Wind, Thermometer,
  CloudRain, Bone, Anchor, Hammer, Heart, HeartPulse, HeartOff, Brain,
  Zap, Eye, Bug, ShieldAlert, Flame, Siren, AlertOctagon,
  AlertCircle, Skull, BatteryWarning, Apple, Droplets, CircleDot,
  Stethoscope, ChevronLeft, ChevronRight, type LucideIcon,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Disease {
  id: number
  name: string
  enName: string
  dept: string
  deptId: string
  symptoms: string[]
  exams: string[]
  treatment: string
  complexity: number
  dlc?: boolean
  icon: string
  description: string
}

/* ------------------------------------------------------------------ */
/*  Icon Mapping (name -> Lucide component)                            */
/* ------------------------------------------------------------------ */

const iconMap: Record<string, LucideIcon> = {
  Scissors,
  AlertTriangle,
  Activity,
  Wind,
  Thermometer,
  CloudRain,
  Bone,
  Anchor,
  Hammer,
  Heart,
  HeartPulse,
  HeartOff,
  Brain,
  Zap,
  Eye,
  Bug,
  ShieldAlert,
  Flame,
  Siren,
  AlertOctagon,
  AlertCircle,
  Skull,
  BatteryWarning,
  Apple,
  Droplets,
  CircleDot,
  Stethoscope,
}

function getIconComponent(name: string): LucideIcon {
  return iconMap[name] ?? Stethoscope
}

/* ------------------------------------------------------------------ */
/*  100+ Diseases Data                                                 */
/* ------------------------------------------------------------------ */

const diseases: Disease[] = [
  { id: 1, name: '急性阑尾炎', enName: 'Acute Appendicitis', dept: '普通外科', deptId: 'surgery', symptoms: ['右下腹痛', '发热', '恶心', '呕吐'], exams: ['血液检查', '腹部超声', 'CT扫描'], treatment: '手术', complexity: 3, icon: 'Scissors', description: '阑尾发炎导致右下腹剧痛，需及时手术' },
  { id: 2, name: '胆囊结石', enName: 'Gallstones', dept: '普通外科', deptId: 'surgery', symptoms: ['右上腹痛', '恶心', '黄疸', '发热'], exams: ['腹部超声', 'CT扫描', '肝功能'], treatment: '手术', complexity: 3, icon: 'AlertTriangle', description: '胆汁成分失衡形成结石，引发胆绞痛' },
  { id: 3, name: '肠梗阻', enName: 'Intestinal Obstruction', dept: '普通外科', deptId: 'surgery', symptoms: ['腹痛', '腹胀', '呕吐', '停止排气'], exams: ['腹部X光', 'CT扫描', '血液检查'], treatment: '手术', complexity: 4, icon: 'Activity', description: '肠道内容物通过受阻，可致肠坏死' },
  { id: 4, name: '胃溃疡穿孔', enName: 'Gastric Ulcer Perforation', dept: '普通外科', deptId: 'surgery', symptoms: ['突发腹痛', '板状腹', '发热', '心率加快', '休克'], exams: ['腹部X光', 'CT扫描', '血液检查', '腹腔穿刺'], treatment: '手术', complexity: 5, icon: 'AlertTriangle', description: '胃壁全层破裂致腹膜炎，需紧急手术' },
  { id: 5, name: '腹股沟疝', enName: 'Inguinal Hernia', dept: '普通外科', deptId: 'surgery', symptoms: ['腹股沟包块', '坠胀感', '疼痛', '可复性肿块'], exams: ['血液检查', '腹部超声', 'CT扫描'], treatment: '手术', complexity: 2, icon: 'Scissors', description: '腹腔内容物经腹股沟管突出形成肿块' },
  { id: 6, name: '胰腺炎', enName: 'Pancreatitis', dept: '普通外科', deptId: 'surgery', symptoms: ['上腹痛', '恶心呕吐', '发热', '淀粉酶升高'], exams: ['血液检查', '腹部超声', 'CT扫描', 'MRI'], treatment: '手术', complexity: 4, icon: 'AlertTriangle', description: '胰腺自身消化引发的炎症反应' },
  { id: 7, name: '肝癌', enName: 'Liver Cancer', dept: '普通外科', deptId: 'surgery', symptoms: ['右上腹痛', '消瘦', '乏力', '黄疸', '腹水'], exams: ['腹部CT', 'AFP检测', 'MRI', '活检'], treatment: '手术', complexity: 5, icon: 'Activity', description: '肝脏恶性肿瘤，早期症状隐匿预后差' },
  { id: 8, name: '结肠癌', enName: 'Colon Cancer', dept: '普通外科', deptId: 'surgery', symptoms: ['便血', '腹痛', '排便习惯改变', '消瘦', '贫血'], exams: ['肠镜', '活检', '腹部CT', 'CEA检测'], treatment: '手术', complexity: 4, icon: 'Scissors', description: '结肠黏膜上皮来源的恶性肿瘤' },
  { id: 9, name: '直肠息肉', enName: 'Rectal Polyp', dept: '普通外科', deptId: 'surgery', symptoms: ['腹部包块', '腹胀', '腹痛', '肠鸣音异常'], exams: ['肠镜', '活检', '腹部CT'], treatment: '手术', complexity: 2, icon: 'CircleDot', description: '直肠黏膜表面向肠腔突出的赘生物' },
  { id: 10, name: '痔疮（重度）', enName: 'Severe Hemorrhoids', dept: '普通外科', deptId: 'surgery', symptoms: ['便血', '肛门疼痛', '痔核脱出', '瘙痒'], exams: ['血液检查', '腹部超声', 'CT扫描'], treatment: '手术', complexity: 2, icon: 'CircleDot', description: '肛周静脉曲张严重脱垂伴出血' },
  { id: 11, name: '脾破裂', enName: 'Splenic Rupture', dept: '普通外科', deptId: 'surgery', symptoms: ['左上腹痛', '血压下降', '心率加快', '意识模糊'], exams: ['血液检查', '腹部超声', 'CT扫描', 'MRI', 'X光'], treatment: '手术', complexity: 5, icon: 'AlertOctagon', description: '脾脏因外伤或病理性破裂致大出血' },
  { id: 12, name: '肠套叠', enName: 'Intussusception', dept: '普通外科', deptId: 'surgery', symptoms: ['呕吐', '恶心', '贫血貌', '发热', '腹胀'], exams: ['血液检查', '腹部超声', 'CT扫描', 'MRI'], treatment: '手术', complexity: 4, icon: 'Activity', description: '一段肠管套入相邻肠腔内致肠梗阻' },
  { id: 13, name: '腹膜炎', enName: 'Peritonitis', dept: '普通外科', deptId: 'surgery', symptoms: ['腹部包块', '肠鸣音异常', '反跳痛', '腹胀', '便血', '黑便'], exams: ['血液检查', '腹部超声', 'CT扫描', 'MRI', 'X光'], treatment: '手术', complexity: 5, icon: 'AlertTriangle', description: '腹膜壁层和脏层的弥漫性炎症反应' },
  { id: 14, name: '消化道出血', enName: 'Gastrointestinal Bleeding', dept: '普通外科', deptId: 'surgery', symptoms: ['腹痛', '消瘦', '腹胀', '恶心', '肠鸣音异常'], exams: ['血液检查', '腹部超声', 'CT扫描', 'MRI'], treatment: '手术', complexity: 4, icon: 'Droplets', description: '从食管到肛门的消化道任何部位出血' },
  { id: 15, name: '甲状腺肿', enName: 'Goiter', dept: '普通外科', deptId: 'surgery', symptoms: ['颈部肿块', '吞咽困难', '声音嘶哑', '压迫感'], exams: ['甲状腺功能', '超声', '细针穿刺'], treatment: '手术', complexity: 2, icon: 'Scissors', description: '甲状腺体积异常增大形成的颈部肿块' },
  { id: 16, name: '肺炎', enName: 'Pneumonia', dept: '内科', deptId: 'internal', symptoms: ['咳嗽', '发热', '胸痛', '咳痰'], exams: ['胸部X光', '血液检查', '血气分析'], treatment: '药物', complexity: 2, icon: 'Wind', description: '肺实质炎症，可由细菌病毒或非典型病原体引起' },
  { id: 17, name: '慢性阻塞性肺病', enName: 'COPD', dept: '内科', deptId: 'internal', symptoms: ['慢性咳嗽', '气短', '喘息', '活动受限'], exams: ['血液检查', '尿液检查', '胸部X光', 'CT扫描'], treatment: '药物', complexity: 3, icon: 'Wind', description: '持续性气流受限的慢性气道炎症性疾病' },
  { id: 18, name: '支气管哮喘', enName: 'Bronchial Asthma', dept: '内科', deptId: 'internal', symptoms: ['喘息', '呼吸困难', '胸闷', '夜间加重'], exams: ['胸部X光', '血液检查', '血气分析'], treatment: '药物', complexity: 2, icon: 'Wind', description: '气道慢性炎症导致可逆性气流受限' },
  { id: 19, name: '糖尿病1型', enName: 'Type 1 Diabetes', dept: '内科', deptId: 'internal', symptoms: ['多尿', '口渴', '体重下降', '乏力', '酮症'], exams: ['血糖', '糖化血红蛋白', '血气分析', '电解质'], treatment: '药物', complexity: 3, icon: 'Thermometer', description: '胰岛素绝对缺乏的自身免疫性代谢病' },
  { id: 20, name: '糖尿病2型', enName: 'Type 2 Diabetes', dept: '内科', deptId: 'internal', symptoms: ['多尿', '口渴', '视物模糊', '反复感染'], exams: ['血糖', '糖化血红蛋白', '血气分析'], treatment: '药物', complexity: 2, icon: 'Thermometer', description: '胰岛素抵抗伴分泌不足的代谢病' },
  { id: 21, name: '糖尿病酮症酸中毒', enName: 'Diabetic Ketoacidosis', dept: '内科', deptId: 'internal', symptoms: ['多尿', '腹痛', '呼吸深快', '意识模糊', '脱水'], exams: ['血糖', '糖化血红蛋白', '血气分析', '电解质', '肾功能'], treatment: '药物/手术', complexity: 5, icon: 'AlertTriangle', description: '胰岛素严重缺乏致酮体堆积的急性危象' },
  { id: 22, name: '高渗性昏迷', enName: 'Hyperosmolar Coma', dept: '内科', deptId: 'internal', symptoms: ['严重脱水', '意识障碍', '抽搐', '多尿', '低血压'], exams: ['血糖', '糖化血红蛋白', '血气分析', '电解质', '肾功能'], treatment: '综合治疗', complexity: 5, icon: 'AlertCircle', description: '严重高血糖致血浆渗透压升高的昏迷状态' },
  { id: 23, name: '甲亢', enName: 'Hyperthyroidism', dept: '内科', deptId: 'internal', symptoms: ['心悸', '多汗', '体重下降', '易怒'], exams: ['甲状腺功能', '甲状腺抗体', '超声'], treatment: '药物', complexity: 2, icon: 'Thermometer', description: '甲状腺激素分泌过多致代谢亢进状态' },
  { id: 24, name: '甲减', enName: 'Hypothyroidism', dept: '内科', deptId: 'internal', symptoms: ['乏力', '怕冷', '体重增加', '便秘'], exams: ['甲状腺功能', '甲状腺抗体', '超声'], treatment: '药物', complexity: 2, icon: 'Thermometer', description: '甲状腺激素分泌不足致代谢减缓状态' },
  { id: 25, name: '急性肾衰竭', enName: 'Acute Kidney Injury', dept: '内科', deptId: 'internal', symptoms: ['少尿', '水肿', '恶心', '电解质紊乱', '高血压'], exams: ['肾功能', '尿常规', '肾脏超声', '电解质'], treatment: '综合治疗', complexity: 4, icon: 'Droplets', description: '肾功能短期内急剧下降的危重症候' },
  { id: 26, name: '慢性肾衰竭', enName: 'Chronic Kidney Disease', dept: '内科', deptId: 'internal', symptoms: ['乏力', '厌食', '水肿', '贫血', '夜尿增多'], exams: ['肾功能', '尿常规', '肾脏超声', '电解质'], treatment: '药物/手术', complexity: 4, icon: 'Droplets', description: '肾功能进行性不可逆性损害伴尿毒症' },
  { id: 27, name: '系统性红斑狼疮', enName: 'Systemic Lupus Erythematosus', dept: '内科', deptId: 'internal', symptoms: ['面部蝶形红斑', '关节痛', '发热', '光敏感', '口腔溃疡'], exams: ['ANA抗体', '血液检查', '尿常规', '补体检测'], treatment: '药物/手术', complexity: 4, icon: 'ShieldAlert', description: '累及多系统和脏器的自身免疫性疾病' },
  { id: 28, name: '类风湿关节炎', enName: 'Rheumatoid Arthritis (Internal)', dept: '内科', deptId: 'internal', symptoms: ['体重下降', '食欲不振', '多尿', '发热', '乏力'], exams: ['血液检查', '尿液检查', '胸部X光', 'CT扫描'], treatment: '药物', complexity: 3, icon: 'Bone', description: '慢性侵蚀性对称性多关节滑膜炎' },
  { id: 29, name: '痛风', enName: 'Gout', dept: '内科', deptId: 'internal', symptoms: ['关节剧痛', '红肿', '发热', '活动受限'], exams: ['血尿酸', '关节液分析', 'X光'], treatment: '药物', complexity: 2, icon: 'Flame', description: '嘌呤代谢紊乱致尿酸结晶沉积关节' },
  { id: 30, name: '贫血（缺铁性）', enName: 'Iron-Deficiency Anemia', dept: '内科', deptId: 'internal', symptoms: ['乏力', '头晕', '面色苍白', '心悸'], exams: ['血常规', '铁蛋白', '网织红细胞'], treatment: '药物', complexity: 2, icon: 'HeartPulse', description: '铁缺乏致血红蛋白合成不足的贫血' },
  { id: 31, name: '白血病', enName: 'Leukemia', dept: '内科', deptId: 'internal', symptoms: ['发热', '出血倾向', '贫血', '骨痛', '淋巴结肿大'], exams: ['血常规', '骨髓穿刺', '流式细胞术', '染色体检查'], treatment: '药物/手术', complexity: 5, icon: 'AlertCircle', description: '造血干细胞的恶性克隆性增殖疾病' },
  { id: 32, name: '淋巴瘤', enName: 'Lymphoma', dept: '内科', deptId: 'internal', symptoms: ['淋巴结肿大', '发热', '盗汗', '体重下降', '乏力'], exams: ['淋巴结活检', 'CT扫描', '骨髓穿刺', 'PET-CT'], treatment: '综合治疗', complexity: 4, icon: 'ShieldAlert', description: '淋巴造血系统淋巴细胞的恶性肿瘤' },
  { id: 33, name: '肝硬化', enName: 'Liver Cirrhosis', dept: '内科', deptId: 'internal', symptoms: ['腹水', '黄疸', '乏力', '食欲减退', '蜘蛛痣'], exams: ['肝功能', '腹部超声', '胃镜', '血氨'], treatment: '综合治疗', complexity: 4, icon: 'Droplets', description: '肝细胞广泛坏死后纤维化结节再生' },
  { id: 34, name: '食管炎', enName: 'Esophagitis', dept: '内科', deptId: 'internal', symptoms: ['烧心', '反酸', '吞咽痛', '胸骨后痛'], exams: ['胃镜', '幽门螺杆菌检测', '活检'], treatment: '药物', complexity: 2, icon: 'Apple', description: '食管黏膜因反流或感染致炎症' },
  { id: 35, name: '慢性胃炎', enName: 'Chronic Gastritis', dept: '内科', deptId: 'internal', symptoms: ['上腹痛', '腹胀', '恶心', '嗳气'], exams: ['胃镜', '幽门螺杆菌检测', '活检'], treatment: '药物', complexity: 2, icon: 'Apple', description: '胃黏膜的慢性炎症伴肠化生萎缩' },
  { id: 36, name: '股骨骨折', enName: 'Femoral Fracture', dept: '骨科', deptId: 'orthopedics', symptoms: ['大腿剧痛', '肿胀', '畸形', '无法活动'], exams: ['X光', 'CT扫描', 'MRI'], treatment: '手术', complexity: 4, icon: 'Bone', description: '大腿骨连续性中断，多见于高能量创伤' },
  { id: 37, name: '髋关节骨折', enName: 'Hip Fracture', dept: '骨科', deptId: 'orthopedics', symptoms: ['髋部疼痛', '无法站立', '患肢短缩', '外旋畸形'], exams: ['X光', 'CT扫描', 'MRI'], treatment: '手术', complexity: 4, icon: 'Bone', description: '髋部骨骼断裂，老年人骨质疏松常见' },
  { id: 38, name: '腕骨骨折', enName: 'Wrist Fracture', dept: '骨科', deptId: 'orthopedics', symptoms: ['腕部疼痛', '肿胀', '活动受限', '畸形'], exams: ['X光', 'CT扫描', 'MRI'], treatment: '手术', complexity: 2, icon: 'Bone', description: '桡骨远端或腕骨骨折，跌倒手撑地致' },
  { id: 39, name: '胫骨骨折', enName: 'Tibial Fracture', dept: '骨科', deptId: 'orthopedics', symptoms: ['小腿剧痛', '肿胀', '畸形', '无法负重'], exams: ['X光', 'CT扫描', 'MRI'], treatment: '手术', complexity: 3, icon: 'Bone', description: '小腿主要承重骨的连续性中断' },
  { id: 40, name: '脊柱骨折', enName: 'Spinal Fracture', dept: '骨科', deptId: 'orthopedics', symptoms: ['瘀斑', '肿胀', '晨僵', '无法负重', '剧烈疼痛', '畸形'], exams: ['X光', 'CT扫描', 'MRI', '骨密度测定', '关节液分析'], treatment: '手术', complexity: 5, icon: 'Bone', description: '椎体完整性破坏，可能继发脊髓损伤' },
  { id: 41, name: '肩关节脱位', enName: 'Shoulder Dislocation', dept: '骨科', deptId: 'orthopedics', symptoms: ['肩部疼痛', '方肩畸形', '活动受限', '弹性固定'], exams: ['X光', 'MRI', '神经血管评估'], treatment: '手术', complexity: 2, icon: 'Anchor', description: '肱骨头脱出肩胛盂关节腔致功能障碍' },
  { id: 42, name: '膝关节韧带损伤', enName: 'Knee Ligament Injury', dept: '骨科', deptId: 'orthopedics', symptoms: ['膝关节疼痛', '肿胀', '关节不稳', '交锁'], exams: ['MRI', 'X光', '关节镜检查'], treatment: '手术', complexity: 3, icon: 'Hammer', description: '前交叉或侧副韧带撕裂致关节不稳' },
  { id: 43, name: '骨质疏松性骨折', enName: 'Osteoporotic Fracture', dept: '骨科', deptId: 'orthopedics', symptoms: ['骨折', '骨痛', '身高变矮', '驼背'], exams: ['骨密度测定', 'X光', '血钙磷'], treatment: '手术', complexity: 3, icon: 'Bone', description: '骨量减少致骨脆性增加而发生骨折' },
  { id: 44, name: '骨髓炎', enName: 'Osteomyelitis', dept: '骨科', deptId: 'orthopedics', symptoms: ['局部剧痛', '发热', '红肿', '窦道流脓'], exams: ['MRI', '血液培养', 'X光', '活检培养'], treatment: '手术', complexity: 4, icon: 'AlertTriangle', description: '骨髓及骨组织的感染性化脓性炎症' },
  { id: 45, name: '类风湿性关节炎（骨科）', enName: 'Rheumatoid Arthritis', dept: '骨科', deptId: 'orthopedics', symptoms: ['关节肿痛', '晨僵', '关节畸形', '功能丧失'], exams: ['X光', 'CT扫描', 'MRI', '骨密度测定'], treatment: '手术/物理', complexity: 3, icon: 'Bone', description: '关节滑膜炎致关节畸形和功能丧失' },
  { id: 46, name: '心肌梗死', enName: 'Myocardial Infarction', dept: '心脏科', deptId: 'cardiology', symptoms: ['胸痛', '呼吸困难', '大汗', '恶心', '濒死感'], exams: ['心电图', '肌钙蛋白', '心超', '冠脉造影'], treatment: '手术/药物', complexity: 5, icon: 'Heart', description: '冠状动脉急性闭塞致心肌缺血坏死' },
  { id: 47, name: '心房颤动', enName: 'Atrial Fibrillation', dept: '心脏科', deptId: 'cardiology', symptoms: ['心悸', '气短', '乏力', '胸闷', '脉搏不齐'], exams: ['心电图', '心超', '甲状腺功能'], treatment: '药物', complexity: 3, icon: 'HeartPulse', description: '心房无序电活动致心室率绝对不齐' },
  { id: 48, name: '心力衰竭', enName: 'Heart Failure', dept: '心脏科', deptId: 'cardiology', symptoms: ['呼吸困难', '下肢水肿', '乏力', '夜间阵发呼吸困难', '端坐呼吸'], exams: ['心电图', '心超', 'BNP', '胸片'], treatment: '手术/药物', complexity: 4, icon: 'HeartOff', description: '心脏泵血功能不能满足机体代谢需要' },
  { id: 49, name: '高血压危象', enName: 'Hypertensive Crisis', dept: '心脏科', deptId: 'cardiology', symptoms: ['剧烈头痛', '胸痛', '视物模糊', '恶心呕吐', '意识障碍'], exams: ['血压监测', '肾功能', '眼底检查', '心电图'], treatment: '手术/药物', complexity: 4, icon: 'AlertTriangle', description: '血压急剧升高致急性靶器官损害' },
  { id: 50, name: '主动脉夹层', enName: 'Aortic Dissection', dept: '心脏科', deptId: 'cardiology', symptoms: ['撕裂样胸痛', '背痛', '血压差异', '晕厥', '休克'], exams: ['CT血管成像', '心电图', 'D-二聚体', '心超'], treatment: '手术/药物', complexity: 5, icon: 'AlertOctagon', description: '主动脉内膜撕裂血液进入中膜层' },
  { id: 51, name: '心包炎', enName: 'Pericarditis', dept: '心脏科', deptId: 'cardiology', symptoms: ['胸痛', '呼吸困难', '发热', '心包摩擦音'], exams: ['心电图', '心超', '心肌酶谱', 'MRI'], treatment: '药物', complexity: 3, icon: 'Heart', description: '心包脏层和壁层的急性或慢性炎症' },
  { id: 52, name: '心肌炎', enName: 'Myocarditis', dept: '心脏科', deptId: 'cardiology', symptoms: ['胸痛', '心悸', '呼吸困难', '发热', '心律失常'], exams: ['心电图', '心超', '心肌酶谱', 'MRI'], treatment: '药物', complexity: 3, icon: 'HeartPulse', description: '心肌局限性或弥漫性急性炎症病变' },
  { id: 53, name: '冠心病（稳定型）', enName: 'Stable Coronary Disease', dept: '心脏科', deptId: 'cardiology', symptoms: ['心绞痛', '胸闷', '活动后加重', '气短'], exams: ['心电图', '运动负荷试验', '冠脉CTA', '血脂'], treatment: '药物', complexity: 3, icon: 'Heart', description: '冠状动脉粥样硬化致心肌慢性缺血' },
  { id: 54, name: '室性心动过速', enName: 'Ventricular Tachycardia', dept: '心脏科', deptId: 'cardiology', symptoms: ['心悸', '晕厥', '胸痛', '低血压', '意识丧失'], exams: ['心电图', '电解质', '心超', '血气分析'], treatment: '手术/药物', complexity: 5, icon: 'Zap', description: '心室率过快可致血流动力学崩溃' },
  { id: 55, name: '心脏骤停', enName: 'Cardiac Arrest', dept: '心脏科', deptId: 'cardiology', symptoms: ['意识丧失', '无脉搏', '无呼吸', '瞳孔散大'], exams: ['心电图', '血气分析', '电解质', '心超'], treatment: '手术/药物', complexity: 5, icon: 'HeartOff', description: '心脏泵血功能突然终止的致命急症' },
  { id: 56, name: '脑卒中（缺血性）', enName: 'Ischemic Stroke', dept: '神经内科', deptId: 'neurology', symptoms: ['偏瘫', '言语不清', '面部歪斜', '肢体无力', '意识障碍'], exams: ['头颅CT', 'MRI', '血管造影', '凝血功能'], treatment: '药物/手术', complexity: 5, icon: 'Brain', description: '脑部血液供应障碍致脑组织缺血缺氧' },
  { id: 57, name: '脑卒中（出血性）', enName: 'Hemorrhagic Stroke', dept: '神经内科', deptId: 'neurology', symptoms: ['突发头痛', '呕吐', '意识障碍', '偏瘫', '颈强直'], exams: ['头颅CT', 'MRI', '脑血管造影', '凝血功能'], treatment: '药物/手术', complexity: 5, icon: 'Brain', description: '脑血管破裂出血致颅内压急剧增高' },
  { id: 58, name: '癫痫发作', enName: 'Epileptic Seizure', dept: '神经内科', deptId: 'neurology', symptoms: ['视物模糊', '吞咽困难', '言语不清', '头痛', '感觉异常'], exams: ['CT扫描', 'MRI', '脑电图', '腰椎穿刺'], treatment: '药物', complexity: 3, icon: 'Zap', description: '大脑神经元异常放电的短暂脑功能障碍' },
  { id: 59, name: '偏头痛', enName: 'Migraine', dept: '神经内科', deptId: 'neurology', symptoms: ['搏动性头痛', '恶心呕吐', '畏光', '视觉先兆'], exams: ['神经系统检查', '头颅CT', 'MRI'], treatment: '药物', complexity: 2, icon: 'Eye', description: '反复发作的中重度搏动性偏侧头痛' },
  { id: 60, name: '脑膜炎', enName: 'Meningitis', dept: '神经内科', deptId: 'neurology', symptoms: ['发热', '头痛', '颈部强直', '意识改变', '畏光'], exams: ['腰椎穿刺', '头颅CT', '脑脊液检查', '血培养'], treatment: '药物/手术', complexity: 5, icon: 'ShieldAlert', description: '脑脊髓膜的急性或慢性感染性炎症' },
  { id: 61, name: '多发性硬化', enName: 'Multiple Sclerosis', dept: '神经内科', deptId: 'neurology', symptoms: ['视力下降', '肢体麻木', '共济失调', '复视', '疲劳'], exams: ['MRI', '脑脊液检查', '诱发电位'], treatment: '药物/手术', complexity: 4, icon: 'Eye', description: '中枢神经脱髓鞘的时间多发性自身免疫病' },
  { id: 62, name: '帕金森病', enName: "Parkinson's Disease", dept: '神经内科', deptId: 'neurology', symptoms: ['震颤', '肌强直', '运动迟缓', '姿势不稳'], exams: ['神经系统检查', 'MRI', 'DAT扫描'], treatment: '药物', complexity: 3, icon: 'Brain', description: '黑质多巴胺能神经元进行性变性退行' },
  { id: 63, name: '阿尔茨海默病', enName: "Alzheimer's Disease", dept: '神经内科', deptId: 'neurology', symptoms: ['记忆力减退', '定向障碍', '语言障碍', '性格改变'], exams: ['认知评估', 'MRI', 'PET-CT', '实验室检查'], treatment: '药物', complexity: 3, icon: 'Brain', description: '进行性认知功能障碍和行为异常的痴呆' },
  { id: 64, name: '格林巴利综合征', enName: 'Guillain-Barre Syndrome', dept: '神经内科', deptId: 'neurology', symptoms: ['四肢无力', '感觉异常', '反射消失', '呼吸肌麻痹'], exams: ['神经传导', '脑脊液检查', '肌电图'], treatment: '药物/手术', complexity: 4, icon: 'Zap', description: '急性炎性脱髓鞘性多发性神经根神经病' },
  { id: 65, name: '昏迷', enName: 'Coma', dept: '神经内科', deptId: 'neurology', symptoms: ['意识丧失', '对刺激无反应', '瞳孔异常', '生命体征不稳'], exams: ['头颅CT', '血糖', '血气分析', '毒物筛查'], treatment: '药物/手术', complexity: 5, icon: 'Eye', description: '意识完全丧失对刺激无反应的危重状态' },
  { id: 66, name: 'COVID-19', enName: 'COVID-19', dept: '传染科', deptId: 'infectious', symptoms: ['发热', '干咳', '乏力', '呼吸困难', '嗅觉丧失'], exams: ['PCR检测', '胸部CT', '血氧饱和度', '血液检查'], treatment: '药物', complexity: 3, icon: 'Bug', description: 'SARS-CoV-2病毒感染致呼吸系统疾病', dlc: true },
  { id: 67, name: '结核病', enName: 'Tuberculosis', dept: '传染科', deptId: 'infectious', symptoms: ['慢性咳嗽', '低热', '盗汗', '体重下降', '咯血'], exams: ['痰涂片', '痰培养', '胸部X光', 'T-SPOT'], treatment: '药物/手术', complexity: 4, icon: 'Bug', description: '结核分枝杆菌引起的慢性呼吸道传染病', dlc: true },
  { id: 68, name: '流感', enName: 'Influenza', dept: '传染科', deptId: 'infectious', symptoms: ['高热', '咳嗽', '咽痛', '肌肉酸痛'], exams: ['快速抗原检测', 'PCR', '血液检查'], treatment: '药物', complexity: 2, icon: 'Bug', description: '流感病毒引起的急性呼吸道传染病', dlc: true },
  { id: 69, name: '甲型肝炎', enName: 'Hepatitis A', dept: '传染科', deptId: 'infectious', symptoms: ['乏力', '食欲不振', '黄疸', '肝区不适'], exams: ['肝功能', 'HAV抗体', '腹部超声'], treatment: '药物', complexity: 2, icon: 'ShieldAlert', description: '甲型肝炎病毒感染引起的急性肝炎', dlc: true },
  { id: 70, name: '乙型肝炎', enName: 'Hepatitis B', dept: '传染科', deptId: 'infectious', symptoms: ['乏力', '食欲差', '肝区隐痛', '黄疸', '腹胀'], exams: ['HBV标志物', '肝功能', 'HBV-DNA', '腹部超声'], treatment: '药物', complexity: 3, icon: 'ShieldAlert', description: '乙型肝炎病毒感染可致慢性肝炎肝硬化', dlc: true },
  { id: 71, name: 'HIV/AIDS', enName: 'HIV/AIDS', dept: '传染科', deptId: 'infectious', symptoms: ['持续发热', '体重下降', '淋巴结肿大', '机会性感染'], exams: ['HIV抗体', 'CD4计数', '病毒载量'], treatment: '药物/手术', complexity: 4, icon: 'ShieldAlert', description: 'HIV感染致获得性免疫缺陷终末期综合征', dlc: true },
  { id: 72, name: '败血症', enName: 'Sepsis', dept: '传染科', deptId: 'infectious', symptoms: ['高热或低体温', '心率快', '呼吸急促', '意识改变', '少尿'], exams: ['血培养', '乳酸', '凝血功能', '血气分析'], treatment: '综合治疗', complexity: 5, icon: 'Bug', description: '感染引发宿主反应失调致器官功能障碍', dlc: true },
  { id: 73, name: 'MRSA感染', enName: 'MRSA Infection', dept: '传染科', deptId: 'infectious', symptoms: ['局部红肿热痛', '脓液', '发热', '抗生素无效'], exams: ['创面培养', '药敏试验', '血液培养'], treatment: '药物/手术', complexity: 4, icon: 'Bug', description: '耐甲氧西林金黄色葡萄球菌难治性感染', dlc: true },
  { id: 74, name: '痢疾', enName: 'Dysentery', dept: '传染科', deptId: 'infectious', symptoms: ['腹痛', '里急后重', '脓血便', '发热'], exams: ['粪便培养', '粪便常规', '血液检查'], treatment: '药物', complexity: 2, icon: 'Droplets', description: '志贺菌等致结肠黏膜化脓性溃疡炎症', dlc: true },
  { id: 75, name: '伤寒', enName: 'Typhoid Fever', dept: '传染科', deptId: 'infectious', symptoms: ['持续高热', '头痛', '玫瑰疹', '相对缓脉', '肝脾大'], exams: ['血培养', '肥达试验', '粪便培养'], treatment: '药物', complexity: 3, icon: 'Thermometer', description: '伤寒沙门菌引起的急性全身性传染病', dlc: true },
  { id: 76, name: '麻疹', enName: 'Measles', dept: '传染科', deptId: 'infectious', symptoms: ['发热', '咳嗽', '结膜炎', ' Koplik斑'], exams: ['血清学检测', '病毒PCR', '体格检查'], treatment: '药物', complexity: 2, icon: 'Bug', description: '麻疹病毒引起的急性发热出疹性传染病', dlc: true },
  { id: 77, name: '水痘', enName: 'Chickenpox', dept: '传染科', deptId: 'infectious', symptoms: ['发热', '瘙痒性皮疹', '水疱', '结痂'], exams: ['血清学检测', '病毒PCR', '体格检查'], treatment: '药物', complexity: 1, icon: 'Bug', description: '水痘-带状疱疹病毒初次感染引起', dlc: true },
  { id: 78, name: '登革热', enName: 'Dengue Fever', dept: '传染科', deptId: 'infectious', symptoms: ['高热', '头痛', '眼眶痛', '皮疹', '出血倾向'], exams: ['NS1抗原', 'IgM抗体', '血常规', '肝功能'], treatment: '药物', complexity: 3, icon: 'Bug', description: '登革病毒经伊蚊传播引起的急性发热病', dlc: true },
  { id: 79, name: '莱姆病', enName: 'Lyme Disease', dept: '传染科', deptId: 'infectious', symptoms: ['游走性红斑', '发热', '头痛', '关节痛'], exams: ['血清学检测', 'PCR', '体格检查'], treatment: '药物', complexity: 2, icon: 'Bug', description: '伯氏疏螺旋体经蜱虫叮咬传播的感染', dlc: true },
  { id: 80, name: '寄生虫感染', enName: 'Parasitic Infection', dept: '传染科', deptId: 'infectious', symptoms: ['腹痛', '消瘦', '营养不良', '贫血'], exams: ['粪便检查', '血清学', '影像学'], treatment: '药物', complexity: 2, icon: 'Bug', description: '原虫或蠕虫侵入人体寄生繁殖致病', dlc: true },
  { id: 81, name: '严重创伤', enName: 'Severe Trauma', dept: '创伤科', deptId: 'traumatology', symptoms: ['大出血', '意识丧失', '休克', '多处损伤', '疼痛'], exams: ['全身CT', '血液检查', '超声FAST', 'X光'], treatment: '综合治疗', complexity: 5, icon: 'Siren', description: '多发伤致生命体征不稳定的危急状态', dlc: true },
  { id: 82, name: '烧伤（1-4度）', enName: 'Burn Injury (1-4 Degree)', dept: '创伤科', deptId: 'traumatology', symptoms: ['焦痂', '水疱', '感觉丧失', '休克', '大出血'], exams: ['X光', 'CT扫描', '超声', '血液检查'], treatment: '综合治疗', complexity: 3, icon: 'Flame', description: '热力致皮肤及深层组织损伤分级评估', dlc: true },
  { id: 83, name: '颅脑外伤', enName: 'Traumatic Brain Injury', dept: '创伤科', deptId: 'traumatology', symptoms: ['意识障碍', '头痛', '呕吐', '瞳孔异常', '肢体偏瘫'], exams: ['头颅CT', 'GCS评分', '神经系统检查'], treatment: '手术', complexity: 5, icon: 'AlertOctagon', description: '头部外伤致脑组织结构和功能损伤', dlc: true },
  { id: 84, name: '胸部创伤', enName: 'Chest Trauma', dept: '创伤科', deptId: 'traumatology', symptoms: ['胸痛', '呼吸困难', '咯血', '皮下气肿', '休克'], exams: ['胸部CT', 'X光', '超声', '血气分析'], treatment: '手术', complexity: 5, icon: 'AlertTriangle', description: '胸壁或胸腔内器官的外伤性损伤', dlc: true },
  { id: 85, name: '腹部创伤', enName: 'Abdominal Trauma', dept: '创伤科', deptId: 'traumatology', symptoms: ['腹痛', '腹肌紧张', '出血', '休克', '脏器损伤'], exams: ['腹部CT', '超声FAST', '血液检查', '诊断性腹腔穿刺'], treatment: '手术', complexity: 5, icon: 'AlertTriangle', description: '腹壁或腹腔脏器的外伤性损伤出血', dlc: true },
  { id: 86, name: '脊柱创伤', enName: 'Spinal Trauma', dept: '创伤科', deptId: 'traumatology', symptoms: ['脊柱畸形', '感觉运动障碍', '大小便失禁', '剧烈疼痛'], exams: ['脊柱CT', 'MRI', '神经系统检查'], treatment: '手术', complexity: 5, icon: 'Bone', description: '脊柱骨骼和韧带结构的外伤性损伤', dlc: true },
  { id: 87, name: '多发性骨折', enName: 'Multiple Fractures', dept: '创伤科', deptId: 'traumatology', symptoms: ['多处剧痛', '畸形', '活动受限', '出血', '休克'], exams: ['全身X光', 'CT扫描', '血液检查'], treatment: '手术', complexity: 4, icon: 'Bone', description: '两处及以上部位同时发生的骨折', dlc: true },
  { id: 88, name: '开放性骨折', enName: 'Open Fracture', dept: '创伤科', deptId: 'traumatology', symptoms: ['骨折外露', '出血', '感染', '剧痛', '休克'], exams: ['X光', '创面培养', '血液检查', '破伤风免疫'], treatment: '手术', complexity: 4, icon: 'AlertOctagon', description: '骨折端刺破皮肤软组织与外界相通', dlc: true },
  { id: 89, name: '截肢', enName: 'Amputation', dept: '创伤科', deptId: 'traumatology', symptoms: ['残端出血', '剧痛', '休克', '残肢痛'], exams: ['血液检查', '影像学', '残端评估'], treatment: '手术', complexity: 4, icon: 'AlertOctagon', description: '肢体因严重创伤或坏死而手术截除', dlc: true },
  { id: 90, name: '挤压综合征', enName: 'Crush Syndrome', dept: '创伤科', deptId: 'traumatology', symptoms: ['受压部位肿胀', '茶色尿', '少尿', '高钾血症', '休克'], exams: ['肾功能', '电解质', '血气分析', '肌酸激酶'], treatment: '综合治疗', complexity: 5, icon: 'Siren', description: '长时间受压致横纹肌溶解急性肾衰', dlc: true },
  { id: 91, name: '吸入性损伤', enName: 'Inhalation Injury', dept: '创伤科', deptId: 'traumatology', symptoms: ['咳嗽', '呼吸困难', '声音嘶哑', '碳末痰', '低氧血症'], exams: ['支气管镜', '血气分析', '胸部X光'], treatment: '综合治疗', complexity: 4, icon: 'Flame', description: '吸入有毒气体或热空气致气道灼伤', dlc: true },
  { id: 92, name: '电击伤', enName: 'Electrical Injury', dept: '创伤科', deptId: 'traumatology', symptoms: ['入口出口灼伤', '心律失常', '肌肉疼痛', '意识障碍', '呼吸麻痹'], exams: ['心电图', '肌酸激酶', '电解质', '影像学'], treatment: '综合治疗', complexity: 4, icon: 'Zap', description: '电流通过人体致深部组织电烧伤', dlc: true },
  { id: 93, name: '溺水', enName: 'Drowning', dept: '创伤科', deptId: 'traumatology', symptoms: ['意识丧失', '发绀', '呼吸停止', '肺水肿', '低体温'], exams: ['血气分析', '胸部X光', '体温', '电解质'], treatment: '综合治疗', complexity: 5, icon: 'AlertCircle', description: '液体进入呼吸道致窒息缺氧昏迷', dlc: true },
  { id: 94, name: '低体温', enName: 'Hypothermia', dept: '创伤科', deptId: 'traumatology', symptoms: ['寒战', '意识模糊', '心率减慢', '瞳孔散大', '僵硬'], exams: ['核心体温', '心电图', '血气分析', '电解质'], treatment: '综合治疗', complexity: 3, icon: 'Thermometer', description: '核心体温降至35度以下的病理状态', dlc: true },
  { id: 95, name: '化学烧伤', enName: 'Chemical Burn', dept: '创伤科', deptId: 'traumatology', symptoms: ['皮肤变色', '剧痛', '组织坏死', '深部损伤', '中毒'], exams: ['创面评估', '毒物检测', '血气分析'], treatment: '综合治疗', complexity: 3, icon: 'Flame', description: '腐蚀性化学物质致皮肤及深部组织损伤', dlc: true },
  { id: 96, name: '过敏性休克', enName: 'Anaphylactic Shock', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['皮疹', '呼吸困难', '血压骤降', '喉头水肿', '意识丧失'], exams: ['过敏原检测', 'IgE', '血液检查'], treatment: '综合治疗', complexity: 5, icon: 'AlertCircle', description: '严重过敏反应致血管扩张循环衰竭' },
  { id: 97, name: '药物过量', enName: 'Drug Overdose', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['意识改变', '呼吸抑制', '瞳孔变化', '心律失常', '低血压'], exams: ['毒物筛查', '血气分析', '肝功能', '心电图'], treatment: '综合治疗', complexity: 4, icon: 'Skull', description: '药物摄入超过安全剂量致中毒昏迷' },
  { id: 98, name: '一氧化碳中毒', enName: 'CO Poisoning', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['头痛', '头晕', '恶心', '意识模糊', '樱桃红色皮肤'], exams: ['碳氧血红蛋白', '血气分析', '心电图'], treatment: '综合治疗', complexity: 4, icon: 'BatteryWarning', description: 'CO与血红蛋白结合致全身组织缺氧' },
  { id: 99, name: '热射病', enName: 'Heat Stroke', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['高热', '无汗', '意识障碍', '抽搐', '多器官损伤'], exams: ['核心体温', '血气分析', '凝血功能', '肝肾功能'], treatment: '综合治疗', complexity: 5, icon: 'Thermometer', description: '体温调节失衡致核心温度超过40度' },
  { id: 100, name: '低血糖昏迷', enName: 'Hypoglycemic Coma', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['意识丧失', '对刺激无反应', '瞳孔异常', '生命体征不稳'], exams: ['头颅CT', '血糖', '血气分析', '毒物筛查'], treatment: '综合治疗', complexity: 4, icon: 'AlertCircle', description: '血糖过低致大脑能量供应中断昏迷' },
  { id: 101, name: '癫痫持续状态', enName: 'Status Epilepticus', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['持续抽搐', '意识丧失', '高热', '酸中毒', '横纹肌溶解'], exams: ['脑电图', '血气分析', '电解质', '头颅CT'], treatment: '综合治疗', complexity: 5, icon: 'Zap', description: '癫痫发作持续超5分钟或反复发作间期无意识' },
  { id: 102, name: '呼吸衰竭', enName: 'Respiratory Failure', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['极度呼吸困难', '发绀', '意识改变', '血气异常', '辅助呼吸肌参与'], exams: ['血气分析', '胸片', '电解质', 'BNP'], treatment: '综合治疗', complexity: 5, icon: 'Wind', description: '肺通气和换气功能严重障碍致低氧血症' },
  { id: 103, name: '多器官功能衰竭', enName: 'Multiple Organ Failure', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['低血压', '少尿', '意识障碍', '呼吸困难', 'DIC', '乳酸酸中毒'], exams: ['血气分析', '凝血功能', '肝肾功能', '乳酸'], treatment: '综合治疗', complexity: 5, icon: 'AlertOctagon', description: '两个及以上器官序贯性功能衰竭' },
  { id: 104, name: '脓毒症休克', enName: 'Septic Shock', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['高热或低体温', '乳酸升高', '少尿', '意识改变', '毛细血管再充盈延迟'], exams: ['血培养', '乳酸', '血气分析', '凝血功能'], treatment: '综合治疗', complexity: 5, icon: 'Skull', description: '感染致分布性循环衰竭和组织低灌注' },
  { id: 105, name: '张力性气胸', enName: 'Tension Pneumothorax', dept: '急诊/ICU', deptId: 'emergency', symptoms: ['极度呼吸困难', '气管偏移', '颈静脉怒张', '低血压', '紫绀'], exams: ['胸片', '血气分析', '超声', '生命体征'], treatment: '综合治疗', complexity: 5, icon: 'AlertTriangle', description: '胸腔压力持续升高致呼吸循环衰竭' },

]

/* ------------------------------------------------------------------ */
/*  Department Color Mapping                                           */
/* ------------------------------------------------------------------ */

const deptColorMap: Record<string, { bg: string; text: string; border: string; iconBg: string }> = {
  surgery:     { bg: 'rgba(217,79,79,0.10)',  text: '#D94F4F',  border: 'rgba(217,79,79,0.25)',  iconBg: 'rgba(217,79,79,0.12)' },
  internal:    { bg: 'rgba(74,144,164,0.10)', text: '#4A90A4',  border: 'rgba(74,144,164,0.25)', iconBg: 'rgba(74,144,164,0.12)' },
  orthopedics: { bg: 'rgba(232,168,56,0.10)',  text: '#E8A838',  border: 'rgba(232,168,56,0.25)',  iconBg: 'rgba(232,168,56,0.12)' },
  cardiology:  { bg: 'rgba(201,60,80,0.10)',   text: '#C93C50',  border: 'rgba(201,60,80,0.25)',   iconBg: 'rgba(201,60,80,0.12)' },
  neurology:   { bg: 'rgba(107,91,149,0.10)',  text: '#6B5B95',  border: 'rgba(107,91,149,0.25)',  iconBg: 'rgba(107,91,149,0.12)' },
  infectious:  { bg: 'rgba(76,175,80,0.10)',   text: '#4CAF50',  border: 'rgba(76,175,80,0.25)',   iconBg: 'rgba(76,175,80,0.12)' },
  traumatology:{ bg: 'rgba(230,100,50,0.10)',  text: '#E66432',  border: 'rgba(230,100,50,0.25)',  iconBg: 'rgba(230,100,50,0.12)' },
  emergency:   { bg: 'rgba(180,50,50,0.10)',   text: '#B43232',  border: 'rgba(180,50,50,0.25)',   iconBg: 'rgba(180,50,50,0.12)' },
}

function getDeptColors(deptId: string) {
  return deptColorMap[deptId] ?? { bg: 'rgba(74,126,187,0.10)', text: 'var(--clinical-blue)', border: 'rgba(74,126,187,0.25)', iconBg: 'rgba(74,126,187,0.12)' }
}

function getTreatmentColor(treatment: string): string {
  if (treatment.includes('手术')) return 'var(--ekg-crimson)'
  if (treatment.includes('药物')) return 'var(--clinical-blue)'
  if (treatment.includes('综合')) return 'var(--amber-warning)'
  return '#6B5B95'
}

function getTreatmentBg(treatment: string): string {
  if (treatment.includes('手术')) return 'rgba(217,79,79,0.10)'
  if (treatment.includes('药物')) return 'rgba(74,126,187,0.10)'
  if (treatment.includes('综合')) return 'rgba(232,168,56,0.10)'
  return 'rgba(107,91,149,0.10)'
}

/* ------------------------------------------------------------------ */
/*  Filter Tabs                                                        */
/* ------------------------------------------------------------------ */

interface FilterTab {
  label: string
  value: string
}

const filterTabs: FilterTab[] = [
  { label: '全部', value: 'all' },
  { label: '内科', value: 'internal' },
  { label: '普通外科', value: 'surgery' },
  { label: '骨科', value: 'orthopedics' },
  { label: '心脏科', value: 'cardiology' },
  { label: '神经内科', value: 'neurology' },
  { label: '传染科', value: 'infectious' },
  { label: '创伤科', value: 'traumatology' },
  { label: '急诊/ICU', value: 'emergency' },
]

/* ------------------------------------------------------------------ */
/*  Pagination Helper                                                  */
/* ------------------------------------------------------------------ */

const ITEMS_PER_PAGE = 12

function getPageNumbers(currentPage: number, totalPages: number): (number | string)[] {
  const pages: (number | string)[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
    return pages
  }
  pages.push(1)
  if (currentPage <= 3) {
    pages.push(2, 3, 4, 5)
    pages.push('...')
    pages.push(totalPages)
  } else if (currentPage >= totalPages - 2) {
    pages.push('...')
    pages.push(totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1)
    pages.push(totalPages)
  } else {
    pages.push('...')
    pages.push(currentPage - 1, currentPage, currentPage + 1)
    pages.push('...')
    pages.push(totalPages)
  }
  return pages
}

/* ------------------------------------------------------------------ */
/*  Complexity Stars                                                   */
/* ------------------------------------------------------------------ */

function ComplexityStars({ level }: { level: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={12}
          fill={i < level ? 'var(--amber-warning)' : 'none'}
          stroke={i < level ? 'var(--amber-warning)' : 'var(--border-subtle)'}
          strokeWidth={1.5}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Pagination Component                                               */
/* ------------------------------------------------------------------ */

function Pagination({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: {
  currentPage: number
  totalPages: number
  totalItems: number
  onPageChange: (page: number) => void
}) {
  const pageNumbers = useMemo(
    () => getPageNumbers(currentPage, totalPages),
    [currentPage, totalPages]
  )

  if (totalPages <= 1) return null

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        marginTop: '28px',
        paddingTop: '20px',
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {/* Previous */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
            backgroundColor: currentPage === 1 ? 'var(--bg-sidebar)' : 'var(--bg-panel)',
            color: currentPage === 1 ? 'var(--text-secondary)' : 'var(--deep-blue)',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.2s ease, border-color 0.2s ease',
            opacity: currentPage === 1 ? 0.5 : 1,
          }}
        >
          <ChevronLeft size={16} />
        </button>

        {/* Page Numbers */}
        {pageNumbers.map((page, idx) =>
          typeof page === 'string' ? (
            <span
              key={`ellipsis-${idx}`}
              style={{
                padding: '0 4px',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                fontFamily: "'Lato', sans-serif",
                userSelect: 'none',
              }}
            >
              {page}
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              style={{
                minWidth: '36px',
                height: '36px',
                padding: '0 10px',
                borderRadius: '8px',
                border:
                  page === currentPage
                    ? '1px solid var(--clinical-blue)'
                    : '1px solid var(--border-subtle)',
                backgroundColor:
                  page === currentPage ? 'var(--clinical-blue)' : 'var(--bg-panel)',
                color: page === currentPage ? '#fff' : 'var(--deep-blue)',
                fontSize: '13px',
                fontWeight: page === currentPage ? 700 : 500,
                fontFamily: "'Rubik', sans-serif",
                cursor: 'pointer',
                transition: 'background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease',
              }}
            >
              {page}
            </button>
          )
        )}

        {/* Next */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
            backgroundColor:
              currentPage === totalPages ? 'var(--bg-sidebar)' : 'var(--bg-panel)',
            color:
              currentPage === totalPages ? 'var(--text-secondary)' : 'var(--deep-blue)',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.2s ease, border-color 0.2s ease',
            opacity: currentPage === totalPages ? 0.5 : 1,
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Page Info */}
      <p
        style={{
          fontSize: '13px',
          color: 'var(--text-secondary)',
          fontFamily: "'Lato', sans-serif",
          margin: 0,
        }}
      >
        第 <strong style={{ color: 'var(--deep-blue)' }}>{currentPage}</strong> /{' '}
        {totalPages} 页，共 {totalItems} 种疾病
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Disease Card                                                       */
/* ------------------------------------------------------------------ */

function DiseaseCard({ disease }: { disease: Disease }) {
  const colors = getDeptColors(disease.deptId)
  const IconComp = getIconComponent(disease.icon)

  return (
    <div
      className="disease-card"
      style={{
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        overflow: 'hidden',
        transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease',
        willChange: 'transform',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.transform = 'translateY(-2px)'
        el.style.boxShadow = '0 12px 32px rgba(30,42,58,0.12)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.transform = 'translateY(0)'
        el.style.boxShadow = 'none'
      }}
    >
      {/* Top border accent */}
      <div style={{ height: '3px', backgroundColor: colors.text, width: '100%' }} />

      <div style={{ padding: '16px' }}>
        {/* Header row: icon + name + tags */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
          {/* Icon circle */}
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: colors.iconBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IconComp size={22} color={colors.text} strokeWidth={1.8} />
          </div>

          {/* Name + tags */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px', flexWrap: 'wrap' }}>
              <h3
                style={{
                  fontFamily: "'Rubik', system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: '15px',
                  color: 'var(--deep-blue)',
                  margin: 0,
                  lineHeight: 1.3,
                }}
              >
                {disease.name}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                <span
                  style={{
                    backgroundColor: colors.bg,
                    color: colors.text,
                    fontSize: '10px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontFamily: "'Lato', sans-serif",
                    whiteSpace: 'nowrap',
                    wordBreak: 'keep-all',
                  }}
                >
                  {disease.dept}
                </span>
                {disease.dlc && (
                  <span
                    style={{
                      backgroundColor: 'rgba(232,168,56,0.12)',
                      color: 'var(--amber-warning)',
                      fontSize: '10px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.8px',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontFamily: "'Lato', sans-serif",
                      whiteSpace: 'nowrap',
                      wordBreak: 'keep-all',
                    }}
                  >
                    DLC
                  </span>
                )}
              </div>
            </div>
            <span
              style={{
                fontSize: '11px',
                color: 'var(--text-secondary)',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              {disease.enName}
            </span>
          </div>
        </div>

        {/* Description */}
        <p
          style={{
            fontSize: '12px',
            color: 'var(--text-secondary)',
            fontFamily: "'Lato', sans-serif",
            lineHeight: 1.5,
            margin: '0 0 12px 0',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          {disease.description}
        </p>

        {/* Complexity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              whiteSpace: 'nowrap',
            }}
          >
            复杂度
          </span>
          <ComplexityStars level={disease.complexity} />
        </div>

        {/* Symptoms */}
        <div style={{ marginBottom: '10px' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              display: 'block',
              marginBottom: '5px',
            }}
          >
            常见症状
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {disease.symptoms.map((symptom) => (
              <span
                key={symptom}
                style={{
                  backgroundColor: 'var(--bg-sidebar)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '6px',
                  padding: '2px 8px',
                  fontSize: '11px',
                  color: 'var(--text-primary)',
                  fontFamily: "'Lato', sans-serif",
                  whiteSpace: 'nowrap',
                  wordBreak: 'keep-all',
                }}
              >
                {symptom}
              </span>
            ))}
          </div>
        </div>

        {/* Required Examinations */}
        <div style={{ marginBottom: '10px' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              display: 'block',
              marginBottom: '5px',
            }}
          >
            所需检查
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {disease.exams.map((exam) => (
              <span
                key={exam}
                style={{
                  backgroundColor: 'rgba(74,126,187,0.06)',
                  border: '1px solid rgba(74,126,187,0.18)',
                  borderRadius: '6px',
                  padding: '2px 8px',
                  fontSize: '11px',
                  color: 'var(--clinical-blue)',
                  fontFamily: "'Lato', sans-serif",
                  whiteSpace: 'nowrap',
                  wordBreak: 'keep-all',
                }}
              >
                {exam}
              </span>
            ))}
          </div>
        </div>

        {/* Treatment Type */}
        <div>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              display: 'block',
              marginBottom: '5px',
            }}
          >
            治疗方式
          </span>
          <span
            style={{
              backgroundColor: getTreatmentBg(disease.treatment),
              color: getTreatmentColor(disease.treatment),
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              padding: '3px 12px',
              borderRadius: '12px',
              fontFamily: "'Lato', sans-serif",
              display: 'inline-block',
              whiteSpace: 'nowrap',
              wordBreak: 'keep-all',
            }}
          >
            {disease.treatment}
          </span>
        </div>
      </div>
    </div>
  )
}


/* ------------------------------------------------------------------ */
/*  Main Page Component                                                */
/* ------------------------------------------------------------------ */

export default function Diseases() {
  const [search, setSearch] = useState('')
  const [activeDept, setActiveDept] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const containerRef = useRef<HTMLDivElement>(null)

  /* Real-time filtering */
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return diseases.filter((d) => {
      const matchesDept = activeDept === 'all' || d.deptId === activeDept
      const matchesSearch =
        !term ||
        d.name.toLowerCase().includes(term) ||
        d.enName.toLowerCase().includes(term) ||
        d.dept.toLowerCase().includes(term) ||
        d.symptoms.some((s) => s.toLowerCase().includes(term)) ||
        d.exams.some((e) => e.toLowerCase().includes(term)) ||
        d.treatment.toLowerCase().includes(term) ||
        d.description.toLowerCase().includes(term)
      return matchesDept && matchesSearch
    })
  }, [search, activeDept])

  /* Reset to page 1 when filter/search changes */
  useEffect(() => {
    setCurrentPage(1)
  }, [search, activeDept])

  /* Pagination */
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE)),
    [filtered.length]
  )

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    return filtered.slice(start, start + ITEMS_PER_PAGE)
  }, [filtered, currentPage])

  /* Scroll to top of grid on page change */
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
    const gridEl = document.querySelector('.diseases-grid')
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  /* Dept tab change handler (resets page via useEffect) */
  const handleDeptChange = (value: string) => {
    setActiveDept(value)
  }

  /* Search handler (resets page via useEffect) */
  const handleSearchChange = (value: string) => {
    setSearch(value)
  }

  /* Stats */
  const totalCount = diseases.length
  const surgeryCount = diseases.filter((d) => d.deptId === 'surgery').length
  const internalCount = diseases.filter((d) => d.deptId === 'internal').length
  const orthopedicsCount = diseases.filter((d) => d.deptId === 'orthopedics').length
  const cardiologyCount = diseases.filter((d) => d.deptId === 'cardiology').length
  const neurologyCount = diseases.filter((d) => d.deptId === 'neurology').length
  const infectiousCount = diseases.filter((d) => d.deptId === 'infectious').length
  const traumatologyCount = diseases.filter((d) => d.deptId === 'traumatology').length
  const emergencyCount = diseases.filter((d) => d.deptId === 'emergency').length
  const dlcCount = diseases.filter((d) => d.dlc).length

  /* GSAP animations */
  useGSAP(
    () => {
      /* Header */
      gsap.from('.diseases-header', {
        y: 24,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      })

      /* Stat cards */
      gsap.from('.stat-card', {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.04,
        ease: 'power2.out',
        delay: 0.15,
      })

      /* Search bar */
      gsap.from('.diseases-search', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        delay: 0.25,
        ease: 'power2.out',
      })

      /* Filter tabs */
      gsap.from('.diseases-filter-tab', {
        y: 8,
        opacity: 0,
        duration: 0.4,
        stagger: 0.03,
        ease: 'power2.out',
        delay: 0.35,
      })

      /* Disease cards */
      gsap.from('.diseases-grid .disease-card', {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.diseases-grid',
          start: 'top 85%',
        },
      })
    },
    { scope: containerRef, dependencies: [activeDept, currentPage] }
  )

  return (
    <Layout>
      <div
        ref={containerRef}
        style={{ padding: '40px 32px', maxWidth: '1280px', margin: '0 auto' }}
      >
        {/* Page Header */}
        <div className="diseases-header" style={{ marginBottom: '28px' }}>
          <h1
            style={{
              fontFamily: "'Rubik', system-ui, sans-serif",
              fontWeight: 500,
              fontSize: '42px',
              color: 'var(--deep-blue)',
              marginBottom: '8px',
              letterSpacing: '-0.5px',
              lineHeight: 1.2,
            }}
          >
            疾病百科
          </h1>
          <p
            style={{
              fontSize: '15px',
              color: 'var(--text-secondary)',
              maxWidth: '640px',
              fontFamily: "'Lato', sans-serif",
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            {totalCount}+种真实疾病的完整数据 — 症状、诊断检查与治疗方案
          </p>
          <p
            style={{
              fontSize: '12px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              marginTop: '6px',
              opacity: 0.7,
            }}
          >
            数据更新于 2025年6月（Patch 43）
          </p>
        </div>

        {/* Stats Overview */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: '10px',
            marginBottom: '24px',
          }}
        >
          {[
            { label: '全部', count: totalCount, color: 'var(--clinical-blue)' },
            { label: '内科', count: internalCount, color: '#4A90A4' },
            { label: '普通外科', count: surgeryCount, color: '#D94F4F' },
            { label: '骨科', count: orthopedicsCount, color: '#E8A838' },
            { label: '心脏科', count: cardiologyCount, color: '#C93C50' },
            { label: '神经内科', count: neurologyCount, color: '#6B5B95' },
            { label: '传染科', count: infectiousCount, color: '#4CAF50' },
            { label: '创伤科', count: traumatologyCount, color: '#E66432' },
            { label: '急诊/ICU', count: emergencyCount, color: '#B43232' },
            { label: 'DLC', count: dlcCount, color: 'var(--amber-warning)' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="stat-card"
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '10px 12px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: '20px',
                  fontWeight: 600,
                  color: stat.color,
                  fontFamily: "'Rubik', sans-serif",
                  lineHeight: 1.2,
                }}
              >
                {stat.count}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  fontFamily: "'Lato', sans-serif",
                  marginTop: '2px',
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Search Bar */}
        <div className="diseases-search" style={{ marginBottom: '20px' }}>
          <div style={{ position: 'relative', maxWidth: '520px' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="搜索疾病名称、症状、检查或治疗方式..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{
                width: '100%',
                height: '44px',
                paddingLeft: '40px',
                paddingRight: '16px',
                borderRadius: '22px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--text-primary)',
                fontSize: '14px',
                fontFamily: "'Lato', sans-serif",
                outline: 'none',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--clinical-blue)'
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(74,126,187,0.15)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-subtle)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            />
          </div>
          {search.trim() && (
            <p
              style={{
                fontSize: '13px',
                color: 'var(--text-secondary)',
                fontFamily: "'Lato', sans-serif",
                marginTop: '8px',
                marginLeft: '4px',
              }}
            >
              找到 <strong style={{ color: 'var(--clinical-blue)' }}>{filtered.length}</strong> 个匹配结果
            </p>
          )}
        </div>

        {/* Department Filter Tabs */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '24px',
          }}
        >
          {filterTabs.map((tab) => {
            const isActive = activeDept === tab.value
            const isDlcTab = tab.value === 'infectious' || tab.value === 'traumatology'
            return (
              <button
                key={tab.value}
                className="diseases-filter-tab"
                onClick={() => handleDeptChange(tab.value)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  border: isActive ? '1px solid var(--clinical-blue)' : '1px solid var(--border-subtle)',
                  backgroundColor: isActive ? 'var(--clinical-blue)' : 'var(--bg-panel)',
                  color: isActive ? '#fff' : 'var(--deep-blue)',
                  fontSize: '13px',
                  fontWeight: 600,
                  fontFamily: "'Lato', sans-serif",
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.label}
                {isDlcTab && (
                  <span style={{ opacity: 0.6, marginLeft: '4px', fontSize: '10px' }}>(DLC)</span>
                )}
              </button>
            )
          })}
        </div>

        {/* Filtered count info */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <p
            style={{
              fontSize: '13px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              margin: 0,
            }}
          >
            当前展示 <strong style={{ color: 'var(--deep-blue)' }}>{paginatedData.length}</strong> 种疾病
            {activeDept !== 'all' && (
              <span>
                {' · 科室: '}
                <span style={{ color: getDeptColors(activeDept).text }}>
                  {filterTabs.find((t) => t.value === activeDept)?.label}
                </span>
              </span>
            )}
            {totalPages > 1 && (
              <span>
                {' · 第 '}
                <strong style={{ color: 'var(--deep-blue)' }}>{currentPage}</strong>
                {' / '}{totalPages} 页
              </span>
            )}
          </p>
        </div>

        {/* Disease Cards Grid */}
        {paginatedData.length > 0 ? (
          <div
            className="diseases-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: '16px',
            }}
          >
            {paginatedData.map((disease) => (
              <DiseaseCard key={disease.id} disease={disease} />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              backgroundColor: 'var(--bg-panel)',
              borderRadius: '12px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <p style={{ fontSize: '16px', marginBottom: '8px', fontWeight: 500, color: 'var(--deep-blue)' }}>
              未找到匹配的疾病
            </p>
            <p style={{ fontSize: '14px' }}>
              尝试其他关键词或切换科室筛选
            </p>
          </div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={handlePageChange}
        />

        {/* Bottom Stats & Data Source */}
        <div
          style={{
            marginTop: '40px',
            paddingTop: '24px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <p
            style={{
              fontSize: '13px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              margin: 0,
            }}
          >
            共展示 <strong style={{ color: 'var(--deep-blue)' }}>{filtered.length}</strong> 种疾病
            {activeDept !== 'all' &&
              ` · 科室: ${filterTabs.find((t) => t.value === activeDept)?.label}`}
            {totalPages > 1 && ` · 第 ${currentPage} / ${totalPages} 页`}
          </p>
          <p
            style={{
              fontSize: '12px',
              color: 'var(--text-secondary)',
              fontFamily: "'Lato', sans-serif",
              margin: 0,
              opacity: 0.7,
            }}
          >
            数据基于游戏 Patch 43 (2025年6月更新)
          </p>
        </div>
      </div>
    </Layout>
  )
}
