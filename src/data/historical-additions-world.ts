import type { HistoryEvent, Source } from '../types'
import { makePeople } from './expansion-kit'

const chronicle = (note: string): Source => ({
  title: '耶鲁大学阿瓦隆项目 · 《盎格鲁－撒克逊编年史》11世纪英译',
  url: 'https://avalon.law.yale.edu/medieval/ang11.asp',
  note,
})
export const durhamBishops = {
  title: '达勒姆世界遗产地 · Early Bishops',
  url: 'https://www.durhamworldheritagesite.com/learn/history/prince-bishops/early-bishops',
  note: 'Bishop Walcher 和 Walcher as a Leader 两节，记取得伯爵权力、利古尔夫被杀和国王出兵。',
}
export const gateshead = {
  title: '泰恩与威尔历史城镇调查 · Gateshead',
  url: 'https://www.newcastle.gov.uk/sites/default/files/2018-12/Gateshead%20reduced.pdf',
  note: 'PDF第13、21、35页。中世纪文献记盖茨黑德教堂外，今圣玛丽教堂是否位于同一旧址尚待考证。',
}

export const odoBiography = {
  title: '英国《国家传记辞典》初版第41卷 · Odo (d.1097)',
  url: 'https://en.wikisource.org/wiki/Dictionary_of_National_Biography%2C_1885-1900/Odo_%28d.1097%29',
  note: 'C. L. Kingsford 撰，见黑斯廷斯、1080年北征、怀特岛被捕与鲁昂监禁各段。',
}

export const viLongAnnal = {
  title: '《越史略》卷中 · 仁宗',
  url: 'https://zh.wikisource.org/wiki/越史略/卷中',
  note: '壬戌英武昭胜七年春二月条，见“降欽聖公主於渭龍州牧何彛慶”。',
}
export const daiViet = {
  title: '《大越史记全书》越南文译本 · 李仁宗纪',
  url: 'https://medialib.qlgd.edu.vn/Uploads/THU_VIEN/shn/1/1213/UserFiles/Dai-Viet-Su-Ky-Toan-Thu---nhieu-tac-gia-53877159-cc78-40e2-8157-c64e7f4e90a7.pdf',
  note: 'PDF 第266页，Nhâm Tuất [1082] 条记春季联姻，旁注宋元丰五年。',
}
const chiemHoa = {
  title: '占化地方政府 · Đán Hán 山下的岱族村落',
  url: 'https://chiemhoa.gov.vn/tin-tuc-su-kien/xa-hoi/lang-tay-duoi-chan-nui-dan-han-8709.html',
  note: 'Giữ gìn bảo vật Quốc gia 一节以占化一带说明渭龙州方位。报道将婚事写作1083年，与两部史书有别。',
}
export const ramonBerenguer = {
  title: '《加泰罗尼亚大百科全书》 · Ramon Berenguer II de Barcelona',
  url: 'https://www.enciclopedia.cat/gran-enciclopedia-catalana/ramon-berenguer-ii-de-barcelona',
  note: '人物纪年及父亲遗嘱、共治与分权约定各段。',
}
export const berenguerRamon = {
  title: '《加泰罗尼亚大百科全书》 · Berenguer Ramon II de Barcelona',
  url: 'https://www.enciclopedia.cat/gran-enciclopedia-catalana/berenguer-ramon-ii-de-barcelona',
  note: '1082年12月5日遇害、1085年与1086年两次集会、叔侄共同执政各段，末段讨论卒年异说。',
}

