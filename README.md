# 中国历史 · 多维学习工具

**🌐 在线体验：<https://aikaiwajueji.github.io/china-history-focus/>** —— 不用装环境，点开就能从周走到清。

一个把「朝代 → 帝王 → 战役」串起来的历史学习站点：主页看十二朝，点进去是**帝王时间轴**，
翻到末页下滑是**收尾过渡页**（三幕逐字浮现），演完进**沙盘**——在地图上按年份推演灭国战或统一战，最后回到下一朝。

技术栈：Vite + React 19 + TypeScript + Zustand + framer-motion + react-router v7。
无后端，数据全在 `src/data/*.json`。

**工程规模**：12 个朝代 · 22 章过渡页 · 11 盘沙盘 + 1 幅十六国势力变迁图 · 42 个古地理单元（面积守恒 208736）
· **33 套验收脚本 / 888 条断言** + 1 套全链路冒烟（402 条，十二朝走一遍）。

---

## 现在能玩什么

| 朝代 | 时间轴 | 并行结构 | 收尾过渡 | 沙盘 | 下一站 |
|---|---|---|---|---|---|
| 周 | 37 君 / 分段轴 + 诸侯层 | — | 九鼎入秦 | 战国（秦灭六国） | 秦 |
| 秦 | 3 帝 | — | 秦亡 | 楚汉（秦亡到汉立） | 漢 |
| 漢 | 27 帝 / 两处段间过渡 | — | 汉魏禅代 | 三国归晋 | 晋 |
| 晋 | 15 帝 / 6 页 | — | 晋宋禅代 | 十六国势力变迁 | 南北朝 |
| 南北朝 | 54 帝 | 五行并行 · 8 页 | 8 个易代节点 | 周灭齐 → 隋代周 → 灭陈 | 隋 |
| 隋 | 3 帝 | — | 江都之变 | 唐统一战争 | 唐 |
| 唐 | 21 帝 / 9 页 | — | 朱温篡唐 | 梁晋争霸 | 五代 |
| 五代十国 | 14 帝（中原） | **9 行并行 · 5 页** | 陈桥兵变 | 宋收列国 | 宋 |
| 宋 | 18 帝 | — | 崖山 | 元灭宋 | 元 |
| 元 | 11 帝 | — | 红巾北伐 | 明北伐 | 明 |
| 明 | 16 帝 | — | 甲申之变 | 清兵入关 | 清 |
| 清 | 12 帝 | — | 清帝退位 | 辛亥革命 | 主页 |

> 时间轴/过渡页/沙盘三类页面共用一套交互：滚轮或 ← → 翻页，ESC 返回，末页继续下滑进入下一段。

---

## 启动

```bash
npm install
npm run dev -- --port 5180      # http://localhost:5180
npm run build                   # 先跑 tsc -b，再 vite build
npx tsc -b --pretty false       # 只做类型检查
node verify-codex.mjs      # 35  百科库数据层（id/关联/标记/原文/BFS 下钻/字段形状）
node verify-codex-ui.mjs   # 37  档案抽屉交互（含「秦始皇 → 书同文」这条黑屏回归）
node verify-journey.mjs    # 402 全链路冒烟：十二朝从周走到清，约 8 分钟
```

> dev server 是普通后台进程，**机器/DSH 重启后要重新起**。端口 5180 是各验收脚本的默认地址，
> 换端口时给脚本传 `APP_URL`。

---

## 不开 DSH / 离线打开

双击项目根目录的 `open-china-history.bat`（或桌面的「中国历史·多维学习」快捷方式）：
首次会自动 `npm run build`，然后用 `scripts/local-server.mjs` 在 5180 起本地静态服务并打开浏览器。
不依赖 DSH，也不需要联网；关掉最小化的 `ChinaHistory` 窗口，或运行 `close-china-history.bat` 停服务。

> 不要直接双击 `dist/index.html`：构建产物是子路径 + BrowserRouter，`file://` 下资源与路由都会挂。

---

## 验收

33 套脚本、888 条断言，全部跑一遍约 13 分钟（需要 dev server 在跑）；
另有一份**不进 run-all** 的全链路冒烟 `verify-journey.mjs`（402 条，约 8 分钟，改路由/结构/抽屉后必跑）。

> 一条命令跑全量：`node scripts/run-all-verify.mjs`（几何 4 套 + 数据层 2 套 + UI 27 套，逐套汇总；时间敏感的用例失败会自动重试一次并打印首次结果）。

