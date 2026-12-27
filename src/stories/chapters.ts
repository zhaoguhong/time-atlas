import { expeditionSources } from '../data/expedition-sources'
import type { StoryId } from '../data/topic-stories'
import { grainLessonSources } from '../data/grain-map-lesson'
import { shipwreckDatingSources } from '../data/shipwreck-dating'

import { caravanChapters } from './caravan-chapters'
import { shihaoChapters } from './shihao-chapters'
import { harvestChapters } from './harvest-chapters'

import { xiangyangChapters } from './xiangyang-chapters'
import { sichuanChapters } from './sichuan-chapters'
import { southwardChapters } from './southward-chapters'
export interface Scene {
  keywords?: string[]
  stamp: string
  title: string
  paragraphs: string[]
}

export interface Story {
  summary: string
  theme: string
  scenes: Scene[]
  sources: readonly { label: string; href: string; detail: string }[]
}

export const xinhaiSource = {
  label: '辛亥革命博物院《辛亥革命年表》',
  href: 'https://1911museum.cn/list_30.html',
  detail:
    '据1911年9月7日至1912年2月12日各条选编。时间采用公历，标点代表相关城市，不表示一省的控制范围。',
}
export const cargoSource = {
  label: '林唐欧《“南海Ⅰ号”船载铁器初探》',
  href: 'https://m.fx361.com/news/2018/0914/15444542.html',
  detail:
    '2018年第8期，第一节。可按《自然与文化遗产研究》或曾用刊名《遗产与保护研究》检索。舱号和铁器、陶罐等相对位置依文中记述。船形、比例和图中件数均为示意。',
}
const canal: Story = {
  summary:
    '从江南到北京，沿途有海、有河，还有船闸。选一条路，看看转运、枯水与断航会让多少粮食滞留在路上。',
  theme: 'canal',
  scenes: [
    {
      stamp: '江南 · 苏州',
      title: '从画卷里的长船出发',
      paragraphs: [
        '在徐扬的《乾隆南巡图》里，苏州的船挤在桥边。船能从这里一直开到北京吗？把画卷收起，看看两座城之间隔着多少段水路。',
        '先把时间拨回元代。大都远在北方，官员、军士和居民要吃的米，有相当一部分得从江南运来。',
      ],
    },
    {
      stamp: '元代 · 刘家港至直沽',
      title: '船出了长江，朝哪边转？',
      paragraphs: [
        '从刘家港出海，船队要绕过伸进黄海的山东半岛，再转进渤海。最初沿岸探路，浅滩多，稍一耽搁就会错过顺风。后来船户把航线向外海移。',
        '《元史》把启运数和实到数分列。两数之间的差额有多大？换一年读读海运账。',
      ],
    },
    {
      stamp: '1293年 · 通州至大都',
      title: '到通州了，米要不要下船？',
      paragraphs: [
        '大海船到直沽，河船再把米送上白河。到了通州，离大都还有五十里。早年有人把粮卸上车，也有人从坝河走，每过一道坝就得把米搬到另一条船上。',
        '郭守敬引泉水进城，沿通惠河设闸。水量足时，合适的船可以随闸室的水面一道升高。试着让船通过一道闸。',
      ],
    },
    {
      stamp: '明清 · 山东南旺',
      keywords: ['分水口', '水脊', '南旺分水'],
      title: '水从高处来，船往高处走',
      paragraphs: [
        '明清漕船更多走内河。从江南北上，渡长江，过淮安，迎面就是地势较高的山东运河。两头的水都往低处流，船到高处反而可能搁浅。',
        '戴村坝把汶水引到南旺，再分向南北两侧。点图上的河段，看看沿途的人怎样维持这条水路。',
      ],
    },
    {
      stamp: '运输实验 · 假设条件',
      keywords: ['运河停航', '海运配额', '海运替代', '停航三个月', '复航', '京仓余粮'],
      title: '运河停航，海运能补上吗？',
      paragraphs: [
        '现在有一批米要在一个月内交到北方。把船分给两条路，再让其中一条停航。海运绕过了山东运河，却仍要有人把粮接进城。',
        '试着只增加海船。如果粮食已经堆在通州，再多一条海船会有用吗？再连算半年，看京仓的存粮能撑到哪一个月。',
      ],
    },
    {
      stamp: '清代以后 · 运河沿岸',
      title: '船改道了，岸上的人呢？',
      paragraphs: [
        '漕船在一座城停下来，船户要找饭吃，木匠来修船，脚夫到码头等活。每次换船所费的人力，在岸上就是一户户人家的生计。',
        '十九世纪，河道淤阻、战乱与黄河改道接连影响漕路，海运逐渐接走了北上的粮食。再看苏州的画卷，试着找找那些靠过往船只谋生的人。',
      ],
    },
  ],
  sources: [
    grainLessonSources[4],
    grainLessonSources[0],
    grainLessonSources[1],
    grainLessonSources[3],
    {
      label: '联合国教科文组织 · 中国大运河',
      href: 'https://whc.unesco.org/en/list/1443/maps/',
      detail: '水道与南旺、通州等处的地理参照。不同年代的路线分开显示，只连接代表性节点。',
    },
    {
      label: '徐扬《乾隆南巡图》第六卷 · 局部',
      href: 'https://www.metmuseum.org/art/collection/search/41493',
      detail: '大都会艺术博物馆藏，1988.350a。画中苏州为清代景象。',
    },
    {
      label: '《清史稿》卷一百二十二《食货三》',
      href: 'https://zh.wikisource.org/wiki/清史稿/卷122',
      detail:
        '道光六年上海装船、天津接运，道光七年改回河运。咸丰五年黄河改道，同治十一年分拨漕米给轮船承运。',
    },
  ],
}
const xinhai: Story = {
  summary:
    '把时间停在任意一天，查看各地的响应、战局和谈判。三座城在同一天收到的消息，可能把局势推向不同方向。',
  theme: 'xinhai',
  scenes: [
    {
      stamp: '1911年9月 · 成都',
      keywords: ['铁路债券', '保路运动'],
      title: '一张铁路债券牵动两省',
      paragraphs: [
        '四川人曾为修铁路认股。清廷改行铁路国有，原来的股款怎样偿付？保路风潮中，商人罢市，学生罢课。9月7日，四川总督赵尔丰拘捕蒲殿俊等人，官兵向请愿群众开枪。',
        '清廷从湖北调兵入川。湖北新军里，文学社和共进会正在商议起义。两地的事在这时候连在了一起。',
      ],
    },
    {
      stamp: '10月10日 · 武昌',
      title: '长江两岸的一夜',
      paragraphs: [
        '10月9日，汉口一处革命机关发生爆炸，起义计划暴露。次日夜里，武昌新军起事。到11日，湖北军政府成立，黎元洪被推为都督。',
        '武昌隔江就是汉阳、汉口。11日晚，两地驻军也发动起义。清廷很快调水陆两军赴鄂。',
      ],
    },
    {
      stamp: '10月22日起 · 长沙与西安',
      title: '同一天，两地起事',
      paragraphs: [
        '长沙和西安在10月22日先后传出起义的消息。湖南军政府当天成立，西安要到27日才成立秦陇复汉军政府。',
        '起义、改设军政府和宣布独立，各地走的路并不相同。把时间往前推，看看苏州与南京相隔多久才发生变化。',
      ],
    },
    {
      stamp: '11月 · 汉阳与南京',
      title: '武汉在退，东南在进',
      paragraphs: [
        '11月初，清军攻占汉口。就在黄兴到汉阳督战的时候，上海、杭州和苏州接连发生变化。到11月27日，汉阳也失守了。',
        '同一个月，山东先宣布独立，随后取消。地图上每一处标记都对应一条消息，消息也可能被后来的决定改写。',
      ],
    },
    {
      stamp: '12月 · 南京与上海',
      title: '临时政府设在哪里？',
      paragraphs: [
        '12月2日，江浙联军攻克南京。次日，各省代表议定把临时政府设在这里。18日，南北代表在上海坐到了谈判桌前。',
        '29日，南京的代表选孙中山为临时大总统。到了1912年元旦，他在南京就职，北京的清廷仍在。',
      ],
    },
    {
      stamp: '1912年2月12日 · 北京',
      keywords: ['退位诏书', '清帝退位诏书'],
      title: '两座都城，一份诏书',
      paragraphs: [
        '南京向清廷提出优待条件，北洋将领联名要求共和。2月12日，清廷以宣统皇帝名义颁布退位诏书。',
        '从武昌起义那天算起，过去了125天。回看这段时间，战场上的进退、各地军政府的出现和南北议和，哪几件事曾在同一天发生？',
      ],
    },
  ],
  sources: [
    xinhaiSource,
    {
      label: '辛亥革命博物院《共和之基》',
      href: 'https://www.1911museum.cn/view_59.html',
      detail: '四川保路、武昌起义及各地响应的背景。',
    },
    {
      label: '《清史稿》卷二十五《宣统皇帝本纪》',
      href: 'https://zh.wikisource.org/wiki/清史稿/卷25',
      detail: '宣统三年十二月退位诏书。',
    },
  ],
}
const wreck: Story = {
  summary:
    '选择船舱，查看陶罐、铁锅与银铤的相对位置。再用瓷器和铜钱推断年代，分辨沉没后才落下的东西。',
  theme: 'wreck',
  scenes: [
    {
      stamp: '广东近海 · 南宋沉船',
      title: '十五个隔舱里装着什么？',
      paragraphs: [
        '2007年，考古队把沉船连同周围的海泥一起捞了起来。船货留在原来的位置，研究者才有机会分辨，一捆铁条旁边原来放着什么。',
        '考古队按船上的隔板区分出十五个横隔舱。从船首往船尾找到第三舱。两束铁条之间，装货的人放了什么？',
      ],
    },
    {
      stamp: '船货 · 凝结物',
      title: '大罐里，还有一摞小件',
      paragraphs: [
        '海底的锈蚀和沉积会让原本分开的物件结成一团。这件凝结物把大罐轮廓和里面的小件一起保存了下来。',
        '再看另一组碗。把大小相近的碗摞起来，单只碗里空出的地方也就用上了。',
      ],
    },
    {
      stamp: '窑口 · 江西、浙江与福建',
      title: '哪几座窑场装满了这条船？',
      paragraphs: [
        '把器物按产地分开，目光就从海面移回内陆。船上有江西景德镇的青白瓷、浙江龙泉的青瓷，还有福建德化等地的产品。',
        '窑口能帮助我们认识货物的来处。至于船在哪些港口停靠过，还要找别的证据。',
      ],
    },
    {
      stamp: '年代 · 铜钱与墨书',
      keywords: ['癸卯', '淳熙钱', '沉船断代'],
      title: '“癸卯”是哪一年？',
      paragraphs: [
        '一只德化罐上写着“癸卯”。每过六十年，这两个字又会出现。这一次，先只看罐子，再把铜钱和同船瓷器也放到时间轴上。',
        '器物可以在烧成很久以后才装船。推断出航的年代下限，离确定沉没的那一天还有多远？',
      ],
    },
    {
      stamp: '地层 · 海泥与网坠',
      title: '在船边捡到的，就属于这条船吗？',
      paragraphs: [
        '船沉以后，渔船仍在这片海域活动。网坠可能后来掉进淤泥，也可能原来就由船员携带。考古队要记录每一件东西出在哪一层，周围有没有被扰动过。',
        '如果只把值钱的东西捞起来，罐子里套着什么、铁条堆在哪里、网坠和船货之间隔着几层泥，都会随之丢失。',
      ],
    },
  ],
  sources: [
    cargoSource,
    {
      label: 'Yekun Zhang、Meizi Xie、Yuanlin Wang《Metal Trade and Contraband》',
      href: 'https://link.springer.com/content/pdf/10.1007/s11457-024-09400-y.pdf#page=5',
      detail:
        '《Journal of Maritime Archaeology》2024年第19卷，第269页图2及相邻正文。发掘照片标有C1至C15。第六、第七舱靠近主桅，铁器最密集。',
    },
    {
      label: '文史广东《文物考古百年，映耀岭南文脉》',
      href: 'https://www.gdwsw.gov.cn/wsgdxxyt/content/post_28342.html',
      detail:
        '2022年4月19日，文末2016年隔舱正摄影像上方一段。按文中对左右两个艉尖舱的描述另绘船尾示意图，未给它们分配发掘编号。',
    },
    {
      label: '陈靖云、肖达顺《“南海Ⅰ号”沉船遗址形成过程的考古学观察》',
      href: 'https://img.dpm.org.cn/Uploads/file/2025/06/19/1750318605QEZMgXdaY260.pdf',
      detail:
        '《故宫博物院院刊》2025年第3期，第4、10—14页。第14页说明十五个横隔舱与舱内纵隔板的区别。另见图六、装载方式、扰动层与石网坠。',
    },
    {
      label: '广东海上丝绸之路博物馆 · 大事记',
      href: 'https://www.msrmuseum.com/News/Special/2',
      detail: '2018年修复档案按窑口列出的船货。',
    },
    ...shipwreckDatingSources,
    {
      label: '泉州市人民政府 · 德化窑址',
      href: 'https://www.quanzhou.gov.cn/lyb/lytj/rmjdtj/202202/t20220224_2699968.htm',
      detail: '窑场位于德化内陆山区。地图以今德化县城附近代表产区。',
    },
  ],
}
const expedition: Story = {
  theme: 'march',
  summary:
    '沿褒斜道翻越秦岭，自己决定多少人出发、怎样运粮和在哪儿取粮。先试着走到五丈原，再算能不能驻扎一百天。',
  scenes: [
    {
      stamp: '234年 · 汉中',
      title: '出兵前，米已经上路了',
      paragraphs: [
        '诸葛亮最后一次北伐，史书先写了一个冬天。大军尚未出发，各军已奉命把米送到斜谷口，修治储粮的邸阁。',
        '到来年二月，蜀军从斜谷出山。《晋书》记队伍有十余万人。先用十万这个整数试一试，看看军粮会在哪里吃完。',
      ],
    },
    {
      stamp: '地形剖面 · 褒斜道',
      title: '河水为什么流向两边？',
      paragraphs: [
        '褒水往南，汇入汉水。斜水往北，流向渭河。沿两条河谷穿过秦岭，中间要翻过五里坡。',
        '把剖面上的标记拖过山脊。山路往下走，推车的人却松不了手，坡陡时还得在后面拉住车。',
      ],
    },
    {
      stamp: '行军推演 · 自定条件',
      title: '今天出发，粮够走到哪里？',
      paragraphs: [
        '让每个士卒背八公斤粮。再给队伍分配运夫，或让他们照看驮畜、一起推车。队里每多一个人，每天就多一份消耗。',
      ],
    },
    {
      stamp: '补给与意外 · 江口以北',
      keywords: ['断粮', '仓储', '设仓', '粮道中断'],
      title: '过了江口，路断了几天',
      paragraphs: [
        '建兴九年，祁山前线曾因连雨遇到运粮困难。现在把类似的意外放到三年后的褒斜道上。假设大军走过江口，得停下来等路修好。',
        '每天照常发粮。对照下表，同一批人和粮，改在途中取粮能多走几天？',
      ],
    },
    {
      stamp: '渭水南岸 · 驻营',
      keywords: ['驻营', '最晚离营', '回程粮'],
      title: '在五丈原等一百天',
      paragraphs: [
        '粮队从谷口到军营，卸下米还得走回去。把口粮一直算到运夫回营，才知道下一批粮赶不赶得上。',
        '历史上，诸葛亮在渭水边分兵屯田。种下去的庄稼要过一季才能收。我们先只算已经备好的米。',
      ],
    },
    {
      stamp: '建兴十二年 · 回到史书',
      title: '粮尽退兵，说的是哪一年？',
      paragraphs: [
        '231年，李平督运，祁山的军粮因连雨接济不上。234年，诸葛亮从斜谷出兵，史书写到流马、屯田和两军相持百余日。八月，他病逝军中。',
        '推演能告诉我们，在设定的负重与脚程下，哪一天会少粮。要解释蜀军为什么撤回汉中，还要分清这两次北伐。',
      ],
    },
  ],
  sources: expeditionSources,
}
export const stories: Record<StoryId, Story> = {
  southward: southwardChapters,
  sichuan: sichuanChapters,
  xiangyang: xiangyangChapters,
  'silk-road': caravanChapters,
  'tang-turning-point': shihaoChapters,
  'tax-money-markets': harvestChapters,
  'marching-army': expedition,
  'grand-canal': canal,
  'xinhai-revolution': xinhai,
  'nanhai-shipwreck': wreck,
}
