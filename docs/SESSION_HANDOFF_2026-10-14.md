# 2026-10-14 工作交接（Claude 会话）

> 历史开发与验收记录：按各节日期解读。当前状态、工作入口及待办见 [PROJECT_STATUS.md](PROJECT_STATUS.md)。

> 2026-10-15 续接会话已更新：第 2 节验证状态、第 3 节待办、第 4 节关键文件，以及新增第 7 节“续接会话（10-14 晚—10-15）”。从第 7 节读起即可接上最新进度。

本文档供新的 Claude / Codex 会话接续。开始前先读根目录 `AGENTS.project.md`（开发位置、发布禁令、验证安排）和 `CONTENT_GUIDE.md`；装备页的逐轮细节见 `docs/GEAR_ARCHIVE.md` 顶部“点选轮廓精修与命中修复（2026-10-14）”。

## 0. 不变的边界

- 唯一开发目录：`/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive`。本地预览 `npm run dev` → `http://127.0.0.1:8080`。
- 蝙蝠洞大更新仍在本地完善：**不得提交到发布分支、推送 `main`、合并或手动部署**，上线须用户明确确认；以前的推送授权不延续。本日所有改动均未提交、未推送。
- `src/local-tools/` 是忽略目录里的本地校准器，不上线。
- 品牌层级、直译引语、不写自证式文案等规则见 `AGENTS.project.md`。
- 每步只跑相关检查；完整六项验证（typecheck、test、content:check、i18n:check、media:check、build:github-pages）留到整体收尾。

## 1. 本日已完成

### 1.1 审核问题修复（上午）

- **静态构建卡死**：`src/routes/__root.tsx` 拆出 `AppShell`，静态构建（github-pages / edgeone）不再在 `#root` 内渲染 `<html><body>` 文档壳；React 19 会因此和 portal 陷入循环。
- **路由类型**：`src/router.tsx` 加 `Register` 声明，静态构建重新生成 `routeTree.gen.ts` 后类型检查不再报错；新增 `AppNotFound`（`src/lib/error-component.tsx`）作为默认 404。
- **字体**：去掉 Google Fonts 外链，改为站内 woff2（`src/assets/fonts/`，含 LICENSE）。按用户要求恢复原观感：Noto Sans SC（可变字体，101 个按字符分包的切片）+ Barlow Condensed + IBM Plex Mono，字体栈顺序与原来一致（`src/styles.css`）。没有新增 npm 依赖。
- **其他**：`index.html` 的 og:image 改为 `hero-winter.jpg`；阅读档案按钮、关系图、地点地图改为懒加载；`vite.config.ts` 预构建 three 相关模块；`scripts/prepare-github-pages.mjs` 站点地图跳过 login / theories / map，并补 notes 条目和人物、地点的逐条标题；几处路由标题统一；6 个测试脚本与 local-tools 的空 catch 通过 ESLint。

### 1.2 不稳定测试（下午）

| 测试 | 根因 | 处理 |
| --- | --- | --- |
| dossier-hierarchy | 真实 bug：折叠面板内层 `overflow-hidden` 是滚动容器，吃掉 scroll-margin，深链落在吸顶导航下面 | `archive-disclosure.tsx` 改为 `overflow-clip` |
| reading-archive | 真实 bug：弹窗关闭时把焦点抢回书签按钮，盖掉“继续阅读”后的落点 | `archive-modal.tsx` 的 onCloseAutoFocus：焦点已在弹窗外的有效元素上就不再抢 |
| exploration-feedback | 冷启动 dev 服务器上，SSR 页面先出现、数秒后才完成水合，期间的点击丢失 | 根组件在水合后设置 `<html data-hydrated="true">`；新增 `scripts/ui-test-helpers.mjs` 的 `waitForHydrationOnGoto`，4 个 UI 测试使用 |
| gotham-model | 无头浏览器软件渲染 WebGL 太慢，整体超时，并非崩溃 | 超时 120s → 300s |

当时 4 个文件各连跑 3 遍全部通过；全量 `npm test` 319 项过 318 项，唯一失败见 3.1。

### 1.3 装备页点选轮廓精修与命中修复（晚上）

逐像素核对后的结论与改动（详见 `GEAR_ARCHIVE.md`）：