```bash
# UI：27 套 807 条
node verify-gallery.mjs      # 34   主页（检索 / 最近读过 / 白话桥 / 键盘）
node verify-bounds.mjs       #  4   主页 12 模块挤压边界
node verify-dwell.mjs        #  8   悬停驻留
node verify-timeline.mjs     # 20   时间轴
node verify-dual.mjs         # 33   天子 + 诸侯双层
node verify-fall.mjs         # 25   周室倾覆过渡页
node verify-dongqian.mjs     # 20   平王东迁段间过渡
node verify-qin.mjs          # 27   秦朝 + 楚漢入口
node verify-chuhan.mjs       # 13   楚漢沙盘
node verify-sandbox-note.mjs #  7   沙盘文案口径
node verify-endgame.mjs      # 113  战国沙盘（最全）
node verify-han.mjs          # 25   漢朝时间轴
node verify-sanguo.mjs       # 16   三国沙盘
node verify-map-points.mjs   #  6   三图要地/关隘方位
node verify-han-visuals.mjs  #  6   漢朝过渡配图
node verify-jin.mjs          # 12   晋朝时间轴
node verify-jin-sandbox.mjs  # 19   十六国沙盘
node verify-nanbei.mjs       # 45   南北朝 8 页分页
node verify-nanbei-end.mjs   # 15   南北朝收尾沙盘
node verify-frame.mjs        # 60   七朝骨架（隋唐宋元明清）
node verify-wudai.mjs        # 20   五代十国并行时间轴
node verify-sandbox.mjs      # 91   七朝沙盘（底板/疆域/要地/路线 + UI）
node verify-segment-intro.mjs # 84   段间过渡（周秦汉晋唐五代宋清：下滚进页 / 上滚返回 / 演完落点）
node verify-codex-ui.mjs     # 37   档案抽屉交互（含「秦始皇 → 书同文」黑屏回归）
node verify-codex-index.mjs  # 32   档案总目（检索 / 筛选 / 事件注解 / 白话桥）
node verify-topics.mjs       # 10   主题速览（六主题 / 148 入口 / 点开抽屉）

# 数据层：2 套 45 条
node verify-codex.mjs        # 35   百科库（字段形状 / 关联不悬空 / 战役必有原文+译文 / BFS 下钻）
node scripts/check-content-claims.mjs # 10 生平文本可计算断言（在位年 / 第N位 / 绝对年份）

# 几何：4 套 36 条（离线，不需要 dev server）
node check-zhanguo-geo.mjs   # 9   战国七雄
node check-chuhan-geo.mjs    # 9   楚漢八国
node check-sanguo-geo.mjs    # 9   三国鼎立
node check-sui-geo.mjs       # 9   南北朝收尾

# 全链路冒烟：1 套 402 条（约 8 分钟）
node verify-journey.mjs      # 主页 → 12 朝时间轴 → 22 章过渡页 → 12 盘沙盘 → 抽屉 → 十二朝接力
```

**面积守恒**是最狠的一条：11 盘的政权面积之和必须等于底板总面积（容差 0.5%）。

**十一盘沙盘共用一块底板**（第三轮统一，旧的 433135 手绘大陆已废弃）：真实省界简化出的 **42 个古地理单元**
  （河南切洛阳 / 大梁 / 宋卫 / 南阳，山西切代北 / 晋中 / 晋南 / 上党，河北切燕北 / 中山 / 邯郸，陕西切陕北 / 关中 / 汉中），
  政权 = 单元并集，`china-cells.json` 的 `total ≈ 208735.79`，文档口径写 **208736**。
  - 七朝（隋唐五代宋元明清）的疆域写在 `scripts/make-sandbox-geo.mjs` 的 `MAPS`；
  - 四朝（周秦漢晋）的疆域写在 `scripts/lib/ancient-maps.mjs`；
  - 生成链：`build-china-base.mjs → make-sandbox-geo.mjs → fix-campaign-geo.mjs`（详见 HANDOFF §3.13）；
  - 四套 `check-*-geo.mjs` 与 `verify-sandbox` 都直接比 `china-cells.json` 的 `total`，**没有第二套基准**。

截图：puppeteer-core + 本机 Edge，headless，输出到 `shots/vNN/`（已在 `.gitignore`）。

