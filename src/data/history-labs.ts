export interface LabSource {
  label: string
  href: string
}

export interface RelayStep {
  date: string
  place: string
  actor: string
  summary: string
  disruptedSummary: string
}

export interface RelayMetric {
  label: string
  normalValue: number
  disruptedValue: number
  normalText: string
  disruptedText: string
}

export interface RelayLabConfig {
  kind: 'relay'
  topicId: string
  heading: string
  title: string
  prompt: string
  fallback: string
  normalLabel: string
  disruptedLabel: string
  normalNote: string
  disruptedNote: string
  steps: RelayStep[]
  metrics?: RelayMetric[]
  sources: LabSource[]
}

export interface DossierCard {
  label: string
  role: string
  quote?: string
  body: string
}

export interface DossierCase {
  label: string
  tag: string
  takeaway: string
  cards: DossierCard[]
}

export interface DossierLabConfig {
  kind: 'dossier'
  topicId: string
  heading: string
  title: string
  prompt: string
  fallback: string
  groupLabel: string
  cases: DossierCase[]
  sources: LabSource[]
}

export interface MatrixStat {
  label: string
  value: string
  ratio?: number
}

export interface MatrixEntry {
  label: string
  period: string
  headline: string
  stats: MatrixStat[]
  summary: string
  detail: string
}

export interface MatrixLabConfig {
  kind: 'matrix'
  topicId: string
  heading: string
  title: string
  prompt: string
  fallback: string
  groupLabel: string
  entries: MatrixEntry[]
  sources: LabSource[]
}

export interface ScrollSegment {
  id: string
  label: string
  position: string
  badge: string
  excerpt?: string
  summary: string
  detail: string
}

export interface ScrollLabConfig {
  kind: 'scroll'
  topicId: string
  heading: string
  title: string
  prompt: string
  fallback: string
  directionHint: string
  segments: ScrollSegment[]
  sources: LabSource[]
}

export type HistoryLabConfig = RelayLabConfig | DossierLabConfig | MatrixLabConfig | ScrollLabConfig

