/** The atlas searches these headings. The full itineraries are built into the static directory. */
export const readingQuestions = {
  huangzhou: {
    title: '苏轼为什么去了黄州？',
    keywords: ['苏轼为什么被贬黄州', '苏东坡为什么去黄州', '苏轼在黄州写了什么', '苏轼与黄州'],
  },
  qin: {
    title: '秦统一时，世界上还发生了什么？',
    keywords: [
      '秦始皇统一六国时的世界',
      '秦朝同时期的世界',
      '秦统一时的世界',
      '秦朝时罗马在做什么',
    ],
  },
  changan: {
    title: '玄奘带回的佛经怎样译成汉文？',
    keywords: ['玄奘在哪里译经', '玄奘取经路线', '玄奘西行路线', '玄奘如何译经'],
  },
  linan: {
    title: '宋朝的都城为什么从开封迁到杭州？',
    keywords: ['宋朝为什么南迁', '南宋为什么定都临安', '南宋为什么定都杭州', '北宋和南宋的都城'],
  },
  silver: {
    title: '美洲白银怎样运到中国？',
    keywords: ['美洲白银如何流入中国', '白银是怎么运到中国的', '美洲白银与中国', '白银之路'],
  },
  road: {
    title: '丝绸之路经过哪些地方？',
    keywords: ['丝绸之路经过哪里', '丝绸之路路线', '丝路经过哪些地方', '丝绸之路怎么走'],
  },
}
export type ReadingQuestion = keyof typeof readingQuestions
