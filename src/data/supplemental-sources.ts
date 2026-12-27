import type { Source } from '../types'

// The notes identify what each text or collection documents. Keep the original
// references too, including earlier requests that could not be archived.
export const eventReadingSources: Record<string, Source[]> = {
  'world-ashoka': [
    {
      title: '哥伦比亚大学教学资料 · The Edicts of Asoka',
      url: 'https://www.columbia.edu/itc/religion/f2001/docs/edicts_asoka.pdf',
      note: '英译第3—4页第十三号摩崖诏令，征服、亲友离散、林地居民和对子孙的告诫。另见第2页第十一、十二号。',
    },
  ],
  'region-ashoka-inscriptions': [
    {
      title: '福特汉姆大学史料库 · Ashoka, The Rock Edicts',
      url: 'https://sourcebooks.fordham.edu/india/ashoka-edicts.asp',
      note: '导言说明摩崖和石柱上的诏令，下附诏令英译选段。',
    },
  ],
  'exp-em-longitude-act': [
    {
      title: '格林尼治皇家博物馆，H1试航、1737年经费和巴巴多斯试验',
      url: 'https://www.rmg.co.uk/stories/time/harrisons-clocks-longitude-problem',
    },
    {
      title: '英国经度法案原文辑录，1765年法案追述1714年三档奖金和海试要求',
      url: 'https://www.royalobservatorygreenwich.org/articles.php?article=1311',
    },
    {
      title: '格林尼治天文台史料，海上经度的几种解法与《航海历》',
      url: 'https://www.royalobservatorygreenwich.org/articles.php?article=1290',
    },
  ],
  'exp-em-harrison-h4': [
    {
      title: '格林尼治皇家博物馆，哈里森的四台计时器及两次海试',
      url: 'https://www.rmg.co.uk/stories/time/harrisons-clocks-longitude-problem',
    },
    {
      title: '格林尼治皇家博物馆，H4 实物与尺寸，ZAA0037',
      url: 'https://www.rmg.co.uk/collections/objects/rmgc-object-79142',
    },
    {
      title: '经度委员会关于分期支付和公开构造的建议，1765年手稿 BGN/9',
      url: 'https://www.rmg.co.uk/collections/objects/rmgc-object-478820',
    },
    {
      title: '格林尼治皇家博物馆，肯德尔制作的 K1，ZAA0038',
      url: 'https://www.rmg.co.uk/sites/default/files/import/media/pdf/K1.pdf',
    },
  ],
  'exp-em-royal-society': [
    {
      title: '英国皇家学会 · On this day',
      url: 'https://royalsociety.org/blog/2021/11/on-this-day/',
      note: '1660年11月28日讲座后的十二人名单，列出雷恩和波义耳。',
    },
    {
      title: '英国皇家学会 · History of the Royal Society',
      url: 'https://royalsociety.org/about-us/who-we-are/history/',
      note: '首次集会、每周例会、1662年特许状、秘书及实验演示负责人。',
    },
    {
      title: '英国皇家学会 · 360 years of Royal Society Publishing',
      url: 'https://royalsociety.org/journals/publishing-activities/publishing350/publishing360/',
      note: 'History of the Philosophical Transactions 一节，区分创刊与1832年引入系统同行评审。',
    },
  ],
  'uruk-city': [
    {
      title: '联合国教科文组织世界遗产中心 · 伊拉克南部沼泽与两河流域城市遗址',
      url: 'https://whc.unesco.org/en/list/1481/',
      note: '“突出普遍价值”部分说明乌鲁克等早期城市与水系、农业、文字记录的关系。',
    },
  ],
  'region-lothal-crafts': [
    {
      title: '印度提交的世界遗产预备名单 · 洛塔尔港口聚落遗址',
      url: 'https://whc.unesco.org/en/tentativelists/5918/',
      note: '遗址描述列出下城制珠作坊、仓库和出土遗物。对大型水池功能的解释属于申报方的观点。',
    },
  ],
  'region-enheduanna-hymns': [
    {
      title: '牛津大学苏美尔文学电子文库 · 《伊南娜颂》英译',
      url: 'https://etcsl.orinst.ox.ac.uk/section4/tr4072.htm',
      note: '第66至73行，诗中的叙述者自称为女祭司恩赫杜安娜。',
    },
    {
      title: '宾夕法尼亚大学博物馆 · 恩赫杜安娜圆盘浮雕',
      url: 'https://collections.penn.museum/collections/object/293415',
      note: '馆藏号 B16665。藏品说明介绍祭祀浮雕和铭文，注明她是萨尔贡之女。',
    },
  ],
  'region-ashurbanipal-library': [
    {
      title: '《伊拉克》学刊 · 大英博物馆亚述巴尼拔图书馆研究项目',
      url: 'https://www.cambridge.org/core/journals/iraq/article/abs/british-museums-ashurbanipal-library-project/7C28D97A9B23569B7A0037AFA196A859',
      note: '摘要说明如何从尼尼微出土的泥板中辨认亚述巴尼拔收藏的抄本。',
    },
    {
      title: '《大英博物馆杂志》2020年秋季号 · 《吉尔伽美什史诗》第十一块泥板',
      url: 'https://www.britishmuseum.org/sites/default/files/2020-11/British_Museum_Magazine_Autumn2020_reducedsize.pdf',
      note: '访谈 A global vision 的泥板图注标明这块记载洪水故事的泥板来自亚述巴尼拔图书馆。',
    },
    {
      title: '法国国家图书馆 · 尼尼微的亚述巴尼拔图书馆',
      url: 'https://classes.bnf.fr/dossitsm/ninive.htm',
      note: '“美索不达米亚”第三节介绍王室对泥板文献的搜集与分类。',
    },
  ],
  'early-plus-dufu-three-officers': [
    {
      title: '杜甫《石壕吏》',
      url: 'https://zh.wikisource.org/wiki/石壕吏',
      note: '从官吏夜里捉人读到老妇请求随吏前往河阳，留意她的家人各在何处。',
    },
    {
      title: '《补注杜诗》卷三',
      url: 'https://zh.wikisource.org/wiki/補註杜詩_(四庫全書本)/卷03',
      note: '《石壕吏》题下及诗句所附旧注，涉及相州之战、邺城和河阳。',
    },
  ],
  'category-algebra': [
    {
      title: '圣安德鲁斯大学数学史档案 · Al-Khwarizmi',
      url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/',
      note: '传记介绍花剌子米的代数学著作，列出方程分类与求解实例。',
    },
  ],
  'region-biruni-india': [
    {
      title: '《伊朗百科全书》· 比鲁尼的印度研究',
      url: 'https://www.iranicaonline.org/articles/biruni-abu-rayhan-index/biruni-abu-rayhan-viii/',
      note: '参看作者对比鲁尼所用梵文材料、翻译及《印度志》体例的考察。',
    },
  ],
  'region-nizamiyya-baghdad': [
    {
      title: '《伊朗百科全书》· 法学家设拉子与巴格达尼扎米亚学院',
      url: 'https://www.iranicaonline.org/articles/abu-eshaq-al-sirazi-ebrahim-b/',
      note: '传记记述学院的创建、首任教席的安排及设拉子在1067年开始讲学的经过。',
    },
  ],
  'world-majapahit-foundation': [
    {
      title: '印度尼西亚提交的世界遗产预备名单 · 满者伯夷故都特罗武兰',
      url: 'https://whc.unesco.org/en/tentativelists/5466/',
      note: '遗址说明介绍古都在东爪哇的位置，以及水渠、蓄水设施和街道的遗迹。',
    },
  ],
  'region-inca-roads': [
    {
      title: '联合国教科文组织世界遗产中心 · 卡帕克南，安第斯道路系统',
      url: 'https://whc.unesco.org/en/list/1459/',
      note: '遗产价值说明列出道路穿过的地形和沿线供住宿、仓储与交换使用的设施。',
    },
  ],
  'region-hongduc-law': [
    {
      title: '郑州大学越南研究所 · 周佳荣《越南汉文著作提要》',
      url: 'https://www7.zzu.edu.cn/cictsmr_zzub/info/1040/1316.htm',
      note: '《黎朝刑律》条辨析洪德年间的条律与传世写本、刻本的关系及成书年代问题。',
    },
  ],
  'region-shah-abbas-isfahan': [
    {
      title: '《伊朗百科全书》· 伊斯法罕的历史地理',
      url: 'https://www.iranicaonline.org/articles/isfahan-ii-historical-geography/',
      note: '萨法维时期一节记载1598年定都及此后的广场、街道和城市扩建。',
    },
  ],
  'region-ayutthaya-diplomacy': [
    {
      title: '凡尔赛宫 · 暹罗使臣科萨潘在法国宫廷',
      url: 'https://www.chateauversailles.fr/grands-formats/exposition-visiteurs-de-versailles/kosa-pan',
      note: '展览介绍1686年使团觐见路易十四的行程、礼物与接待仪式。',
    },
  ],
  'world-glorious-revolution': [
    {
      title: '英国立法档案 · Bill of Rights',
      url: 'https://www.legislation.gov.uk/aep/WillandMarSess2/1/2/body/enacted',
      note: '法案原文可查王位继承、议会权利与王权限制。英国立法档案沿用旧历的1688年法案名。',
    },
  ],
  'region-haiti-constitution': [
    {
      title: '佩皮尼昂大学法律与政治文献库 · 1805年海地帝国宪法',
      url: 'https://mjp.univ-perp.fr/constit/ht1805.htm',
      note: '法文版。第2条宣布永久废除奴隶制，第12至14条涉及财产与身份。',
    },
  ],
  'world-slave-trade-abolition': [
    {
      title: '英国立法档案 · 1807年废除奴隶贸易法',
      url: 'https://www.legislation.gov.uk/ukpga/Geo3Sess1/47/36/pdfs/ukpga_18070036_en.pdf',
      note: '法案开头规定了所禁止的贸易及生效日期，可与后来废除奴隶制的法律分开阅读。',
    },
  ],
  'world-peoples-charter': [
    {
      title: '英国国家档案馆 · What was Chartism?',
      url: 'https://www.nationalarchives.gov.uk/education/teaching-resources/what-was-chartism/',
      note: '导言和档案材料介绍宪章派的政治要求、请愿及工人的参与。',
    },
  ],
  'region-phule-girls-school': [
    {
      title: '印度教育家小传 · 萨维特丽拜·普勒',
      url: 'https://cdnbbsr.s3waas.gov.in/s33837a451cd0abc5ce4069304c5442c87/uploads/2024/11/20241126690139104.pdf',
      note: '第14页记普勒夫妇等人在比德瓦达办学，及其后在浦那开办的女校。',
    },
    {
      title: '浦那大学普勒研究讲席 · 乔蒂拉奥·普勒生平年表',
      url: 'https://unipune.ac.in/chairs/mahatma_phule_chair/mphule_webfiles/life_sketch.htm',
      note: '参看1848年创办女校及随后有关办学的记录。',
    },
  ],
  'region-siam-slavery-abolition': [
    {
      title: '美国国务院历史文献集 · 1905年暹罗废奴法英译',
      url: 'https://history.state.gov/historicaldocuments/frus1905/d930',
      note: '所附法令第2至6条规定施行日期、适用地区、子女身份和债额递减办法，也列出不计入减债的情形。',
    },
    {
      title: '泰国宣素那他皇家大学 · 1905年4月1日',
      url: 'https://culture.ssru.ac.th/en/news/view/news443',
      note: '校史文化资料介绍拉玛五世颁布暹罗历124年废奴法的日期和背景。',
    },
  ],
  'region-mexico-constitution-1917': [
    {
      title: '美国国会图书馆 · The Constitution of 1917',
      url: 'https://loc.gov/exhibits/mexican-revolution-and-the-united-states/constitution-of-1917.html',
      note: '展览就1917年宪法第27条和第123条分别说明资源归属与劳工权利。',
    },
  ],
  'modern-stalingrad': [
    {
      title: '俄罗斯总统图书馆 · 斯大林格勒战役开始',
      url: 'https://www.prlib.ru/history/619395',
      note: '战役年表与馆藏书目，记述战役的起止时间与结果。',
    },
  ],
  'region-japan-women-suffrage': [
    {
      title: '日本国立公文书馆 · 众议院议员选举法的修改与女性参政权的实现',
      url: 'https://www.archives.go.jp/exhibition/digital/woman/contents/22.html',
      note: '第三部“战后改革”并列1945年修法与次年大选，附相关公文。',
    },
  ],
  'modern-human-rights-declaration': [
    {
      title: '联合国 · 《世界人权宣言》中文全文',
      url: 'https://www.un.org/zh/about-us/universal-declaration-of-human-rights',
      note: '导言说明大会通过日期和决议编号，下列序言与三十条正文。',
    },
  ],
}