- 战衣材质区与色层交并比 93%–99.7%，流浪者、蝙蝠车轮廓无需改动；全景四块热区受背景分辨率限制未改。
- 新增 `src/lib/gear-body-regions.ts`：正面 / 四分之三 / 侧面的披风，背面（无披风）头罩、肩甲、护臂、腰带、军靴、底衣，背面（带披风）头罩、袖口、军靴。由原图透明度和色层自动生成，内部分界按领口、肩甲、袖口、腰带、靴口手工切分。新区域只有描边反馈，没有色层；背面躯干按底衣档案的“背部系带”归入底衣（用户已确认归底衣）。
- 小工具的外圈辅助命中边移到所有身体区域下方，只接住轮廓外的空白；脸部仪器（隐形眼镜、耳麦）不带辅助边（Codex 复核后补修）。去掉胸前徽记的额外描边。
- 选择规则：在人物上直接点击保留当前角度（`select(id, true)`）；目录和链接优先转到有色层的角度。选中腰带或护臂时，挂在上面的工具仍可点（`TOOL_PARENT`）。
- 校准器的节点、默认、重置与显示共用同一路径解析，含新区域和披风模式（`bodyDefaultOutlines`）。
- 按用户确认：侧面护臂外侧那排短刺 → “投掷短刺”；抓钩发射器改到正面与四分之三视角右手护臂内侧的弹簧滑轨（`gear-turntable-assets.ts`），`#grapnel` 进入正面。
- 蝙蝠车：悬停描边，选中加粗描边并压暗车上其他部分；车身、车轮、车架等大部件不再放大，只有小部件聚焦；点空白处取消选择。

改前备份：`output/contour-refinement-20261014/before/`（源码、4 个测试脚本、`GEAR_ARCHIVE.md`）。

## 2. 当前验证状态

- 类型检查通过。
- `gear-archive` 8/8、`gear-material-ui` 4/4、`gear-feedback-ui` 6/6、`archive-exploration-ui` 9/9 通过。
- `gear-body-ui`：**本机重跑 10/10 通过（续接会话）**。此前在 Claude 云端 2 核测试环境里，每次随机失败 3–5 项（布局几何断言、整体超时）；改前原版代码在同一环境同样失败 5 项，属环境负载，环境正常时曾 10/10。**收尾时请在本机重跑确认。**
- 测试脚本的相应调整：`gear-archive`（视角分配同时检查 `BODY_REGION_OUTLINES`，抓钩与短刺新位置）、`gear-material-ui`（正面披风可选、背面不复用正面色层、取点识别辅助层 `data-equipment-halo`）、`gear-body-ui` / `gear-feedback-ui`（徽记点击改在徽记内部取点：包围盒中心落在胸甲上）。

## 3. 待办与未决

1. ~~媒体检查（#161 media hygiene）~~ **已解决（续接会话）**：19 个“孤儿”其实都在使用，只是路径靠拼接生成，检查脚本识别不到。现改为字面路径：`BATMOBILE_VIEWS` 每项带 `src`（`gear-batmobile-data.ts`，删去 `BATMOBILE_MEDIA` 在转台里的拼接）；`gear-body-records.ts` 的 `photoPlate` / `artPlate` 改收完整 `/media/...` 路径。`dossier-drifter-helmet.jpg` 改名为 `.webp`，并同步 `gear-tools.ts`、`gear-drifter-records.ts`、`docs/gear-assets.json` 中的引用。`media-check` 测试 6/6 通过。
2. `public/media/gear-archive/` 有 5 个未跟踪 PSD（每个约 6MB），提交时不要 `git add` 进去。
3. ~~视觉进化 v2~~ **首页部分已完成（10-16，见第 7 节）**。原记录：视觉进化 v2 与交互反馈：设计稿在 Claude Artifact “Semper Vigilans 视觉方向”（Evolved2 画板为用户认可的版本；保留绿色 rataalada 按钮与现有字体）。**等用户确认后再开工。**
4. ~~流浪者头部两级选择~~ **已完成（续接会话）**，详见 `GEAR_ARCHIVE.md` 顶部。
5. ~~背面躯干归属~~ 用户已确认归底衣，现有实现不变。
6. ~~**蝙蝠车装配（续接会话）**~~ 已完成：装配按配合关系修正并重渲，车内改为自由环视，详见 `GEAR_ARCHIVE.md` 顶部。模型工作目录的改前参数为 `assembly-transforms-before-hub-fit.json`，改前渲染在 `backup-before-hub-fit-20261014/`。
7. **蝙蝠车后续（用户 10-15 说“先这样”，暂停在此）**：部位重拆、引擎并入战车、选中显色、车内全彩与细分材质均已完成（见第 7 节）。可选的后续，均需用户提出再做：
   - 选中“车身”时哑光黑与压暗灰底对比偏弱，可减轻遮罩或加亮边；
   - `cockpit.glb` 约 5.7 MB，可做 Meshopt 压缩（需安装 gltfpack，**未经用户同意不装**）；
   - 内饰为单块焊接网格，小零件按位置/朝向/厚度规则挑出，个别边缘有少量错色；踏板与脚坑地板粘连，未单独着色；
   - 按用户指定零件或参考图继续调色（规则在模型目录 `analysis/part-masks/` 两个脚本，改一条重渲一次）。
