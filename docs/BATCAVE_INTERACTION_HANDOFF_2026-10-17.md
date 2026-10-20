# 蝙蝠洞交互改版 · 交接（2026-10-17）

> 历史开发与验收记录：按各节日期解读。当前状态、工作入口及待办见 [PROJECT_STATUS.md](PROJECT_STATUS.md)。

新线程从这里开始。本文是 10-16 至 10-17 这一轮工作的总结和待办；每一步的细节、踩过的坑和参数在 `docs/BATCAVE_INTERACTION_HANDOFF_2026-10-16.md` 第 9 节（9.1–9.7）。

## 1. 硬约束（仍然有效）

- 只在 `/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive` 内开发。蝙蝠车源模型、Blender 和构建脚本在同级的 `/Users/dinghaowei/Downloads/Gemini/batmobile/`；用户已把它移到开发目录下，可以读写，但已有的子目录不要改，新产物放进新的日期子目录。
- 不提交、不推送 `main`、不合并、不部署（推送 `main` 会自动部署）；以前的推送授权不延续。本轮所有改动都**没有提交**。当前 HEAD 是 `0bc7128`。
- `src/local-tools/` 只在本地开发时使用，被 git 忽略，不得进入线上逻辑。原型都在 `src/local-tools/batcave-proto/`。
- 每一步只跑相关检查；全部六项检查（typecheck、test、content:check、i18n:check、media:check、build:github-pages）只在最后收尾时跑。
- 内容规则：引语直译；可见文案不写自我核验类措辞；`FILM` 是核心事实的唯一来源；日志用新闻体。
- 不要 `git add` `public/media/gear-archive/` 下 5 个未跟踪的 PSD。
- 可能有其他会话在改同一批文件：动手前先看文件的当前状态，只做本地编辑，不回退别人的改动。已知 10-17 09:33 有其他会话改了 `src/lib/gear-archive.ts`、`gear-tools.ts` 和 `src/routes/gear.tsx`。
- 用户习惯：中文沟通；先给出带推荐的方案让用户选，再动手；改动配前后截图；每一步结束更新交接文档。界面上不要单侧色条、左边线这类“太 AI”的装饰。
- 项目根目录的 `AGENTS.md` 写的是另一套沙箱环境（Grok Build、`/workspace`），和这里不符，忽略即可；以 `AGENTS.project.md` 和交接文档为准。

## 2. 本地服务

- 站点开发服务器：在项目目录运行 `npm run dev`，地址 `http://127.0.0.1:8080/gear`。写这份文档时 8080 端口**没有在监听**，新线程先启动它。
- 原型服务器：`npx vite --config src/local-tools/batcave-proto/vite.config.ts`，地址 `http://127.0.0.1:8091/`，目前在运行。
  - `/?d=A|B|C&s=overview|workshop`：蝙蝠洞全景的三个方向，最终选的是 C。
  - `/stages.html?t=suit|drifter|batmobile|bikes`：四个展台的原型。
- Blender：`/Users/dinghaowei/Downloads/Gemini/batmobile/tools/vol/Blender.app/Contents/MacOS/Blender -b --factory-startup --python <脚本>`。

## 3. 已落进正式页的改动（未提交）

### 3.1 蝙蝠洞全景（C 方向：扫描锁定 + 方向键 + 目录轮盘 + 调阅进度）

- `src/components/gear-cave-scene.tsx`：底部按钮条、悬停标签、右侧目录都去掉了。悬停、方向键和轮盘共用一个锁定状态，锁定时显示角框、扫描线和读数。物件以标记的形式放在场景里，坐标见 `RECORD_SPOTS`；工作台是逐个摆的，蝙蝠车和两辆摩托是估的。右上角显示“已调阅 n / 24”和各区域进度。手机上第一次点锁定，第二次点调阅。
- `src/components/gear-cave-wheel.tsx`：目录轮盘，按住 Q 或点“目录”打开，选中后镜头移过去并锁定。
- `src/lib/gear-discovery.ts`：调阅进度存在 `localStorage` 的 `sv_gear_viewed` 里。
- `src/routes/gear.tsx`：新增 `CAVE_AREA_RECORD_IDS`、`recordNumber`，打开档案时调用 `markGearViewed`；给蝙蝠车展台传了 `recordNumber`。
- 测试 `scripts/gear-body-ui.test.mjs` 和 `gear-feedback-ui.test.mjs` 都改成通过轮盘进入区域，新增了辅助函数 `pickCaveArea` 和 `enterCaveArea`。

### 3.2 蝙蝠车展台

- **车外**：默认显示着色图。选中部件时白色描边、其余压暗。按住 X 出透视镜，“透视”按钮开关全屏透视；透视里能看到 5 个内部部件的名称和编号，点击后选中该部件。
- **上车流程**：“上车”时镜头推近、黑场后进入车内。车内按住点火，起动机声随进度增强，着车后仪表闪亮、指针自检扫表。再按住油门，转速升到红线后松开，播放现有的引擎片段（带声音）。片段播完或关闭后自动下车，车外保持运转状态（车灯亮、引擎有热光、轻微震动），可以“熄火”。
- **驾驶位模型**：
  - `cockpit.glb` 是轻量版，60 万面，5.97 MB，meshopt 压缩，打开展台时就开始预加载；
  - `cockpit-ultra.glb` 是高精度版，117 万面，9.04 MB，上车后在后台下载，下载完无缝替换，开了省流量就跳过；
  - 5 个表盘周围保留全分辨率，并加了指针。
- **车外 8 个视角**（10-17 重新渲染）：后撑、上方斜梁、中心单元归到“防撞杠与钢梁”；尾灯红色只留在三条灯格上；轮廓改为从 2 倍分辨率的对象 ID 图生成。
- 涉及的文件：`gear-batmobile-turntable.tsx`、`gear-batmobile-cockpit.tsx`、`gear-batmobile-engine.tsx`（新建，起动机声和引擎声、转速表）、`gear-batmobile.css`、`src/lib/gear-batmobile-data.ts`（文案）、`src/lib/gear-batmobile-regions.json`、`public/media/gear-archive/batmobile/*`、`docs/gear-assets.json`（字节数、sha256、构建说明）。
- 替换前的备份：
  - 原驾驶位模型：`batmobile/cockpit-hd-20261016/cockpit-site-before-20261017.glb`；
  - 原外观图和轮廓：`batmobile/rear-fix-20261017/site-before/`。

## 4. 只有原型、还没落进正式页的

| 展台 | 原型 | 卡在哪里 |
| --- | --- | --- |
| 流浪者·证物平铺 | 已落进正式页，见第 20 节 | 遮脸围巾和格纹衬衫的单件四视角图还没补 |
| 机车·两车对照 | 已落进正式页，见第 15 节 | — |

三个展台的统一外框已做完，见第 12 节。