---

## 目录速览

```
src/
  App.tsx                 路由（DynastyRoute / EndgameRoute 两个分流）
  data/                   全部数据 + 注册表（emperorData.ts）
  features/gallery/       朝代主页
  features/emperor-timeline/ 帝王时间轴（DynastyDetail / NanBeiTimeline / WuDaiTimeline）
  features/fall/          过渡页（三幕逐字 + 器物图 + CHAPTERS 注册表）
  features/endgame/       沙盘（地图 / 路线 / 战报 / 势力变迁）
  assets/                 过渡页配图（豆包生成，裁角标压 1600×900）
public/portraits/         帝王画像（漢为历史画像 webp，其余为程序化占位 SVG）
scripts/                  生成器（占位图 / 沙盘版图 / 谥法口径 / 图片裁切）
  data/china-cells.json   沙盘底板：42 个地理单元（真实省界投影简化）
  data/china-provinces-100000.json  底板真源（省界 GeoJSON）
  lib/geo-lib.mjs         投影 / 城市表 / 多边形并集 / 标签排布
  lib/cities-hist.mjs     史书行军地名坐标补表
  make-sandbox-geo.mjs    七盘版图生成器（单元 → 政权）
  fix-campaign-geo.mjs    行军路线坐标（地名 → 百分比）
  run-all-verify.mjs      一键跑全量验收
docs/                     交接文档.md（一份装全部：接手入口 + 施工图 + 更新日志）
.github/workflows/        deploy.yml：push main 即构建并发布到 GitHub Pages
```

---

## 接手指南

1. **先读 [docs/交接文档.md](docs/交接文档.md) 的第一部分（§0–§3）**：10 分钟讲清怎么跑、怎么验收、改哪里、别踩什么坑。
2. 要动代码再查同一份文档的**第二部分（施工图）**：架构约定、口径红线、目录地图、验收清单、待办都在里面
   （编号沿用原 `HANDOFF.md`，源码注释里的「HANDOFF §x」就是它）；**第三部分**是按轮次记的更新日志。
3. 动手前先跑 `npx tsc -b` 与相关 `verify-*.mjs`，确认基线；改完再跑一次全量
   （改路由 / 页面结构 / 档案抽屉时，额外跑 `node verify-journey.mjs`，它会把十二朝从头走到尾）。
4. 加一个朝代的标准流程见施工图 §4（数据 → 注册 → 过渡页 → 沙盘 → 验收）。

---

## 已知取舍（不是 bug）

- **沙盘版图是「真实省界 + 史实归属」的示意图**：底板是中国真实省界（`scripts/data/china-cells.json`，42 个地理单元），
  每个政权 = 若干单元的并集（唐 = 关中 + 河东 + 巴蜀…），所以轮廓是真中国轮廓、边界是真山河省界；
  面积守恒（`total ≈ 208735.79`，口径写 208736）、单元无缺块、两两不重叠、国都/要地/行军端点落在各自境内都由脚本校验。
  旧版的「种子点 Voronoi」已废弃——那样切出来的边界是等距垂线，与史实疆域无关。
- **七朝沙盘现在有行军路线**：每幕按「地名 → 经纬度 → 百分比坐标」生成，主将、起止、途经都照史料（《旧唐书》《通鉴》《宋史》《元史》《明史》《清史稿》），
  共 34 幕 / 90 余段；坐标口径与战国/楚汉/三国/南北朝四盘一致（百分比），别改回绝对坐标，否则线会画到画布外。
- **画像不是史料**：漢以外全是程序化占位 SVG（颜色 + 冠式 + 袍形），别当历史写真用。
- **五代十国只有中原行挂帝王卡**：十国君主多为国主/王，不入帝系，用「政权带」表达，与南北朝「十六国余部」同一口径。
- **过渡页无图时自动降级**：`FallStage.ART` 里查不到 `art` 键就改单栏居中排版，**不要拿无关图兜底**。
- **档案抽屉打开时，底层页面冻住**：滚轮与 ← → 只作用在抽屉上（`isCodexOpen()` 守卫）。这是刻意行为，不是滚轮失灵。
- **没有文言原文的条目照样能读**：22 条典制词条只有正文，抽屉不显示原文块；缺 `quotes` 曾经导致整页黑屏，
  现在生成器与读取层两头都兜、外面还有 ErrorBoundary 拦，别把这三层拆了。