8. 不稳定测试：`gear-body-ui` 本机偶发失败（本会话连跑 4 次 2 次 8/10，失败项不同，含战衣档案说明纸条关闭后 `scrollTop` 41≠0）。已提交后台任务建议“Fix flaky gear-body-ui dossier test”，用户未启动。之后数轮均 10/10。
9. dev 模式下导航链接有一处 SSR 属性不一致的水合警告（`archive-nav-link` 的 `data-selected`），早已存在，未处理。
10. 本地 git：`main` 停在旧基线 `0bc7128`，有大量未提交变更；远端 main 已有 `b569ad9`（首页看板布局，见 `HOME_SIGNALS_LAYOUT_2026-10-13.md`）。不要用重置或整文件覆盖去同步远端。

## 4. 关键文件

| 文件 | 内容 |
| --- | --- |
| `src/routes/gear.tsx` | 战衣转台的轮廓渲染（`outlines` 列表、辅助边 `gear-outline-halo`、`NO_HALO`、`TOOL_PARENT`、`BODY_REGION_IDS`）、`selectBody` 的角度规则、校准器接线 |
| `src/lib/gear-body-regions.ts` | 生成的披风与背面区域路径（`armor` / `cape` 两种模式）及聚焦点 |
| `src/lib/gear-turntable-assets.ts` | 各视角热点聚焦点、工具手绘轮廓（含抓钩、短刺、指部电击器、腰包） |
| `src/lib/gear-front-materials.ts` | PhotoCraft 色层与材质区路径（未改） |
| `src/components/gear-archive.css` | 命中层（默认无描边、只按填充命中）、辅助边、大区域轻放大 |
| `src/components/gear-batmobile-turntable.tsx` / `gear-batmobile.css` | 蝙蝠车选中反馈、压暗遮罩、选中部位轮廓内显示彩色层、部位卡“查看档案”、`focusPart` 同步 |
| `src/components/gear-batmobile-cockpit.tsx` | 车内自由环视（360° 水平、俯仰 −55°～+40°、惯性、缩放 0.8–1.8、水平 78° 自适应视野）、眼位 (172, 282, 117)、室内环境反射 |
| `src/lib/gear-batmobile-data.ts` / `gear-batmobile-regions.json` | 八视角（灰底 `src` + 彩色 `color`）、七个点选部位、生成的轮廓 |
| `src/lib/gear-batmobile-records.ts` | 七个部位档案（`batmobile-*`）、共享图版 `BATMOBILE_PLATES`、别名 `turbine → batmobile-engine`；只引类型，避免与 `gear-archive.ts` 循环 |
| `src/components/gear-drifter-turntable.tsx` | 流浪者头部两级选择（`HEAD_PARENT` / `HEAD_DETAILS`） |
| 模型目录 `/Users/dinghaowei/Downloads/batcavecn/batmobile/analysis/` | `assembly-transforms.json`（装配、`surface`、`partSplit`）、`render-turntable.py`（彩色 + 灰底两遍、ID 通道、GLB 导出）、`package-delivery.py`、`part-masks/`（防滚架、尾灯罩、内饰与引擎材质分组脚本和掩码）；交接追加在 `HANDOFF_APPEND_2026-10-13.md` 第 13–15 节 |

坐标换算（战衣）：舞台百分比 `x% = (u/1.6 + 250 − centerX)/5`，`y% = v/12.336`；u、v 为 1920×1234 原图像素，`centerX` 和裁切见 `BODY_TURNTABLE_VIEWS`。

