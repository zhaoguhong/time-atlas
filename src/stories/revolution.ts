/** Editorial selections from the museum chronology, arranged on a Gregorian calendar.
 * A city represents the place of the report or the provincial seat, never a territorial claim. */
export const cities = {
  武汉: [114.3, 30.56],
  北京: [116.4, 39.9],
  长沙: [112.98, 28.2],
  西安: [108.94, 34.26],
  九江: [116, 29.7],
  太原: [112.55, 37.87],
  昆明: [102.71, 25.04],
  南昌: [115.86, 28.68],
  贵阳: [106.71, 26.58],
  上海: [121.47, 31.23],
  杭州: [120.16, 30.25],
  苏州: [120.62, 31.3],
  桂林: [110.29, 25.27],
  安庆: [117.06, 30.52],
  广州: [113.27, 23.13],
  福州: [119.3, 26.08],
  济南: [117.02, 36.67],
  重庆: [106.55, 29.56],
  成都: [104.06, 30.66],
  南京: [118.79, 32.06],
  镇江: [119.45, 32.2],
} as const
export type City = keyof typeof cities
export const threads = ['全部', '各地响应', '战场', '清廷', '议和与组阁']
type Notice = [date: number, city: City, thread: 1 | 2 | 3 | 4, text: string]
const ledger: Notice[] = [
  [1010, '武汉', 2, '武昌新军夜间起事。经过一夜战斗，起义军占领武昌。'],
  [1011, '武汉', 1, '湖北军政府成立。晚间，汉阳和汉口的驻军也发动起义。'],
  [1012, '北京', 3, '清廷下令调水陆两军前往湖北。'],
  [1014, '北京', 3, '清廷起用袁世凯，任命他为湖广总督。'],
  [1018, '武汉', 2, '民军进攻汉口刘家庙，阳夏战争开始。'],
  [1022, '长沙', 1, '长沙起义，湖南军政府成立，焦达峰任都督。'],
  [1022, '西安', 1, '西安新军发动起义。'],
  [1023, '九江', 1, '九江起义，次日成立军政分府。'],
  [1027, '西安', 1, '秦陇复汉军政府成立。'],
  [1027, '北京', 3, '清廷召回荫昌，任命袁世凯为钦差大臣。'],
  [1028, '武汉', 2, '黄兴等由上海乘船抵达武昌。黄兴随后到汉口前线督战。'],
  [1029, '太原', 1, '太原起义，山西军政府成立。'],
  [1030, '北京', 3, '载沣以宣统帝名义下诏，开放党禁。'],
  [1030, '昆明', 1, '昆明新军发动重九起义。'],
  [1031, '南昌', 1, '南昌起义。'],
  [1031, '长沙', 1, '长沙发生兵变，焦达峰、陈作新被杀，谭延闿继任都督。'],
  [1101, '武汉', 2, '清军攻占汉口，民军退守汉阳和武昌。'],
  [1101, '北京', 3, '皇族内阁辞职，清廷任命袁世凯为内阁总理大臣。'],
  [1101, '南昌', 1, '江西军政府成立。'],
  [1103, '武汉', 2, '黎元洪任命黄兴为战时总司令。黄兴等前往汉阳设立司令部。'],
  [1103, '贵阳', 1, '贵阳起义，次日军政府成立。'],
  [1103, '昆明', 1, '云南军政府成立，蔡锷任都督。'],
  [1103, '上海', 1, '陈其美、李燮和等发动上海起义。'],
  [1104, '杭州', 1, '杭州起义。'],
  [1105, '苏州', 1, '江苏都督府成立，原巡抚程德全改任都督。'],
  [1106, '上海', 1, '沪军都督府成立，陈其美任都督。'],
  [1107, '杭州', 1, '浙江军政府成立，汤寿潜任都督。'],
  [1107, '桂林', 1, '广西宣布独立，巡抚沈秉堃出任都督。'],
  [1108, '安庆', 1, '安徽宣布独立，成立军政府。'],
  [1109, '广州', 1, '广东宣布独立，成立军政府。'],
  [1109, '福州', 1, '福州起义。'],
  [1109, '武汉', 4, '黎元洪电请各省派代表来武昌，商议组织临时政府。'],
  [1111, '福州', 1, '原督署改为福建都督府。'],
  [1112, '镇江', 1, '镜清、保民等军舰在镇江起义。'],
  [1113, '北京', 3, '袁世凯在北京就任内阁总理大臣。'],
  [1113, '济南', 1, '山东宣布独立，巡抚孙宝琦出任都督。'],
  [1115, '上海', 4, '各地代表在上海组织各省都督府代表联合会。'],
  [1116, '武汉', 2, '黄兴率军从汉阳反攻汉口，次日败退。'],
  [1122, '重庆', 1, '重庆宣布独立，蜀军政府成立。'],
  [1124, '南京', 2, '江浙联军进攻南京。'],
  [1124, '济南', 1, '孙宝琦宣布取消山东独立。'],
  [1127, '成都', 1, '四川宣布地方自治，成立大汉四川军政府。'],
  [1127, '武汉', 2, '黎元洪通电各地，报告汉阳失守并请求增援。'],
  [1128, '武汉', 4, '各省代表在汉口开会，议定临时政府成立前由鄂军政府代行职权。'],
  [1201, '武汉', 4, '鄂军政府与袁世凯签订停战协议。'],
  [1202, '南京', 2, '江浙联军攻克南京。'],
  [1203, '南京', 4, '各省代表议定在南京设立临时政府。'],
  [1204, '上海', 4, '留在上海的代表另开大会，推举黄兴为大元帅。'],
  [1205, '北京', 3, '清廷授权袁世凯议和。'],
  [1212, '南京', 4, '十四省代表在南京集会。'],
  [1218, '上海', 4, '南北代表在上海英租界开始和谈。'],
  [1225, '上海', 4, '孙中山回到上海。'],
  [1229, '南京', 4, '各省代表选举孙中山为临时大总统。'],
  [1229, '上海', 4, '南北代表商定召开国民会议，表决国体。'],
  [101, '南京', 4, '1912年元旦，孙中山在南京就职。'],
  [103, '南京', 4, '南京临时政府正式成立。'],
  [120, '南京', 4, '临时政府向袁世凯提出清帝退位后的优待条件。'],
  [126, '武汉', 2, '段祺瑞等湖北前线的北洋将领联名电奏清廷，要求实行共和。'],
  [128, '南京', 4, '临时参议院成立。'],
  [212, '北京', 3, '清廷发布退位诏书。'],
]

