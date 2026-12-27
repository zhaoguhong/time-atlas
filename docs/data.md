# 数据来源、处理与维护

本页说明权威数据入口、派生文件、史料约束与审校流程。日常启动见 [README](../README.md#本地运行)，开发验证见[贡献指南](../CONTRIBUTING.md#验证)。数量与覆盖以[覆盖清单](../public/data/coverage.json)、[地图来源清单](../public/data/provenance.json)及[内容审校结果](../data/research/content-audit.json)为准，不在此维护另一套数量快照。

## 来源与权威入口

| 内容                   | 来源与使用方式                                                                                                            | 仓库入口                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 历史疆域               | [Cliopatria / Seshat](https://github.com/Seshat-Global-History-Databank/cliopatria)，固定版本，保留来源日期与几何处理说明 | `data/sources.lock.json`、`public/data/provenance.json`、`data/map-packs/`              |
| 现代自然地理参照       | [Natural Earth](https://www.naturalearthdata.com/)，公有领域的海岸、陆地、河流和湖泊                                      | 同一地图来源锁、处理脚本与包清单                                                        |
| 人物基础身份           | [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing)，CC0，保留实体与 revision                                    | `data/people*-seeds.json`、`data/people.sources.json`、`src/data/generated/people.json` |
| 事件与编辑人物介绍     | 逐条引用原典、博物馆、考古机构与研究文献，独立撰写中文摘要                                                                | `src/data/content.ts` 汇总各事件、人物和阅读内容集合                                    |
| 中国朝代与世界政权档案 | 资料出处、编辑阅读范围与地图来源适用日期分别保留                                                                          | `src/data/dynasties.ts`、`dynasty-reading.ts`、`world-polities.ts`                      |
| 历史专题文章           | 按问题组织有出处的连续科普正文，章节按需关联图片、地图和史事                                                              | `src/data/article-essays/`、`article-groups.ts`、`articles.ts`                          |
| 学习分期与兼容导览     | 使用既有记录 ID 组织有出处的导读、章节与地图问题                                                                          | `src/data/topics.ts`、`periods.ts`、`learning.ts`                                       |
| 独立核对的活动年谱     | 有具体日期、地点和活动内容的本人记录                                                                                      | `src/data/journeys.ts`                                                                  |

Cliopatria 的 CC BY 4.0 署名、来源、许可链接及修改说明必须保留。Wikidata 身份数据与项目编辑讲解适用的许可不同；引用网页不意味着可以重新分发全文或图片。完整范围见[第三方声明](../THIRD_PARTY_NOTICES.md)和[许可说明](../LICENSE-CONTENT.md)。未导入 CHGIS 或 CBDB 原始整库，CBDB 的研究参考不能替代再分发许可。

丝绸之路使用本地地形瓦片。原图为 Natural Earth 1:10m [HYP_HR_SR_W.zip](https://naturalearth.s3.amazonaws.com/10m_raster/HYP_HR_SR_W.zip)，包内版本为 2.0.0。使用装有 Pillow 的 Python 3.11+ 运行 `python scripts/build-silk-relief.py /path/to/HYP_HR_SR_W.zip`，脚本核验原包 SHA-256，重投影并生成 `public/images/terrain/`。0—2 级覆盖全球，3—5 级覆盖专题所涉欧亚非陆海通道，更大比例尺沿用最高一级瓦片。网站直接使用随仓库分发的瓦片。

年份搜索的年号起讫取自中国科学院自然科学史研究所的[中国历代年号索引表](https://agri-history.ihns.ac.cn/history/historic%20table.htm)，采用年表的年度对应关系。已收录年号保存在 `src/lib/year-search.ts`，改元当年的具体月日须另查。

## 历史内容规则

- 每条事件、人物、政权档案与年谱记录均需介绍和可定位出处。事件另有背景、影响、日期与地点；按需要说明不确定性。引用应核对实际卷次与内容，不能仅按标题或人物名称匹配。
- 历史上没有公元 0 年。计算使用 `src/lib/history.ts` 的 `toOrdinal` / `fromOrdinal`；公元前后插值也遵守这一规则。
- 考古区间、约略年代、`dateLabel` 与 `endYear` 不应改写成精确纪年。未知生卒年保留未知，不为增加条目而猜测出生、死亡或活动年份。人物生卒年有多种记载、时间轴采用其中一说时，用 `lifeDateNote` 写明所据和其他说法，逐项列出来源。
- 导航分期是学习分段，不能代替政权真实存续日期或地图来源的适用区间。地图有全球轮廓，不代表事件与人物已完整覆盖世界史。
- 人物与事件相关不等于本人在场。去世后的关联事件必须解释间接或身后关系；主题、年代相近的自动推荐不能宣称因果。
- 事件坐标可能代表区域；城市位置不等于古城边界，现代海岸、河流和湖泊仅供参照。

覆盖清单用 `territoryRange`、`mapRange` 和 `readingRange` 分别记载历史疆域资料、地图年份、事件阅读与时空柱的范围。公开构建的地图年份和历史疆域均截至1912年，阅读截至2000年。地点地图预览延伸至1950年，显示地点与史事。现代人物关联按阅读范围审校。

1913—1950年地点地图预览使用年末状态，具体日期见档案。台湾、澎湖从1945年末起按中国标注，1949年末改用中华人民共和国名称。香港、澳门、钓鱼岛及其附属岛屿、南海诸岛的说明根据政府文件和史料记录历史沿革。台湾本岛、海南本岛与澎湖部分岛屿用锁定的 Natural Earth 1:10m 陆地数据表现近似海岸轮廓，预览生成文件为 `modern-island-land.geojson`，哈希和处理方法见预览版 `provenance.json`。当代底图和未核明采样日期的 Cliopatria 记录均不能填补这段疆界。

公开发布扩展版前，需要取得可使用的同期疆界资料，按照[《地图管理条例》第十条](https://xzfg.moj.gov.cn/front/law/detail?LawID=421)核对中国国界及历史疆界，并按第十五、十七、二十一条处理成图送审和审图号。对照样图至少覆盖1937、1945、1949、1950年，逐一核查大陆陆界、台湾和澎湖、港澳、钓鱼岛及南海诸岛。公开登载者可按自然资源部办事指南准备申请表、最终样图和地图编制单位材料。[地图审核办理入口与材料要求](https://gjzwfw.www.gov.cn/fwmh/item/v3/item_11100000MB032716991000115035000.do)

国家图书馆的馆藏研究列有1949年11月《中华人民共和国新地图》和1950年9月《中华人民共和国分省地图》。核对时需确认图上状态的日期及数字化使用权。[国家图书馆馆藏研究](https://www.nlc.cn/upload/attachments/2023-01-31/a1a9eacc.pdf)

美国国会图书馆藏有亚光舆地学社1950年版《中华人民共和国大地图》（索书号 G7820 1950 .Y31），著录的两幅附图分别为南海诸岛图和全国地势图。编者回忆，同名地图在1950年1月已有两种比例尺的版本。将某一版用于年末地图前，须核对图面版次、资料截止日期及年内变动。[馆藏图件](https://www.loc.gov/resource/g7820.ct004231/?st=slideshow) · [编者回忆](https://www.93.gov.cn/lshm-sszl/208292.html)

南海岛礁的历史注记可对照1947—1950年六幅地图的地名整理成果。例如，中国政府在1935年公布的名称为斯卡巴洛礁，1947年改称民主礁，1983年公布的标准名称为黄岩岛。地点地图从1935年起把当时使用的名称附在现名后。[六幅地图的地名注记数据集](https://geodoi.ac.cn/webcn/doi.aspx?Id=1876) · [黄岩岛地名沿革](https://ph.china-embassy.gov.cn/chn/zgxw/201206/t20120608_1221827.htm)

国家基础地理信息中心馆藏包括1911—1949年测制的民国地形图及专题图。目录提供了进一步核查的线索，数字化利用和公开使用以具体图件及其授权为准。[国家基础地理信息中心档案展示](https://www.ngcc.cn/dagdfw/dazlzs/)

1912—1949年行政区划基础信息平台的公开报告说明了县级治所点和政区研究的范围。《中国行政区划地图（1949—2014年）》收录多个行政层级，1949年县界图层注明仅向授权用户提供。可据这些资料定位待核区域，引用疆界需要核实具体年份、图层覆盖和再分发权限。[复旦项目报告](https://www.nopss.gov.cn/n1/2017/1208/c400835-29695063.html) · [1949年县界馆藏说明](https://geodiscovery.uwm.edu/catalog/berkeley-s7cx05)

### 专题正文与分类

`article-essays/` 维护历史专题的权威长文，按篇提供导语与章节，逐篇决定是否设置结尾、史事入口和地图。`article-groups.ts` 声明主文章及其收入的旧专题；`articles.ts` 按这些对应关系生成 `ReadingArticle`、合并来源与事件导览，并把章节内图文位置转为阅读段落位置。新专题也可直接提供来源、分类与可选的明确事件 ID，无需依赖旧专题；导览只在存在关联事件时生成。文章必须有可定位来源，不能为进入目录而凑事件。写作与归并规则见[专题写作约定](topic-writing.md)。

`topics.ts`、`topic-articles.ts`、`focused-topics.ts`、`deepened-essays.ts` 和 `standalone-articles.ts` 等保留归并前的来源与明确关联，作为旧地址和事件导览的兼容输入；主目录只展示归并后的文章。旧 `article` 地址和导读地址解析到对应主文，明确指向事件的旧导览链接继续阅读原事件；旧标题参与文章搜索。收藏按主文章 ID 合并，相关史事已读通过稳定事件 ID 归入合并导览。复用来源不表示本轮重新核验过网页。

文章 `article` 保存连续正文与按段落索引定位的可选小标题；`relatedEventIds` 是独立可选的延伸史事，`guideId` 只在需要兼容事件导览时提供。可选 `mapStops` 引用真实事件，`maps` 明确提供插入位置、年份、中心、可选地点与图注，正文不因缺少这些字段而被拒绝。地图只由读者主动展开或进入，不随滚动和计时自动推进。分类只用于文章目录，不改变事件类别和地图筛选。

`media` 明确记录插入段落、资源路径、替代文字、图注、尺寸与署名／来源；解释性SVG保存在 `src/assets/articles/` 或 `public/images/articles/`，作为原理或结构示意，不冒充文物照片或复原证据。AI配图使用 `aiGenerated` 标记并在图注中说明；真实文物、建筑细节和地理范围仍须可靠材料支持。图片与内嵌地图的来源一并进入公开来源索引和请求审校，原始参考资料继续只在本地留存。

正文按问题选择叙述顺序与篇幅，不按统一字数扩写。宽泛的地区或时代专题保留总览作用，具体专题承担更集中的解释；结尾应回应正文提出的问题。新增论点需要对应的史料，新增路线或历史态势需要独立的地图依据，不能从章节坐标推断。

`voyage-topics.ts` 保留远航与求法专题原有的事件关联和来源，`topic-routes.ts` 维护独立的路线记录。路线通过 `routeIds` 与归并后的文章关联，港口或区域坐标、年代说明、站点文字和来源必须显式提供。海上折点只是帮助阅读的绘图参照，不能当作新增停靠地；陆路网络不能冒充个人年谱。玄奘与鉴真的路线复用已核对的年谱节点，保留原来的日期争议和定位说明。路线来源合并到专题来源，纳入公开来源索引与缓存审校。

### 互动专题、地形与推演

在 `src/data/topic-highlights.ts` 登记目录动作、形式与系列，主分类和问题随正文维护。新作品的独立地址和标题写在 `src/data/topic-stories.ts`，分幕文字和来源由 `src/stories/chapters.ts` 汇合各篇的 `*-chapters.ts`。章节标题与 `keywords` 进入检索目录。旧标题用 `article-essays/index.ts` 的历史名称表保留，旧专题使用 `article-groups.ts` 登记归属。来源通过 `articles.ts` 进入文章和研究索引。辛亥年表的日期、地点和消息在 `src/stories/revolution.ts`，南海Ⅰ号的舱位与材料范围见 `src/stories/cargo.ts`。按舱查货时，`hold=1` 至 `hold=15` 对应发掘照片上的横隔舱 C1 至 C15，舱中留白表示没有据此复原货物。船尾局部图依据文史广东对两个艉尖舱的描述绘制，`stern=port` 和 `stern=starboard` 分别表示左舷和右舷，不与横隔舱编号配对。返回查货时保留原舱号。漕粮到京实数和调配实验的假定运力分开保存在 `src/stories/grain.ts`，运河河段与海运方向复用原有专题资料。

`src/data/story-readings.ts` 按幕编排延伸阅读。用章节标题和资料名的唯一片段定位，重名来源改用注释中的独特表述。涉及年份与战事的分支按控件选项排列。运行 `npm run data:prepare` 时检查幕数、标题和资料，生成 `story-readings.json`。改动控件时也要核对对应顺序。地点导读的直达入口登记在 `src/data/place-topics.ts`，正文段落、分幕和控件值须与目标页逐一核对。

河西商队的 `caravan-model.ts` 在相邻绿洲的现代参考点之间计算大圆距离，舍入到五公里，每段用时向上取整。跳过补给点会合并连续几段的用量。额外等待只加在用时最长的一程，并列时取先到的一程。驮载、饮水、饲料、脚程和货捆重量是推演假定。北宋借贷的 `farm-ledger.ts` 先保留口粮，再用余钱和整斗售粮偿还本息。利息按一次二分演算，收成、价格和家庭开销由情景给定。经度互动将两地时间放在同一尺度上，`lib/sea-clock.ts` 以东为正，用半径 6371 公里的球体估算一度经度沿纬线的距离。

运河篇的盐城选读用地方志与河口研究说明个别岸段的变化。文中现代海岸仅供辨认方位。历代岸线的对照地图还需要分期几何与各期依据。

运河的 `grain.ts` 区分南方未发、通州待转和京仓结余。`span` 只切换单月和半年，`months` 记停航时长，`month` 记查账月份。旧链接只有停航时长时仍打开半年账。半年推演把上月库存转入下月，复航增船和加快转运分别受上限约束。后来补到的粮不抵销此前断供。青苗钱的三年对照只允许第一年展期，每年春耕仍按同额借钱，旧欠不另计息。两篇的情景参数和史书记载分别注明。

关中篇按洛阳交粮、旧路西运和分仓转运三种走法绘制示意图。`scripts/regional-chart.tsx` 与正文共用转运节点和次序。黄河涨水、三门缺车等情景只用于检验各段的依赖关系。维护时区分史料中的里数、现代示意点和教学假设，不把换装次数换算为未经查证的运价。

区域地形在 `data/regions/areas.json` 登记中心、边长、瓦片层级、采样数和显示倍率。`data/regions/*.lock.json` 固定每组瓦片和校验值。原始瓦片和请求日志留在 `data/raw/regions/`。河西与四川用第 7 级，襄阳与中原局部用第 8 级，南北全景用第 6 级。内陆图中零星负样本用邻域非负值的中位数替换。含海区域以 Natural Earth 1:5000 万现代陆地范围区分海陆，海面与负高程均记为零。显示倍率只改变画面。图中水系、现代地形与史书记载的进军方向分别标明依据，见[区域图源说明](../public/images/topic-films/regions/sources.html)。

褒斜道地形采用 Mapzen / Tilezen 的第 10 级 Terrarium 高程。原始瓦片与本机请求日志在 `data/raw/expedition/`，公开校验值在 `data/expedition/terrain.lock.json`。现有锁与瓦片不符时重建会停止。`data/expedition/places.json` 记录今地坐标、Wikidata 实体、修订和响应哈希。两处谷口取今地参照，五里坡采用现代勘察点。地名、路程依据和地形授权见[图源说明](../public/images/topic-films/expedition/sources.html)。

重建需要 Python 3.11+、NumPy、Pillow、Shapely 2、curl 和可运行 WebGL 2 的 Playwright Chromium。用同一 Python 环境运行以下命令。

```sh
python3 scripts/build-story-rivers.py
python3 scripts/build-expedition.py
python3 scripts/build-regional-terrain.py
node scripts/build-expedition-figures.mjs
node scripts/build-regional-figures.mjs
PYTHON=python3 node scripts/build-film-previews.mjs marching-army southward sichuan xiangyang guanzhong
```

第一步按 `data/sources.lock.json` 核验 Natural Earth 河流并生成 `src/data/generated/story-rivers.json`。第二步核验 100 块高程，在秦岭附近采样 277 公里见方的区域。汉中盆地内有 4 个低于 240 米的孤立异常采样，用周围均值替换。输出包括分层设色的 `qinling.webp`、321 × 321 的小端无符号 16 位米制高程 `public/data/expedition-terrain.bin`，以及 `src/data/generated/expedition.json` 中每半公里一个的示意线采样点。区域脚本生成 `public/data/*-terrain.bin` 与 `public/images/topic-films/regions/*.webp`，可用 `--area hexi` 等参数只处理一块区域。`render-topic-figures.mjs` 用同一套交互地图组件渲染专题静帧。窄屏封面另以 360 × 432 像素取景，文件名以 `-portrait.webp` 结尾。最后一步生成横版缩略图。字体与图形驱动会影响插图像素。

相邻今地之间按高程和坡度选择示意线，褒谷口至斜峪关总里程采用汉中市汉台区《褒斜道》的约 235 公里，按线长比例分配。起讫地到谷口的里程、仓位、季节系数、日行速度、口粮、驮畜精料、载重和停运天数是教学设定。地形放大五倍，仅用于观察地势。程序没有据此复原古栈道的具体走向或蜀军的实际行程。

`src/lib/expedition.ts` 以公斤记账。每天先发粮，再按各段脚程推进，到仓才补给。受阻的日子仍要发粮。余粮不够下一天时，按剩余路程和途中还需等待的天数算至下一个有粮的仓。前方没有补给时算至五丈原。对照上一次装粮后剩下的运力，判别多备的粮能否带走。驻营后按完整往返和装卸周期接运，运夫和牲畜已计入每日消耗。驻营曲线从入营当天起按日末余粮绘制。运队走完单程用时向上取整，图上按天平分里程。粮在交到营地时才从北口扣除。回程按选定日的日末余粮单独计算。全员归队后，次日原速沿原路返回，假设不再受阻。营粮受队伍负重限制，沿途仓只补当时库存。分段行走时间连续累加，到仓当天的口粮必须事先备足。最晚可折返日从最后一天向前逐日检查，运队在途时不能出发。设仓前的运输成本、战损、霉耗与屯田产量不在计算内。单元测试核对起始总粮等于全部消耗和各处余粮之和。231 年的祁山运粮、233 年冬的备粮和 234 年的五丈原驻军分条引证，见 `src/data/expedition-sources.ts`。

`src/lib/expedition-challenge.ts` 复用行军、接运与回程计算，以驻营第一百天日末为固定收队时点。到营前缺粮、驻营不足百日、运队未归、返途缺粮分别判定。最晚可离营日较晚，也须检查约定的当晚能否集齐运队。仓粮只在实际领到后计入随军粮。

### 事件主题筛选

`src/data/event-topics.ts` 按稳定事件 ID 维护既有记录的阅读主题，新增记录直接在 `themes` 中声明与筛选选项相同的精确标签；匹配不扫描正文关键词。分类以已引用来源的事件正文为依据；主题可以交叉归属，不改写事件原有的 `category`。哲学、宗教、文学艺术等可直接筛选；原归为政治、文化或交流、但直接描述战争的记录也明确补入战争筛选。不要靠正文提到某个关键词或人物就自动归类。新增事件或修订主题时同步检查这个映射；未细分的记录仍通过原类别与“全部”可达。

`src/lib/event-categories.test.ts` 检查映射 ID、重复项、跨类别筛选和目录一致性；不把这些检查当作史料核验。

轨迹目录使用 `src/lib/track-atlas.ts` 编排合集，并从现有年谱提取人物活动地点。新增子路线时在 `src/lib/track-links.ts` 登记公开入口。有据可查的延伸阅读使用该文件的 `trackConnections` 维护，关系可以定位到合集、子路线或具体记录。构建会检查双方的稳定 ID。运行数据准备时，`prepare-reading.mjs` 生成轨迹所需的人名索引以及 `track-search.json`。全站搜索只读取合集和子路线的名称、检索词与稳定标识。站点图形仍按需加载。`track-previews.mjs` 将自然地理底图和收录坐标绘成目录小图。人物站点和可用于地图的年份来自原始年谱。航行及返航起点维护在 `src/data/topic-routes.ts`，分遣路线通过 `parentRouteId` 关联主航次。郑和第二至第六次采用 `zheng-he-ports.ts` 的到访记录，次序待考的港口用 `portsOnly` 禁止连线与编号。站点的简短日期和日期说明分别维护，约略年份在原年谱中显式标记。丝路专题保留文中讨论的路线，轨迹合集另外从 `src/data/silk-network.ts` 读取跨区域路段、各自适用时期与逐站出处。大运河从 `src/data/canal-network.ts` 读取隋唐通济渠、元代通惠河和明清漕运的代表站点。茶马古道收录清代川藏、滇藏与昌都至拉萨的代表路段，共同集散地复用坐标，设驿、建桥及设府以后的路段分别标注适用年代。茶路和马尼拉大帆船的东西航线维护在 `src/data/tea-and-galleon-routes.ts`。大帆船记录的是长期贸易航向，海上转向用绘图坐标表示。商路可从共同节点切换阅读路段，面板标明活动时期是否重合。

### 年谱与早期史的具体约束

苏轼年谱参考[平顶山学院年谱](https://fns.pdsu.edu.cn/info/1062/1655.htm)，康熙参考[故宫生平与年表](https://www.dpm.org.cn/court/lineage/226256.html)，诸葛亮参考[《三国志》卷 35](https://zh.wikisource.org/wiki/三國志/卷35)。徐霞客按《徐霞客游记》各篇亲历记载整理，节点保留原历日期；跨篇延续的年份同时引用前篇纪年，不按现代月日直接换算。详细出处仍以每条记录为准。

只有独立核对的实际到访才能进入年谱。任命、相关战场、使臣谈判、文学地名或疆域不能自动转为本人行程。同年多条记录与重复地点保留顺序，动画仅表达记录先后，不推断道路、速度或中间活动。

- 康熙记录不包含台湾、尼布楚或费扬古在昭莫多的作战地点作为本人到访。
- 苏轼未到任的汝州、英州不作相应任命年份的到访点；1100 年北归经过英州的有据记录另行保留。
- 诸葛亮隆中采用襄阳解释，保留争议说明。
- 夏代没有可靠的上游疆域，应展示已有考古／文献节点与限制。商周多边形时间采样粗略，前 1046—前 1001 年的周疆域缺口不得借商的几何补齐。

早期节点入口为 `src/data/civilizations.ts` 和 `early-history.ts`。新增专题复用事件 ID，不复制出日期或来源不同的另一条同名记录。

## 仓库无损压缩与运行数据

`data/map-packs/` 是提交到 Git 的地图输入，包含按时期打包的 Brotli 文件及压缩包、原文件的 SHA-256 清单。包保存完整 GeoJSON 字节；存储压缩不重新简化几何，也不改变数字、字段或记录。

`npm run data:prepare` 用 Node.js 内置 Brotli 离线恢复并校验数据。`npm test` 和 `npm run data:check` 自动执行完整准备。`npm run dev` 和 `npm run build` 只还原网站用到的地图切片和自然地理图层。直接执行 `vite` 或 `vitest` 前须自行准备。

- 完整时期归档还原到 `.cache/map-archives/`，用于审校与测试，不进入网站。
- 原始二十年切片还原到 `public/data/maps/<分期>/*.geojson`，自然地理图层还原到 `public/data/`。这些派生文件不入库。
- 已有正确文件不重写；缺失或损坏的派生文件从包恢复，压缩包本身损坏则报错。
- [地图切片生成脚本](../scripts/map-windows.mjs)把超过 2 MiB 的二十年切片拆成五年窗口，其他切片保留原时间范围。每个窗口按原顺序保留与之相交的要素。相同的坐标环在窗口内只保存一次，编码结果完全相同的窗口共用文件。每个窗口都用[浏览器解码器](../src/lib/territory-codec.ts)还原后与原始要素逐项比对。
- 运行文件使用 JSON。每个 `records` 条目依次保存原属性和环索引，Polygon 用一层数组，MultiPolygon 再按多边形分组。`rings` 使用 encoded polyline 编码，每个环从原点开始，按经度、纬度顺序记录差值。坐标乘以 10000 转为整数，除回去必须与原值严格相等，否则停止构建。
- 发布时只复制清单列出的运行文件和自然地理图层。线上 `data/provenance.json` 的 `epochs[].chunks` 列出运行窗口及其 SHA-256，文件路径相对于 `data/maps/`。`sourceChunks` 保留原二十年切片的文件名、年代和哈希。核验原始 GeoJSON 时，用 `npm run data:prepare` 在本地还原，旧的 `data/maps/<分期>/*.geojson` 地址不再随站点发布。

不要只修改还原后的 GeoJSON，下次准备数据会按包内容恢复。修改地图处理方式时，应重建并提交包、来源锁及对应清单。

### 重建地图

日常开发无需 Python。修改地图处理方式时使用：

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r scripts/requirements.txt
.venv/bin/python scripts/build_maps.py
npm run data:pack
npm run data:check
```

脚本下载或重用 `data/raw/` 中锁定的原始文件，始终校验哈希，不自动追随上游版本。全球几何按 Web Mercator 极区限制裁切；中国及周边使用较细简化，其余地区使用较粗简化。范围、容差、记录数与输出哈希见 `public/data/provenance.json`。`area` 是经纬度平面面积，仅供排序，不是平方公里。

### 地图展示与来源纠偏

`src/lib/maps.ts` 的展示规则与原始来源记录分离，不能用标签调整悄悄改写原始名称、身份、几何或适用日期：

- 隐去 220 年及以后仍标为 Han Dynasty 的争议归属；不将地域重新分配给其他政权。
- 隐去前 1046 年及以后仍标为 Shang Dynasty 的来源归属；不将商的轮廓改名为周。
- 222 年前的 Eastern Wu 显示“孙氏势力”，317 年后的 Western Jin 来源记录显示“东晋”，均保留展示说明。
- 古代的 Later Zhou 指周王室，不能与五代后周混淆。
- 来源合并的五代十国多边形显示“五代十国”，阅读说明保留“来源合并、并非统一政权”的限制，不能当作各国独立边界。

在所有分期内，地图先使用与来源原名精确对应的中文标签。新增和审过的译名维护在 [地图中文名册](../data/map-names.zh.json)，原有基础名称见 `scripts/build_maps.py` 的 `ZH`。每个新增条目记录显示名和考证线索。用通行地名组成的区域、属地和联盟名称可以按上游原名译写，标记为 `source-name`。学术出版物用来源键定位，Wikidata 标签用实体 ID 和修订号定位，中文百科名称用页面修订号定位。查名时同时核对年代、地域、分支和政体，同一个上游实体 ID 有时对应多个不同的地图名称。无法确认通行译名或具体归属的原名列在 `untranslated`，原因随图层进入详情。名称检索的版本与请求结果见[请求记录](../data/research/map-name-requests.json)。

世界政权档案按源名称和年份关联，提供导读、来源及缺省中文名。一篇综合档案可能涉及几种政体，图上的王国、共和国和帝国仍分别标名。地图包在构建时写入名称和参考链接。读者点开疆域可对照上游原名和采样年份。缺失疆域保持空白。

## 人物与世界史维护

人物导入使用 Python 标准库：

```sh
npm run data:people
npm run data:check
npm run data:audit:ci
```

导入器先通过中文维基百科接口解析名称及重定向，再获取 Wikidata 实体；它拒绝消歧义页、非人物和时代不符的同名记录。接口仅用于生成资料快照，浏览器不请求人物 API。默认重用 URL 与哈希一致的缓存，`--refresh` 才显式更新来源版本，不能为了清理仓库重新生成不同版本的快照。

`data/people.sources.json` 保留请求与哈希，`src/data/generated/people.json` 保留实体和 revision；这些可复现输出需要提交，与被忽略的原始响应缓存不同。人物“延伸阅读”来自同版本 Wikidata 的站点链接，生成在 `src/data/generated/person-reading-links.json`，不能按姓名猜测词条地址。编辑人物介绍位于 `person-reading.ts`、`depth-people.ts`、`person-expansion*.ts` 等集合；原先仅有身份描述的人物短传由 `catalog-reading-*.ts` 独立维护，经 `catalog-reading.ts` 汇入，保留导入快照和来源版本。地点介绍及出处位于 `place-reading.ts`。

世界史事件位于 `src/data/world-events.ts` 和 `world-expansion-*.ts`，东西方哲学节点及编辑人物档案位于 `philosophy-west.ts`、`philosophy-east.ts`，跨类别阅读节点位于 `category-expansion.ts`、`category-depth.ts`，对应人物及有据的创作、研究关联位于 `category-people.ts`，现代哲学与世界史位于 `philosophy-modern.ts`、`world-modern.ts`，均由 `content.ts` 汇总。每条记录独立提供出处、日期范围、代表地点与影响。参考网站的原文与插图不随网站分发；地区是阅读归属，不能仅按现代坐标自动推断。中国之外的既有早期事件分类也应与 `src/lib/time-pillar.ts` 中的映射一致。

`continuity-content.ts` 维护重点人物生涯与历史过程的补充节点、人物档案、角色说明及连续阅读专题；它的事件对读经 `content-connections.ts` 汇入，专题经 `topics.ts` 汇入，均复用稳定 ID。著述阶段与有争议的作品系年保留说明，事件关联不自动生成个人年谱。

补充中国史与世界史事件的入口分别为 `historical-additions-china.ts` 和 `historical-additions-world.ts`。后一文件中的 `historicalWorldPeople` 收录与新增事件一同核对的人物小传，经 `content.ts` 汇入人物目录。以城市为主线的史事在 `city-history.ts` 中用 `placeIds` 关联地点档案。航海见闻归入 `maritime-history.ts`，近现代地名表见 `modern-map-events.ts`。史料只记船行经过时，坐标仅指示沿途地标。新增事件须经 `content.ts` 汇总，检查已有记录、异名、当地纪年和日期区间。人物的决策、活动和身后影响各自注明。

针对领域缺口补充的事件与人物位于 `completeness-events.ts`；新增内容仍按各自事实和来源确定篇幅，不以地区或分类数量相等为目标。`content-connections.ts` 汇总依据既有正文及出处补入的人物关系、附有阅读理由的事件对读，以及稳定的地点关联。中国与世界人物关系分别维护在 `content-connections-china.ts`、`content-connections-world.ts`，对读及问题导向的专题路径维护在 `connected-reading-paths.ts`。关系说明区分作者、后方决策、参战等角色，不从名字匹配自动增加人物关联；新增关系与各专题复用原事件 ID。

较大批次的新增事件与人物按中国早期、中国近现代与欧洲、其他世界地区拆为 `expansion-china-early*.ts`、`expansion-europe-modern*.ts` 和 `expansion-world-regions*.ts`，定向补齐缺口的新增记录位于 `expansion-coverage-china.ts` 、`expansion-coverage-world.ts` 和 `expansion-coverage-regions.ts`，与上述批次一起经 `expansion-content.ts` 汇入。`expansion-kit.ts` 只转换编辑者显式提供的字段，不生成史实、正文、人物关系或旅行路线。事件仍须逐条提供有实际内容的独立介绍与可定位出处；范围记录保留纪年与地点说明。新增人物先对照既有姓名、别名与生卒，不因换一种拼写重复创建同一人。

扩充的地点介绍、标签和别名集中在 `place-expansion.ts`；新增专题位于 `topic-expansion.ts`，复用稳定事件 ID。`journey-expansion.ts` 保存扩充的独立活动记录；`journey-literary.ts`、`journey-voyages.ts`、`journey-confucius.ts`、`journey-researchers.ts` 和 `journey-public-life.ts` 分别维护文人及官员、跨海活动、孔子周游、史家与博物学家、使节与公共事业人物的行迹，经 `journeys.ts` 统一汇入。伊本·白图泰首次赴麦加朝觐及撒哈拉与马里选录维护在 `journey-battuta.ts`。资料仅覆盖一段生平时应在导读说明范围，不能称为完整年谱。跨海节点沿用记录先后的示意动画，连线不表示实际航线；郑和主船队与分遣船队的到访须分别核对，不能合并成个人足迹。

事件可用 `placeIds` 明确关联一个或多个 `src/lib/exploration.ts` 中的地点档案。已填写时优先使用该字段，空数组表示明确不归入城市档案；尚未整理的旧记录继续按地名匹配。地点关联表达阅读关系，不证明所有人物到访，也不要求代表坐标落在每个相关城市。帝国名称、区域性传播和书中地名不能自动归入同名城市。北宋开封和日本首都都称「东京」，只写「东京」的北宋事件通过 `placeIds` 关联开封档案。地图城市标签的显示区间与建城、改名及政权首都纪年分别理解，地点正文及来源维护在 `place-reading.ts`。

## 阅读目录与正文

事件正文的语言、篇幅和叙述选择见[事件写作约定](event-writing.md)；人物、政权与导读遵守[介绍编辑约定](introduction-writing.md)。

`src/data/city-guides.ts` 按地点编排事件和当时使用的地名。地点档案里的人物到访另从已有年谱筛选。`person-pairs.ts` 在两份人物档案间提供对读入口，只有事件同时关联两人时才展示共同史事。`reading-questions.ts` 保存问题和可检索的问法，三站的目标与说明在 `src/lib/archive-index.ts` 中维护。

增补事件和人物的对读资料可用 `src/data/supplemental-sources.ts`，古籍卷次或版本有误时在原资料模块更正。皇帝名单单列的引用由 `scripts/index-research.mjs` 归入相应朝代。更新来源后重建索引，保留过往请求的成功、失败记录和旧快照。逐条核读与缓存验证见下文。

`scripts/prepare-reading.mjs` 从 `src/data/content.ts` 导出轻量目录 `src/data/generated/reading-catalog.json`、聚合页面的来源文件清单 `src/data/generated/reading-sources.json`、公开路径映射 `src/data/generated/reading-routes.json`（也读取朝代、世界政权和地点目录） 和 `public/data/reading/` 下的完整事件／人物正文。另由同一准备过程生成 `src/data/generated/article-runtime.json`，预先完成专题归并并保留进度迁移所需的事件成员关系。这些运行生成物由 Git 忽略，在数据准备时自动生成。

时期概览按 `profiles` 的步骤选择事件，缺少步骤表的分期按 `eventsInPeriod` 选择。地点档案按 `eventAtPlace` 选择事件。每页的事件来源写入 `public/data/reading-sources/`，清单记录页面标识和对应文件的 SHA-256 前 16 位。生产构建核对哈希，只分发清单中的文件。事件档案仍保留各自的完整来源。

目录按列存储摘要、日期、检索和证据说明。高频重复文字在列内共用词表，缺失字段与明确未知的生卒年分开表示。`reading-links.json` 保存有序的记录 ID 和短路径，和目录共用 ID 顺序校验值。`reading-hashes.json` 仅用于开发和本地核验，按相同顺序记录正文哈希和必要的 ASCII 文件标识。生产浏览器直接按档案 URL 请求并缓存正文。`src/data/expand-catalog.ts` 负责还原记录，`src/lib/reading-catalog.test.ts` 和 `src/lib/record-url.test.ts` 将字段、来源、哈希和公开路径与权威输入逐项比对。

专题页先输出可阅读的 HTML，再附上该篇交互所需的数据。旧进度迁移需要的全站导览索引由同一准备脚本生成到 `topic-guides.json`，随专题入口脚本加载，各篇共用。

准备脚本从 `history-labs.ts` 提取专题编号、章节标题、互动标题、提示和备用说明，生成 `lab-summaries.json`。阅读器只需这份摘要就能定位互动。完整材料随 `HistoryLab` 组件加载。

地图模式的专题讲解由准备脚本导出到 `topic-chapters.json`。调整章节顺序后，目录、逐章讲解和旧进度映射应一起重新生成。人物百科链接读取按实体和修订号匹配的 `person-reading-links.json`，不根据姓名猜测同名词条。

准备脚本还将朝代和世界政权档案分为 `polity-catalog.json` 和 `polity-reading.json`。修改 `dynasties.ts`、`dynasty-reading.ts` 或 `world-polities.ts` 后，重新生成这两份数据。`polity-index.test.ts` 核对合并后的每条记录及其地图名称、适用年份。

`scripts/reading-routes.mjs` 为人物姓名生成 ASCII 转写路径，为事件清理内部前缀并应用少量明确命名；同名路径使用记录 ID 区分，重复或不安全路径会中止数据准备。朝代、世界政权和地点采用简短 ASCII 名称；世界政权去除内部 `world-` 前缀，夏朝与西夏显式区分为 `xia` 与 `western-xia`。转写依赖只在构建阶段使用，客户端读取生成映射。`scripts/build-pages.mjs` 从权威记录输出人物、事件、专题、朝代、世界政权和地点 HTML、可抓取目录以及站点地图，保留正文、来源、年代与地点说明，不将简要人物记录扩写成传记。生产 HTML 还嵌入目录未包含的正文与来源字段，供地图工作区复用；`dist/data/reading/` 不再重复发布，`public/data/reading/` 继续用于开发与完整性校验。共享样式和压缩后的页面模板减少每篇页面的重复内容。生成物不可手改。

开发和完整数据准备时，所有当前正文及索引写入成功后，生成器将已不被目录引用、且文件名与内容哈希验证一致的旧正文移至 `.cache/reading-archives/`，保留原始字节。只处理已验证的生成文件，不移动其他文件或研究缓存，不跟随符号链接，也不覆盖冲突归档。生产构建只生成索引和静态 HTML，跳过开发用正文 JSON 的写入和复制。线上发布仍应按托管环境需要保留旧资源一段时间，以兼容已经打开的旧页面；本地归档不属于新构建的发布内容。

事件独立的 `narrative` 正文由 `src/data/event-narratives.ts` 汇总，具体文章可拆分到 `event-narratives-china.ts`、`event-narratives-world.ts` 等模块。`content.ts` 合并中国、世界及现代事件集合后，再由 `event-reading.ts` 的 `enrichEventNarrative` 汇入正文与来源。每篇按事件需要选择段落数量、篇幅和可选的小标题，也可连续叙述；不按类别规定固定结构或字数。采用独立正文时，详情页不再追加旧的经过、背景和影响三个分节；摘要及日期、地点说明仍保留。原有 `background`、`impact` 字段用于记录兼容，审校中的阅读字数按实际展示的独立正文统计。`narrative` 与 `details` 一样只进入按需加载的完整正文，不进入轻量目录，史料出处仍汇入事件的 `sources`。

内容修改应落在权威数据模块，不能手改运行目录、正文 JSON 或快照的哈希。加载和失败恢复设计见[架构说明](architecture.md#加载与构建)。

## 审校与缓存

普通贡献者与 CI 使用 `npm run data:audit:ci`：检查字段、纪年、关联、专题与来源元数据。存在的缓存会验证哈希，缺失文件明确统计为未核验；该命令不改写覆盖或审校报告。

内容变更后的完整审校使用 `npm run data:audit`，要求已留存来源缓存存在且哈希一致，随后生成 `public/data/coverage.json` 和 `data/research/content-audit.json`，并从覆盖清单同步 README 的收录统计。`npm run data:docs` 可单独同步该统计区块，`data:audit:ci` 检查其一致性。覆盖清单中的 `events.byFilterCategory` 按实际筛选规则列出各类别的中外与地区分布；`periods[].byRegion` 和 `periods[].byFilterCategory` 分别列出各导航分期内的地区、主题数量，以事件起始年归入分期，不表示该分期的独有或完整历史。主题可交叉，不能将这些计数相加当作独立事件总量。失败抓取与成功快照分别记录；缓存缺失或损坏时不能当作完整审校通过。没有必要缓存的贡献者应说明限制，由持有缓存的维护者完成审校。

`content-audit.json` 中的 `sourceGaps` 按域名汇总当前引用中请求失败的地址数，另计只有一个登记出处且该请求失败的记录数。一个网址可被多条记录引用。自动抓取失败只说明本次未留存可用快照，浏览器访问结果和史实准确性需要分别核查。`coverage.json` 的 `events.withoutLinkedPeople` 只标出尚无具名人物关联的事件，群体活动或考古发现不要求强配个人。

`content-audit.json` 的 `snapshotReviewQueue` 列出已留存响应中的内容异常，包括 PDF 地址返回其他格式、仅有 JavaScript 提示或验证码。另以 `pdf-text-unavailable` 标记保留了 PDF、但采集时缺少提取工具或未得到正文的记录。这类文本快照只含占位提示，即使哈希一致也不能当作原文。旧提示中提及的检索文件不一定包含相应文献，核读时应以原 PDF 的页码和内容为准。每条列出该 URL 是唯一登记出处的记录，便于先核查读者没有其他来源可读的条目。提示依赖本地已经验过哈希的字节，缓存缺失时沿用原有缺失统计。格式异常不会改变原请求状态，也不能单凭文件头判定文中事实。

人物参与说明的出处在 [participation-sources.ts](../src/data/participation-sources.ts) 按事件和人物 ID 逐条指定。先核对原文能支持哪项行动，再从该事件已核读的来源中选择。章节锚点要与原页面的 ID 一致，PDF 用文件页序。没有适用锚点时，用链接文字标明卷次或纪年。生成时校验参与说明与来源，反向写入人物档案，不能据此新增行迹。数据审校按事件及来源地址匹配核读记录。快照可用时，按核读版本的哈希检查网页章节 ID 或 PDF 文件头。PDF 页码与正文仍需人工核对。

逐句核读结果另存 `data/research/claim-reviews.json`。每项注明记录、具体说法、卷次或段落、核读日期及所读版本的 URL、路径和哈希。添加证据时先确认读到正文，再把能支持该说法的定位写入权威内容的来源备注。若原入口返回验证码，可以保留原始响应与记录，同时补入可读版本；元数据审校不会自动增加逐句核读记录。

专题实物图以 `data/article-images.json` 保存馆藏页面、官方元数据 API、许可及图片哈希。来源索引分别记录网页与 API 请求；网页拒绝自动抓取不改记为成功，官方 API 的成功快照也不冒充网页快照。完整审校同时校验随站点发布的图片字节与封面、正文图的对应关系。

内容汇总时，`canonicalSources` 先规范原典卷次链接，再合并相同 URL 的引用，保留不同的出处说明。不同卷次、页面锚点或查询参数不自动合并；该处理不修改来源快照及抓取记录。

覆盖清单同时统计地点档案及标签、包含世界事件的专题数、专题引用的去重事件数，以及具备人工阅读关系和明确地点关联的事件数。`topics.chapters` 累计各篇的导读关联次数，`uniqueRelatedEvents` 按事件 ID 去重，`uniqueEvents` 还包括文中地图与站点链接的事件。系列数、独立互动数和总幕数分别见 `series`、`stories`、`storyScenes`。元数据审校会将专题统计与覆盖清单比对。这些计数只说明已有内容的组织程度。完整审校会检查地点介绍、来源和 `placeIds` 的有效性，并在审校清单保留各地点实际关联的事件 ID。

`npm run data:references` 会请求参考网站并更新索引，可能耗时或遭拒绝访问，不是普通构建检查。原始参考资料通过 `scripts/collect-references.py` 留存。新抓取字节可能不同，不能替代旧快照后继续声称原哈希已验证。

修复缓存文本可运行 `python3 scripts/collect-references.py --refresh-text <清单路径>`。清单沿用引用清单的 `sources` 数组，每项只需 `url`。此模式不访问网络，逐项核对原响应和原文本的哈希，保留两个原文件和原采集日期，内容有变化时另存文本并在请求历史中登记新旧路径与哈希。处理 PDF 时优先用 `pdftotext`，也可以用 `TIME_ATLAS_PDFTOTEXT` 指定接受 `-layout 输入文件 输出文件` 参数的本地工具。遇到缺少缓存、哈希不符或扫描页没有可提取文字时，保留原记录，命令以失败状态退出，其他条目可独立成功。随后重跑 `node scripts/index-research.mjs` 与 `npm run data:audit`，核查仍需人工辨读的条目。

大批内容扩充时，可先生成仅包含新增 URL 的本地引用清单，再用 `python3 scripts/collect-references.py <清单路径> --attempts 1 --timeout 12` 集中请求，避免重复重试既有失败。默认最多尝试三次，每次以35秒为连接与读取的时间预算，逐块读取响应时检查总耗时。成功缓存按原版本与哈希复用。超时和其他失败继续保留记录。

| 文件或目录                                                                    | 用途与提交范围                                         |
| ----------------------------------------------------------------------------- | ------------------------------------------------------ |
| `data/research/*-references.json`、`references.json`、`source-inventory.json` | 引用与来源清单，提交                                   |
| `data/research/fetches.json`、`fetch-history.jsonl`                           | 请求、版本与校验元数据，提交；追加记录不覆盖历史       |
| `public/data/research-index.json`、`content-provenance.json`                  | 公开来源索引与版本说明，提交                           |
| `public/data/coverage.json`、`data/research/content-audit.json`               | 生成的覆盖与审校结果，内容更新时按流程生成并提交       |
| `data/raw/`                                                                   | 原始地图、人物响应、参考网页和文章，保留在本地，不提交 |
| `data/research/searches/`、`data/research/verification/`                      | 检索证据和验证输出，保留在本地，不提交                 |

请求记录中的 `retrievedAt` 是实际抓取时间，`lastCacheCheckAt` 是缓存检查时间，`attemptedAt` 是失败尝试时间。未知的旧时间保持未知，不能从文件修改时间倒推。检索应保留查询、提供方、实际时间与返回证据，失败和修正也应保留。

引用清单应填写稳定的公开地址。采集脚本在发起请求前检查清单，遇到含账号口令或已识别的临时签名参数的入口会停止。若资料库将请求重定向到带临时签名的下载地址，公开记录在 `url` 保留引用入口，在 `resolvedUrl` 仅保留目标协议、主机和路径。核对下载版本时使用快照哈希。

新增的失败记录保留 HTTP 状态、错误类别、系统错误代号或本地校验原因，避免把本机绝对路径和远端返回的错误描述写入公开文件。原始失败响应仍留在本机，公开清单保留对应的相对路径与哈希。

遵守 `.prettierignore`，不格式化原始快照、生成的来源清单或追加式请求历史。Git 忽略不代表可以删除：缓存是验证来源的证据。公开网站分发运行地图、项目编写的讲解和来源元数据，不分发下载的参考文章正文。