## 5. 核对轮廓的方法（可复用）

- **离线**：把路径按上式栅格化到原图分辨率，与色层 PNG 或原图 alpha 比较交并比、漏点、外溢。
- **浏览器**：在舞台内按 1–2px 网格调用 `elementFromPoint`，记录命中的 `data-equipment`（辅助边为 `data-equipment-halo`），再对照色层 alpha 统计每个部位的召回率与精确度，以及谁抢了谁的点击。注意只统计 `.gear-turntable-frame` 范围内的点，否则会把相邻视角算进来。

## 6. 与 Codex 的协作

本日试行：Claude 改代码，Codex 在 Gemini 项目里做只读复核（不修改、不提交），效果好（抓到两处 P2）。建议继续按模块分工，避免两边同时改 `gear.tsx` 或 `gear-archive.css`。

## 7. 续接会话（10-14 晚—10-15）

所有改动均未提交、未推送；完整六项验证仍留到整体收尾。

### 7.1 已完成
- **媒体检查**：拼接路径改为字面路径；`dossier-drifter-helmet` 改为 `.webp`。
- **背面躯干**：用户确认归底衣。
- **流浪者头部两级选择**：兜帽 →（鸭舌帽、眼妆、遮脸围巾），头盔 →（内置镜片）；全身态父级覆盖整个头部，子级 Esc 先回父级。
- **蝙蝠车装配**：按轴头/轮毂、保险杠卡口复查。除车轮外整车 +5.8，保险杠相对车身 −7.5，内饰 +5.5，车顶管 +5；四轮轴心偏差 ≤0.12。用户确认后执行（与 10-13 撤回的照片拟合抬高无关，轮胎尺寸不变）。
- **车内自由视角**：座位自由环视；眼位前移到方向盘后，默认低头约 11°。
- **部位按设定集重拆（用户确认）**：车身 / 防撞杠与钢梁 / 防滚架 / 后置引擎 / 轮胎 / 驾驶位（10-15 按用户要求把尾鳍并回车身，介绍合并进车身档案，`#batmobile-fins` 跳转到车身；只重新打包轮廓，未重渲）。挡风玻璃并入车身；防滚架由内饰网格按逐面厚度与管轴拟合切出；`turbine` 条目删除，并入战车；载具区只留一张卡。
- **档案按设定集重写**：战车总档案与七个部位页；更正“双涡轮 V8”“4 辆特技车兼顾前部火焰机位”、两处误读批注、三张错误图注；新增设定集第 006 页 `batmobile-rear-elevation.jpg`（已登记 `docs/gear-assets.json`）。
- **着色**：外景默认中性灰，选中部位时轮廓内显示彩色渲染；车内全彩（以用户提供的展车照片为准）。
- **细分材质**：
  - 引擎四个打印件 ICP 对齐。Engine_3/4 尾灯罩（红色灯片、黑面板、撑杆）随尾鳍归入车身；Engine_2 为中央黑钢单元。
  - 引擎本体分缸体、不锈钢排气、抛光立管、黑钢车尾框架。
  - 内饰加入镀铬表圈与表盘、皮革轮缘与镀铬辐条、发光显示、拨杆、拉丝铝换挡杆与手刹、气瓶固定带。