## 5. 已知问题和小尾巴

- 蝙蝠车：
  - 车尾斜梁上沿和后面排气管交叠处还有少量毛刺。引擎、后撑是一体打印件，要完全干净得在 Blender 里手工把后撑分出来。
  - 全屏透视时“防滚架”和“后置引擎”两个标签挨得近。
  - 驾驶位左侧 A 柱偏暗：用户 10-17 决定不加车厢补光。
  - 主仪表群从驾驶员视角看被方向盘挡住大半，这是模型本身的结构。
  - Blender 导出时提示 `Engine_Full_hd` 网格不合法，引擎在驾驶位里基本看不见，没处理。
- 蝙蝠洞全景：英文界面还没截图检查；蝙蝠车和摩托在全景里的坐标是估的。
- 测试中的已知失败，都不是这轮改出来的，不要误判为回归：
  - `gear-body-ui`：机车 `figcaption`（第 269 行，导致“Batcave exploration”失败）、桌面端头罩点选、设定集弹窗；
  - ~~`archive-exploration-ui`：图片对照 4 项~~：统一外框后已通过（见第 12 节）；
  - `gear-archive`：2 项，“紧凑双节棍”缺 `filmDetails`，是其他会话在 10-17 09:33 改 `gear-archive.ts` 造成的；
  - `gear-material-ui`：偶发失败，重跑能过。

## 6. 验证脚本（都在 `src/local-tools/batcave-proto/`，需要对应端口的服务）

- 正式页（8080）：
  - `site-drive-check.mjs`：上车、点火、油门、片段、下车、熄火，1440 和 390 两档；
  - `site-xray-check.mjs`：透视和选中；
  - `site-colour-check.mjs`：车外着色；
  - `site-rear-check.mjs`：车尾选中和透视；
  - `live-check.mjs`：蝙蝠洞全景；
  - `entries.mjs`：各入口截图。
- 原型（8091）：`capture.mjs`、`stages-capture.mjs`、`cabin-check.mjs`、`ultra-check.mjs`、`evidence-check.mjs`、`model-compare.mjs`、`gauge-closeup.mjs`。
- 截图都在 `output/batcave-ux-20261016/`（这个目录被 git 忽略）。

## 7. 模型构建流水线

- **驾驶位**：`batmobile/cockpit-hd-20261016/build-cockpit-hd.py -- <面数预算>`，轻量版用 600000，高精度版用 1400000。
  - 流程：按可见性裁面 → 表盘区、近区、远区分层减面 → 加权法线和 AO → 导出 glb；
  - 再用 `npx --yes @gltf-transform/cli@4 meshopt <in> <out> --level high` 压缩。
- **车外渲染**：在 `batmobile/rear-fix-20261017/` 里依次运行：
  1. `prepare-scene.py`：重建引擎打印件和尾灯，生成 `batmobile-rear-fixed.blend`；
  2. `render-delivery.py [视角…]`：渲染着色图、白模和 2 倍 ID 图；
  3. `python3 package-delivery.py [视角…]`：打包成 webp 和轮廓，输出到 `delivery/`；
  4. 把 `delivery/` 里的文件复制到正式页，再更新 `docs/gear-assets.json`。

  这个目录里不要放名叫 `inspect.py` 的文件，它会遮住 Python 标准库的同名模块，导致 numpy 报错。

## 8. 建议的第一步

先启动 8080 开发服务器，再按第 4 节推进：

1. ~~把战衣分层拆解每层的部件列出来，请用户确认~~（已确认，见第 10 节）；
2. ~~确认后补齐四个视角，落进 `gear.tsx` 的人体装备台~~（已落地，见第 11 节）；
3. ~~做三个展台的统一外框~~（已完成，见第 12 节）；
4. 用户的素材到了以后，落地证物平铺和两车对照；
5. 最后跑六项检查，处理已知失败，再请用户确认是否上线。

## 10. 战衣分层拆解：分层确认与四视角（10-17，未提交）

- 用户确认的分层，从外往里：
  - 01 披风；
  - 02 装具：腰带、挂在护臂上的工具和面部小件；
  - 03 外甲；
  - 04 底衣。
  - 装具挪到外甲前面，因为腰带和工具装在外甲外面。
- 原型漏掉的 3 件已经补进装具层：`throwing-spikes`、`light-flare`、`sticky-bomb-gun`。`gauntlet` 不放：它和 `forearm-armor` 同名“战术护臂”，正式页在前三个视角会把它隐藏。
- 每层部件和各视角能显示的件数（只显示该视角有轮廓的部件）：

| 层 | 部件 | 正面 | 四分之三 | 侧面 | 背面 |
| --- | --- | --- | --- | --- | --- |
| 01 披风 | cape | 1 | 1 | 1 | 1 |
| 02 装具 | belt, grapnel, finger-taser, throwing-spikes, magnetic-charge, adrenaline-injector, light-flare, sticky-bomb-gun, surveillance-earpiece, contact-lens | 7 | 6 | 2 | 3 |
| 03 外甲 | cowl, chest-armor, chest-blade, shoulder-armor, forearm-armor | 5 | 5 | 5 | 3 |
| 04 底衣 | undersuit, boots | 2 | 2 | 2 | 2 |

- `stages.tsx`：
  - 轮廓的查找顺序和正式页一致：手工材质 → 生成的区域 → 旧轮廓；
  - 视角的裁切用的是 `BODY_TURNTABLE_VIEWS`；
  - 右侧新增视角切换（正面、四分之三、侧面、背面），← → 键也能转视角，切换视角时保持当前层。
- 新增 `suit-views-check.mjs <标签>`：在 1440 和 390 两档下，逐个视角、逐层截图并输出部件清单。改动前后的截图是 `output/batcave-ux-20261016/{1440,390}-suit-{before,after}-v*-l*.png`，两档都没有横向溢出，也没有控制台报错。
- 已按方案 A 落进正式页，见第 11 节。

## 工作台接续入口（2026-10-17，v08）

工作台的最新模型、日记唯一入口、原生头罩与摊平胸腹甲，以及并行资源保护要求，见 [工作台完整交接](WORKBENCH_FIXED_VIEW_HANDOFF.md)。当前网站模型为 v08；胸甲按本站战衣白模正面重建，禁止恢复被用户否定的照片投射／碎片化方案。该模块已接入本地并完成局部检查，外观等待用户继续反馈；未提交或发布。

本文早期“每步截图”的历史说法由 `AGENTS.project.md` 的最新安排取代：不保存网页截图，仅做相关必要检查。机车材质的最新状态见 [两台摩托材质交接](MOTORCYCLE_MATERIALS_2026-10-17.md)，不要继续把历史“待补流浪者着色图”视为当前缺件。

## 11. 战衣分层落进正式页（方案 A，10-17，未提交）