// Only link a biography if that source discusses the person directly.
export const personReadingSources: Record<string, Source[]> = {
  'region-person-ashoka': [
    {
      title: '哥伦比亚大学教学资料 · The Edicts of Asoka',
      url: 'https://www.columbia.edu/itc/religion/f2001/docs/edicts_asoka.pdf',
      note: '第十三号摩崖诏令，英译第3—4页，国王回顾羯陵伽战争及对子孙的告诫。',
    },
  ],
  'exp-em-boyle': [
    {
      title: '科学史研究所 · Robert Boyle',
      url: 'https://www.sciencehistory.org/education/scientific-biographies/robert-boyle/',
      note: '空气实验及1661年出版的《怀疑的化学家》。',
    },
  ],
  'region-person-enheduanna': eventReadingSources['region-enheduanna-hymns'],
  'region-person-ashurbanipal': eventReadingSources['region-ashurbanipal-library'],
  'region-person-khwarizmi': eventReadingSources['category-algebra'],
  'region-person-biruni': eventReadingSources['region-biruni-india'],
  'region-person-nizamulmulk': eventReadingSources['region-nizamiyya-baghdad'],
  'region-person-abbas': eventReadingSources['region-shah-abbas-isfahan'],
  'region-person-dessalines': eventReadingSources['region-haiti-constitution'],
  'region-person-savitribai': eventReadingSources['region-phule-girls-school'],
  'region-person-jyotirao': eventReadingSources['region-phule-girls-school'],
  'region-person-chulalongkorn': eventReadingSources['region-siam-slavery-abolition'],
}