export const historicalWorldPeople = makePeople([
  {
    id: 'kham-thanh',
    name: '钦圣公主',
    aliases: ['欽聖公主', 'Khâm Thánh', 'Công chúa Khâm Thánh'],
    birth: null,
    death: null,
    role: '大越李朝公主',
    summary: '李仁宗在位时，钦圣公主与渭龙州的何彝庆成婚。',
    text: '钦圣是大越李朝公主，越南语称 Khâm Thánh。《越史略》在李仁宗英武昭胜七年（1082年）春二月记下她与何彝庆的婚事。《大越史记全书》也把这件事记在壬戌年春。两书都交代了夫家的州名，未写她何日启程、沿途经过哪里。',
    sources: [viLongAnnal, daiViet, chiemHoa],
  },
  {
    id: 'ha-di-khanh',
    name: '何彝庆',
    aliases: ['何彛慶', '何彝慶', 'Hà Di Khánh'],
    birth: null,
    death: null,
    role: '大越渭龙州牧',
    summary: '《越史略》称何彝庆为渭龙州牧，记他与李朝钦圣公主联姻。',
    text: '何彝庆的名字见于《越史略》李仁宗朝的记事。书中说钦圣公主嫁给他，在他的姓名前冠以“渭龙州牧”。越南文译本写作 Hà Di Khánh，渭龙州写作 Vị Long。今天越南宣光省占化一带仍有记述当地何氏家族的保宁崇福寺碑。',
    sources: [viLongAnnal, daiViet, chiemHoa],
  },
  {
    id: 'ramon-berenguer-ii',
    name: '拉蒙·贝伦格尔二世',
    aliases: ['Ramon Berenguer II', 'Ramón Berenguer II', 'Cap d’Estopes'],
    birth: 1053,
    death: 1082,
    role: '巴塞罗那伯爵',
    summary: '与兄弟贝伦格尔·拉蒙二世共治，1082年在瓜尔瓦一带遇害。',
    text: '1076年起，拉蒙·贝伦格尔二世与兄弟共同执掌巴塞罗那伯爵领。两人起初地位并不相当，拉蒙占了上风。几经交涉，他在主教等人面前承诺分权。1082年12月，拉蒙遇害，留下年幼的儿子。此子后来也做了伯爵，即拉蒙·贝伦格尔三世。',
    sources: [ramonBerenguer, berenguerRamon],
  },
  {
    id: 'berenguer-ramon-ii',
    name: '贝伦格尔·拉蒙二世',
    aliases: ['Berenguer Ramon II', 'Berenguer Ramón II'],
    birth: null,
    death: null,
    role: '巴塞罗那伯爵',
    summary: '共治的兄弟拉蒙遇害后，贝伦格尔独掌大权，后来又成了侄子的监护人。',
    text: '贝伦格尔·拉蒙二世约生于1053年。他和兄弟拉蒙·贝伦格尔二世都继承了伯爵头衔。拉蒙遇害后，有人指控贝伦格尔谋杀兄弟。围绕由谁监护拉蒙年幼的儿子，地方权贵意见不一。1086年，贝伦格尔取得监护权。几年后，叔侄开始一同处理政务。1097年以后，贝伦格尔的行踪难以追索，卒年也有不同说法。',
    sources: [berenguerRamon, ramonBerenguer],
  },
  {
    id: 'odo-bayeux',
    name: '巴约主教奥多',
    aliases: ['奥多', 'Odo of Bayeux', '肯特伯爵奥多'],
    birth: null,
    death: 1097,
    role: '巴约主教、肯特伯爵',
    summary: '征服者威廉的同母异父弟弟，参与诺曼征服，曾受命在英格兰掌权。',
    text: '奥多在诺曼底担任巴约主教，随威廉渡海参加黑斯廷斯之战。征服以后，他在英格兰又有了肯特伯爵的身份。威廉回到诺曼底时，奥多是留在英格兰掌权的人之一。1080年，达勒姆主教被杀，国王派他北上镇压。几年间，他从奉命出兵的重臣变成国王的囚徒，直到威廉临终前才获释。1097年，奥多在西西里的巴勒莫去世。',
    sources: [odoBiography, chronicle('1082年和1087年条，后者追述奥多掌权及被囚。')],
  },
  {
    id: 'william-conqueror',
    name: '征服者威廉',
    aliases: ['威廉一世', '诺曼底的威廉', 'William the Conqueror'],
    birth: null,
    death: 1087,
    role: '诺曼底公爵、英格兰国王',
    summary: '1066年渡海争夺英格兰王位，在黑斯廷斯取胜，同年加冕。',
    text: '威廉原是诺曼底公爵。1066年，他率军渡过海峡，在黑斯廷斯击败英王哈罗德，圣诞节加冕。此后，他要统治分处海峡两岸的领地。他回诺曼底时，兄弟巴约主教奥多在英格兰掌握重权。北方的达勒姆主教沃尔彻也从威廉手中买得诺森布里亚伯爵的权力。沃尔彻遇害后，威廉出兵镇压，后来他又下令拘禁奥多。威廉于1087年去世。',
    sources: [
      {
        title: '英国历史遗产委员会 · History of Battle Abbey and Battlefield',
        url: 'https://www.english-heritage.org.uk/visit/places/1066-battle-of-hastings-abbey-and-battlefield/history-and-stories/history/',
        note: '黑斯廷斯之战、1066年圣诞节加冕及1087年去世。',
      },
      chronicle('1066年、1082年及1087年对威廉统治的回顾，后者记奥多的权力。'),
      durhamBishops,
    ],
  },
  {
    id: 'walcher-durham',
    name: '沃尔彻',
    aliases: ['William Walcher', 'Walcher', '达勒姆主教沃尔彻'],
    birth: null,
    death: 1080,
    role: '达勒姆主教、诺森布里亚伯爵',
    summary: '1071年出任达勒姆主教，后来又取得诺森布里亚伯爵的权力。',
    text: '沃尔彻来自列日。担任达勒姆主教后，他又在1076年从威廉手中买得诺森布里亚伯爵的权力。当地的教会领袖由此还要负责一方的防务与秩序。苏格兰军队入侵后，他手下的人又发生内讧。与地方贵族关系密切的利古尔夫遇害，愤怒的人群转而向主教追责。1080年，沃尔彻在盖茨黑德遇害。',
    sources: [durhamBishops, gateshead, chronicle('1080年五月条，英译作 Walker。')],
  },
])