用户在三个方案里选了 A：分层取代“隐藏披风”，进入时默认停在 01 披风。文案中文是“披风 / 装具 / 外甲 / 底衣”，英文是“Cape / Kit / Armour / Base layer”。

- **新文件 `src/lib/gear-suit-layers.ts`**：
  - `SUIT_LAYERS` 定义四层和各层部件，是唯一的数据来源，原型 `stages.tsx` 也改成读它；
  - `suitLayerOf(id)` 返回部件所在的层，`gauntlet` 按 `forearm-armor` 处理。
- **`src/routes/gear.tsx`**：
  - `capeVisible` 不再是独立状态，改为由 `suitLayer === 0` 推出；“隐藏披风”按钮删掉了；
  - 只渲染当前层的轮廓（校准模式下照旧显示全部）；
  - 头部放大时，头罩、耳机、隐形眼镜一起显示，不受层次限制。在外甲层的头部特写里点耳机或隐形眼镜，层次不跳到装具；
  - `selectBody` 会切到部件所在的层，所以目录和 `#部件` 链接都会自动跳层；
  - 方向键 ↑ ↓ 切换层次，← → 仍然切换视角。
- **压暗做法**：
  - 底图加 `brightness(0.55)`；
  - 再叠一张同样的底图 `.gear-turntable-lit`，用 `clipPath #gear-layer-clip` 裁出当前层的部件，保持原亮度；
  - 不用 SVG 矩形遮罩，因为矩形会超出人像，在背景上显出一个深色方块。
- **`gear-archive.css`**：
  - 新增 `.gear-suit-layers`。宽于 1000px 时放在人像右侧竖排；更窄时放在视角切换上方横排；不超过 420px 时隐藏编号、四个按钮平分宽度。
  - 聚焦放大时层次控件和视角控件一起隐藏；
  - `.gear-cape-toggle` 的样式已删除。
- **测试改动**：
  - `gear-body-ui`：新增辅助函数 `pickSuitLayer`，在点部件之前先切到对应的层；新增“进入时只有披风”的断言。
  - `gear-feedback-ui`：点胸前徽记之前先切到外甲层。
  - `gear-calibration`：状态名从 `capeVisible` 改为 `suitLayer`，披风开关改成点层次按钮。
  - `gear-material-ui`：命中测试按层分组。层次控件在放大时是隐藏的，所以辅助函数 `layer()` 会先退出放大再切层。改了两处断言：
    1. 肩甲遮罩：外甲层没有披风，四个采样点都被覆盖；
    2. 头罩循环：去掉了两个只在披风模式成立的点 (234,43) 和 (329,114)，外甲模式的头罩轮廓由同一测试后面的断言覆盖。
- **结果**：`gear-material-ui` 4 项通过；`gear-feedback-ui` 通过；`gear-calibration` 通过；`gear-body-ui` 的 desktop、mobile、触摸三项通过，只剩已知的机车 `figcaption` 失败（现在在第 271 行，文件开头加了 2 行）。第一次跑时 320×568 的工作台焦点断言失败过一次，重跑通过，属于偶发。typecheck 和 i18n:check 都通过。
- **截图**：
  - 改动前：`output/batcave-ux-20261016/{1440,390}-site-suit-before-v*-l1.png`；
  - 改动后：`{1440,390}-site-suit-after-v*-l*.png`；
  - 英文：`{390,320}-site-suit-en-armor.png`；
  - 脚本：`src/local-tools/batcave-proto/site-suit-layers-check.mjs <标签>`。
- **要注意的影响**：
  - 披风模式下非披风部件的材质图和轮廓（`capeSrc`、`capePath`、`generated.cape`）在正式页上已不再显示，只有校准模式的 01 层还会用到。文件没有删。
  - 页面上本来就有一条水合不一致的控制台报错，出在顶部导航“蝙蝠侠装备库”链接的 `data-selected`，和装备台无关，还没处理。 **10-18 更新**：用户要求把“蝙蝠侠装备库”从“世界观”下拉菜单删掉。删掉后，打开 /gear 时这条报错也没有了。装备库仍可以从页脚、首页、收藏页和关联面板进入；“世界观”栏目在 /gear 上照常高亮。

## 12. 三个展台的统一外框（方案 A，10-17，未提交）

用户选了方案 A：统一顶栏和底栏，背景先不动，蝙蝠车的返回改成“返回蝙蝠洞”。

- **新组件 `src/components/gear-stage-frame.tsx` 和 `.css`**：
  - `GearStageBar`：左边是返回（`.gear-cave-return`，文案固定为“返回蝙蝠洞 / Return to Batcave”，手机上只显示箭头，名称放在 `aria-label`），中间是标题和副标题，右边是主操作；
  - `GearStageFooter`：左边是操作提示，右边是记录工具。
- **四个入口**：
  - **战衣**：标题是 `SUIT_OVERVIEW.name`，即“蝙蝠战衣”，没有副标题，因为转台图没有可写的出处说明；主操作是“更换造型”（校准按钮只在开发环境出现）；底栏放装备目录和图片对照；
  - **流浪者**：主操作是“更换造型”；底栏放装备目录、图片对照、查看档案；聚焦部件时，图片对照和查看档案隐藏，目录保留；
  - **蝙蝠车**：主操作是“上车 / 下车”；底栏放查看档案，选中部件时隐藏，因为部件卡片里有自己的档案按钮；
  - **机车**：主操作是“更换车型”；底栏放图片对照和查看档案。
- **文案**：
  - 蝙蝠车返回由“返回载具区”改为“返回蝙蝠洞”。**落点没有变**：仍然回到蝙蝠洞的载具区（`#vehicle-bay`），其他展台回到全景。
  - 整车和机车的档案按钮统一为“查看档案 / View dossier”，原来是“查看车辆档案”和“查看机车档案”。
  - `gear-batmobile-data.ts` 和 `gear-batcycle-data.ts` 里不再使用的 `back` 文案已删除。
- **按钮类名统一**：返回 `.gear-cave-return`，更换 `.gear-person-form-switch`，对照 `.gear-person-compare`，档案 `.gear-form-dossier`。
- **删除的旧样式**：`.gear-person-top-bar`、`.gear-drifter-bar`、`.gear-drifter-title`、`.gear-batmobile-bar`、`.gear-batmobile-footer`。
- **装备目录挪到底栏后**：
  - 桌面上菜单向上展开，右对齐；
  - 手机上菜单横跨整个底栏，最大高度 `calc(100svh - 240px)`，避免被顶栏挡住；
  - 旧的手机端规则 `.gear-index { order: 2 }` 在底栏里被改回 `order: 0`。
- **人物展台的高度**：为了让底栏在 1440×900、1280×720、390×844 下都能在一屏里看到，人像高度扣除值改了：
  - 战衣：桌面 240→308，手机 280→326；
  - 流浪者：桌面 284→352，手机 324→344；
  - 战衣分层控件的定位公式同步改成 308。
