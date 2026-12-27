# 参与山河纪

欢迎提交程序问题、史实纠错、资料补充和交互改进。小修正可直接提交 Pull Request；新增大功能或大量史料之前，请先在 Issue 中说明范围与来源。

## 报告问题

- **程序问题**：提供复现步骤、预期与实际表现、浏览器、屏幕尺寸及可复现的分享链接。截图请遮盖私人信息。
- **史实纠错**：指出记录和争议字段，提供建议修正、出处链接及具体卷次、页码或段落。不确定的年代与地点可以继续保留争议说明。
- **功能建议**：说明使用场景、遇到的困难及希望完成的事情。

## 开发入口

使用仓库 [`.nvmrc`](.nvmrc) 指定的 Node.js 主版本，执行 `npm ci` 和 `npm run dev`。首次启动与生产构建见 [README](README.md#本地运行)。日常开发无需 Python 或原始网页缓存。

模块分工与状态约束见[架构说明](docs/architecture.md)，权威内容、派生文件和来源更新流程见[数据维护](docs/data.md)。不要直接修改可以从源码或地图包重新生成的运行文件。

## 验证

依赖安装后，运行与 CI 相同的基础检查。

```sh
npm run check
```

`npm run check` 依次检查格式、准备数据、运行单元与脚本测试、校验数据、审校来源元数据并生成生产包。一轮检查只准备一次数据，单独执行原有命令时仍会自动准备各自需要的数据。`data:audit:ci` 会校验本机已有缓存的哈希，并报告缺失的快照。审校报告由维护者的完整缓存审校生成。

改动资料采集或文本提取时，另跑 `python3 -B scripts/test_collect_references.py`。CI 也单独执行这项检查，样本放在临时目录，不访问外站。

两种构建都会检查页面视口和打包后的媒体查询。安装 Chromium 后运行 `npm run check:compat`，检查苏轼行迹与时间轴、公元 230 年的疆域加载、北伐推演的地形显示与逐日回看、系列分享入口，以及关中粮路链接的选择恢复与切换。检查会截取秦岭地图中部的像素，识别路线下方缺失底图的情况。默认运行还会模拟部分浏览器缺少的功能。要用本机已有的旧版浏览器检查同一份产物，可运行 `npm run check:compat -- --chromium <浏览器可执行文件>`。综合回归中的 `topic-compatibility.spec.mjs` 还会滚动到河西走廊插图，放大地图并切换丝路站点。单独复查已有产物的静态规则可用 `npm run check:compat:static`。

两种生产构建写完静态页面后都运行 `node scripts/check-publication.mjs`。它以产物中的站点根路径为准，核对 sitemap、规范网址、静态正文、站内链接、锚点和资源文件。也可以在命令后加已有产物目录单独检查。外站响应与史实核读走[数据维护](docs/data.md)中的审校流程。

### 生产浏览器检查

`tests/reading-performance.spec.ts` 检查生产包的资源加载情况。普通档案初始 JavaScript 解码后须小于 20,000 字节，主地图首次绘制完成前只请求一次目录。使用 `playwright.seo.config.ts` 验证时，确保 `dist` 与已准备的正文数据来自同一版内容。

以下命令接在 `npm run check` 之后执行，使用 Playwright 自带的 Chromium。若新检出后只执行过 `npm run build`，单跑 SEO 套件前还需执行 `npm run data:prepare`，以便把独立档案页和本地正文逐条比对。Linux 首次安装可将安装命令改为 `npx playwright install --with-deps chromium`。

```sh
npx playwright install chromium
CI=1 npm run test:e2e:smoke
CI=1 npm run test:e2e:mobile -- --project chrome
CI=1 npm run test:e2e:pillar -- --project chrome
CI=1 npm run test:e2e:world -- --project chrome
CI=1 npm run test:e2e:refinement -- --project chrome
npx playwright test --config playwright.seo.config.ts
```

`CI=1` 是 sh/bash/zsh 写法；PowerShell 可先设置 `$env:CI = '1'`，再执行不带此前缀的命令。工作流的实际检查范围以 [ci.yml](.github/workflows/ci.yml) 为准；跳过的步骤不能记为通过。

| 测试命令              | 范围与运行方式                                                                |
| --------------------- | ----------------------------------------------------------------------------- |
| `test:e2e:smoke`      | 桌面／手机地图与阅读，生产预览端口 4175                                       |
| `test:e2e:mobile`     | 手机面板拖动、横竖屏切换、阅读返回、全屏操作和跨设备的人物延伸阅读，端口 4178 |
| `test:e2e:pillar`     | 时空柱、运动、筛选、主题与共享导航，生产预览端口 4184                         |
| `test:e2e:world`      | 世界历史、政权档案、地图与时空柱状态隔离，生产预览端口 4184                   |
| `test:e2e:refinement` | 阅读布局、专题路线、年谱、操作入口与失败恢复，生产预览端口 4184               |
| `test:e2e:journeys`   | 人物轨迹、来源、播放与阅读回归，生产预览端口 4184                             |
| `test:e2e`            | 通用交互回归，使用开发服务端口 5173；不能代替生产包验证                       |

SEO 检查使用独立端口 4197，也可通过 `PLAYWRIGHT_PORT` 指定端口。测试覆盖专题、人物、事件、朝代、世界政权与地点的静态正文、目录、来源、规范地址与结构化数据，以及桌面和手机模拟下的地址导航、刷新、历史记录与独立事件页的续读链接。丝绸之路专题以 390 × 844 的冷缓存场景检查首屏脚本，预算为 gzip 后 200 KiB。阅读检查还覆盖地图按需加载、画布释放和正文位置恢复。

首页地图测试统计绘制完成前请求的脚本，包含 MapLibre worker。按生产文件的 gzip 体积计算，脚本上限为 900 KiB，轻量目录上限为 400 KiB，基础地理数据上限为 320 KiB。独立阅读测试还模拟索引不可用、版本不符和原地重试。

这些生产检查共用同一份 `dist/`。修改运行代码后重新构建，改动限于测试时可复用已有构建。烟雾测试只启动生产预览。可用 `PLAYWRIGHT_PORT` 指定其他端口。时空柱、综合回归、世界地图和移动端测试也接受 `PLAYWRIGHT_BASE_URL`，可指向已启动的待测环境。软件 WebGL 下保持单 worker，避免争用渲染资源。

CI 将时空柱和综合回归各拆成三个分片，移动端回归单独执行。每台运行机串行执行浏览器用例。另一个任务执行基础检查、烟雾测试、SEO 和世界地图检查，最后重新构建公开版并验证桌面和手机模拟下的地图与阅读。

时空柱、世界历史和专项套件在未设置 `CI` 时，`chrome` 项目使用已安装的 Google Chrome；在 CI 模式下使用 Playwright Chromium，项目名仍叫 `chrome`。通用 `test:e2e` 的浏览器通道可通过 `PLAYWRIGHT_CHANNEL=chrome` 选择。

需要复查 WebKit 时，先安装对应浏览器，再选择项目：

```sh
npx playwright install webkit
npm run test:e2e:pillar -- --project webkit
```

本地先用文件名或 `--grep` 选择受改动影响的场景。修复失败后复跑对应文件或场景，改到共享入口时再扩大验证范围。默认失败 trace 位于被忽略的 `test-results/`，可用 `npx playwright show-trace <trace.zip>` 查看。需要留存成功过程时可加 `--trace on`，原始 trace 留在本地。

### 按变更选择检查

- 界面、阅读、导航或播放变更：运行相关套件，检查桌面、手机与横屏截图；真机与桌面模拟结果分别说明。
- 地图加载或 worker 变更：必须验证生产预览中的真实地图绘制。
- 动画与计时变更：验证中间位置、阶段边界和中断后的稳定状态。Playwright 时钟应在页面加载前安装；`install()` 不会暂停时间，需要固定阶段时显式暂停再推进，不能让机器耗时混入停留时间。
- 内容与来源变更：执行数据检查、元数据审校，并按[数据维护流程](docs/data.md#审校与缓存)更新覆盖和完整审校结果。缺少必要缓存时说明限制，不生成假成功记录。
- 纯文档变更：检查格式、本地链接、命令与实现的一致性，不以重复运行无关浏览器测试代替文档核对。

报告实际运行的命令、结果与未覆盖范围。保留失败证据并重跑修复场景；不要靠延长超时、无依据的等待或放宽关键断言让测试通过。

## 静态托管

`npm run build:public` 生成可托管的静态目录 `dist/`。公开构建的历史地图截至 1912 年，时空柱与档案阅读至 2000 年。`npm run build` 用于验证含 1913—1950 年地点地图的预览。静态站点通过 HTTP/HTTPS 访问。发布到子目录时使用以下命令。

```sh
npm run prebuild
npm exec -- vite build --mode public --base=/time-atlas/
node scripts/build-pages.mjs
node scripts/check-publication.mjs
npm run check:compat -- --base /time-atlas/
```

轨迹目录和全程地图分别使用 `/tracks/` 与 `/tracks/:id/`。专题目录使用 `/topics/`，系列目录使用 `/topics/series/:slug/`，专题正文使用 `/topics/:slug/`，有独立互动页面的专题另有 `/topics/:slug/explore/`。人物、事件、朝代、世界政权和地点分别使用 `/people/:slug/`、`/events/:slug/`、`/dynasties/:slug/`、`/polities/:slug/`、`/places/:slug/`。构建脚本为首页、各目录和每篇记录生成包含正文及来源的 HTML，并生成 `sitemap.xml` 和 `robots.txt`。托管服务应优先提供目录下的 `index.html`，不存在的路径返回 404；无需 SPA 回退。使用反向代理时，检查补齐末尾斜杠的跳转仍指向公开 HTTPS 地址，不应暴露后端端口。档案分享使用干净路径。连读入口的 `guide`、分幕返回的 `via` 和关中粮路的 `grain` 都应由原页面处理，静态托管需要保留查询参数。互动专题分享用 URL 片段保留幕次与选择，默认首页保持纯主域名地址，主动调整的地图地址使用 URL 片段保存视野和筛选。专题正文路径在 `src/data/article-slugs.ts` 定义，独立互动入口见 `src/data/topic-stories.ts`。其他档案路径由数据准备脚本生成，见[阅读数据流程](docs/data.md#阅读目录与正文)。静态构建和客户端共用对应映射。旧阅读 hash 地址不再作为公开入口。使用自己的域名时，调整 `index.html` 中的站点 URL 元数据。更改资源路径后应重新检查生产预览。

仓库中的 CI 只检查代码、数据与本地生产预览，不发布网站。维护者个人服务器的部署脚本、账号、配置及运维记录不属于公开项目文档。

## 提交与文档

PR 应说明具体问题、改变后的行为、实际验证与已知限制；界面变更附必要的桌面和手机截图。Git 提交消息统一使用英文，Issue 和 PR 正文可使用中文。

| 内容                             | 维护位置                                     |
| -------------------------------- | -------------------------------------------- |
| 产品介绍、用法、覆盖与快速启动   | [README.md](README.md)                       |
| 开发命令、测试、托管和贡献要求   | 本文                                         |
| 模块职责、状态边界和加载链路     | [docs/architecture.md](docs/architecture.md) |
| 史料规范、来源、数据生成与审校   | [docs/data.md](docs/data.md)                 |
| 代码代理的长期协作约束           | [AGENTS.md](AGENTS.md)                       |
| 单次变更原因与验证结果、待办问题 | 对应的提交、PR 或 Issue                      |

不要把会话记录、逐次测试计数、机器性能采样、发布编号或私人运维细节持续追加到 README、AGENTS 或另一份公开“项目记忆”。有效的设计结论整理进相应技术文档，过期叙述不继续作为当前事实。覆盖统计引用生成清单，不另建手工统计台账。

## 文件与公开范围

应提交源码、测试、运行必需的数据输入、来源锁、公开请求元数据和必要文档。地图提交 `data/map-packs/` 的无损包与清单，自动还原的文件不提交。来源清单与原始网页缓存的区别见[数据维护](docs/data.md)。

以下内容留在 Git 忽略的本地目录：原始参考文章、检索证据、日志、截图矩阵、trace、私人服务器配置、凭据、部署脚本与备份。不要为了清理文档删除研究缓存；需要分享诊断材料时，另行提取与问题相关、已去除私人信息的最小示例。

提交前检查实际文件范围和暂存内容：

```sh
git status --short --untracked-files=all
git diff --cached --stat
git diff --cached
```

`.gitignore` 不会移除已跟踪文件，也不会清除 Git 历史。不要使用 `git add -f` 绕过私人文件规则或直接上传整个工作目录。前端环境变量会进入浏览器构建产物，不能存放秘密。Git 作者姓名与邮箱也会公开；演示域名是项目主动公开的入口。

依赖版本由锁文件记录，GitHub Actions 固定到提交 SHA。依赖更新应检查差异、运行适当回归，并用 `npm audit` 检查已知依赖漏洞。

## 贡献的许可

提交贡献时，请确认有权提供相应材料，并同意按项目对应许可发布：代码、脚本及开发文档采用 MIT，原创历史讲解采用 CC BY 4.0。具体范围见 [许可说明](LICENSE-CONTENT.md)。贡献者保留自身版权，无需转让版权。

第三方材料必须注明来源、许可与修改情况；不要将无授权文章或图片作为原创贡献提交。不同许可的材料需先与维护者协商。