const dayMs = 86400000
const start = Date.UTC(1911, 9, 10)
function fromDate(code: number) {
  return (
    (Date.UTC(code < 300 ? 1912 : 1911, Math.floor(code / 100) - 1, code % 100) - start) / dayMs
  )
}
export function stamp(day: number) {
  const d = new Date(start + day * dayMs)
  return d.getUTCFullYear() + '年' + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日'
}
export const notices = ledger.map(([date, city, thread, text]) => ({
  day: fromDate(date),
  city,
  thread,
  text,
}))
export const milestones = [0, 1, fromDate(1022), fromDate(1127), fromDate(1229), fromDate(212)]
const sequences = [
  [],
  [1010, 1011, 1012, 1018],
  [1022, 1023, 1027, 1029, 1031],
  [1101, 1103, 1105, 1113, 1124, 1127],
  [1202, 1203, 1218, 1229],
  [101, 120, 126, 128, 212],
]
export function datesForPlayback(scene: number, thread: number) {
  if (!thread) return sequences[scene].map(fromDate)
  return [
    ...new Set(
      notices.filter((n) => sceneAt(n.day) === scene && n.thread === thread).map((n) => n.day),
    ),
  ]
}
export function sceneAt(day: number) {
  if (day < fromDate(1022)) return 1
  if (day < fromDate(1101)) return 2
  if (day < fromDate(1201)) return 3
  if (day < fromDate(101)) return 4
  return 5
}

export function digest(day: number, thread: number, city?: string | null) {
  const matching = notices.filter((note) => !thread || note.thread === thread)
  const toDate = matching.filter((n) => n.day <= day)
  const locations = new Map<City, (typeof notices)[number]>()
  for (const note of toDate) locations.set(note.city, note)
  const selection = city && locations.has(city as City) ? (city as City) : null
  const latest = selection ? locations.get(selection) : toDate[toDate.length - 1]
  const featured = latest
    ? toDate.filter((n) => (selection ? n.city === selection : n.day === latest.day))
    : []
  return {
    locations,
    selection,
    featured,
    latest,
    prior: matching.filter((n) => n.day < day).pop()?.day,
    after: matching.find((n) => n.day > day)?.day,
  }
}