- **测试**：
  - `gear-body-ui`：顶栏统一用 `.gear-stage-bar:visible`；战衣“更换造型”不再有单独的 `aria-label`；蝙蝠车返回断言改为“返回蝙蝠洞”。
  - `archive-exploration-ui`：对照按钮改为 `.gear-person-mode .gear-stage-footer .gear-person-compare`。机车的对照按钮和档案按钮有了统一的类名和文案，原来已知失败的 4 项现在全部通过。
  - `gear-material-ui`：点 (469,387) 离手臂轮廓边缘只有 0.1 个单位，人像缩小后在 1280×720 下取整落到了轮廓外，所以改成 (466,387)，轮廓数据没有变。这个测试中间有一次失败 2 项，重跑通过，属于偶发。
  - **结果**：`archive-exploration-ui` 全部通过；`gear-body-ui` 只剩已知的机车 `figcaption` 失败（现在在第 267 行）；`gear-material-ui`、`gear-feedback-ui` 和 `gear-calibration` 通过；`gear-archive` 这次也通过了；蝙蝠车的 `site-drive-check` 和 `site-xray-check` 在 1440 和 390 两档都正常；typecheck 和 i18n:check 通过。
- **注意**：`gear-body-ui`、`gear-feedback-ui`、`gear-material-ui`、`archive-exploration-ui` 同时跑时，机器负载太高，`gear-body-ui` 会撞上 180 秒的总超时，浏览器被关掉后连带失败 8 项。要一个一个跑，或者加 `--test-concurrency=1`。分开跑时结果和上面一致。
- **截图**（`output/batcave-ux-20261016/`）：
  - 改动前：`{1440,390}-frame-before-*.png`；
  - 改动后：`{1440,390}-frame-after-*.png`；
  - 前后对比：`{1440,390}-frame-compare.png`，上排是改动前，下排是改动后；
  - 目录展开：`{1440,390,320}-frame-index-open.png`。
- **没动的**：
  - `GearFormView`（`gear-form-selection.tsx`）现在没有入口会进入，还保留着旧顶栏；
  - 工作台展台不在这次的三个展台里。

## 13. 载具展台换上洞穴背景（方案 B，10-17，未提交）

用户看过三组背景预览后选了 B：用现有洞穴背景 `batcave-workshop-bg.jpg`，在人物展台的基础上再压暗、再轻微虚化。

- **另外看过的两张备选图**，用户提供，都没有采用：
  1. 同一场景的电影截图：车背后会出现一辆盖布的车，地面被近景工作台挡住，宽只有 1200px；
  2. 拱门立面的概念图：只取上半部时效果最好，但来源和授权不明，原图只有 736×914，往下取景又会露出人物和摩托。
- **共用背景组件**：`gear-stage-frame.tsx` 新增 `GearStageBackdrop`。战衣（带 `--gear-backdrop-x` 视差）、流浪者、蝙蝠车、机车四处都用它，替换了原来手写的背景结构。
- **载具背景样式**（`gear-stage-frame.css`）：
  - `.gear-batmobile` 加了 `isolation: isolate`，背景层用 `z-index: -1` 垫在内容下面；
  - 背景图滤镜 `brightness(0.5) contrast(1.08) saturate(0.8) blur(3px)`，暗角比人物展台更重。
- **透视模式**：全屏透视原来是铺满舞台的深蓝矩形，现在遮罩改成径向渐变 `${clipId}-glow`（0.5 处为白，0.82 处为 #5a5a5a，1 处为黑），围着车发光，往外渐隐进洞穴。按住 X 的透视镜仍然是圆形。
- **图片描边**：`src/styles.css` 给全站 `img` 加了 1px 浅色描边，在透明底的渲染图上会显出一个矩形框，战衣两侧的竖线也是它造成的。现在对 `.gear-batmobile-stage img`、`.gear-turntable-image`、`.gear-turntable-lit`、`.gear-material-layer` 取消了描边；全站规则没有动。
- **检查**：`gear-body-ui`、`gear-feedback-ui`、`gear-material-ui`、`archive-exploration-ui` 用 `--test-concurrency=1` 依次跑，29 项里通过 26 项，只剩已知的机车 `figcaption`（第 267 行，桌面和手机各 1 项，外加它所在的父测试）；typecheck 和 i18n:check 都通过。蝙蝠车的 `site-drive-check`、`site-xray-check`、`site-colour-check`、`site-rear-check` 都通过；驾驶位视图是不透明的 3D 画面，不受背景影响。
- **截图**（`output/batcave-ux-20261016/`）：
  - 预览对比：`{1440,390}-vehicle-bg-compare.png`、`1440-vehicle-bg-B-vs-alt.png`、`1440-vehicle-bg-B-vs-alt2.png`；
  - 落地后：`{1440,390}-entry-batmobile.png`、`{1440,390}-entry-batcycle.png`、`{1440,390}-vehicle-bg-final-xray.png`。
- **预览脚本**：`src/local-tools/batcave-proto/site-vehicle-backdrop-preview.mjs`。它往页面里注入样式，不改源码；如果要试新背景，可以用 `page.route` 把背景图请求换成别的图。
- **已知不足**：
  - 背景是平视的室内景，车是略俯视渲染的，车看起来还是像悬在空中。之前加过地面阴影，但这个背景的地面太暗，阴影看不出来，所以没有保留。
  - 进入载具展台时，代码会把焦点放到整个展台区域上，浏览器会在外面画一圈蓝色焦点框。这是原来就有的行为，这次没有改。

## 14. 驾驶位右侧仪表盒破碎：重建（10-17，新模型还没替换上线）

- **问题**：用户反馈，驾驶位右侧的模型比之前碎得更厉害。
- **原因**：10-17 的重建（`batmobile/cockpit-hd-20261016/build-cockpit-hd.py`）把每个部件按离眼睛的距离分成三层分别减面：表盘区保留全精度，0.85 米以内是近区，再远是远区。右侧仪表盒和它的红色读数面板离眼睛 0.88–0.94 米，被分进了远区。读数面板从备份里的 253 个面（中位面积 0.1 cm²）减到只剩 6 个面，最大的一个 117 cm²，看起来就是几块拉长的红色三角形。高精度版也一样，因为远区的预算份额没有随总预算增加。今天的背景和外框改动没有动过模型。
- **处理**：在新目录 `batmobile/cockpit-near-20261017/` 里复制了构建脚本，只把 `NEAR_FAR` 从 `(0.35, 0.85)` 改成 `(0.35, 1.0)`，预算和原来一样（轻量版 560000，高精度版 1400000）。重建后用 `@gltf-transform/cli@4 meshopt --level high` 压缩。
  - 轻量版：597,441 个三角形，压缩后 6.07 MB（原来 5.97 MB）；读数面板 260 个面。
  - 高精度版：1,169,297 个三角形，压缩后 9.23 MB（原来 9.04 MB）；读数面板 763 个面，最大一个 43 cm²，和备份差不多。
  - 导出时仍然有 `Engine_Full_hd_tier` 网格不合法的警告，和原来一样。