export const historyLabs: HistoryLabConfig[] = [
  {
    kind: 'relay',
    topicId: 'qin-unification',
    heading: '从新武陵到迁陵：25天公文怎样追责',
    title: '里耶秦简“报·重·追”公文传驿推演',
    prompt:
      '公元前220年，洞庭郡守下令各县优先调服刑者运送甲兵。点击沿途各站，再切换“中途耽搁”模式，看秦代文书如何用逐站回执追查延误。',
    fallback:
      '秦始皇二十七年二月十七日洞庭郡守礼下书，经新武陵抄成四份分路传递，三月十二日水下七刻由隶臣移送抵迁陵，共历二十五天。迁陵须立刻回报上一站酉阳；若久候无回音，酉阳即发文追问，以此层层锁定延误环节。',
    normalLabel: '按律传递并逐站回报',
    disruptedLabel: '模拟：若酉阳久候未得回报',
    normalNote: '每站收文即记漏壶时刻并回报上一县，新武陵汇总四路回执上报郡府，形成完整责任链。',
    disruptedNote:
      '一旦迁陵未按期回告，上一站酉阳不必等待郡守察觉，直接依据收发簿籍发“追”文查问延误经手人。',
    steps: [
      {
        date: '二月十七日',
        place: '洞庭郡府',
        actor: '郡守礼',
        summary:
          '下达第三次催办文书：农忙在即，运送铠甲兵器先调徒隶、赎刑者，核查名册，严禁滥征农户。',
        disruptedSummary:
          '郡守第三次发“重”书催办，并明令：若某县另有人手却滥征百姓，须连同经办官吏一并报上处置。',
      },
      {
        date: '中转分路',
        place: '新武陵县',
        actor: '县廷抄书吏',
        summary: '将郡守原件抄录成四份，分四条支线发往辖下诸县，并负责汇总各路传书回执。',
        disruptedSummary:
          '新武陵按四路登记发出时日。哪一路回执缺席，郡府便可顺着该路名单逐县倒查。',
      },
      {
        date: '三月十二日 · 水下七刻',
        place: '酉阳 → 迁陵',
        actor: '隶臣移（送件）',
        summary:
          '距郡守下书已过 25 天。隶臣移将公文交抵迁陵县廷，值守官吏当场记下漏壶“水下七刻”与送件人身份。',
        disruptedSummary:
          '若文书在酉阳至迁陵间滞留，酉阳因迟迟收不到迁陵的“报”，即刻发出追查公文，核查移何时出发、何处受阻。',
      },
      {
        date: '三月十六—十七日',
        place: '迁陵县署',
        actor: '县丞欧 · 隶臣尚',
        summary:
          '县丞欧分头下达本县县尉、乡、仓等执行，同时次日派隶臣尚携回执返报酉阳，完成本段交接。',
        disruptedSummary:
          '若县署只收文不回告，即便已经派工运甲，酉阳与新武陵账面仍记为“未达”，迁陵官吏同样要担责。',
      },
    ],
    sources: [
      {
        label: '杨振红《秦汉公文书传达的“报”“重”“追”制》（里耶简 J1(16)5、J1(16)6、9-2283）',
        href: 'https://xbbjb.ucass.edu.cn/__local/0/42/DD/7F8FAA0AB0D00177659EB143818_070B9074_144F63.pdf',
      },
    ],
  },
  {
    kind: 'dossier',
    topicId: 'tang-turning-point',
    heading: '相州溃败到石壕夜捉：战局怎样压进农家',
    title: '755—763 安史战局与《石壕吏》对读',
    prompt:
      '切换安史之乱的四个关键节点，并排对照前线军情与杜甫笔下的底层处境，看清相州兵败为何在几天内变成石壕村门外的拍门声。',
    fallback:
      '755年安禄山范阳起兵，757年唐军借回纥力收复两京，759年春九节度使围邺城反在相州溃败，河阳防线骤紧。杜甫恰在此时经石壕村，写下三男赴邺城、二男新战死、老妇自请赴河阳备晨炊的实景。763年乱平，降将就地留任开启藩镇割据。',
    groupLabel: '选择安史之乱阶段',
    cases: [
      {
        label: '755—756 范阳起兵与两京沦陷',
        tag: '边镇反噬中枢',
        takeaway: '三镇重兵尽握边将之手，潼关失守后唐廷仓促南逃，关中与洛阳相继易主。',
        cards: [
          {
            label: '前线与朝廷',
            role: '范阳 → 洛阳 → 长安',
            body: '安禄山兼领范阳、平卢、河东三镇，手握精兵与粮马调度权。755年冬南下迅速攻克洛阳；次年夏潼关失守，玄宗奔蜀，太子李亨在灵武即位。',
          },
          {
            label: '中原百姓处境',
            role: '两京道上',
            body: '关东州县首当其冲，丁壮被反复征发，长安、洛阳物资与户籍大乱，流民沿官道四散。',
          },
        ],
      },
      {
        label: '757 收复两京',
        tag: '喘息未定',
        takeaway: '两京虽复，但叛军主力退守邺城，关东拉锯战进入最耗人力的阶段。',
        cards: [
          {
            label: '前线与朝廷',
            role: '长安 · 洛阳',
            body: '唐军联合回纥兵先后夺回长安、洛阳，肃宗返京。但安庆绪退保邺城（今河南安阳北），北方战事远未结束。',
          },
          {
            label: '军需与兵源',
            role: '东都周边州县',
            body: '连年征战令府兵旧制彻底瓦解，州县被迫不断按户抽丁补兵，同时筹措大军北渡黄河围城的粮草。',
          },
        ],
      },
      {
        label: '759春 相州溃败与石壕一夜',
        tag: '《石壕吏》现场',
        takeaway: '六十万唐军围邺城反被史思明冲垮，河阳防线急需人手，连炊事杂役也摊到老妇头上。',
        cards: [
          {
            label: '《资治通鉴》卷二百二十一',
            role: '759年三月 · 相州 → 河阳',
            quote: '官军溃而南，郭子仪断河阳桥保东京。',
            body: '九节度使围邺城缺乏统一主帅，大风骤起、史思明援军杀到，唐军溃退。郭子仪急守黄河渡口河阳，洛阳周边州县立刻昼夜抓丁补役。',
          },
          {
            label: '杜甫《石壕吏》',
            role: '洛阳至华州途中 · 石壕村',
            quote: '三男邺城戍。一男附书至，二男新战死……急应河阳役，犹得备晨炊。',
            body: '“邺城”正是前线败地，“河阳”正是急需补员的黄河防线。老翁翻墙躲避，老妇以老迈之躯顶差去军中做早饭，天明独留老翁送客。',
          },
        ],
      },
      {
        label: '763 乱平与藩镇留后',
        tag: '帝国格局改写',
        takeaway: '朝廷无力彻底消化降军，只得就地封授节度使，河北三镇由此长期半独立。',
        cards: [
          {
            label: '战后妥协',
            role: '河北与关中',
            body: '史朝义败死，历时八年的战乱告终。但关东残破、财力枯竭，唐廷只能安抚田承嗣、李宝臣等降将，准其自署官吏、留用赋税。',
          },
          {
            label: '长远余波',
            role: '中晚唐财政',
            body: '北方户籍骤减，朝廷财政命脉全面南移至江淮，运河漕运与两税法改革由此成为续命关键。',
          },
        ],
      },
    ],
    sources: [
      { label: '杜甫《石壕吏》全诗', href: 'https://zh.wikisource.org/wiki/石壕吏' },
      { label: '《资治通鉴》卷二百二十一', href: 'https://zh.wikisource.org/wiki/資治通鑑/卷221' },
    ],
  },
  {
    kind: 'matrix',
    topicId: 'opium-wars',
    heading: '从万年清到平远：马尾船政28年账本',
    title: '马尾船政到甲午：清代海军28年技术与体制对照',
    prompt:
      '依次点选四个关键节点，对比清朝从买船、仿造、自主设计到舰队实战的进展，看清“船厂学会造舰”与“国家撑起舰队”之间的鸿沟。',
    fallback:
      '1866年马尾设船政并分设前、后学堂；1869年木壳轮船万年清下水；1876年毕业生自主设计的艺新号建成；1884年马尾海战福建水师仓促重创；1889年马尾造出铁甲舰平远号并调归北洋，1894年参加黄海海战，次年威海卫陷落后被日军掳走。',
    groupLabel: '选择船政与海军阶段',
    entries: [
      {
        label: '1866 设厂与前后学堂',
        period: '福州马尾 · 奠基',
        headline: '左宗棠奏设、沈葆桢主持：同时建船台与两所学堂',
        stats: [
          { label: '前学堂（制造）', value: '法文 · 制图 · 轮机', ratio: 50 },
          { label: '后学堂（驾驶）', value: '英文 · 航海 · 枪炮', ratio: 50 },
          { label: '外籍技师合同', value: '5 年期满交棒中国学员', ratio: 35 },
        ],
        summary:
          '清廷不仅花钱买机器，更把外籍工程师的“五年教习期”写进合同，目标是在合同到期后能够独立画图下料、带队出海。',
        detail:
          '选址闽江口马尾，兼顾深水航道与山势屏障；但常年经费依赖福建海关协饷，一旦战事或财源紧张便捉襟见肘。',
      },
      {
        label: '1869“万年清”→1876“艺新”',
        period: '从照图仿造到自主设计',
        headline: '七年时间，中国学生接过设计图板',
        stats: [
          { label: '万年清（1869）', value: '1370吨木壳 · 洋师主持', ratio: 62 },
          { label: '艺新（1876）', value: '245吨炮舰 · 学员自设', ratio: 80 },
          { label: '首批留欧派遣', value: '1877年送往英法深造', ratio: 75 },
        ],
        summary:
          '“万年清”证明马尾能把整套木壳蒸汽舰工序跑通；七年后的“艺新”号则由船政前学堂毕业生自行计算绘图，迈出技术自立的关键一步。',
        detail: '严复、邓世昌、刘步蟾、林泰曾、萨镇冰等近代海军与思想骨干，均从马尾学堂走出。',
      },
      {
        label: '1884 马尾海战',
        period: '中法战争 · 闽江口',
        headline: '十余年心血，在半小时内几乎毁于停泊状态',
        stats: [
          { label: '福建水师木舰', value: '11艘（多为木质慢舰）', ratio: 45 },
          { label: '法军远东舰队', value: '8艘（含铁甲巡洋舰）', ratio: 90 },
          { label: '船厂与战损', value: '9舰沉毁 · 厂房遭炮击', ratio: 88 },
        ],
        summary:
          '法国远东舰队先入闽江与福建水师对峙，清廷“不准先行开炮”的约束令木壳舰在狭水道失去机动先机，开战不久即遭重创。',
        detail:
          '马尾工场战后虽很快修复复产，但老练的驾驶官兵与多年积攒的舰只一朝耗尽，暴露出各省水师各自为战、互不驰援的致命伤。',
      },
      {
        label: '1889“平远”与1894甲午',
        period: '马尾造舰 → 北洋决战',
        headline: '造得出国产铁甲舰，却养不起持续迭代的舰队',
        stats: [
          { label: '平远舰（1889）', value: '约2100吨钢壳近海铁甲舰', ratio: 85 },
          { label: '北洋购舰停滞', value: '1888年后基本未添新锐主力', ratio: 22 },
          { label: '1895 威海结局', value: '北洋覆没 · 平远被日军掳编', ratio: 95 },
        ],
        summary:
          '马尾船政造出的“平远”号调归北洋水师，在1894年黄海海战中重创日军旗舰“松岛”。然而单舰勇猛无法扭转速射炮代差、弹药短缺与体制割裂。',
        detail:
          '1895年《马关条约》割台赔款二亿两白银。甲午惨败并非洋务“什么都没学会”，而是分散的地方船厂敌不过举国动员的近代海军体系。',
      },
    ],
    sources: [
      {
        label: '《清史稿》卷一百三十六《兵志·海军》',
        href: 'https://zh.wikisource.org/wiki/清史稿/卷136',
      },
      {
        label: '大都会艺术博物馆 · 1860年恭亲王奕訢肖像',
        href: 'https://www.metmuseum.org/art/collection/search/728348',
      },
    ],
  },
  {
    kind: 'matrix',
    topicId: 'xinhai-revolution',
    heading: '武昌枪响后，权力怎样在125天里易手',
    title: '1911—1912 辛亥 125 天权力天平推演',
    prompt:
      '沿时间顺序切换五个关键节点，观察北京清廷/北洋军、南方各省革命与立宪派，以及国家权力合法性的实时转移。',
    fallback:
      '1911年5月铁路国有引发四川保路与成都血案，清廷调鄂军入川；10月10日武昌新军起义；随后十余省独立、北洋军反扑汉口汉阳；1912年1月1日南京临时政府成立；2月12日清帝颁布退位诏书，3月11日《临时约法》确立主权在民。',
    groupLabel: '选择辛亥进程节点',
    entries: [
      {
        label: '1911.5—9 皇族内阁与四川保路',
        period: '第 -150 至 -30 天',
        headline: '清廷同时失去立宪派与四川地方士绅',
        stats: [
          { label: '北京清廷', value: '强推铁路国有 · 调鄂军入川镇压', ratio: 75 },
          { label: '地方与立宪派', value: '对皇族内阁绝望 · 四川罢市起义', ratio: 35 },
          { label: '合法性重心', value: '皇权仍存，但改革信用破产', ratio: 70 },
        ],
        summary:
          '1911年5月十三人内阁中皇族占九席，令温和立宪派彻底寒心；同月强收川汉、粤汉铁路国有并借外债，引爆四川保路运动与9月成都血案。',
        detail: '端方奉命率湖北新军部分兵力西调入川，意外抽空了武汉防务，为长江中游埋下火种。',
      },
      {
        label: '1911.10.10 武昌起义',
        period: '第 1 天 · 湖北武昌',
        headline: '名册意外暴露，基层新军士兵仓促打响第一枪',
        stats: [
          { label: '武昌革命军', value: '文学社、共进会士兵夺占总督署', ratio: 55 },
          { label: '地方接管', value: '推黎元洪为都督 · 联合咨议局', ratio: 58 },
          { label: '北京反应', value: '急起用袁世凯督师南下', ratio: 65 },
        ],
        summary:
          '起义并非由海外领袖远程精确指挥，而是在汉口宝善里炸弹意外引爆、名册落入官府后，新军工程营基层成员背水一战的果断起事。',
        detail:
          '推举原新军协统黎元洪出任都督，迅速稳住了旧官绅与列强领事团，为各省效仿提供了样板。',
      },
      {
        label: '1911.10—11 各省独立与阳夏之战',
        period: '第 10 至 48 天',
        headline: '半壁江山脱离清廷，但北洋军仍握战场优势',
        stats: [
          { label: '独立省份', value: '月余内十余省宣布脱离清廷', ratio: 72 },
          { label: '北洋军战力', value: '冯国璋部先后攻陷汉口、汉阳', ratio: 78 },
          { label: '南北僵局', value: '南缺饷械 · 北忌战费与外债', ratio: 50 },
        ],
        summary:
          '湘、陕、晋、滇、沪、浙、苏、粤等省以革命党、新军与咨议局不同组合相继独立；但北洋精锐在汉口、汉阳重创民军，展示出清廷残余武力仍足以拖入长期内战。',
        detail:
          '战场胜负与财政枯竭迫使南北在12月坐上上海议和谈判桌，枪杆子与筹码直接决定议价边界。',
      },
      {
        label: '1912.1.1 南京临时政府成立',
        period: '第 84 天 · 民国元年元旦',
        headline: '孙中山就职临时大总统，两个中央并立42天',
        stats: [
          { label: '南京临时政府', value: '宣布改用公历 · 建立共和法统', ratio: 68 },
          { label: '北京清廷', value: '宣统帝仍在位 · 财政告罄', ratio: 32 },
          { label: '议和条件', value: '袁赞成共和并促退位即让位', ratio: 80 },
        ],
        summary:
          '南京政府为独立各省提供了共同的共和中枢，却面临军饷匮乏、各省号令不一的难题。孙中山明确承诺：只要清帝退位、袁世凯拥护共和，即让出大总统之位。',
        detail: '袁世凯一面手握北洋将领联名通电施压皇室，一面以共和元首为条件同南方成交。',
      },
      {
        label: '1912.2.12—3.11 退位诏书与《临时约法》',
        period: '第 125 至 153 天',
        headline: '二千年帝制落幕，主权首次归于“中华民国国民全体”',
        stats: [
          { label: '2月12日诏书', value: '隆裕太后颁诏退位 · 保留优待条件', ratio: 100 },
          { label: '3月10日就职', value: '袁世凯在北京就任临时大总统', ratio: 90 },
          { label: '3月11日约法', value: '确立责任内阁与公民基本权利', ratio: 95 },
        ],
        summary:
          '清帝和平退位避免了全国分裂与大规模内战，将满蒙回藏各族疆域和平移交民国；次月《中华民国临时约法》把国家主权从君主血统改写为国民全体。',
        detail:
          '然而北洋军权与地方财政并未随之驯服，纸面宪政与武人政治的博弈，成为民国初年持续数十年的难题。',
      },
    ],
    sources: [
      {
        label: '《中华民国临时约法》原件（1912年3月11日）',
        href: 'https://sunology.yatsen.gov.tw/detail/793b953d3a86b2f829a5d6959c0aa861/?seq=6',
      },
      {
        label: '辛亥革命博物院 · 共和之基历史陈列',
        href: 'https://www.1911museum.cn/view_59.html',
      },
    ],
  },
  {
    kind: 'relay',
    topicId: 'mongol-conquests',
    heading: '站赤与牌子：一条驿道背后的马、船与民力',
    title: '元代“站赤”驿传调度台：一面银字牌怎样调动帝国',
    prompt:
      '持八思巴字铁牌的使者从大都出发。点击沿途驿站机制，并切换“夏季水漫马道 / 汗国交战”状态，看清跨洲通信的真实成本与边界。',
    fallback:
      '元代牌子（圆牌、虎符、八思巴字银字铁牌）是使者在站赤系统换马、支粮的法定凭证。每处驿站由编籍站户世袭供应马匹、车辆、船只与口粮。夏汛马道被淹须改用船站；而1259年后四大汗国分立交战，使所谓“蒙古和平”始终伴随战火与沉重站役。',
    normalLabel: '常态驿道运行（大都至西北）',
    disruptedLabel: '模拟：夏季河水漫道与汗国交战',
    normalNote: '凭大汗牌子与铺马圣旨，急递使者日夜兼程换马，数千里军政文书得以在数周内直达宫廷。',
    disruptedNote:
      '一旦汛期冲断马道，驿站须立刻换船渡河；若跨入察合台或钦察汗国交战区，大都牌子便不再畅通无阻。',
    steps: [
      {
        date: '出发验凭',
        place: '大都（今北京）',
        actor: '通政院 · 奉旨使臣',
        summary:
          '按公干等级领用金、银或铁质嵌银八思巴字牌子与铺马圣旨，写明可支马匹数与沿途口粮标准。',
        disruptedSummary:
          '若系私商冒领或宗王滥发牌子，沿途驿站仍不得不先接待，导致站赤长期超负荷运转。',
      },
      {
        date: '陆站换乘',
        place: '华北与漠北站赤',
        actor: '世袭站户',
        summary: '站户按户籍常年备妥健马、草料与车具。使者系铃驰至，立刻换乘新鲜马匹奔赴下一站。',
        disruptedSummary:
          '马匹在急递中频频累死，赔补费用全压在站户头上，元代中后期屡见站户逃亡、典妻卖子。',
      },
      {
        date: '遇水换船',
        place: '河谷与江淮水站',
        actor: '水站船夫',
        summary: '江南与河湖交错地带设水站，凭同样牌子改换快船接力，将北方马道与南方水网接通。',
        disruptedSummary:
          '《元典章》曾专议夏汛漫道：水没马路时不得强逼陆站硬涉，必须由邻近水站备船接运使臣与贡物。',
      },
      {
        date: '跨汗国交界',
        place: '中亚与伊儿汗国边缘',
        actor: '使节 · 斡脱商队',
        summary: '元朝与伊儿汗国长期互派使节、工匠与医官，青花钴料、天文学与波斯纹样沿此双向流转。',
        disruptedSummary:
          '1260年后忽必烈与海都、察合台汗国在中亚连年激战，陆路商旅被迫屡次改道南洋海路。',
      },
    ],
    sources: [
      {
        label: '大都会艺术博物馆 · 元代嵌银八思巴字通行牌（1993.256）',
        href: 'https://www.metmuseum.org/art/collection/search/39624',
      },
      {
        label: '大都会艺术博物馆 · The Legacy of Genghis Khan',
        href: 'https://www.metmuseum.org/essays/the-legacy-of-genghis-khan',
      },
    ],
  },
  {
    kind: 'matrix',
    topicId: 'age-of-exploration',
    heading: '三条跨洋航线：风带、船损与世界版图',
    title: '1492—1522 三次跨洋远航实证对照台',
    prompt:
      '切换达·伽马、哥伦布与麦哲伦—埃尔卡诺三条航线，对比它们的风带策略、去返船只生还比例，以及抵达后遭遇的当地社会与后果。',
    fallback:
      '达·伽马1497年借南大西洋绕行风带绕过好望角、借东非领航跨印度洋抵达古里，4船去2船返；哥伦布1492年借东北信风西渡加勒比、走西风带返航，3船去2船返，开启美洲殖民剧变；麦哲伦1519年率5船270人西行，1522年埃尔卡诺仅率维多利亚号1船18名欧籍幸存者归来。',
    groupLabel: '选择跨洋航线',
    entries: [
      {
        label: '达·伽马（1497—1499）',
        period: '里斯本 ↔ 印度古里',
        headline: '放弃贴岸爬行，借南大西洋大回环闯入印度洋',
        stats: [
          { label: '去返船只留存', value: '4 船出发 → 2 船返航（50%）', ratio: 50 },
          { label: '去程风带策略', value: '佛得角离岸西绕南大西洋借西风', ratio: 80 },
          { label: '关键转折点', value: '马林迪借印度洋季风与领航东渡', ratio: 85 },
        ],
        summary:
          '绕过好望角后，葡萄牙人并非闯入无人之海，而是撞进了运转数百年的印度洋穆斯林与印度商贸网。古里市场对葡王廉价礼物兴味索然，葡方随后改用武装舰队强夺果阿、马六甲据点。',
        detail:
          '1499年返航带回的胡椒与肉桂收益远超远征成本，直接刺激欧洲列强把武装贸易站铺满印度洋。',
      },
      {
        label: '哥伦布（1492—1493）',
        period: '帕洛斯 ↔ 加勒比诸岛',
        headline: '算错地球周长，却摸透了大西洋信风与西风环流',
        stats: [
          { label: '去返船只留存', value: '3 船出发 → 2 船返航（67%）', ratio: 67 },
          { label: '去程风带策略', value: '南下加那利群岛，顺东北信风西行', ratio: 90 },
          { label: '返程风带策略', value: '北上亚速尔群岛，顺中纬西风东归', ratio: 90 },
        ],
        summary:
          '哥伦布严重低估欧亚间距，把加勒比群岛当成印度边缘；圣玛丽亚号在伊斯帕尼奥拉岛搁浅，留下首批欧洲据点。真正改变世界的不是1492年的登陆，而是次年17艘大船载来移民、马匹、甘蔗与病原体。',
        detail:
          '此后百年间，旧大陆天花麻疹叠加强迫矿役，令美洲原住民人口惨烈锐减；波托西与墨西哥白银随之重塑全球货币流向。',
      },
      {
        label: '麦哲伦—埃尔卡诺（1519—1522）',
        period: '首次环球航行 · 约 69,000 公里',
        headline: '5 艘船出发，3 年后只剩 1 艘满载丁香的残船归来',
        stats: [
          { label: '去返船只留存', value: '5 船出发 → 1 船返航（20%）', ratio: 20 },
          { label: '船员生还比例', value: '约 270 人出发 → 18 人随船归来', ratio: 7 },
          { label: '致命航段', value: '太平洋 98 天无补给横渡', ratio: 98 },
        ],
        summary:
          '越过圣胡利安港兵变与麦哲伦海峡后，太平洋的浩瀚彻底击碎了“绕过南美很快到亚洲”的幻想。1521年麦哲伦在菲律宾麦克坦战死，埃尔卡诺率维多利亚号避开葡军据点、孤舟绕好望角返回西班牙。',
        detail:
          '维多利亚号舱内二十余吨马鲁古丁香竟然覆盖了整支五船舰队的筹办成本，但航线的惨烈代价证明：常规跨太平洋航运仍需等待40年后乌达内塔找到北太平洋西风返航路。',
      },
    ],
    sources: [
      {
        label: '大都会艺术博物馆 · 十六世纪四桅与三桅帆船版画',
        href: 'https://www.metmuseum.org/art/collection/search/338712',
      },
      {
        label: 'OpenStax · World History: Maritime Exploration',
        href: 'https://openstax.org/books/world-history-volume-2/pages/1-1-early-globalization-and-the-atlantic-world',
      },
    ],
  },
  {
    kind: 'dossier',
    topicId: 'buddhist-texts-and-networks',
    heading: '须菩提与善现：一部佛经的两种译法',
    title: '长安译场：从梵语原词到两代汉译对读器',
    prompt:
      '切换三组真实案例，并排比较鸠摩罗什“旧译”与玄奘“新译”的取舍，以及从译经到东渡授戒的制度差异。',
    fallback:
      '公元403年鸠摩罗什在长安逍遥园主持译讲，手执梵本口译、姚兴执旧译校读、众僧辩难定稿。同一位佛弟子 Subhūti，鸠摩罗什依音译作“须菩提”且流畅易诵，玄奘依梵文字义新译作“善现”以求精确。到八世纪鉴真东渡，则说明仅有经卷不够，僧团受戒还需合格戒师亲临。',
    groupLabel: '选择译经与传播案例',
    cases: [
      {
        label: '同一个人：须菩提 vs 善现',
        tag: '音译与意译之争',
        takeaway: '《金刚经》里向佛陀提问的弟子梵名 Subhūti，两位大师做出了完全不同的汉字抉择。',
        cards: [
          {
            label: '鸠摩罗什旧译（约 402 年）',
            role: '《金刚般若波罗蜜经》· 音译求简明流畅',
            quote: '时长老须菩提在大众中，即从座起，偏袒右肩……',
            body: '保留梵音译作“须菩提”，句式贴合中土四言节奏，朗朗上口，迅速成为禅宗与民间诵习千年的通行本。',
          },
          {
            label: '玄奘新译（约 660—663 年）',
            role: '《大般若波罗蜜多经》卷五七七 · 意译求严谨',
            quote: '尔时具寿善现，即从座起，偏袒一肩……',
            body: '按梵语词根 su（善）+ bhūti（现/生）改译“善现”，称谓“长老”改作“具寿”，力图消除旧译省略与义理歧义。',
          },
        ],
      },
      {
        label: '逍遥园译场：谁在座中开口？',
        tag: '集体协作而非一人闭门',
        takeaway: '僧叡《大品经序》留下了中国翻译史上最早的“现场记录”：译经是一场公开辩论。',
        cards: [
          {
            label: '梵本口译与旧译对校',
            role: '鸠摩罗什 · 姚兴',
            quote: '法师手执胡本，口宣秦言……秦王躬览旧经，验其得失。',
            body: '鸠摩罗什逐句口讲梵本义理，后秦君主姚兴则手捧西晋旧译当场核对，哪里脱漏、哪里词不达意，立见分晓。',
          },
          {
            label: '众僧诘难与汉文润色',
            role: '僧叡 · 僧肇等数百学僧',
            quote: '咨谋详定，然后乃落笔。',
            body: '听懂佛理的僧人反复追问义界，擅长文章的笔受者把讨论锤炼成典雅汉语。传世卷首只署一人之名，背后实是大型学术工坊。',
          },
        ],
      },
      {
        label: '玄奘西行 vs 鉴真东渡',
        tag: '带回经卷与带去戒律',
        takeaway: '书卷可以装船跨海，但合格的僧团受戒资格必须由活生生的师承现场传递。',
        cards: [
          {
            label: '玄奘西行（629—645）',
            role: '长安 → 那烂陀 → 玉华宫',
            body: '偷渡玉门关西行十余年，带回梵本 657 部；归唐后在弘福寺、大慈恩寺主持庞大译场，19 年译出 1335 卷，创定“五不翻”准则。',
          },
          {
            label: '鉴真东渡（743—754）',
            role: '扬州大明寺 → 奈良东大寺',
            body: '日本早有佛经与寺院，却缺按律授具足戒的“三师七证”。66 岁双目失明的鉴真六次出海终抵奈良，在东大寺卢舍那佛前筑戒坛授戒。',
          },
        ],
      },
    ],
    sources: [
      {
        label: '僧叡《大品经序》（《出三藏记集》卷八）',
        href: 'https://zh.wikisource.org/wiki/出三藏記集/卷08',
      },
      {
        label: '大都会艺术博物馆 · 8世纪日本《因果经》绘卷',
        href: 'https://www.metmuseum.org/art/collection/search/690059',
      },
    ],
  },
  {
    kind: 'relay',
    topicId: 'qiaopi-remittances',
    heading: '从古巴到侨乡：一封侨批的五道凭证',
    title: '跨海银信闭环：一封古巴侨批怎样变成家里学费',
    prompt:
      '沿着中国华侨历史博物馆藏黄宝世家书，点击侨批从海外交款到家人回批的五个环节，再切换信中两笔汇款，看清每张凭证的真实效力。',
    fallback:
      '古巴华侨黄宝世家书中提及两笔经香港世赞转寄的港银：上月三百元尚在等待回音，本次新汇五百五十元写明供学费与家用。完整侨批要经历海外交款、帮单总包、口岸转兑、入村收条与家人回批五环，只有回批返抵海外，寄款人才真正安心。',
    normalLabel: '本次新汇：港银 550 元（学费与家用）',
    disruptedLabel: '上月旧账：港银 300 元（久候未见回批）',
    normalNote:
      '银与信合一：550 元港银附带明确家书嘱托，收款人既拿到钱，也知道父亲希望优先付清孩子学费。',
    disruptedNote:
      '寄款人手里只有交款凭据，在收到家乡签押的“回批”前，根本分不清是汇款受阻、延误，还是回信尚在海上。',
    steps: [
      {
        date: '第 1 环 · 海外交款',
        place: '古巴侨居地',
        actor: '黄宝世 · 代笔/批局',
        summary: '交出港银 550 元，当面写清乡里村名、收款亲属称谓，并附家书指定作学费与日常家用。',
        disruptedSummary:
          '上月已按同样办法托付港银 300 元，手里仅留存一纸受托凭证，证明“钱已交出”而非“家已收到”。',
      },
      {
        date: '第 2 环 · 帮单与总包',
        place: '跨洋邮路 / 水客',
        actor: '批局或水客',
        summary: '多户华侨零散银信按乡籍汇总成“总包”与“帮单”，分担跨洋邮资与汇兑风险。',
        disruptedSummary: '若逢战乱、船期脱班或海关查验，整批总包可能在港口滞留数周乃至数月。',
      },
      {
        date: '第 3 环 · 口岸转兑',
        place: '香港（世赞经手）',
        actor: '香港联号 / 商号',
        summary: '香港作为金融中转枢纽结算外币与港银，再通过汇票或商号往来账拨付闽粤口岸联号。',
        disruptedSummary: '资金结算与原件信封常分头走账，一旦口岸商号周转吃紧，兑付次序就会推迟。',
      },
      {
        date: '第 4 环 · 派送入村签收',
        place: '闽粤侨乡村社',
        actor: '批脚（派送员）',
        summary: '熟门熟路的批脚翻山进村，核对亲属名号当面点交现款，请收款人在“收条”上画押或盖章。',
        disruptedSummary:
          '若无签押收条，侨批局便无法销账；老批局之所以百年立信，全靠这一步“送银到户”。',
      },
      {
        date: '第 5 环 · 家人写就回批',
        place: '侨乡 → 古巴',
        actor: '留乡家人',
        summary: '家人收到后即请代笔写下“回批”，报明银数收妥、孩子入学与老人安康，沿原网寄回海外。',
        disruptedSummary:
          '黄宝世之所以在新信开头追问 300 元下落，正是因为这最关键的一纸“回批”尚未跨越太平洋回到他手中。',
      },
    ],
    sources: [
      {
        label: '中国华侨历史博物馆 · 馆藏黄宝世家信与新加坡长安旅店账册',
        href: 'https://www.ocmuseum.cn/a/diancang/reservation/wenzhang/2024/0130/1208.html',
      },
      {
        label: '中国国家博物馆 · 蔡少明捐赠侨批文物（总包、帮单、存根、收条、汇票）',
        href: 'https://www.chnmuseum.cn/zp/jzrgs/202203/t20220317_254392.shtml',
      },
    ],
  },
  {
    kind: 'dossier',
    topicId: 'constitutions-rights-and-participation',
    heading: '1789到1804：三份文献里的自由与边界',
    title: '大西洋革命三份宪法性文献并读台',
    prompt:
      '切换三个核心议题，把 1789 年法国《人权宣言》、1801 年《圣多明各宪法》与 1804 年《海地独立宣言》并排对照，看“普遍人权”如何被加勒比种植园逼出真正含义。',
    fallback:
      '1789年法国《人权宣言》宣告人生而自由平等，却在殖民地蓄奴问题上长期回避；1801年杜桑·卢维杜尔宪法永久废除奴隶制，同时维持法国殖民地名义并强制种植园劳动；1804年海地打退拿破仑远征军宣布独立，成为美洲首个废奴黑人共和国。',
    groupLabel: '选择对比议题',
    cases: [
      {
        label: '议题一：奴隶制存废',
        tag: '普遍人权的试金石',
        takeaway:
          '巴黎的口号没有自动打开种植园的铁链；真正迫使法国在1794年废奴的，是1791年圣多明各十万奴隶起义。',
        cards: [
          {
            label: '1789 法国《人权宣言》',
            role: '巴黎国民议会',
            quote: '在权利方面，人们生来是而且始终是自由平等的。',
            body: '正文只字未提海外殖民地数十万被奴役者。法国港口商人与种植园主强烈游说，令制宪议会多年回避废奴。',
          },
          {
            label: '1801 《圣多明各宪法》',
            role: '杜桑·卢维杜尔主持制定',
            quote: '本领土内不得存在奴隶，奴役制在此永久废除。',
            body: '第 3 条直接把自由写入成文宪法，人人不分肤色皆可凭才干出任一切公职。',
          },
          {
            label: '1804 《海地独立宣言》',
            role: '戈纳伊夫 · 德萨林等将领',
            quote: '要么自由地活，要么死去。',
            body: '在击退拿破仑试图恢复奴隶制的远征军后，以独立国家身份彻底封死复辟蓄奴的通道。',
          },
        ],
      },
      {
        label: '议题二：政治主权与归属',
        tag: '自治殖民地到独立共和国',
        takeaway:
          '直到拿破仑派兵抓走杜桑、恢复周边殖民地蓄奴，圣多明各才彻底告别“法国殖民地”名义。',
        cards: [
          {
            label: '1789 法国《人权宣言》',
            role: '宗主国视角',
            body: '主权属于法兰西国民，但海外糖料殖民地被视为帝国财源——圣多明各一地便供应了当时欧洲约四成蔗糖与六成咖啡。',
          },
          {
            label: '1801 《圣多明各宪法》',
            role: '自治而不独立',
            body: '题名页仍赫然印着“圣多明各法国殖民地宪法”，宣布自身属法兰西帝国但适用特殊法律，杜桑为终身总督，引发拿破仑震怒。',
          },
          {
            label: '1804 《海地独立宣言》',
            role: '彻底断绝宗主关系',
            body: '启用原住民泰诺语旧名“海地”（Ayiti），成为继美国之后西半球第二个独立国家，也是世界史上首个由奴隶起义建立的国家。',
          },
        ],
      },
      {
        label: '议题三：解放后的土地与劳动',
        tag: '自由人还要不要回甘蔗地？',
        takeaway: '废奴之后立刻面临财政死结：没有蔗糖出口，就买不到保卫自由所需的枪械与军饷。',
        cards: [
          {
            label: '1801 宪法与《劳动条例》',
            role: '强制留在种植园',
            body: '杜桑恢复大种植园出口经济，严禁前奴隶擅离农场，改付产值四分之一作酬劳，引发许多渴望自耕小块土地的前奴隶强烈反感。',
          },
          {
            label: '1804 独立后的封锁与赔款',
            role: '外交孤立与 1825 年债务',
            body: '美欧蓄奴大国长期孤立海地；1825年法国军舰压境，迫使海地签署 1.5 亿法郎巨额“赔款”以换取外交承认，债务重负拖累其百余年发展。',
          },
        ],
      },
    ],
    sources: [
      {
        label: '1801年《圣多明各法国殖民地宪法》题名页原印本',
        href: 'https://commons.wikimedia.org/wiki/File:Constitution_de_la_colonie_fran%C3%A7aise_de_Saint-Domingue,_8_juillet_1801,_page_de_titre.png',
      },
      {
        label: 'OpenStax · The Haitian Revolution',
        href: 'https://openstax.org/books/world-history-volume-2/pages/7-3-the-haitian-revolution',
      },
    ],
  },
  {
    kind: 'relay',
    topicId: 'industry-transport-and-life',
    heading: '从飞梭到兰开夏棉荒：一匹棉布的跨洋链条',
    title: '工业化跨洋供应链推演（1733—1862）',
    prompt:
      '观察一匹棉布怎样把英国纺厂、大西洋航运和美国南方种植园绑死在一起；切换“1861 美国内战封锁”，看工厂工时与街区生计如何连锁震荡。',
    fallback:
      '1733年飞梭令织布变快而闹“纱荒”，倒逼珍妮机、水力纺机与蒸汽纺厂集中到曼彻斯特；英国棉纺高度依赖美国南方奴役种植园的原棉。1861年美国内战爆发、北方封锁南方港口，引发兰开夏“棉荒”，大量工厂停工，工人家庭生计骤断。',
    normalLabel: '1850s 常规跨洋生产',
    disruptedLabel: '模拟：1861—1862 港口封锁与兰开夏棉荒',
    normalNote:
      '原棉源源不断自新奥尔良、查尔斯顿运抵利物浦，经运河与铁路送进曼彻斯特厂房，织成棉布销往全球。',
    disruptedNote:
      '北方联邦海军封锁美国南方港口后，兰开夏原棉库存迅速见底，半数以上棉纺厂缩减工时或彻底关门。',
    steps: [
      {
        date: '1733 织机提速',
        place: '兰开夏农家作坊',
        actor: '约翰·凯 · 织工',
        summary:
          '飞梭让一名织工更快送过纬纱，织布效率陡增，却造成严重的“纱荒”——四五个纺妇供不上一台织机。',
        disruptedSummary:
          '技术把分散的家庭手艺推向集中生产，家庭一旦离开土地靠纯工资度日，便失去了灾荒时的自给缓冲。',
      },
      {
        date: '1769—1830 工厂与蒸汽',
        place: '曼彻斯特与周边城镇',
        actor: '厂主 · 纺纱女工与童工',
        summary:
          '阿克莱特水力纺机与瓦特蒸汽机把成排纱锭集中进多层厂房，工人按钟声上下班，城市人口十年翻番。',
        disruptedSummary:
          '棉荒来袭时，昂贵的蒸汽机与厂房闲置生锈，厂主立刻削减班次或停薪裁员，成千上万家庭付不起房租。',
      },
      {
        date: '1793—1860 棉花帝国',
        place: '美国南方 → 利物浦港',
        actor: '被奴役劳工 · 棉花货商',
        summary:
          '轧棉机让短绒棉迅速扩张，1860年英国进口原棉约八成来自美国南方种植园，厂房效率与强迫劳动连成一线。',
        disruptedSummary:
          '1861年4月美国内战爆发，北方封锁南方港口，新奥尔良河堤棉包堆积如山却运不出海，利物浦棉价暴涨数倍。',
      },
      {
        date: '1862 街区危机与抉择',
        place: '兰开夏棉业城镇',
        actor: '失业工人 · 救济委员会',
        summary:
          '平常靠全家多人周薪维持的拥挤街区，同时承受着排污不足与高密度传染病风险，迫使英国出台1848年公共卫生法。',
        disruptedSummary:
          '数十万工人依赖救济粥棚过冬；令人震撼的是，即便深陷停工饥寒，曼彻斯特工人集会仍致信林肯表态支持废奴。',
      },
    ],
    metrics: [
      {
        label: '兰开夏原棉到港',
        normalValue: 92,
        disruptedValue: 20,
        normalText: '常态高负荷（美棉占约 80%）',
        disruptedText: '骤降逾七成（被迫急寻印度、埃及棉替代）',
      },
      {
        label: '棉纺厂开工率',
        normalValue: 90,
        disruptedValue: 35,
        normalText: '日均 10–12 小时满负荷运转',
        disruptedText: '大片停工或每周仅开 2–3 天',
      },
      {
        label: '工人家庭周薪余度',
        normalValue: 68,
        disruptedValue: 18,
        normalText: '勉强覆盖房租与主食',
        disruptedText: '典当衣物 · 依赖济贫院与公共救济',
      },
    ],
    sources: [
      {
        label: '英国科学博物馆集团 · 1861年“Cotton Is King!”讽刺信封',
        href: 'https://collection.sciencemuseumgroup.org.uk/documents/aa110050516/union-patriotic-envelope-no-2-cotton-is-king',
      },
      {
        label: '英国议会 · The 1848 Public Health Act',
        href: 'https://www.parliament.uk/about/living-heritage/transformingsociety/towncountry/towns/tyne-and-wear-case-study/about-the-group/public-administration/the-1848-public-health-act/',
      },
    ],
  },
  {
    kind: 'dossier',
    topicId: 'world-wars',
    heading: '口头归还与第156条：山东交涉原约拆解',
    title: '1898—1922 山东权益交涉：外交辞令 vs 法律落权',
    prompt:
      '依次切换四个交涉节点，并排对照各国在谈判桌上的口头表态与写进白纸黑字条约的实际控制权，看清中国代表为何在 1919 年 6 月 28 日拒绝签字。',
    fallback:
      '1898年德国强租胶州湾并取得胶济铁路与矿权；1914年日军乘一战攻占青岛并控制铁路；1919年巴黎和会日方口头称将归还主权，《凡尔赛条约》第156、158条却把德国在山东全部铁路、矿山、海底电缆与账册直接让与日本；五四运动爆发，6月28日中国拒签；直到1922年华盛顿会议中日另签条约，胶州湾归还，中国以赎买方式收回胶济铁路。',
    groupLabel: '选择山东问题阶段',
    cases: [
      {
        label: '1898 德国胶澳租约',
        tag: '租借地背后的铁路触手',
        takeaway: '胶州湾只是一圈海湾，但全长近四百公里的胶济铁路把德国势力直接插进山东腹地济南。',
        cards: [
          {
            label: '地图边界',
            role: '胶州湾 99 年租借地',
            body: '德国借“巨野教案”出兵占领胶州湾，迫使清廷签约，租借青岛及周边海湾 99 年，建深水港与海军基地。',
          },
          {
            label: '延伸特权',
            role: '胶济铁路与沿线三十里矿权',
            body: '德国同步攫取修筑青岛至济南铁路及铁路两侧三十里内采矿权。1904年全线通车，把山东煤炭与土产直接汇向青岛港。',
          },
        ],
      },
      {
        label: '1914—1918 一战易手',
        tag: '同属战胜国，筹码完全不对等',
        takeaway:
          '日本早已派兵占领青岛并同英法私订密约；中国1917年参战、派十四万华工赴欧，却仍难撼动强权密约。',
        cards: [
          {
            label: '中国立场',
            role: '1917年对德宣战 · 14万华工赴欧',
            body: '中国既已对德宣战，中德原有条约自动废止，德国在山东权益理应直接归还原主中国。',
          },
          {
            label: '日本筹码',
            role: '既成占领 + 战时密约',
            body: '1914年11月日军攻克青岛并接管胶济铁路；1917年又同英、法、俄达成密约换取战后支持其继承德国山东权益。',
          },
        ],
      },
      {
        label: '1919.4.30 巴黎和会与第156条',
        tag: '口头说“还”，条文给“日”',
        takeaway:
          '白纸黑字先把铁路、矿山、站房、车辆和所有权契交给日本，再谈“日后归还”，主客彻底倒置。',
        cards: [
          {
            label: '会议室里的口头说法',
            role: '日本代表 1919年4月30日',
            quote: '日本愿将山东半岛完整主权交还中国，仅保留原属德国之经济特权……',
            body: '同时要求在青岛设日本居留地、在胶济铁路设特别警察——相当于交回空壳名义，握紧港口与铁路实权。',
          },
          {
            label: '《凡尔赛条约》第 156、158 条',
            role: '具有法律约束力的正式条文',
            quote:
              '德国将胶州领土、铁路、矿产及海底电线一切权利让与日本……并将一切档案、登记册、图纸与权契移交日本。',
            body: '条文里没有半句强制日本归还中国的期限或条款。中国代表请求保留山东条款被克里孟梭拒绝，6月28日断然缺席签字。',
          },
        ],
      },
      {
        label: '1922 华盛顿中日条约',
        tag: '拒签之后，三年谈判方见落袋',
        takeaway:
          '拒签保住了法理底线；三年后借英美牵制日本的国际变局，港口归还，铁路则以重金赎回。',
        cards: [
          {
            label: '胶州湾租借地',
            role: '1922年12月10日正式交还',
            body: '中日于1922年2月4日签订《解决山东悬案条约》，年底胶澳旧租借地交还中国，日军撤离，青岛海关与盐务另办移交。',
          },
          {
            label: '胶济铁路',
            role: '以 4000 万金马克国库券赎买',
            body: '中国须按德产估价向日本支付赎金，赎清前仍须任用日籍车务与会计人员。主权归属虽定，经济与管理拉锯仍持续多年。',
          },
        ],
      },
    ],
    sources: [
      {
        label: '《凡尔赛条约》第156—158条原文（Avalon Project）',
        href: 'https://avalon.law.yale.edu/imt/partiv.asp',
      },
      {
        label: '美国国务院历史文献 · 1919年4月30日巴黎和会四人会议记录',
        href: 'https://history.state.gov/historicaldocuments/frus1919Parisv05/d36',
      },
    ],
  },
  {
    kind: 'scroll',
    topicId: 'writing-and-knowledge',
    heading: '展开868年《金刚经》：一卷木刻书的物理结构',
    title: '敦煌咸通九年《金刚经》卷轴结构导览（自右向左展开）',
    prompt:
      '这卷现存最早有明确纪年的完整雕版印刷品全长约 5 米，由七张纸首尾粘接而成。按古人展卷顺序自右向左点击四个部位，看木刻如何把“抄一卷”变成“印千卷”。',
    fallback:
      '大英图书馆藏敦煌 Or.8210/P.2《金刚经》印于唐咸通九年（868年），全卷约5米，由7张麻纸拼接。自右向左依次为：卷首《祇树给孤独园说法图》木刻扉画、经题与竖排雕版经文、粘接拼缝及校刻细节，以及卷末“咸通九年四月十五日王玠为二亲敬造普施”施印题记。',
    directionHint: '古卷展阅方向：自右向左依次展开 ⇠',
    segments: [
      {
        id: 'frontispiece',
        label: '① 卷首扉画',
        position: '最右端 · 第 1 张纸',
        badge: '线条极精的木刻版画',
        excerpt: '祇树给孤独园说法图',
        summary:
          '展卷先见佛陀端坐莲台说法，须菩提长跪问法，周围罗汉、天人与供案层次分明，线条细腻流畅。',
        detail:
          '如此纯熟的刀法与构图绝非雕版印刷的“首次试手”，直接证明在 868 年之前，中唐雕版技艺已在民间和佛寺演练多年。',
      },
      {
        id: 'body',
        label: '② 七纸木刻正文',
        position: '中段 · 第 2—6 张纸',
        badge: '一版一纸 · 刷印粘接',
        excerpt: '如是我闻，一时佛在舍卫国祇树给孤独园……',
        summary:
          '工匠先反写书稿贴于木板，逐字刻出阳文，刷墨覆纸拓印成单张，再将七张印纸首尾相接裱成近 5 米长卷。',
        detail:
          '刻板前期投入比手抄高得多，但只要印数达到数十上百份，单卷成本骤降，且免去了抄手每次抄写都可能引入的新错字。',
      },
      {
        id: 'format',
        label: '③ 从卷轴到册页',
        position: '装帧演进关键点',
        badge: '为什么后来改用“翻页书”',
        summary:
          '868年《金刚经》仍是沿袭手抄时代的卷轴装——想查中间某句，必须把前几米一路展开再卷回。',
        detail:
          '随着雕版印书在五代与宋代大规模走向儒经、史书与医书，便于快速检索的经折装、蝴蝶装、包背装与线装逐步取代了卷轴。',
      },
      {
        id: 'colophon',
        label: '④ 卷末施印题记',
        position: '最左端 · 第 7 张纸尾',
        badge: '868年5月11日',
        excerpt: '咸通九年四月十五日王玠为二亲敬造普施。',
        summary:
          '短短十六字同时交代了精确纪年（公元868年）、出资人姓名（王玠）与出资动机（为双亲祈福、免费广施）。',
        detail:
          '宗教功德需求给了早期雕版最稳定的订单来源：既然信众相信印施佛经越多功德越大，能成批复制的木刻版自然大行其道。',
      },
    ],
    sources: [
      {
        label: '大英图书馆 · The Diamond Sutra (Or.8210/P.2)',
        href: 'https://www.bl.uk/collection-items/the-diamond-sutra',
      },
      {
        label: '敦煌《金刚经》卷首公有领域图版',
        href: 'https://commons.wikimedia.org/wiki/File:Jingangjing.jpg',
      },
    ],
  },
  {
    kind: 'relay',
    topicId: 'disease-medicine-public-health',
    heading: '1796到1980：人类根除天花的四道防线',
    title: '天花终结倒计时：为什么“全民普种”反而不够？',
    prompt:
      '沿着近两百年的抗疫里程碑点击各节点，再切换“单纯普种”与“主动搜寻 + 环形接种”策略，看懂人类如何揪出全球最后一位自然感染者。',
    fallback:
      '1796年詹纳以牛痘试验开辟预防新路，但170年后全球每年仍有上千万例天花。1967年世界卫生组织启动强化根除计划，转向“监测—围堵”（主动逐户搜寻病例并对其周边接触者实施环形接种）。1977年10月索马里厨师阿里·毛·马林成为最后一例自然感染者，经两年全球核查无新发后，1980年5月8日世界卫生大会宣告天花根除。',
    normalLabel: 'WHO 策略：主动搜寻 + 环形接种',
    disruptedLabel: '对比：只靠常规普种、坐等医院上报',
    normalNote:
      '与其在交通闭塞地区强求 100% 普种，不如悬赏逐户找病人，一发现即封锁其接触圈接种，直接掐断传播链。',
    disruptedNote:
      '偏远乡村病人根本不到医院看病，报表上写着“零病例”往往只是漏报，病毒会在盲区里反复卷土重来。',
    steps: [
      {
        date: '1796 · 英国伯克利',
        place: '詹纳牛痘试验',
        actor: '爱德华·詹纳',
        summary:
          '以温和牛痘替代高风险人痘，让免疫保护得以跨洋推广；但手握疫苗不等于能覆盖全球每一个村落。',
        disruptedSummary:
          '疫苗诞生一个半世纪后，20世纪60年代初全球仍有三十余国流行天花，每年致死约两百万人。',
      },
      {
        date: '1910—1911 · 中国东北',
        place: '哈尔滨肺鼠疫防疫',
        actor: '伍连德与防疫团队',
        summary:
          '虽属鼠疫而非天花，却率先在铁路时代证明：精准病原判断必须配合交通检疫、分区隔离与口罩防护，方能切断现代交通线上的大流行。',
        disruptedSummary:
          '若只守诊室治病而不锁住铁路站口与聚集客栈，飞沫传播的烈性传染病会沿干线在数周内席卷华北。',
      },
      {
        date: '1967—1977 · 全球围堵',
        place: '南亚与非洲之角',
        actor: 'WHO 与数十万基层卫生员',
        summary:
          '采用冻干耐热疫苗、分叉接种针与“环形接种”：基层人员带着天花照片逐村敲门问诊，发现一例便迅速为周围数百接触者接种。',
        disruptedSummary:
          '即使某省接种率达到 80%，剩余 20% 聚集在偏远游牧区或城郊贫民区，仍足够病毒世代流传。',
      },
      {
        date: '1977.10 → 1980.5.8',
        place: '索马里梅尔卡 → 日内瓦',
        actor: '阿里·毛·马林 · 全球认证委员会',
        summary:
          '医院厨师马林先被误诊为疟疾和水痘，确诊天花康复后，全球又苦寻核查整整两年确认无新发自然病例，1980年世界卫生大会终签认证。',
        disruptedSummary:
          '1978年英国伯明翰发生实验室泄漏事故，提醒世人自然传播虽已终结，病毒样本的生物安全管理仍须严防死守。',
      },
    ],
    sources: [
      {
        label: '世界卫生组织 · History of Smallpox Vaccination',
        href: 'https://www.who.int/news-room/spotlight/history-of-vaccination/history-of-smallpox-vaccination',
      },
      {
        label: 'CDC 公共卫生影像库 · 天花根除档案',
        href: 'https://phil.cdc.gov/',
      },
    ],
  },
  {
    kind: 'matrix',
    topicId: 'west-asian-urban-worlds',
    heading: '把三座古城的物证摊在同一张桌上',
    title: '五千年前三座古城供养机制对照台',
    prompt:
      '切换两河流域的乌鲁克、印度河流域的摩亨佐达罗与秘鲁苏佩河谷的卡拉尔，同维度比较它们怎样在完全隔绝的大陆上养活成千上万脱离农田的市民。',
    fallback:
      '公元前3000年前后，乌鲁克依靠两河灌溉大麦与神庙泥板粮账集中再分配；摩亨佐达罗依靠印度河冲积农业，留下高度规划的砖井与街沟排水系统，但文字迄今未释读；秘鲁卡拉尔位于距海25公里的干旱河谷，以河谷棉花换取沿海鳀鱼贝类，靠山海互补供养神庙与聚落。',
    groupLabel: '选择五千年前古城',
    entries: [
      {
        label: '乌鲁克（约前 3100）',
        period: '伊拉克南部 · 两河下游',
        headline: '世界最早的大都市之一：用泥板把每笔大麦记清',
        stats: [
          { label: '核心水土条件', value: '幼发拉底河冲积平原 · 人工引水灌溉', ratio: 85 },
          { label: '最硬考古物证', value: '约前3100年楔形文字前身谷物账板', ratio: 95 },
          { label: '文字释读程度', value: '可辨大麦/数量符号，账目功能明确', ratio: 80 },
        ],
        summary:
          '城内神庙与公共建筑聚集了大量脱产祭司、工匠与建筑者。收获集中在春夏，发粮却要撑满全年，于是诞生了巴掌大的泥板账本，刻下谷物图符与圆形数目压痕。',
        detail:
          '泥板既用来核查入库与分发，也催生了人类最早的成体系文字——文字最初不是用来写诗，而是用来对账的。',
      },
      {
        label: '摩亨佐达罗（约前 2500）',
        period: '巴基斯坦 · 印度河流域',
        headline: '看不到宫殿铭文，却到处是水井、浴室与地下砖沟',
        stats: [
          { label: '核心水土条件', value: '印度河泛滥平原 · 麦类与棉花农作', ratio: 85 },
          { label: '最硬考古物证', value: '全城标准烧砖 · 700余口水井与街巷暗渠', ratio: 95 },
          { label: '文字释读程度', value: '印章符号尚无公认破译，政体归属成谜', ratio: 15 },
        ],
        summary:
          '街区按棋盘规划，几乎每户住宅都有陶管或砖沟接入街道主排水道，并配有沉沙池方便清淤。一套覆盖全城的供排水网，意味着背后存在极强的公共组织力与持续维护。',
        detail:
          '但遗址里既没有巨型帝王陵墓，也没有读得懂的王室纪功碑，证明早期大型城市未必都走“神权王宫”这一种模子。',
      },
      {
        label: '卡拉尔（约前 3000）',
        period: '秘鲁中部 · 苏佩河谷',
        headline: '没有陶器和大牲畜，却用河谷棉花换来满筐海鱼',
        stats: [
          { label: '核心水土条件', value: '距太平洋 25 公里干旱台地 · 河谷引水', ratio: 65 },
          { label: '最硬考古物证', value: '阶梯金字塔、下沉广场、棉花籽与鳀鱼骨', ratio: 90 },
          { label: '文字释读程度', value: '无书写文字，发现早期结绳（奇普）线索', ratio: 25 },
        ],
        summary:
          '苏佩河谷种得出棉花、南瓜与豆类，却缺少高蛋白肉食；二十多公里外的太平洋海岸盛产鳀鱼与贝类，却急需耐泡耐磨的棉线织渔网。内陆与海岸的物产互补撑起了美洲最古老的城市群。',
        detail: '三座古城彼此远隔重洋、互不知晓，却在同一千年里各自摸索出了养活城市的三条道路。',
      },
    ],
    sources: [
      {
        label: '大都会艺术博物馆 · 约前3100年乌鲁克谷物账板（1988.433.1）',
        href: 'https://www.metmuseum.org/art/collection/search/327384',
      },
      {
        label: 'UNESCO · Sacred City of Caral-Supe & Moenjodaro',
        href: 'https://whc.unesco.org/en/list/1269/',
      },
    ],
  },
]

