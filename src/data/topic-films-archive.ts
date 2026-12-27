import type { TopicFilm } from './topic-film-types'

const directory = 'images/topic-films/archive'

export const archiveFilms: Record<string, TopicFilm> = {
  'qin-unification': {
    title: '在里耶签收一件秦朝公文',
    credit: '里耶秦简摄影 Urga · Natural Earth 地形 · 山河纪日期复原',
    sourceUrl: `${directory}/sources.html#qin-unification`,
    shots: [
      {
        label: '木牍上的墨字',
        caption:
          '里耶出土的秦简上还看得见一行行墨字。郡守为运送甲兵连发三次公文。研究者把三枚木简合读，排出了收发的先后。',
        image: `${directory}/qin-slips.webp`,
        alt: '展柜里有两枚窄长的带字木牍，右侧另有一块较宽的木片。',
        seconds: 7,
        focus: '45% 48%',
        motion: 'approach',
      },
      {
        label: '找到迁陵的位置',
        caption: '看图中圈出的里耶。秦朝的迁陵县治在这里，送件人移负责从酉阳到迁陵的最后一程。',
        image: `${directory}/qin-riverland.webp`,
        alt: '山地阴影图上圈出今湖南里耶，长沙、武汉和重庆用作现代方位参照。',
        seconds: 7,
        focus: '49% 56%',
        motion: 'still',
      },
      {
        label: '三个日期依次落笔',
        caption:
          '二月十七日郡守第三次下书，三月十二日迁陵收到。又过四天，县丞才把命令转给县里的办事人。',
        image: `${directory}/qin-register.webp`,
        material: '今字摘记 · 木案为 AI 辅助示意',
        alt: '木色底上按次序浮现二月十七日下书、三月十二日收文和三月十六日转发三笔日期。',
        seconds: 7,
        focus: '50% 47%',
        motion: 'still',
        clip: `${directory}/qin-register.mp4`,
      },
    ],
  },
  'tang-turning-point': {
    title: '《石壕吏》的一夜一晨',
    credit: '杜甫《石壕吏》 · 清宫旧藏杜甫像 · 山河纪诗意绘图',
    sourceUrl: `${directory}/sources.html#tang-turning-point`,
    shots: [
      {
        label: '门前是谁开口',
        caption: '“老妇出门看。”杜甫写到官吏夜来，把一家的遭遇交给应门的老妇来讲。',
        image: `${directory}/shihao-night.webp`,
        material: '诗意想象图 · AI 辅助绘制',
        alt: '夜色中的土墙和柴门，一位老妇从门内向路上的来人开口。',
        seconds: 7,
        focus: '66% 52%',
        motion: 'approach',
      },
      {
        label: '诗人把谁的话留下',
        caption:
          '“听妇前致词。”官吏的怒喝只写了一句，老妇说起三个儿子、儿媳和孙儿，直到说出自己可以去河阳做饭。',
        image: `${directory}/shihao-poet.webp`,
        alt: '清宫旧藏杜甫像的面部局部，他头戴深色帽子，略微垂眼。',
        seconds: 7,
        focus: '47% 55%',
        motion: 'still',
      },
      {
        label: '天亮后与谁道别',
        caption:
          '“天明登前途，独与老翁别。”诗写到早晨，送客的只有老翁。老妇后来怎样，杜甫没有再写。',
        image: `${directory}/shihao-dawn.webp`,
        material: '诗意想象图 · AI 辅助绘制',
        alt: '晨光中的村路，老翁站在土墙旁，远处一人背着行囊离去。',
        seconds: 7,
        focus: '45% 55%',
        motion: 'travel',
      },
    ],
  },
  'opium-wars': {
    title: '从签约人的相册翻到马尾船厂',
    credit: '大都会艺术博物馆 · 加拿大建筑中心 · 吴市海事历史科学馆',
    sourceUrl: `${directory}/sources.html#opium-wars`,
    shots: [
      {
        label: '1860年的恭亲王',
        caption:
          '费利斯·比托拍下恭亲王奕䜣时，他刚代表清廷在北京议约。清政府随后设立总理衙门，专管对外交涉。',
        image: `${directory}/foochow-prince.webp`,
        alt: '蛋白照片中，恭亲王头戴官帽、身穿官服，面朝相机。',
        seconds: 7,
        focus: '53% 47%',
        motion: 'approach',
      },
      {
        label: '沿江排列的厂房',
        caption: '这幅马尾船政全景原由三张照片拼成。水边泊船，岸上则是依山排开的厂房。',
        image: `${directory}/foochow-yard.webp`,
        alt: '福州马尾港的老照片，江面与厂房紧邻，后方层层山坡。',
        seconds: 7,
        focus: '50% 55%',
        motion: 'travel',
      },
      {
        label: '“平远”后来到了哪里',
        caption: '马尾造出的“平远”进入北洋舰队。这张船影摄于1895年，甲午战事中它已落入日本手里。',
        image: `${directory}/foochow-ship.webp`,
        alt: '水面上停着一艘深色蒸汽船，烟囱和桅杆在山岸前显出轮廓。',
        seconds: 7,
        focus: '48% 55%',
        motion: 'still',
      },
    ],
  },
  'xinhai-revolution': {
    title: '从一张铁路债券到退位诏书',
    credit: '1911年湖广铁路借款债券 · 退位诏书图本 · 1912年北京合影',
    sourceUrl: `${directory}/sources.html#xinhai-revolution`,
    shots: [
      {
        label: '谁出面借钱修路',
        caption:
          '1911年的湖广铁路借款债券，抬头写着大清政府。四川保路者还要问，原先从田赋里交的路股怎样偿还？',
        image: `${directory}/xinhai-bond.webp`,
        alt: '绿色花边包围的债券局部，英文抬头为 Imperial Chinese Government。',
        seconds: 7,
        focus: '51% 46%',
        motion: 'approach',
      },
      {
        label: '皇位在这一纸上交出',
        caption:
          '1912年2月12日，清廷以宣统帝的名义颁下退位诏书。南京的临时政府此时已成立一个多月。',
        image: `${directory}/xinhai-edict.webp`,
        alt: '横排展开的诏书，墨字从右向左排开，署尾附近可见红色印记。',
        seconds: 7,
        focus: '61% 49%',
        motion: 'travel',
      },
      {
        label: '三月的北京合影',
        caption:
          '退位三天后，临时参议院选袁世凯为临时大总统。三月十日，他在北京就职，随后与僚属合影。',
        image: `${directory}/xinhai-president.webp`,
        alt: '穿礼服的袁世凯与多名官员在门前分排站立，身后可见帷幕。',
        seconds: 7,
        focus: '49% 61%',
        motion: 'approach',
      },
    ],
  },
  reformation: {
    title: '三张印本，三种说话的人',
    credit: '老克拉纳赫铜版画 · 1525年《十二条款》 · 1555年美因茨和约印本',
    sourceUrl: `${directory}/sources.html#reformation`,
    shots: [
      {
        label: '修士的肖像可以印多少份',
        caption:
          '1520年，克拉纳赫把身穿修会服的路德刻成铜版像。和他的德文小册子一样，这张面孔也能印出许多份。',
        image: `${directory}/reform-luther.webp`,
        alt: '细密刻线印出一个剃去头顶头发、穿着修会衣袍的男子侧脸。',
        seconds: 7,
        focus: '50% 52%',
        motion: 'approach',
      },
      {
        label: '村社也印出自己的主张',
        caption:
          '到1525年，施瓦本农民自己提出《十二条款》。封面刻着一群人，开篇要求各村社可以选自己的牧师。',
        image: `${directory}/reform-woodcut.webp`,
        alt: '印本封面上的木刻群像，戴帽的农民聚在一起，画面以粗细分明的黑线刻出。',
        seconds: 7,
        focus: '52% 42%',
        motion: 'travel',
      },
      {
        label: '能订和约的是谁',
        caption:
          '1555年，帝国等级议出奥格斯堡和约。信路德宗的人能否留在原地礼拜，还要看当地由谁统治。',
        image: `${directory}/reform-peace.webp`,
        alt: '美因茨印本的题名页，巨大的德文哥特体首词下排着较小的会议说明。',
        seconds: 7,
        focus: '49% 50%',
        motion: 'rise',
      },
    ],
  },
  'constitutions-rights-and-participation': {
    title: '圣多明各的港口、议员与宪法',
    credit: '南特历史博物馆 · 吉罗代绘贝莱像 · 1801年宪法题名页',
    sourceUrl: `${directory}/sources.html#constitutions-rights-and-participation`,
    shots: [
      {
        label: '港里停着什么船',
        caption:
          '画上停靠法兰西角的帆船叫“玛丽·塞拉菲克”号。这艘船从南特出发，把被奴役的人运到殖民地。',
        image: `${directory}/haiti-harbor.webp`,
        alt: '画面近处是一艘双桅帆船，甲板上可见许多人，远处是法兰西角的山与海。',
        seconds: 7,
        focus: '50% 60%',
        motion: 'travel',
      },
      {
        label: '从殖民地来到议会的人',
        caption:
          '贝莱曾被奴役，后来以圣多明各议员身份到巴黎。吉罗代把他画在一尊白色胸像旁，目光投向画外。',
        image: `${directory}/haiti-deputy.webp`,
        alt: '油画中，一位黑人男子站在浅色石像旁，深色外衣下露出白色领巾。',
        seconds: 7,
        focus: '50% 53%',
        motion: 'still',
      },
      {
        label: '为什么还叫法国殖民地',
        caption:
          '1801年宪法仍把圣多明各称作法国殖民地，第三条已经废除奴隶制。再过三年，海地才宣布独立。',
        image: `${directory}/haiti-constitution.webp`,
        alt: '米黄色初版题名页，上有 CONSTITUTION、COLONIE FRANÇAISE 和 SAINT-DOMINGUE 字样。',
        seconds: 7,
        focus: '50% 45%',
        motion: 'approach',
      },
    ],
  },
  'world-wars': {
    title: '山东的港湾、北京的街头、铁路上的机车',
    credit: '迈耶地理图册 · 1919年北京街头照片 · 汽车制造会社旧照',
    sourceUrl: `${directory}/sources.html#world-wars`,
    shots: [
      {
        label: '地图上的胶州湾',
        caption:
          '沿着湾岸找青岛。德国原先在山东取得的权益，既有海港租借地，也包括从青岛通往济南的铁路。',
        image: `${directory}/shandong-chart.webp`,
        alt: '1905年胶州湾旧地图，绿色的海湾旁标有 Tsingtau 等德文地名。',
        seconds: 7,
        focus: '50% 56%',
        motion: 'travel',
      },
      {
        label: '五月四日的人群',
        caption:
          '巴黎和会拟把德国在山东的权益转给日本。五月四日，北京学生走上街头。六月签约时，中国代表没有签字。',
        image: `${directory}/shandong-street.webp`,
        alt: '旧照片中的人群与旗帜向城门前聚拢，有人撑伞，有人举起标语。',
        seconds: 7,
        focus: '50% 57%',
        motion: 'approach',
      },
      {
        label: '一条铁路怎样交回',
        caption:
          '这台409号机车造于1922年，供胶济铁路使用。同年中日谈定交还胶州湾租借地，铁路另行作价赎回。',
        image: `${directory}/shandong-engine.webp`,
        alt: '横向拍摄的蒸汽机车，轮轴、车身和后部煤水车占满画幅。',
        seconds: 7,
        focus: '55% 59%',
        motion: 'travel',
      },
    ],
  },
  'qiaopi-remittances': {
    title: '从古巴寄钱，为什么还要等一封信？',
    credit: '哈瓦那明信片 · 英国陆军部维港地图 · 中国华侨历史博物馆家信摘记',
    sourceUrl: `${directory}/sources.html#qiaopi-remittances`,
    shots: [
      {
        label: '从古巴寄出的家书',
        caption:
          '从这张1933年的哈瓦那明信片上能望见港湾。侨居古巴的黄宝世给家人写信时，追问上次的钱到了没有。',
        image: `${directory}/qiaopi-havana.webp`,
        alt: '彩色明信片俯瞰哈瓦那街道和远处的港湾。',
        seconds: 7,
        focus: '50% 48%',
        motion: 'travel',
      },
      {
        label: '经手的人在香港',
        caption: '再看1957年的维多利亚港地图。黄宝世把钱托给香港的世赞转寄，家书记的是“港银”。',
        image: `${directory}/qiaopi-harbour.webp`,
        alt: '英国陆军部地形图上，维多利亚港分隔香港岛与九龙半岛，海峡两岸路网密集。',
        seconds: 7,
        focus: '47% 54%',
        motion: 'travel',
      },
      {
        label: '把两笔款分开读',
        caption:
          '三百元是上个月托汇的，黄宝世还在等回音。五百五十元是这次新托的钱，要付学费、补家用。',
        image: `${directory}/qiaopi-payments.webp`,
        material: '家信摘记 · 纸面为 AI 辅助示意',
        alt: '信纸示意上先后出现两笔港银，旁边最后浮出对前款是否收到的追问。',
        seconds: 7,
        focus: '50% 52%',
        motion: 'still',
        clip: `${directory}/qiaopi-payments.mp4`,
      },
    ],
  },
  'writing-and-knowledge': {
    title: '从木版揭开一张《金刚经》',
    credit: '大英图书馆 Or.8210/P.2 · 国际敦煌项目 · 山河纪刷印原理动画',
    sourceUrl: `${directory}/sources.html#writing-and-knowledge`,
    shots: [
      {
        label: '展开卷首的说法图',
        caption:
          '先看佛前跪着的须菩提，再看旁边的经文。868年的这卷《金刚经》，开头的一幅画和字一样，也是印出来的。',
        image: `${directory}/sutra-front.webp`,
        alt: '卷首说法图，佛坐在中央，周围人物的衣纹、面目和光背都由墨线印出。',
        seconds: 7,
        focus: '66% 53%',
        motion: 'approach',
      },
      {
        label: '纸一揭开，左右换了',
        caption:
          '纸盖在上过墨的版面上，刷过纸背，揭起来就得一张印样。两边人物的衣纹一一对应，左右相反。',
        image: `${directory}/sutra-pull.webp`,
        material: '刷印原理演示 · 木纹为 AI 辅助示意',
        alt: '纸张从左侧木版抬起并翻向右侧，墨线留在纸上，左右两边的人像方向相反。',
        seconds: 7,
        focus: '50% 51%',
        motion: 'still',
        clip: `${directory}/sutra-pull.mp4`,
      },
      {
        label: '在卷尾找那一行小字',
        caption:
          '“咸通九年四月十五日”，旁边接着王玠的名字。他为父母施印，把这卷经的年代也留给了后人。',
        image: `${directory}/sutra-date.webp`,
        alt: '印页的最后一行记录咸通九年四月十五日、王玠和为二亲施印的题记。',
        seconds: 7,
        focus: '56% 56%',
        motion: 'still',
      },
    ],
  },
  'chinese-literature-and-performance': {
    title: '苏轼的赤壁，怎样从纸上到了瓷上？',
    credit: '台北故宫博物院 · 纳尔逊－阿特金斯艺术博物馆 · 大都会艺术博物馆',
    sourceUrl: `${directory}/sources.html#chinese-literature-and-performance`,
    shots: [
      {
        label: '前赋从哪个月写起',
        caption:
          '从右往左读，“壬戌之秋，七月既望”。这是苏轼游黄州的时节。卷首原有残缺，开篇由明代文徵明补书。',
        image: `${directory}/su-inscription.webp`,
        alt: '《前赤壁赋》手卷开头的竖行墨迹、纸面接缝和收藏印记。',
        seconds: 7,
        focus: '73% 44%',
        motion: 'travel',
      },
      {
        label: '后赋把人引到岸上',
        caption:
          '到了十月，“水落而石出”。北宋画家乔仲常画后赋，把同行人放在临水的山石间，几笔墨线就分开了岸和江。',
        image: `${directory}/su-cliff.webp`,
        alt: '乔仲常《后赤壁赋图》局部，行旅人物在临水的山石树木之间。',
        seconds: 7,
        focus: '50% 53%',
        motion: 'travel',
      },
      {
        label: '方瓶相邻两面',
        caption:
          '清康熙年间，有人把赤壁夜游画上青花方瓶。看过水上的小舟，再看另一面的赋文，黄州的游记换了一种读法。',
        image: `${directory}/su-vase.webp`,
        alt: '同一只康熙青花方瓶的两面并置，一面有江上小舟，一面是成列的赋文。',
        seconds: 7,
        focus: '48% 57%',
        motion: 'still',
      },
    ],
  },
}