- **对比**：`src/local-tools/batcave-proto/cabin-right-compare.mjs` 在正式页上拦截模型请求，同一机位渲染五个版本：备份、现在的轻量版、近区放宽后的轻量版、现在的高精度版、近区放宽后的高精度版。截图是 `output/batcave-ux-20261016/cabin-near-zoom.png`（右侧特写）和 `cabin-near-compare.png`（四个机位）。右侧仪表盒在两个新版本里都恢复了，仪表台顶面的撕裂也少了。
- **副驾驶位的瓶子**（用户随后反馈，说它“碎到看不出结构”）：
  - **诊断**：在 `batmobile/cockpit-tank-diag-20261017/` 里给脚本加了日志，只跑到减面这一步。材质是 “Polished aluminium tank”，离眼睛 1.04–1.42 米。
    - 可见性裁剪后剩 129,093 个面、3,224 cm²，背对眼睛的一半被裁掉；眼睛只转不移，这一半本来就看不到，属于正常。
    - 6 毫米的表面过滤一个面都没删。
    - 远区减面后只剩 7,343 个面，减了 17 倍。裁剪留下的锯齿边缘再被这样大幅减面，就碎成了银色碎片。
    - 只放宽近区阈值对它没用。
  - **处理**：新目录 `batmobile/cockpit-tank-20261017/`，在近区放宽到 1.0 米的基础上新增 `NEAR_MATERIALS = {'Polished aluminium tank'}`，这个材质的面不论离多远都按近区的比例减面。
    - 轻量版：瓶子 24,388 个面，最大单面 10 cm²；压缩后 6.03 MB；读数面板 168 个面。
    - 高精度版：瓶子 67,316 个面；压缩后 9.37 MB；读数面板 589 个面。
  - **效果**：截图在 `output/batcave-ux-20261016/cabin-tank-zoom.png` 和 `cabin-tank-compare.png`。瓶子恢复成带绑带的圆柱，仪表台和右侧仪表盒也正常。瓶子上那块黑色锯齿斑在备份里就有。
  - **还剩的问题**：瓶子上方、后方副驾驶一侧的深色结构件还有碎片感，备份里那里是干净的横杆和一个方盒设备。它们同样在远区，减面比例只有 7%。
- **混合重建（10-17 下午，当前候选）**：目录 `batmobile/cockpit-hybrid-20261017/`，目标是“驾驶位内部看不到任何破碎碎片”。
  - **近区用全精度，远区用原面**：按策展场景（hood-repair-v5）里的三角形判断远近。近区（1.0 米以内）用全精度打印件；远区直接保留策展场景的原面，不再对全精度件大幅减面。玻璃全部用原面。
  - **小碎块清理**（`despeckle`）：同一曲面上小于 30 cm² 的材质小块，改成周围占多数的材质；表盘附近不做。
  - **按部件统一材质**（`part_vote.py`）：按 35° 折边把模型切成部件，每个部件改用面积最大的材质。全精度件和远区原面都会处理。这一步消除了以下几处的银黑撕裂：
    - 仪表罩上沿
    - 表盘后的凹槽
    - 方向柱下方
    - 副驾驶一侧的瓶罐
  - **右侧仪表盒分色**（`pod_recolor.py`）：按 35° 折边切出零件，再按尺寸和位置上色。
    - 外壳：黑色。
    - 顶部旋钮、拨杆和螺丝：拉丝铝。
    - 环形把手：镀铬。
    - 原来整块红色的 “Lit readout” 面板改成黑色外壳。那块红色来自原场景的材质标注，不是实物上的屏幕。实物上只有小块红色 LED 数字，模型里没有建出来。点火时发光的是后来补上的侧边小灯，见下文。
  - **未生效的改动**：按部件决定远近（`curated_parts` / `PART_SPAN`）已经接上，但输出和之前逐字节一致，说明这一步没有起作用，可以保留也可以删掉。
  - **规模**：
    - 轻量版：589,386 个三角形，压缩后 4.40 MB。
    - 高精度版：1,347,508 个三角形，压缩后 8.30 MB。
  - **截图**：都在 `output/batcave-ux-20261016/` 下。
    - `cockpit-fix-before-after.png`：左边是线上版，右边是新版；三行依次是仪表罩、仪表盒、瓶罐。
    - `sweep-sheet-hybrid-{light,ultra}.png`：18 个机位的全舱扫视，没有发现碎片。
    - `pod-zoom-ultra-2.png`：仪表盒特写。
  - **按照片补的红色和银色细节**（用户 10-17 晚给了两张实物照片）：
    - 仪表盒下方拨杆：从左往右依次是 1–4、圆旋钮、5、6，其中第 3 和第 5 个用新材质 “Red anodised”。
    - 换挡杆握把末端的平面按钮：Red anodised。
    - 仪表盒右侧窄面：新增 5 个红色小灯，独立对象 `Pod_lamps`，材质为 “Lit readout”。熄火时是红色，点火后网站会让它们发出橙色光。
    - 位置是从眼睛位置射线测出来的，写在 `pod_recolor.py` 顶部的常量里。
    - 五个表盘的银色外圈：`chrome_bezels` 在统一材质之后，按位置把外圈涂成 “Chrome trim”，范围是表盘半径的 0.97–1.32 倍。只涂三个角都落在圈内的面，避免把后面面板上的长三角也染成银色。
  - **网站代码**（`src/components/gear-batmobile-cockpit.tsx`）：
    - 指针改成红色：熄火 `#a3141a`，点火 `#ff4a32`。
    - 每个表盘前面加一层透明刻度盘（`dialFace`，用 canvas 画）：白色刻度和数字。转速表 0–8，7 以上是红区；速度表 0–160；小表只标两端。点火后刻度盘微微发暖光。
    - 指针组在卸载时会被释放（以前不会）。
  - **截图**：都在 `output/batcave-ux-20261016/` 下。
    - `red-pod-zoom.png`：仪表盒和握把特写。
    - `dial-zoom2.png`：表盘。
    - `cabin-ignition-{front,pod}.png`：点火状态，由 `src/local-tools/batcave-proto/cabin-ignition-check.mjs` 生成。