export const porcelainLab: MatrixLabConfig = {
  kind: 'matrix',
  topicId: 'porcelain-world',
  heading: '远方买家的纹章，怎样画上景德镇瓷瓶',
  title: '跨洋定制瓷器实证对照：从倒置王冠到精准纹章',
  prompt:
    '对照三件跨越两百年的外销定制瓷，观察欧洲买家如何把家族徽记、商船公司缩写和彩色设计稿跨越万里送到东亚窑场。',
  fallback:
    '约1520—1540年景德镇为葡萄牙烧制的青花执壶将王冠画倒，反映早期转手传图的误差；约1660年明清易代景德镇战乱，荷兰东印度公司转赴日本有田烧制VOC青花盘；到1739—1743年，广州与景德镇已能对照英国原稿精确彩绘复杂纹章。',
  groupLabel: '选择外销定制案例',
  entries: [
    {
      label: '1520—1540 葡萄牙倒置纹章执壶',
      period: '明正德—嘉靖 · 景德镇',
      headline: '王室盾牌被画倒了，却正好定格了早期跨洋订单的传图误差',
      stats: [
        { label: '产地与工艺', value: '江西景德镇 · 釉下青花', ratio: 80 },
        { label: '订单误差', value: '王冠倒悬于盾牌下方', ratio: 90 },
        { label: '转运路径', value: '景德镇 → 广东沿海 → 马六甲 → 里斯本', ratio: 75 },
      ],
      summary:
        '葡萄牙商人初抵华南，携铜版或蜡印图样托人转订。景德镇窑工从未见过欧洲王室徽章，在多手转抄中把上下画反，反而成为最早一批欧洲定制中国瓷的铁证。',
      detail: '现藏纽约大都会艺术博物馆（馆藏号 1961.196），是正文所配实物原件。',
    },
    {
      label: '1660 日本有田 VOC 青花盘',
      period: '明清易代 · 景德镇供应中断',
      headline: '当中国窑火暂歇，荷兰东印度公司立刻寻找替代产区',
      stats: [
        { label: '产地与工艺', value: '日本九州有田窑 · 青花', ratio: 75 },
        { label: '盘心标识', value: '荷兰东印度公司交叠字母 VOC', ratio: 85 },
        { label: '全球供应链', value: '景德镇停摆 → 长崎出岛接单', ratio: 88 },
      ],
      summary:
        '十七世纪中叶明清战乱与海禁打断了景德镇外销。荷兰东印度公司不愿空舱，迅速把木模与图样带到日本有田，催生了伊万里外销瓷的黄金时代。',
      detail: '等到清康熙年间海禁重开、景德镇复烧，欧洲市场已成为中日窑场正面竞争的全球舞台。',
    },
    {
      label: '1739—1743 英国纹章彩绘盘',
      period: '清乾隆 · 景德镇烧胎 + 广州加彩',
      headline: '手握伦敦寄来的原色图稿，误差几乎归零',
      stats: [
        { label: '产地与分工', value: '景德镇白瓷 → 广州十三行广彩加绘', ratio: 95 },
        { label: '订单周期', value: '下单到收货往返海程约 18–24 个月', ratio: 92 },
        { label: '精准度', value: '红金黑纹章与存世设计稿分毫不差', ratio: 98 },
      ],
      summary:
        '十八世纪英国贵族甚至会把印有家族纹章的藏书票装船寄到广州。景德镇先烧出标准素白胎，越过大庾岭运到广州彩绘作坊照稿精描、低温烘烤，把复杂分工推向极致。',
      detail:
        '一件英国餐桌上的纹章瓷盘，背后串联起赣江船夫、大庾岭挑夫、广州画师与东印度公司商船。',
    },
  ],
  sources: [
    {
      label: '大都会艺术博物馆 · 葡萄牙纹章青花执壶（1961.196）',
      href: 'https://www.metmuseum.org/art/collection/search/202581',
    },
    {
      label: '宋应星《天工开物·陶埏》（1637）',
      href: 'https://commons.wikimedia.org/wiki/File:Pottery_workshop_-_technology_from_the_time_of_the_Ming_dynasty.jpg',
    },
  ],
}

export const historyLabByTopic = new Map<string, HistoryLabConfig>([
  ...historyLabs.map((lab) => [lab.topicId, lab] as const),
  [porcelainLab.topicId, porcelainLab],
])