- 10-16 阅读排版（taste 审核 P1，用户选定 15px / 42 字）：`text-sm` 15px、`text-xs` 13px；`main` 内 `p`、`dd` 限宽 42em；内容页 9–11px 小字升到 12–13px，徽章最小 12px。装备页未动。细节与前后数据见 `docs/TASTE_AUDIT_2026-10-16.md`“P1 落地记录”；原文件备份在 `output/type-scale-20261016/`。
- 10-16 审核 P2/P3（装备页除外）：页脚对比度、收藏页只吸顶品类行并统一纸色托板、人物名册三栏、地图 ping 限三次、新增 `text-2xs` 标签档。见 `docs/TASTE_AUDIT_2026-10-16.md`“P2 / P3 落地记录”。装备页 768 溢出与英文文案待其他会话收尾后再做。
- 10-16 城市沙盘降密（步骤 1）：`scripts/build-gct-basemaps.py` 临街建筑间距加大、约三分之一临街地块留空、进深变浅留出街区内院、约六分之一街区整块留空；建筑数 上城 716→436、中城 729→425、下城 657→421。`gct-regions.test.mjs` 数量断言改为 300–600，`gotham-model-ui.test.mjs` 改为读取数据中的数量。原生成器与数据备份在 `output/city-density-20261016/backup/`，前后截图同目录。后续可选：按站名分区（码头/货场/广场/金融区）、地标周边留空、地面材质分色。
- 10-16 城市沙盘分区（步骤 2）：生成器新增 `ZONES`，按 GCT 站名推断土地用途（数据中 `zones[].evidence = inferred-from-station-name`，建筑带 `zone` 字段）。核心区（下城金融区、证券交易所、剧院街；中城钻石区、库布里克区、韦恩塔街区）：不留空、地块原进深、高度约为普通建筑 3 倍；码头/货场（下城西码头、北码头、东船坞、三角区货场、大西洋码头；中城伯恩利港）：宽而深的低矮仓库，间隔留出堆场；广场（哥谭广场、联合广场、大教堂广场、金斯顿广场、莫里斯广场）与上城韦恩植物园、游乐大道：不放建筑。建筑数 上城 420、中城 423、下城 421。分区示意图 `output/city-density-20261016/zones-*.png`。步骤 3（地标留空）、步骤 4（地面分色，可直接读 `zones`）未做。
- 10-16 城市沙盘步骤 3–4：地标周边留出前庭（`FORECOURT` 下城 3.5、中城 7、上城 5，原为 1）；生成器输出 `grounds`（plaza 广场、forecourt 地标前庭、yard 码头/货场混凝土、garden 植物园与游乐大道），裁切到街区边界。平面图（`gotham-transit-map.tsx` 的 `data-ground-plan` 层）与 3D 地面贴图（`drawGCTGround`）共用 `GCT_GROUND_STYLE`。建筑数 上城 418、中城 452、下城 413。`gct-regions.test.mjs` 增加分区“推断”标记与前庭断言。各步备份在 `output/city-density-20261016/backup/`。
- 10-16 城区衔接：生成器为每个城区输出 `context`（相邻城区陆地，按本区画框外扩 25% 裁切，附边缘标签点）。平面图在本区陆地下方画暗色斜线的邻区陆地，画框边缘有“↑ 上城区 / 下城区 →”标签，可点击或键盘切换城区（`onRegionSelect`）；3D 沙盘在真实位置放低矮暗色板块、虚线海岸线与城区名。`gotham-model-ui.test.mjs` 的城区按钮选择器排除“切换到…”标签。
- 10-16 海面与航道：生成器输出 `water`（三级等深线、离岸平滑航线、红绿浮标；Downtown–Tricorner 内航道沿中线另设一条航线）。平面图画等深线与浮标（无动画）；3D 由新文件 `src/components/gotham-sea.ts` 生成起伏水面（顶点着色器正弦波）、3–4 艘货船/拖船沿航线往返、浮标灯约 3 秒一闪。动画只在沙盘可见、标签页可见且未开启“减少动态效果”时运行（`setAnimationLoop` + IntersectionObserver），否则按需渲染；减少动态效果时水面与船静止、浮标常亮。下城与三角区之间航道按设定地图加宽：两岸距离不足 14 处各自后退（`gct-regions.json` downtown `land` 与 `settingSource.note`），站点与地标均仍在陆上；原文件备份 `output/city-density-20261016/backup/gct-regions.before-channel.json`。
- 10-16 装备页 701–1100px 横向溢出 8px：`gear-archive.css` 改为 `--gear-gutter` 同时驱动 `.gear-page` 内边距与 `.gear-loadout` 负外边距。装备相关测试中 4 项失败与本次无关、改前即失败（`gear-body-ui`：机车形态视图缺 `figcaption`、人体台找不到 `cowl` 热点），`gear-material-ui` 偶发不稳定（复跑通过）。
- 10-16 蝙蝠洞交互“游戏感”改版：用户转到新线程进行。交接文档 `docs/BATCAVE_INTERACTION_HANDOFF_2026-10-16.md`（现状结构、交互流程、可选方向、底线、已知失败测试），基线截图 `output/batcave-ux-20261016/`。

### 7.2 当前验证
- 类型检查、ESLint（改动文件）、内容检查、双语检查通过。
- 测试：`gear-archive` 9/9（新增蝙蝠车部位测试）、`media-check` 6/6、`gear-body-ui` 10/10（测试改为新流程：载具区只有 car、部位卡打开引擎档案、`#turbine` 跳转）、`gear-feedback-ui` 6/6、`archive-exploration-ui` 9/9、`search-ui` 14/14。