- **已上线**（10-17 晚，用户确认后；未提交）：
  - 混合版模型已复制为 `public/media/gear-archive/batmobile/` 下的两个文件：
    - `cockpit.glb`：4,410,816 字节，589,446 个三角形，sha256 cdc8ec0e…
    - `cockpit-ultra.glb`：8,314,200 字节，1,347,568 个三角形，sha256 f0a38445…
  - 替换前的线上文件和 `batmobile/cockpit-hd-20261016/batmobile-cockpit-{light,ultra}-meshopt.glb` 完全一致，回退时直接复制回来即可。
  - `docs/gear-assets.json` 里这两项的 bytes、sha256、triangles 和 rebuild（脚本、辅助模块、预算、方法、上一版文件）都已更新，原来的字节数记在 `previousBytes`。
  - `site-drive-check.mjs` 在 1440 和 390 两个宽度都通过：上车前预加载、换成 ultra、到红线、片段带声音、下车后保持运转、熄火，没有横向溢出和报错。
  - 检查脚本原来按住油门固定 3.4 秒，改成等到红线为止，最多 8 秒。原因是软件渲染下 1440 一帧约 370–400 毫秒（旧模型 367，新模型 399），转速每帧最多推进 0.25 秒，旧模型 3.4 秒也只是刚好够到。真实 GPU 不受影响。

## 15. 机车双车对照落进正式页（10-17 晚，未提交）

用户选的方案：对照作为入口，车检单放在底栏、按按钮打开。两车都用着色图。

- **入口**：在蝙蝠洞点“摩托”直接进入 `GearMotorcycleCompare`（`src/components/gear-motorcycle-compare.tsx`），地址是 `#motorcycle-bay`。机车不再经过选车层，人物的选择层保留不变。
- **外框**：用统一外框。
  - 顶栏：“返回蝙蝠洞”、标题“机车对照”、右侧“并排 / 叠影”切换。
  - 底栏：提示文字，加上“图片对照”和“车检单”两个按钮。
- **并排**：两张 8:5 着色图左右排列，手机上改成上下排列。拖动画面、按方向键或点视角按钮时，两车一起转 8 个角度，Home 复位到左侧视角。每辆车下面有编号、名称和“细看”按钮。
- **叠影**：流浪者机车在底层，蝙蝠机车按中线裁切叠在上面。中线可以拖动，也可以用方向键调整，每步 5%。两张图是分别取景的，提示里写明“比例仅供参考”。
- **车检单**：从下方弹出的面板，对照编号、类别、概要、片中、设计五项，长文本截到 64 个字，最后一行是两车各自的“调阅档案”。按 Esc 先收起车检单，再按一次才退出对照。
- **细看**：进入原来的单车展台，地址是 `#batcycle-look` 或 `#drifter-bike-look`。
  - 返回按钮改成“返回机车对照”，`GearStageBar` 为此新增了 `backLabel` 参数。
  - “更换车型”直接切到另一辆车。
- **档案**：从对照里打开的档案，返回按钮写“返回机车对照”，关闭后地址回到 `#motorcycle-bay`。
- **文案**：在 `MOTORCYCLE_COMPARE_COPY`（`src/lib/gear-batcycle-data.ts`）里，中英文都有。
- **测试**：
  - `gear-body-ui` 两处摩托流程改成走对照：进入、同步转动、叠影中线、车检单、Esc、逐车细看、档案、返回对照。
  - `gear-feedback-ui` 的摩托流程改成从对照“细看”进入，仍然检查只多出一条历史记录。
  - 两个测试文件共 18 项通过；类型检查和 i18n 检查通过。
  - `gear-body-ui` 的“mobile”里，说明纸条覆盖英文注释那一项偶尔失败，单独重跑和整组重跑都能通过，和机车无关。
- **截图**：`output/batcave-ux-20261016/{1440,390}-moto-{1-pair,2-overlay,3-sheet,4-single}.png`，由 `src/local-tools/batcave-proto/site-moto-compare-check.mjs` 生成。两个宽度都没有横向溢出和报错。
- **视角对齐（用户反馈“左后方差太多”）**：
  - 原因：两车的相机规则不同。蝙蝠机车（`motorcycle-materials/20261017/render-remaining.py`）每 45° 一个机位，相机在车中心上方 15.4°，按车的投影外框自动取景。流浪者（`seat-v06/render-views.py`）的机位是手写坐标，四个斜角只偏离前后轴约 37°，而且取景尺寸固定，所以同名斜角实际差了约 8°，车在画面里也更大、更靠下。
  - 处理：新目录 `/Users/dinghaowei/Downloads/batcavecn/drifter-bike/analysis/views-orbit-20261017/`。`render-orbit.py` 只读打开 v06 的材质场景和灰模场景，按蝙蝠机车的规则重渲 8 个角度，材质版和灰模版共 16 张，几何和材质都没动。
  - 替换和记录：`public/media/gear-archive/drifter-bike-model/` 里的 16 张已替换，旧图备份在该目录的 `before/`。`docs/gear-assets.json` 里对应 16 项更新了 bytes、sha256、`previousBytes`，并新增 `render` 字段，记录脚本、每个机位的相机参数和旧图位置。
  - 结果：同名视角下两车外框基本一致，叠影时左后方的方向和高度都对得上。`media:check` 没有新增警告，`gear-archive` 9 项通过，对照检查两个宽度都没有报错。
- **叠影按车轮对齐（用户反馈“还是对不太整齐”）**：两车按外框各自取景后，车身长短和车轮位置不同，叠影时车轮和地面线仍然错开。
  - 方法：在两个场景里取最低的那一圈顶点，按车身长度方向分成前轮、后轮两个着地点，再用各自的渲染相机投影到图上。蝙蝠机车的目标点是 `(0,0,1.2)`；流浪者用外框中心。
  - 换算：每个视角算一个统一缩放加位移，让流浪者的两个着地点落在蝙蝠机车的上面，误差不到 2 像素。结果写在 `DRIFTER_OVERLAY_ALIGN`（`src/lib/gear-batcycle-data.ts`），叠影时作用在流浪者那一层（`alignDrifter`）。
  - 范围：并排模式和单车展台不受影响，原图也没改。
  - 提示文案改成“两车按轴距对齐，并非真实比例”。
  - 验证：
    - `site-moto-overlay-views.mjs` 截了 8 个角度的叠影，存为 `moto-overlay-{view}.png` 和 `moto-overlay-all.png`。
    - 离线半透明叠图显示两车前后轮重合、着地线一致。
    - `gear-body-ui` 12 项通过。“mobile”里说明纸条那一项偶尔失败，和手写字体加载的时机有关，重跑能通过。
  - 以后换了任一辆车的渲染图，要重新算这组数。
- **已知**：单车展台的标题是“流浪者摩托”，档案和对照里的名称是“流浪者机车”，两处叫法不一致，这是原来就有的。

## 16. 10-17 晚的提交和素材核对

- **提交**：都在本地 `main`，未推送；推送 `main` 会自动部署。
  - `25f3819`：蝙蝠洞展台和驾驶室。
  - `7bc3108`–`c3894a0`：其余改动按功能拆成 9 个提交（全站框架、首页、档案页、人物、案件、地点、回顾、各栏目筛选、文档）。按顺序叠加时，每一步的类型检查和构建都通过。