export const historicalAdditionsWorld: HistoryEvent[] = [
  {
    id: 'durham-walcher',
    year: 1080,
    dateLabel: '1080年5月',
    title: '达勒姆主教沃尔彻遇害',
    region: 'europe',
    category: '政治',
    themes: ['社会'],
    location: '盖茨黑德 · 英格兰北部',
    coordinates: [-1.6, 54.97],
    locationNote:
      '以泰恩河南岸的盖茨黑德为参照。记载中的教堂是否就在今圣玛丽教堂原址，尚不能确定。',
    importance: 3,
    people: ['walcher-durham', 'william-conqueror', 'odo-bayeux'],
    peopleNotes: {
      'walcher-durham': '沃尔彻兼任主教和伯爵，在盖茨黑德集会时遇害。',
      'william-conqueror': '威廉在事后派奥多率军北上。',
      'odo-bayeux': '奥多受命率军镇压，北方居民遭到劫掠。',
    },
    summary: '达勒姆主教兼诺森布里亚伯爵沃尔彻被杀，英王威廉派巴约主教奥多领兵镇压。',
    background:
      '沃尔彻从国王手中取得伯爵的权力，兼管地方政务。1079年苏格兰军队入侵，他没能阻止劫掠。',
    impact: '威廉派奥多北上报复，镇压波及大批当地居民。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '1080年5月，英格兰北部的诺森布里亚人在一次集会上杀死了达勒姆主教沃尔彻。与他一同丧生的还有不少随从。《盎格鲁－撒克逊编年史》把这件事记在达勒姆，达勒姆的西缅写得更具体，地点在泰恩河南岸盖茨黑德的一座教堂外。',
            '当地人为何把矛头指向一位主教？四年前，沃尔彻从英王威廉手中买得诺森布里亚伯爵的权力，地方防务也落到他肩上。苏格兰军队入侵，他没能阻止劫掠。接着，他的部下又起了内讧，与当地贵族交往密切的利古尔夫和家人被杀。居民起而反抗，沃尔彻也死于这场冲突。',
            '威廉派另一位主教领兵北上。巴约主教奥多同时也是肯特伯爵。他的军队沿途劫掠，连没有参与杀害沃尔彻的居民也遭了殃。',
          ],
        },
      ],
    },
    sources: [
      chronicle('1080年五月条，英译将沃尔彻写作 Walker。'),
      durhamBishops,
      gateshead,
      odoBiography,
    ],
  },
  {
    id: 'odo-imprisoned',
    year: 1082,
    dateLabel: '1082年（编年史系年）',
    dateNote: '《盎格鲁－撒克逊编年史》记在1082年。另有研究将被捕时间放在1082年末或1083年初。',
    title: '英王威廉拘禁巴约主教奥多',
    region: 'europe',
    category: '政治',
    location: '怀特岛 · 英格兰南岸外海',
    coordinates: [-1.3, 50.68],
    locationNote: '标记取怀特岛一带，具体拘捕地点未定。奥多被囚的鲁昂在海峡另一边。',
    importance: 3,
    people: ['william-conqueror', 'odo-bayeux'],
    peopleNotes: {
      'william-conqueror': '威廉下令拘禁曾替他在英格兰掌权的弟弟奥多。',
      'odo-bayeux': '奥多在怀特岛被捕，随后被囚于诺曼底的鲁昂。',
    },
    summary:
      '征服者威廉拘禁了自己的弟弟奥多。奥多身兼巴约主教与肯特伯爵，曾是国王在英格兰最倚重的人之一。',
    background: '威廉往返于海峡两岸，留在英格兰的奥多曾代他行使权力，1080年还奉命领军北上。',
    impact: '奥多失去了在英格兰主持政务的权力，被囚在鲁昂数年，威廉临终前才获释。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '《盎格鲁－撒克逊编年史》在1082年条下只用一句话记下国王拘捕奥多主教的事。到1087年回顾威廉的一生时，编年史作者才说起这位囚徒从前有多大的权力。威廉回诺曼底时，在英格兰几乎无人能与奥多相比。',
            '奥多的主教座在海峡南岸的巴约。他跟随威廉征服英格兰，又在北岸当上肯特伯爵。就在被捕前两年，达勒姆主教遇害，威廉还派他带兵去北方镇压。',
            '奥多在怀特岛被捕后，被押回诺曼底，关在鲁昂。威廉为什么要拘禁他？当年的编年史没有交代。有人说奥多想当教皇，甚至在罗马备下了房子。历史学者理查德·艾伦指出，写下这段故事时，离奥多被捕已经过去了将近四十年。威廉临终前，经人求情才同意释放弟弟。',
          ],
        },
      ],
    },
    sources: [
      chronicle('1082年条载拘捕，1087年条回顾国王在诺曼底时奥多在英格兰的权势。'),
      odoBiography,
      {
        title: 'Richard Allen · The Norman Episcopate, 989–1110',
        url: 'https://theses.gla.ac.uk/1218/1/2009allenphd%5Bedited%5D.pdf',
        note: '格拉斯哥大学博士论文，第149页（PDF 第165页），注195—203。被捕时间系于1082年末或1083年初，另辨谋求教皇之位的后出记述。',
      },
    ],
  },
  {
    id: 'vi-long-marriage',
    year: 1082,
    dateLabel: '1082年春（两部史书记载）',
    dateNote:
      '《越史略》记壬戌年春二月，《大越史记全书》也记在壬戌年春。占化一篇地方报道另作1083年。',
    title: '大越钦圣公主与渭龙州的何彝庆联姻',
    aliases: ['Khâm Thánh', 'Hà Di Khánh', 'Vị Long', '英武昭胜七年'],
    region: 'southeast-asia',
    category: '社会',
    themes: ['政治'],
    location: '渭龙州 · 今越南宣光省占化一带',
    coordinates: [105.27, 22.14],
    locationNote: '以今占化（Chiêm Hóa）一带指示何氏所在的渭龙州，婚礼地点及公主的行程未定。',
    importance: 3,
    people: ['kham-thanh', 'ha-di-khanh'],
    peopleNotes: {
      'kham-thanh': '钦圣公主是大越李朝的皇室成员，嫁给了何彝庆。',
      'ha-di-khanh': '何彝庆是公主的夫婿，两部史书都称他为渭龙州牧。',
    },
    summary: '大越李朝的钦圣公主嫁给何彝庆。两部史书都用“渭龙州牧”点明夫婿的身份。',
    background: '在大越北部，渭龙州的何氏家族掌管地方事务。',
    impact: '这门婚事把大越王室和渭龙州的何氏结为姻亲。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '宋神宗元丰五年（1082年），在南方的大越，李仁宗的年号是英武昭胜。《越史略》在这一年春二月记下一桩婚事，钦圣公主嫁给了渭龙州牧何彝庆。《大越史记全书》把这件事也记在壬戌年春，还在旁边标出了宋朝的年号。',
            '渭龙州在今天越南北部的宣光省一带。李朝王室由此同掌管当地事务的何氏结了亲。今天在占化的保宁崇福寺，还能见到一通记述何氏往事的石碑。',
          ],
        },
      ],
    },
    sources: [viLongAnnal, daiViet, chiemHoa],
  },
  {
    id: 'gualba-count',
    year: 1082,
    dateLabel: '1082年12月5日',
    title: '巴塞罗那伯爵拉蒙·贝伦格尔二世遇害',
    aliases: ['Ramon Berenguer II', 'Gualba', '瓜尔瓦'],
    region: 'europe',
    category: '政治',
    themes: ['社会'],
    location: '瓜尔瓦 · 今西班牙加泰罗尼亚',
    coordinates: [2.5, 41.73],
    locationNote: '以瓜尔瓦（Gualba）一带为参照，文献所记地名为 la Perxa de l’Astor。',
    importance: 3,
    people: ['ramon-berenguer-ii', 'berenguer-ramon-ii'],
    peopleNotes: {
      'ramon-berenguer-ii': '拉蒙是遇害的伯爵，身后留下年幼的儿子。',
      'berenguer-ramon-ii':
        '贝伦格尔在兄弟遇害后独掌大权，受到谋害兄弟的指控，后来取得侄子的监护权。',
    },
    summary:
      '共治巴塞罗那的两兄弟中，拉蒙遇害，贝伦格尔独揽大权。谁来监护拉蒙年幼的儿子，成了新的争端。',
    background: '父亲立下遗嘱，要两兄弟平等共治，两人曾多次商议怎样分配权力和财物。',
    impact: '贝伦格尔一度独自掌权。经过两次集会，地方权贵同意让他担任侄子的监护人。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '从1076年起，巴塞罗那有两位伯爵。兄弟俩的名字正好颠倒过来，一位叫拉蒙·贝伦格尔二世，另一位叫贝伦格尔·拉蒙二世。父亲的遗嘱要他们平等共治，怎么分却得一项项谈。单说船只，两人就约定，已有的船仍归双方共有，往后缴获的战利品各分一半。',
            '1082年12月5日，拉蒙在瓜尔瓦一带被随行的人杀害。有人怀疑贝伦格尔在背后指使，当时却拿不出证据。贝伦格尔独自掌权，拉蒙留下的幼子由谁照看，关系到孩子将来能否继承父亲的权力。',
            '1085年，地方权贵开会，决定把孩子托付给另一位伯爵。一年后，新的集会推翻了这个决定，选中的监护人恰是受到指控的叔父贝伦格尔。约定的监护期有十一年。没等期限届满，侄子就已和叔父一同处理政务。',
          ],
        },
      ],
    },
    sources: [ramonBerenguer, berenguerRamon],
  },
  {
    id: 'siam-bowring-treaty',
    year: 1855,
    dateLabel: '1855年4月18日',
    title: '暹罗与英国签订《包令条约》',
    aliases: ['鲍林条约', '英暹友好通商条约', 'Bowring Treaty'],
    region: 'southeast-asia',
    category: '交流',
    themes: ['经济贸易', '政治'],
    location: '曼谷 · 暹罗（今泰国）',
    coordinates: [100.5, 13.75],
    importance: 4,
    people: ['region-person-mongkut'],
    peopleNotes: {
      'region-person-mongkut':
        '蒙固即拉玛四世。他在位初年放宽贸易限制，暹罗政府随后与英国议定新约。',
    },
    summary: '暹罗准许英国商人直接同当地人交易，改变了进口征税办法，也接受了英国领事裁判权。',
    background:
      '蒙固即位后，暹罗政府已经降低进口税，放宽大米出口。英国又派包令到曼谷商议通商条件。',
    impact: '英国在暹罗对外贸易中的地位日益突出，法国、美国等国也接连取得相近的条约待遇。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '1855年4月18日，暹罗政府在曼谷与英国使节包令签订通商条约。过去，英国商船驶入暹罗港口，要按船的大小交税。新约改了计税的办法，一般进口货物按货值的百分之三纳税。除鸦片等另有规定的商品外，英国商人可以直接同暹罗百姓交易。',
            '暹罗王室原本靠垄断部分商品的买卖取得收入。国王蒙固即位后，政府开始放宽限制，准许大米出口。朝中有大臣认为，降低税率、放弃专卖虽会损失一笔收入，往来货物增多却能补回税收。',
            '条约还改变了谁有权审理案件。英国人在暹罗受英国领事管辖，暹罗官员的司法权受到限制。第二年，暹罗又同法国、美国订立了相似的条约。',
          ],
        },
      ],
    },
    sources: [
      {
        title: '泰国外交部 · Apichart Chinwanno, The Quest for Thai-US Alliance',
        url: 'https://image.mfa.go.th/mfa/0/4OJCTby7gE/The_Quest_for_Thai-US_Alliance_Apichart_Chinwanno.pdf',
        note: '见第58—61页及注26，蒙固初年的贸易政策、签约日期地点、关税与领事裁判条款、其他国家仿照订约。',
      },
    ],
    relatedEvents: [
      {
        id: 'humen-treaty',
        label: '清朝与英国商定五口通商章程',
        note: '对照英国在两次交涉中取得的通商、关税与司法待遇。',
      },
    ],
  },
  {
    id: 'cuban-independence-war',
    year: 1895,
    endYear: 1898,
    dateLabel: '1895—1898年',
    dateNote: '这里记述1895年2月起义至1898年西班牙放弃对古巴主权要求的这一轮独立战争。',
    title: '何塞·马蒂与古巴独立战争',
    aliases: ['古巴独立战争', '拜雷起义'],
    region: 'americas',
    category: '战争',
    themes: ['政治'],
    location: '拜雷及古巴各地',
    coordinates: [-76.34, 20.31],
    locationNote: '以1895年起义的代表地点拜雷为参照。起义时马蒂仍在海外。',
    importance: 4,
    people: ['region-person-marti'],
    peopleNotes: {
      'region-person-marti': '马蒂在海外组织古巴革命党，起义后返回古巴，1895年5月阵亡。',
    },
    summary: '古巴人再度起兵争取摆脱西班牙统治。马蒂回国参战后不久阵亡，独立战争又持续了三年。',
    background:
      '1868年开始的十年战争以和约收场，西班牙仍统治古巴。马蒂在美国组织古巴革命党，筹备新的起义。',
    impact: '古巴独立战争与1898年美西战争交织，西班牙在战后和约中放弃对古巴的主权要求。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '1895年2月24日，古巴东部拜雷的起义者号召民众起来反抗西班牙统治。这时，筹划起义的诗人何塞·马蒂还在海外。',
            '早在1868年，古巴人就曾起兵反抗西班牙。仗打了十年，停战后古巴仍是西班牙殖民地。1892年，马蒂在美国组织古巴革命党，争取古巴独立。拜雷起义后，他赶回岛上参加战斗，5月19日阵亡。',
            '此后三年，西班牙始终未能平息起义。1898年4月，美国国会要求西班牙放弃对古巴的控制，西班牙拒绝，两国随即交战。年底美西两国缔结《巴黎和约》，西班牙放弃了对古巴的主权要求。',
          ],
        },
      ],
    },
    sources: [
      {
        title: '美国国会图书馆 · World of 1898, Cuban Perspective',
        url: 'https://guides.loc.gov/world-of-1898/cuba',
        note: '见开篇关于十年战争、古巴革命党、拜雷起义及马蒂返国和阵亡的记载。',
      },
      {
        title: '美国公共广播电视公司 · Latino Americans, Cronología',
        url: 'https://www.pbs.org/latino-americans/es/timeline/index.html',
        note: '见1868、1892和1895年三条，早期起义、古巴革命党建党目的与马蒂组织起义。',
      },
      {
        title: '美国国务院历史办公室 · The Spanish-American War, 1898',
        url: 'https://history.state.gov/milestones/1866-1898/spanish-american-war',
        note: '见1895至1898年古巴独立斗争、美国国会决议和巴黎和约条款。',
      },
    ],
    relatedEvents: [
      {
        id: 'world-spanish-american-war',
        label: '1898年美西战争',
        note: '古巴的独立斗争怎样牵动美国与西班牙的关系，战争又如何波及菲律宾？',
      },
    ],
  },
  {
    id: 'mexico-plan-of-ayala',
    year: 1911,
    dateLabel: '1911年11月28日',
    title: '萨帕塔等人公布《阿亚拉计划》',
    aliases: ['阿亚拉纲领', 'Plan de Ayala'],
    region: 'americas',
    category: '社会',
    themes: ['政治'],
    location: '墨西哥普埃布拉州西南部',
    coordinates: [-98.76, 18.27],
    locationNote: '取墨西哥国家人类学与历史研究所所记的起草地阿约舒斯特拉（Ayoxuxtla）一带。',
    importance: 4,
    people: ['region-person-zapata'],
    peopleNotes: {
      'region-person-zapata': '萨帕塔参与拟订这份纲领，要求归还村社和个人被侵占的土地。',
    },
    summary:
      '墨西哥南部革命者提出，村民可凭契据收回被侵占的土地、林地和水源，另从大地主手中征收部分地产。',
    background:
      '在墨西哥南部，庄园占去了不少村社的田地。马德罗出任总统后，萨帕塔等人指责他没有兑现革命时的承诺。',
    impact: '普埃布拉、特拉斯卡拉、格雷罗等州的革命团体也接受了这份土地纲领。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '1911年11月，萨帕塔与乡村教师蒙塔尼奥等人在墨西哥普埃布拉州起草《阿亚拉计划》，指责新总统马德罗背弃了革命承诺。在南部的莫雷洛斯州，许多村社的土地已经落入庄园主手里。革命以后，地究竟该归谁？',
            '计划第六条主张，凡是庄园主和地方权势人物侵占的土地、林地与水源，村社或个人只要拿得出契据，就可以立即收回。',
            '只归还旧地，许多农民仍旧无地可种。第七条又提出，向垄断土地、林地与水源的大业主支付补偿，征收其中的三分之一。普埃布拉、格雷罗等州的革命团体也接受了这份纲领。萨帕塔派后来同其他派别谈判时，坚持要求对方逐条接受。',
          ],
        },
      ],
    },
    sources: [
      {
        title: '墨西哥国立自治大学法学研究所文库 · Plan de Ayala（原文）',
        url: 'https://archivos.juridicas.unam.mx/www/bjv/libros/12/5625/49.pdf',
        note: '见《墨西哥人民的权利》所收《阿亚拉计划》，第514—515页。第五条批评马德罗，第六条讲归还，第七条讲补偿与征收。',
      },
      {
        title: '墨西哥国家人类学与历史研究所 · Plan de Ayala, bandera del zapatismo',
        url: 'https://lugares.inah.gob.mx/es/pagina-de-elemento/2447',
        note: '见起草地点、参与人、公布日期及其在各州和革命派别间的传播与争议。',
      },
    ],
    relatedEvents: [
      {
        id: 'world-mexican-revolution',
        label: '墨西哥革命兴起',
        note: '追溯马德罗领导的反迪亚斯运动。',
      },
      {
        id: 'region-mexico-constitution-1917',
        label: '1917年墨西哥宪法',
        note: '比较革命者的土地要求与宪法中对土地权利的规定。',
      },
    ],
  },
  {
    id: 'vietnam-war',
    year: 1955,
    endYear: 1975,
    dateLabel: '1955—1975年',
    dateNote:
      '越战起点有不同划法。这里从1955年南方成立越南共和国讲起。也有研究从1954年日内瓦会议或约1960年南方战事扩大起算。',
    title: '越南战争',
    aliases: ['越战', '第二次印度支那战争', '越南抗美战争'],
    region: 'southeast-asia',
    category: '战争',
    themes: ['政治', '社会'],
    location: '越南 · 河内与西贡等地',
    coordinates: [106.7, 10.78],
    locationNote: '取1975年南方政府投降时的首都西贡，即今胡志明市。河内是北方政府所在地。',
    placeIds: ['hanoi', 'paris'],
    importance: 5,
    people: ['region-person-ho'],
    peopleNotes: {
      'region-person-ho':
        '胡志明担任越南民主共和国主席，1969年去世。巴黎协定的签署和南方政府投降都在他去世以后。',
    },
    summary:
      '越南南北分治后，南方战事扩大，美国大规模参战。美军撤出两年后，北越军队进入西贡，南方政府投降。',
    background:
      '1954年日内瓦会议为停战划出临时军事分界线。各方围绕统一方式的分歧未能解决，原定的全国选举没有举行。',
    impact: '战争使大量军民伤亡。1976年，统一后的越南定国名为越南社会主义共和国，定都河内。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '1954年，法国在奠边府战败。日内瓦会议后，越南以北纬十七度线附近为临时军事分界线。胡志明领导的越南民主共和国政府驻河内。1955年10月，吴庭艳在南方成立越南共和国，首都设在西贡。',
            '原定1956年举行的全越选举，目的是让南北重新统一。吴庭艳认为北方选民无法自由投票，在美国支持下拒绝参加。选举没有举行，临时分界线两侧的政府各自延续下来。',
          ],
        },
        {
          title: '从南方的冲突到美国大规模参战',
          paragraphs: [
            '1960年，越南南方民族解放阵线成立，得到北方支持，组织武装力量反抗西贡政府。美国担心共产主义势力在东南亚扩大，向南方提供经济和军事援助，随后派出大批军队。中国和苏联则向北方提供支援。',
            '1968年春节，北越军队和南方民族解放阵线在南方多地发起进攻。美军和南越军队最终击退了这轮攻势，付出的代价却动摇了美国公众对战争的支持。',
            '战火也长期波及平民。新西兰派往越南中部归仁的外科医疗队，早在1963年就开始救治平民伤员。1972年底，新西兰撤回了最后一批军事训练人员，医疗队继续工作到1975年3月才撤离归仁。',
          ],
        },
        {
          title: '巴黎签约后，战事又持续了两年',
          paragraphs: [
            '1969年，美国总统尼克松开始从越南分批撤军。1973年1月27日，各方在巴黎签署《关于在越南结束战争、恢复和平的协定》。美军作战部队在这一年撤出。协定提出通过和平方式实现统一，南北双方却仍在交战。',
            '1975年4月30日，北越军队进入西贡，南方政府投降。次年7月，统一后的越南定国名为越南社会主义共和国，首都设在河内。西贡也在这一年改名为胡志明市。',
          ],
        },
      ],
    },
    sources: [
      {
        title: '澳大利亚退伍军人事务部 · Vietnamese struggle',
        url: 'https://anzacportal.dva.gov.au/wars-and-missions/vietnam-war/cold-war-politics/vietnamese-struggle',
        note: '见开篇及胡志明一节，1955年南方建政、选举争议、民族解放阵线和胡志明的任职时间。',
      },
      {
        title: '新西兰文化与遗产部 · The Vietnam War',
        url: 'https://nzhistory.govt.nz/war/vietnam-war',
        note: '见战争起点的另一种划分、临时分界线、北方对南方武装的支持及归仁外科医疗队服务时段。',
      },
      {
        title: '美国国会图书馆联邦研究部 · Country Profile: Vietnam（2005年）',
        url: 'https://tile.loc.gov/storage-services/master/frd/copr/Vietnam.pdf',
        note: '见第2页殖民统治、独立与战争一节，南北政治中心、各国介入、驻军规模、1973年撤军和西贡改名。',
      },
      {
        title: '美国国务院历史办公室 · The Tet Offensive, 1968',
        url: 'https://history.state.gov/milestones/1961-1968/tet',
        note: '见首段，1968年春节攻势的参战各方、结果及其对美国国内舆论的影响。',
      },
      {
        title: '美国国务院历史办公室 · Ending the Vietnam War, 1969–1973',
        url: 'https://history.state.gov/milestones/1969-1976/ending-vietnam',
        note: '见尼克松宣布分批撤军及文末关于巴黎协定签署、1975年4月30日西贡战事的记载。',
      },
      {
        title:
          '美国国会图书馆法律图书馆 · Introduction to the Constitution of the Socialist Republic of Vietnam',
        url: 'https://tile.loc.gov/storage-services/service/ll/llglrdppub/2019669095/2019669095.pdf',
        note: '见第1页，1976年7月国会确定统一后的国名与首都。',
      },
    ],
    relatedEvents: [
      {
        id: 'modern-dien-bien-phu',
        label: '奠边府战役与日内瓦谈判',
        note: '停战时为什么会划出一条临时分界线？',
      },
      {
        id: 'region-doi-moi',
        label: '越南启动革新政策',
        note: '十余年后，越南政府开始调整农业生产与商品流通政策。',
      },
    ],
  },
  {
    id: 'congo-independence-crisis',
    year: 1960,
    endYear: 1961,
    dateLabel: '1960年6月—1961年1月',
    dateNote: '从比属刚果独立写到卢蒙巴遇害，刚果危机此后仍持续数年。',
    title: '刚果独立与卢蒙巴政府陷入危机',
    aliases: ['刚果危机', '比属刚果独立'],
    region: 'africa',
    category: '政治',
    themes: ['战争'],
    location: '利奥波德维尔 · 今刚果民主共和国金沙萨',
    coordinates: [15.31, -4.32],
    locationNote: '标记中央政府所在地。兵变最初发生在蒂斯维尔，加丹加省在刚果东南部。',
    importance: 4,
    people: ['region-person-lumumba'],
    peopleNotes: { 'region-person-lumumba': '卢蒙巴担任刚果独立后的首任总理，1961年1月遇害。' },
    summary:
      '比属刚果独立数日后发生兵变，比利时出兵，加丹加省宣布分离。总理卢蒙巴与总统卡萨武布的争执又使中央政府陷入分裂。',
    background:
      '独立后，刚果部队仍由比利时军官指挥。士兵要求提高待遇，并让刚果人有更多升迁和掌权的机会。',
    impact: '联合国派兵进驻刚果。卢蒙巴在政变后被捕并遇害，省区冲突和外部干预还在继续。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '1960年6月30日，比属刚果独立，卡萨武布任总统，卢蒙巴任总理。五天后，蒂斯维尔军营的刚果士兵起来反抗比利时军官，要求增加薪饷、获得升迁机会。兵变很快波及其他军营。',
            '比利时未经刚果政府同意便派兵进入刚果。卢蒙巴政府要求比军撤走，请联合国派兵。与此同时，富庶的加丹加省宣布脱离中央政府，8月，南开赛也宣布分离。',
            '联合国派兵后，苏联阵营的技术人员和物资也陆续抵达。美国政府担心苏联借机扩大影响，设法促使卢蒙巴下台。9月5日，卡萨武布宣布解除卢蒙巴的总理职务，卢蒙巴拒绝接受，反过来宣布罢免总统。',
            '9月14日，陆军上校蒙博托发动政变。卢蒙巴随后被捕，1961年1月17日遇害。此后数年，中央政府屡次更换总理，仍未能平息各省的冲突。',
          ],
        },
      ],
    },
    sources: [
      {
        title: '美国国务院历史办公室 · The Congo, Decolonization, and the Cold War, 1960–1965',
        url: 'https://history.state.gov/milestones/1961-1968/congo-decolonization',
        note: '见开篇至1961年1月的叙述，兵变诉求、比军介入、两地分离、美国对卢蒙巴的政策及总统和总理相互罢免。',
      },
    ],
    relatedEvents: [
      {
        id: 'world-congo',
        label: '比利时接管刚果自由邦',
        note: '追溯比利时政府从何时开始直接统治刚果。',
      },
      {
        id: 'modern-decolonization-declaration',
        label: '1960年的非洲独立浪潮',
        note: '刚果独立的同一年，非洲多个殖民地先后取得独立。',
      },
    ],
  },
  {
    id: 'six-day-war',
    year: 1967,
    dateLabel: '1967年6月5—10日',
    title: '第三次中东战争（六日战争）',
    aliases: ['六五战争', '六月战争', '六日战争'],
    region: 'west-asia',
    category: '战争',
    themes: ['政治', '社会'],
    location: '西奈半岛、加沙地带、约旦河西岸及戈兰高地等地',
    coordinates: [35.23, 31.78],
    locationNote: '以战事涉及的东耶路撒冷为参照，作战范围还包括埃及、约旦和叙利亚方向。',
    placeIds: ['jerusalem'],
    importance: 5,
    people: [],
    summary:
      '以色列在六天内击败埃及、约旦和叙利亚，占领西奈半岛、加沙地带、包括东耶路撒冷在内的约旦河西岸及戈兰高地。',
    background:
      '以色列同叙利亚的边境冲突升级。埃及向西奈半岛增兵，要求联合国紧急部队撤离，宣布对以色列船只关闭蒂朗海峡。',
    impact: '大批巴勒斯坦人流离失所。以色列撤军、各国边界与安全保障成为此后谈判的核心问题。',
    narrative: {
      sections: [
        {
          paragraphs: [
            '1967年春，以色列同叙利亚的边境冲突加剧。5月，埃及总统纳赛尔向西奈半岛增兵，要求联合国紧急部队撤离，随后宣布对以色列船只关闭蒂朗海峡。',
            '6月5日，以色列向埃及发动进攻，约旦、叙利亚也卷入战事。到6月10日，以军已占领埃及的西奈半岛和埃及管理的加沙地带，从约旦手中夺取包括东耶路撒冷在内的约旦河西岸，还占领了叙利亚的戈兰高地。',
            '同年11月22日，联合国安理会通过第242号决议，要求以色列军队从这次冲突中占领的领土撤出，并要求尊重地区内各国的主权以及在安全、获得承认的边界内和平生活的权利。各方对撤军范围仍有分歧。',
            '从西岸和加沙逃离的巴勒斯坦人中，有些家庭先在约旦河谷的临时营地安身。当地战事加剧，他们只得再度迁移。1968年，约旦境内设立了六处应急营地接纳流离失所者，安曼以北的巴卡营地就是其中之一。',
          ],
        },
      ],
    },
    sources: [
      {
        title: '美国国务院历史办公室 · The 1967 Arab-Israeli War',
        url: 'https://history.state.gov/milestones/1961-1968/arab-israeli-war-1967',
        note: '见战前危机、战争及其后果各节，5月交涉、6月战事与占领区域、安理会第242号决议及解释分歧。',
      },
      {
        title: '联合国近东巴勒斯坦难民救济和工程处 · Baqa’a Camp',
        url: 'https://www.unrwa.org/where-we-work/jordan/baqaa-camp',
        note: '见首两段，约旦河谷临时营地的迁移、1968年巴卡等六处应急营地的由来。',
      },
    ],
    relatedEvents: [
      {
        id: 'region-israel-palestine-1948',
        label: '1948年战争与巴勒斯坦难民',
        note: '在1967年的新一轮流离失所之前，已有许多巴勒斯坦人失去家园。',
      },
      {
        id: 'region-oslo-accords',
        label: '1993年奥斯陆协议',
        note: '了解加沙地带和约旦河西岸的自治安排如何进入谈判。',
      },
    ],
  },
]