### 7.3 资源与备份
- **当前资源**：外景灰底约 1.01 MB，彩色层约 1.06 MB，`cockpit.glb` 约 5.7 MB。
- **备份**：
  - 站内改前文件：`output/batmobile-assembly-20261014/before/`、`output/batmobile-parts-20261014/before/`，证据图与检查脚本在这两个目录。
  - 模型目录改前：`assembly-transforms-before-hub-fit.json`、`backup-before-hub-fit-20261014/`、`backup-before-part-split-20261014/`。
- **Blender**：重渲需要 Blender 4.5.14（官方 DMG 已核对 SHA-256），在会话临时目录，用完已卸载，新会话需重新下载（先征得用户同意）。

- **车尾钢架（10-15）**：灯罩支架沿管轴延伸穿过排气管；中央 V 形撑杆、横梁、下腿和格栅盒体与支架一体，全部归车身点选（用户在参考图上圈定）。排气弯管和尾口的材质改回不锈钢。详见 `GEAR_ARCHIVE.md` 顶部。
- **Blender**：安装包现放在 `/Users/dinghaowei/Downloads/batcavecn/batmobile/tools/`（SHA-256 已核对），用 `hdiutil attach -readonly -nobrowse -mountpoint tools/vol` 挂载后运行 `vol/Blender.app/Contents/MacOS/Blender -b --factory-startup -P render-turntable.py`，再运行 `package-delivery.py`。会话临时目录会被系统清空，不要再放在那里。用户要求用完不卸载，保持挂载以便后续使用（重启电脑后需重新挂载）。

- **车头与轮毂材质（10-15）**：防撞杠与底盘钢架为磨损深钢，引擎盖中央凹板为裸钢，轮毂为枪灰钢；车尾钢架保持黑钢。
- **引擎盖缺件（待用户）**：凹槽本应嵌一个多层箱体，资料包里没有这个文件，用户去找原文件。找到后：放进 `extracted/`，在 `assembly-transforms.json` 加一项（先按凹槽对位，再用卡口核对 Z），重渲即可；`Hood-steel.npy` 可能需要相应调整。

- **装备档案弹层（10-15）**：改为“摊开的卷宗夹”（B 方案 + 覆盖字条，龙藏体手写字条，纸张做旧），所有图版和正文同页排出，详见 `GEAR_ARCHIVE.md` 顶部。设计画布“Semper Vigilans 视觉方向”最下方的画板 `Dossier.dc.html` 为确认稿。新增或修改字条文字时，需要重新生成字体子集。

- **人物档案（10-16 完成）**：人物名册里有设定集章节的 7 人（谜语人、企鹅人、法尔科内、瑟琳娜、戈登、布鲁斯、阿尔弗雷德），点击卡片打开弹窗式人物档案（`src/components/person-dossier.tsx` + `.css`），深链为 `/people#file-<id>`，其他人物仍直接进入人物页。样式与装备卷宗同一体系，但纸张是三孔横线纸：蓝色横线、红色页边线、左侧打孔；剧照用回形针夹住，下方有黑底姓名条；印章取自人物状态；证物是贴胶带的照片，可点开看大图；做旧按人物 id 生成（`src/lib/paper-aging.ts`）。手写的交叉引用指向重案卷宗、地点、装备库和完整人物页。数据在 `src/lib/person-dossiers.ts`（双语，引语为设定集原话直译），34 张裁图在 `public/media/people-dossier/`，来源清单为 `docs/people-dossier-assets.json`。流浪者档案（`drifter-kit`）补入了设定集说法，并通过新增的 `ArchiveGear.related` 链接回布鲁斯的人物档案。案件 A 证物按设定集改正。字体子集：运行 `node scripts/build-note-font-chars.mjs` 收集字条和链接用到的字，再按脚本注释用 pyftsubset 重新生成（原始字体存于 `/Users/dinghaowei/Downloads/batcavecn/fonts/LongCang-Regular.ttf`），当前 324 字、92 KB。测试：`scripts/person-dossier.test.mjs`。谜语卡：书中只能确认市长案那张；其余 4 张未注明所属案件，放在谜语人档案里，等用户确认后再分到对应案件。