- **清理**：用户同意后删掉了 `tmp_inspect/`（254 张截帧）和 `docs/GEAR_MASK_COLOR_HANDOFF_2026-10-10_副本.md`。后者是原文的旧版，内容全部包含在原文里。
- **流浪者机车着色图**：已经齐了，在 `drifter-bike-model/{8 个角度}-color.webp`。规格是 1600×1000、透明背景，和蝙蝠机车一致，已包含在 `25f3819`。第 4 节的双车对照因此不再缺素材，可以直接落进正式页，“材质预览”开关也要开放给流浪者机车。
- **流浪者证物**：路线改了，不再做俯拍平铺图，改为每件一张四视角生图（正面、四分之三、侧面、背面）。
  - 来源：`/Users/dinghaowei/Downloads/batcavecn/drifter-equipment/image-turntables-20261017/`。
  - 已完成 7 件：头盔 v04、鸭舌帽、连帽内搭、外套、裤子、背包、靴子。风格统一，透明背景。
  - 只装进了本地原型（`src/local-tools/batcave-proto/assets/equipment-fourview-v01`、`helmet-image-fourview-v04`），正式页还没有。
  - 和原来 10 件证物相比，还缺遮脸围巾和格纹衬衫两件。妆容仍用照片证物。

## 17. 工作台：工签 + 检视台（方案 A，10-17 晚，未提交）

用户选的方案：工签加检视台，先不做试运转。

- **外框**：工作台也用统一外框。顶栏放“返回蝙蝠洞”、标题、“已检视 n/6”。背景是压暗、模糊的洞穴图，压得比载具展台更暗（亮度 0.42）。原来的独立标题栏、白框和底部的“装备目录”折叠都去掉了，目录改成底栏里的按钮，点开后向上弹出。
- **工签**：每件装备一张米色纸签，用手写字体写编号、名称和类别，用虚线连到装备上的一个点。纸签挂在画面的空白处：左上和右上角、监视器上方、主桌下方一带。位置在 `WORKBENCH_TAGS`（`src/lib/gear-workbench-data.ts`），坐标基于 1600×1000 的主图。
  - 悬停或聚焦时，纸签和装备轮廓一起亮起；轮廓的高亮方式和战衣、蝙蝠车一致。
  - 已检视的纸签右上角打勾。
  - 键盘焦点只落在纸签上，SVG 轮廓只负责鼠标点选。
- **检视台**：点纸签或装备，主图压暗，装备的四张近景放到检视台上，可以拖动、按方向键、缩放。右侧是工单卡，内容是档案编号、名称、类别、概要、设计，全部取自现有档案，没有新写内容。卡片下方有视角和缩放、“放回工作台”、“下一件”（按纸签顺序轮换）、“查看档案”。Esc 先放回装备，焦点回到对应纸签。
- **日记**：仍然点击就直接阅读，计入“已检视”。
- **手机**：主图按 62svh 的高度显示，可以左右平移，打开时居中到主桌；纸签缩成带编号的圆形图钉。看完一件回来时，会回到原来的平移位置。工单卡排在检视图下方。
- **字体**：工签上的字超出了原来的手写字体子集。`scripts/build-note-font-chars.mjs` 现在会一并收集工签用到的装备名称、类别和“已检视”，然后用 `batcavecn/fonts/LongCang-Regular.ttf` 重新生成 `long-cang-note-subset.woff2`，从 92 KB 增加到 108 KB。fontTools 装在临时虚拟环境里，项目依赖没有改。
- **测试**：
  - `gear-body-ui` 两处工作台流程：轮廓检查改为以整张主图为范围，因为手机上要平移；新增 6 张纸签、计数、键盘进入、下一件、Esc 后焦点回到纸签的检查。12 项通过。
  - `reading-archive-ui` 里等待照明棒 `light-flare` 的旧断言改成等镜片读取器。照明棒早在 v04 就从工作台移到了战衣装具层，这条断言本来就会失败。8 项通过。
  - `gear-feedback-ui`、`gear-material-ui`、`gear-archive` 通过；类型检查和 i18n 检查通过。
- **截图**：都在 `output/batcave-ux-20261016/` 下。
  - `{1440,390}-workbench-{1-bench,2-hover,3-mat,4-after}.png`，由 `site-workbench-check.mjs` 生成。
  - `{1440,320}-workbench-en*.png`：英文界面。
  - 改版前的截图存为 `*-workbench-now-*.png`，由 `site-workbench-now.mjs` 生成。
- **之后可以加**：方案 C 的“试运转”，例如蝙蝠镖发射、弹道台弹痕，可以作为检视台上的一个按钮，需要补状态渲染图，v08 的 Blender 场景可以用。

## 18. 清理重复的交互入口（10-17 晚）

用户先指出车尾“点击感受轰鸣”已经没必要：引擎片段改在车内点火、踩油门到红线后播放。随后我逐个展台清点了按钮，用户按推荐处理：

- **蝙蝠车·后置引擎**：删掉部位面板里的“点击感受轰鸣”和不再使用的 `Play` 图标。`openEngineVideo` 保留，车内油门到红线后仍然靠它播放片段。`site-drive-check` 在两个宽度都通过。
- **蝙蝠车·驾驶位**：删掉部位面板里的“上车”，顶栏的“上车”是唯一入口。驾驶位面板现在和其他部位一样，只有“查看档案”。
- **单车展台**：删掉“图片对照”和 `onCompare` 参数。设定图对照只放在机车对照页，`BATCYCLE_COPY.compare` 一并删掉。
- **机车对照页**：“图片对照”改名为“设定图对照 / Compare design art”。对照页本身就是两车对照，改名是为了分开两种“对照”。
- **工作台**：宽屏上隐藏“装备目录”，因为纸签已经列出全部 6 件，而且能用键盘操作。手机上纸签缩成编号图钉，看不到名称，所以目录保留。
- **保留不动**：
  - 蝙蝠车的“探索部位”下拉：和战衣、流浪者的装备目录是同一种索引方式，也照顾键盘和读屏用户。
  - 单车展台的“更换车型”：一步就能切到另一辆车。
- **测试**：
  - `gear-body-ui`：宽屏改为检查目录已隐藏，并改用纸签列出和选取装备。
  - `archive-exploration-ui`：两处图片对照入口改从机车对照页进入。
  - 通过情况：`gear-body-ui`、`gear-feedback-ui`、`reading-archive-ui`、`archive-exploration-ui` 都通过；类型检查和 i18n 检查通过。

## 19. 蝙蝠车进出不再经过车库层（10-17 晚，未提交）

