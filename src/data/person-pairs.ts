/** A comparison is an invitation to read two profiles. It never adds a person
 * to an event, supplies an activity date, or implies that the two people met. */
interface PersonPair {
  ids: [string, string]
  question: string
  event?: string
}

export const personPairs: PersonPair[] = [
  {
    ids: ['simaqian', 'early-plus-person-sima-tan'],
    question: '父子两代人的史书计划，怎样写成了《史记》？',
    event: 'simaqian-shiji-writing',
  },
  {
    ids: ['q439681', 'q177081'],
    question: '班固去世后，《汉书》还有哪些部分留给班昭接着写？',
    event: 'early-plus-ban-gu-history',
  },
  {
    ids: ['ma-zhong-wu', 'ma-zhong-shu'],
    question: '同样叫马忠，哪一位在章乡擒获关羽，哪一位后来治理南中？',
  },
  {
    ids: ['xu-you', 'chunyu-qiong'],
    question: '许攸带去的消息，为什么让淳于琼押运的军粮成了曹操的目标？',
    event: 'guandu',
  },
  {
    ids: ['ling-tong', 'gan-ning'],
    question: '两人有杀父之仇，逍遥津遇袭时又怎样一起保护孙权？',
    event: 'hefei-xiaoyao',
  },
  {
    ids: ['ramon-berenguer-ii', 'berenguer-ramon-ii'],
    question: '名字次序相反的两位伯爵，谁在瓜尔瓦遇害，谁后来监护了侄子？',
    event: 'gualba-count',
  },
  {
    ids: ['william-conqueror', 'odo-bayeux'],
    question: '从一同渡海到兄弟反目，威廉把哪些权力交给过奥多？',
    event: 'odo-imprisoned',
  },
  {
    ids: ['q1275315', 'q1325053'],
    question: '官渡相持时，荀彧在后方怎样劝曹操，荀攸在军中又出了什么主意？',
    event: 'guandu',
  },
  {
    ids: ['wangxizhi', 'q559425'],
    question: '读“二王”的书法，今天所见的摹本和刻帖从何而来？',
  },
  {
    ids: ['xuanzang', 'lishimin'],
    question: '玄奘回到长安，唐太宗怎样支持译经？',
    event: 'xuanzang-return',
  },
  {
    ids: ['libai', 'dufu'],
    question: '在洛阳相会时，李白和杜甫各自走到了人生的哪一步？',
    event: 'libai-dufu-meeting',
  },
  {
    ids: ['q313605', 'q455589'],
    question: '同样写山居和田园，王维与孟浩然的仕途有什么不同？',
  },
  {
    ids: ['q706784', 'q3274331'],
    question: '读高适和岑参的边塞诗，先看看两人各自的军幕经历。',
  },
  {
    ids: ['q313324', 'q468709'],
    question: '在新乐府里，白居易与元稹怎样借诗议论时事？',
    event: 'early-plus-new-yuefu',
  },
  {
    ids: ['q334095', 'q203782'],
    question: '同处晚唐，杜牧与李商隐各自怎样写身世与世事？',
  },
  {
    ids: ['q2665475', 'q2559287'],
    question: '从荆浩谈笔墨的文字，读到关仝笔下的北方山水。',
  },
  {
    ids: ['q14945020', 'q740673'],
    question: '画中的主人与相传作画的画家，各自留下了哪些记载？',
  },
  {
    ids: ['q625179', 'q832770'],
    question: '同写旅途中的离情，柳永和秦观各有什么经历？',
  },
  {
    ids: ['bisheng', 'shenkuo'],
    question: '毕昇怎样排印一本书，沈括又把哪些工序写进了《梦溪笔谈》？',
    event: 'movable-type',
  },
  {
    ids: ['sushi', 'q1155951'],
    question: '苏轼和苏辙同年进士及第，后来各走了怎样的路？',
    event: 'ouyang-exam-1057',
  },
  {
    ids: ['wanganshi', 'simaguang'],
    question: '北宋该不该推行新法，王安石和司马光的分歧在哪里？',
    event: 'wanganshi',
  },
  {
    ids: ['liqingzhao', 'reviewed-赵明诚'],
    question: '李清照与赵明诚如何一起搜集、整理金石文字？',
    event: 'liqingzhao-jinshi-study',
  },
  {
    ids: ['q731030', 'q700903'],
    question: '同画山水，倪瓒的疏林与王蒙的密林怎样安排画面？',
  },
  {
    ids: ['q1777502', 'q264517'],
    question: '读《水浒传》和《三国演义》，关于作者有哪些记载和疑问？',
  },
  {
    ids: ['zhenghe', 'zhudi'],
    question: '明成祖派郑和出海，第一次航行要办哪些事？',
    event: 'zhenghe',
  },
  {
    ids: ['q420427', 'depth-ricci'],
    question: '《几何原本》前六卷怎样经徐光启和利玛窦之手译成中文？',
    event: 'euclid-chinese',
  },
  {
    ids: ['category-person-newton', 'exp-em-halley'],
    question: '牛顿写下《自然哲学的数学原理》，哈雷为它的出版做了什么？',
    event: 'world-newton',
  },
  {
    ids: ['region-person-savitribai', 'region-person-jyotirao'],
    question: '在浦那，普勒夫妇怎样让更多女孩有机会上学？',
    event: 'region-phule-girls-school',
  },
]

export function pairedReading(id: string) {
  const pair = personPairs.find(({ ids }) => ids.includes(id))
  if (!pair) return
  const [first, second] = pair.ids
  return { personId: first === id ? second : first, question: pair.question, eventId: pair.event }
}