- **档案语言延伸到案件卷宗（10-16）**：五起案件改为红棕风琴卷宗。结构为编号页签（点击复制案件链接）、“重案卷宗”副签、带横线的打字案情页（日期、地点、受害者字段，01–03 编号小节，“机密”印章）、胶带贴着的附图，以及胶带照片加证物标签组成的物证清单。三类档案共用同一套元素，只用文件夹颜色区分：装备为马尼拉黄，人物为灰牛皮，案件为红棕。新样式在 `src/components/case-file.css`（`cf-` 前缀），`cases.tsx` 只改了案件文章的标记，日记和阿卡姆两节保持原样。核对图片时发现两条说明与画面不符，已按画面改正：第一案 `still-mitchell.jpg` 是米切尔市长的肖像，原写成蝙蝠侠在书房勘验；第二案 `riddler.jpg` 原写有画面中没有的工业胶带。
- **档案弹层修正（10-16）**：见 `GEAR_ARCHIVE.md` 顶部。

- **蝙蝠洞全景打光点选（10-16）**：四块热区改为柔光照亮加压暗，人物、蝙蝠车、工作台轮廓已重做，详见 `GEAR_ARCHIVE.md` 顶部。若以后找到更高清的全景底图，可以重跑 `output/cave-spotlight-20261016/grab.py`，同时精修摩托区。

- **首页视觉进化 v2（10-16，用户确认按 Evolved2 画板）**：
  - 状态：`FILM.status` 新增当前制作状态（用户定为“主体拍摄收尾”，指向 `log-2026-10-16-soderbergh-assist`）。情报看板第二栏栏头读这个字段（首屏状态行试过，用户认为信息过多已撤掉）。原先代码把所有“制作状态”类日志都标为“制作暂停”，10-16 新日志后该标签已过时。序言改写为 10-05 一度暂停、10-16 索德伯格协助完成最后数周主体拍摄、档期不变（中英文）。
  - 倒计时改为“片场时码”（用户从六个方案中选 C）：去掉方框，一行大数字以冒号分隔，秒数为浅红，上方是“距北美公映倒计时”标签。对比图在 `output/countdown-options.png`。
  - 新增 `src/components/kicker.tsx`：编号只有数字为红色，其余为灰色。用于首页序言、看板标题和三栏栏头、核心卷宗（补上 03）。看板栏内小标签和次要链接改灰，四个栏底链接保留浅红。
  - 看板第一栏补上 `archive-record` 顶边线和 `pt-5`，三栏顶部对齐；第一、二栏头条统一为 `text-xl`。
  - 核心卷宗四张图默认降饱和（`grayscale-[.45] brightness-[.8]`），悬停或聚焦时恢复；电影档案与收藏两张卡补上数量，从 `LOG`（不含未来条目）和 `MERCH` 实时计算。
  - 测试：`search-ui` 的首页深链用例改为只在 `.signals-hub` 内取链接。相关测试 search-ui 14/14、content-governance 7/7、home-log-localization 3/3、ui-recovery-ui 12/12、exploration-feedback-ui 10/10、section-feedback-ui 12/12，内容与双语检查通过。
  - 同时段另一会话正在改 `src/lib/gear-body-records.ts`（新增“特约典藏”实物照片来源，`SPECIMEN_PHOTO` 未定义导致类型检查报错），与本次无关。

### 7.4 并行工作提醒（10-15）
另一会话正在同一目录做蝙蝠机车：新增 `public/media/gear-archive/batcycle-model/`、`src/components/gear-batcycle-turntable.tsx`、`src/lib/gear-batcycle-data.ts`，并改动 `src/routes/gear.tsx`；入口文档为 `docs/BATCYCLE_MODEL_HANDOFF_2026-10-15.md`。该工作尚未完成，所以目前 `media-check` 报这些机车素材为孤儿，`gear-body-ui` 中机车相关的 4 项失败（`[data-form-view="batcycle"]` 的 figcaption 超时、320 宽布局）。这些都不是蝙蝠车改动引起的，接手蝙蝠车时不要去修或还原机车文件；两边都会改 `gear.tsx` 和 `GEAR_ARCHIVE.md`，编辑时只做局部替换。

### 7.5 仍待用户决定
- 视觉进化 v2 是否按 Evolved2 开工（第 3 节第 3 项）。
- 蝙蝠车可选后续（第 3 节第 7 项）。