用户指出，其他展台退出后都直接回到蝙蝠洞，只有蝙蝠车还要再点一次“返回蝙蝠洞”；进入时也多一步。原来的车库层（`caveArea` 为 `vehicle`、没有打开蝙蝠车时的场景）只放了蝙蝠车这一条记录，确实是多余的一层。

- **进入**：在全景或目录里选“蝙蝠车”区域，直接打开蝙蝠车展台（`requestCaveArea` 调 `exploreBatmobile`）。旧地址 `#vehicle-bay`、`#vehicles` 和蝙蝠车档案 `#car` 也会打开蝙蝠车展台，所以关掉档案后回到的是车。
- **退出**：蝙蝠车顶栏的“返回蝙蝠洞”改为 `enterCaveArea("overview")`，和其他展台一致。
- **白点标记**：用户提醒不要把车上方的白点弄丢。这个白点是全景里“该区域还有未看完档案”的标记（`gear-cave-ping`）。原来车辆区只统计蝙蝠车 1 条，而一进入展台就会记为已看，所以白点立刻消失。现在车辆区把 6 个部位档案也算进去（`CAVE_AREA_RECORD_IDS.vehicle`），共 7 条，白点会保留到部位档案读完为止，和人物区要读完 16 条的规则一样。全景总计数从 25 变成 31。
- **测试**：`gear-body-ui` 两处进出改为直接进出，并检查旧链接 `#vehicles` 打开蝙蝠车。`gear-body-ui`、`gear-feedback-ui`、`archive-exploration-ui` 共 27 项通过；`site-drive-check` 两个宽度通过；类型检查和 i18n 检查通过。

## 20. 流浪者证物平铺落进正式页（方案 A，10-18，未提交）

用户选方案 A：10 件证物全放，遮脸围巾和衬衫暂用切图并标“待补”。

- **入口**：流浪者展台顶栏新增“摊开证物 / 复原穿着”，放在“更换造型”旁边。摊开后，人形转台、兜帽/头盔切换和装备目录都隐藏，换成证物板；按“复原穿着”或 Esc，衣物飞回人形，然后切回转台。底栏提示改为“证物 10 件 · 点选证物查看四视角与档案”，“图片对照”和整套“查看档案”保留。
- **组件**：`src/components/gear-drifter-evidence.tsx` 和同名 `.css`，由原型 `stages.tsx` 的 `DrifterEvidence` 和 `helmet-fourview.tsx` 移植过来。
  - 切图用正式站的精确轮廓 `DRIFTER_PRECISE_PATHS`。
  - 文案中英双语，标签过长会自动折成两行：宽屏向上让位，手机向下让位，不会压住证物。
  - 去掉了原型里没有实际依据的“比例尺 · 示意”。
- **每件证物的内容**：
  - 有四视角图的 7 件：鸭舌帽、连帽内搭（v02）、夹克、工作裤、背包、系带靴、头盔（v04）。证物板上显示缩略图，点开是模态窗口，可以拖动、按方向键、点视角按钮切换，并能“查看档案”。副标题写明“单件复原图（生成图像）”。
  - 遮脸围巾、格纹衬衫：仍用人形图上的切图，帐篷牌上标“单件渲染待补 / Item render pending”，点击直接打开档案。
  - 眼部烟熏妆：照片证物，点击打开档案。
- **素材**：28 张四视角图原样复制，再加 7 张 360 px 缩略图，放在 `public/media/gear-archive/drifter-evidence/{id}-{0..3,thumb}.webp`，共 35 个文件、约 9.0 MB。缩略图只在证物板上加载，四视角大图在打开该件时才加载。
  - 安装脚本是 `/Users/dinghaowei/Downloads/batcavecn/drifter-equipment/web-evidence-20261018/install-web.py`，按 asset 键合并进 `docs/gear-assets.json`（143 条变成 178 条）。来源标注为 `extended: AI-generated Archive reconstruction`，写明生成工具、源图和提示词文件；没有写“用户已认可”。
  - 组件里列出了全部文件名（`DRIFTER_EVIDENCE_FILES`），所以 `media:check` 不会再把它们报成未引用。剩下的 7 条 small 是缩略图本来就小，属于正常。
- **补图时**：遮脸围巾和衬衫的四视角做好后，按同样的命名放进 `drifter-evidence/`，把文件名加进 `DRIFTER_EVIDENCE_FILES`，它们就会自动从切图换成单件图，可以四视角查看，“待补”标注也会消失。
- **测试**：`gear-body-ui` 的流浪者流程新增证物检查：10 件、待补和照片标注、键盘打开、转视角、Esc 后焦点回到证物、复原穿着。`gear-body-ui`、`gear-feedback-ui`、`archive-exploration-ui`、`gear-archive` 共 36 项通过；类型检查和 i18n 检查通过。
- **截图**：都在 `output/batcave-ux-20261016/` 下。
  - `{1440,390}-evidence-{1-spread,2-viewer}.png`，由 `site-drifter-evidence-check.mjs` 生成。
  - `{1440,390}-evidence-board-{zh,en}.png`：证物板中英文。

## 21. 装备库统一更名为“探索蝙蝠洞”（10-18）

用户指出，“蝙蝠侠装备库”就是首页“探索蝙蝠洞”进入的那一页，没有必要另起一个名字。网址仍是 `/gear`，各处的 `#batmobile-look` 这类地址也不变。

- **顶部导航**：“世界观”下拉里的“蝙蝠侠装备库”删掉了。“世界观”栏目在 `/gear` 上也不再高亮（`paths` 里去掉了 `/gear`）；页脚把它归在“互动”下。
- **统一后的名称**：中文“探索蝙蝠洞”，英文“Explore the Batcave”。首页英文按钮在 1440 宽度下放不下，所以用“Explore Batcave”。改动的位置：
  - 页脚链接 `nav.gear`
  - 首页按钮
  - 浏览器标题
  - GitHub Pages 预渲染的标题和描述
  - 站内搜索：概要改为“战衣、蝙蝠车、机车与工作台”
  - “我的档案”保存位置时的名称
  - 收藏页免责声明里的链接
- **页头**：标题从“战备档案”改成“探索蝙蝠洞”。简介改为一句：韦恩塔地下的蝙蝠洞，逐区查看战衣、蝙蝠车、机车与工作台。眉标从 `/ EQUIPMENT` 改成 `/ BATCAVE`，页内锚点“蝙蝠洞探索”改成“进入蝙蝠洞”。
- **测试**：
  - `search.test` 的精确标题改为“探索蝙蝠洞”。
  - `search-ui` 里对日记搜索结果的旧断言（要求出现红色定位框）改为检查是否在工作台的日记弹窗里打开。`/gear` 页本身就不使用通用的锚点高亮，所以这条断言此前已经失效。
  - search、content-governance、reading-archive、gear-archive、navigation-ui、reading-archive-ui、search-ui、gear-body-ui 全部通过；i18n 检查和内容检查通过。
