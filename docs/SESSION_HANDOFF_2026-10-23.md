# 2026-10-23 工作交接

> 当前状态、工作入口与待办以 [PROJECT_STATUS.md](PROJECT_STATUS.md) 为准；本文记录 10-22 至 10-23 的工作，以及下一轮“交互效果优化”的起点。开始前先读根目录 `AGENTS.project.md` 和 `CONTENT_GUIDE.md`。

## 0. 不变的边界

- 唯一开发目录：`/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive`；预览 `npm run dev`，端口 8080。
- 提交、推送、上线每次都要用户明确授权，以前的授权不延续。今天的提交都只在本地 `main`，**未推送、未上线**。
- 多个会话共用这个目录：只动自己的文件；不 stash、不 reset、不切分支。
- `src/local-tools/`、`output/` 忽略且不上线；不保存网页截图。
- 文案规则见 `CONTENT_GUIDE.md`：不写自证式、免责式句子；生成的图片要标明。

## 1. 今日完成

### 1.1 谜语人贺卡 3D 实物（10-22 至 10-23，提交 `2269c69`）

五张贺卡做成可在信封里抽出、可开合的实体卡，按证物解锁出现。交互全用亮点：转到信封背面点封口，贺卡滑出后点边缘开合，双击空白处复位。详见 [方案与记录](RIDDLE_CARD_3D_PLAN_2026-10-22.md) 第六至十八节。

### 1.2 首页四个入口按钮动效（10-23，提交 `ee42f97`）

用户的出发点：让进站的人更愿意点进去看。四个按钮各有一段和目标页内容相关的动画，进页时依次播一次，悬停或键盘选中时重播；只有 rataalada 的 `<?>` 一直闪；系统开“减弱动态效果”时直接显示最终状态。

| 按钮 | 目标 | 效果（均经用户逐个确认） |
| --- | --- | --- |
| 调阅卷宗 / Open the File | `/dossier` | 一枚「GCPD·EVIDENCE」证物章斜着盖下，按钮一沉；墨迹干成淡印痕留在文字后面（章宽为按钮的 88%）；文件夹图标打开 |
| 进入蝙蝠洞 / Enter the Batcave | `/gear#batcave` | 图标换成电影蝙蝠标志（据用户提供的图描出）；一束黄色摩托车大灯光从左扫到右，文字和标志随光点亮；悬停时光扫过后，6 只深色蝙蝠从右下飞向左，从文字前面挡过 |
| 夜巡哥谭 / Patrol Gotham | `/places` | 俯视巡逻：浮出淡街道网格，小蝙蝠车沿街道拐弯开进准星，身后留红色尾灯轨迹，准星锁定后网格和轨迹淡出；每次悬停换一条路线（共三条） |
| rataalada | `/rataalada` | 保持原来的绿色；方块光标下逐字打出单词，再打出 `<?>` 并一直闪烁 |

> 10-23 后续：第一个按钮已改为“人物名册”（`/people`），证物章动画撤下，按钮颜色改为骨白描边，见第 3.2 节。下表第一行只作历史记录。

过程中被否掉的版本（避免重做）：调阅卷宗的黑色涂改条（“太粗糙”）、逐字升起（“普通”），以及第一版证物章（太大，只看得到 CPD）；蝙蝠洞的灯管从中间闪亮（用户要求改为从左到右扫）；地图按钮的 HUD 角框加扫描带。

实现要点：

- `src/components/home-entries.tsx`、`home-entries.css`；首页 `src/routes/index.tsx` 只引用 `<HomeEntries>`；按钮文案在 `translations/zh.ts`、`en.ts`（`viewDossier`、`exploreBatcave`）。
- 动画全在 CSS 里：用 `--hk-start` 错开四个按钮，`[data-cue]` 属性触发；重播靠脚本移除再加回这个属性（`replay()`）。蝙蝠群另用 `data-bats` 触发（`release()`），一次飞行没结束不会重来。
- 夜巡的巡逻层钉在准星上（路线终点就是准星中心），所以桌面 208px、手机 173px 两种宽度下车都正好停在准星上。
- 每个链接的无障碍名称是纯文字标签，动画部分都设了 `aria-hidden`。
- 逐帧检查脚本：`src/local-tools/riddle-card-proto/home-entries-check.mjs <输出目录>`。用 `TIMES` 指定进页后的截帧时刻，用 `HOVER`（选择器）和 `HOVER_TIMES` 截悬停后的帧。

### 1.3 文案语感修订（另一会话完成，10-23 由用户要求一并提交）

16 个文件，延续 `CONTENT_GUIDE.md` 第 17 条“冷静档案语感”：

- 规则补充：禁用的找补句式新增“待官方正式揭晓”“华纳未单独确认”“仅为影迷推测”“尚未定位”，以及角色列表里机械重复的“状态待定”；新增“生理煽情与散文式抒情”一类禁用写法。`scripts/content-governance.test.mjs` 加了对应的禁用词检查。
- 内容改写：装备（战衣、黏弹发射器、投掷短刺、束带、蝙蝠洞、信号灯）、人物、关系、剧情回顾、续集资讯、拍摄花絮里“登顶黑道王座”“殊死肉搏”“编织成破案铁证”一类说法，改成具体事实；英文同步。
- 角色的续集条目从“状态待定”改为既有事实，例如“首部结局被捕收监于阿卡姆”。

我审阅了整份差异：改动集中在措辞，没有发现与已核实事实冲突的地方。

## 2. 验证

- 首页按钮：每轮改动后都截了桌面 1280、手机 390、减弱动态效果三种情况的帧；页面无报错；按钮宽度稳定在 208/173px。
- typecheck、ESLint、`i18n:check`、`content:check` 通过；首页、导航、链接、搜索、双语 5 组 28 项测试通过。
- 整套测试（10-23 提交后跑完）：351 项过 345 项。6 个失败都是装备页 3 个测试的手机项（`gear-batmobile-heat-ui`、`gear-batmobile-motion-ui`、`gear-suit-ui`），出现在另一会话同时打开预览浏览页面的时候。这 3 个文件单独重跑 11/11 通过，判断为机器负载造成的偶发超时，与今天的改动无关。

## 3. 下一轮：交互效果优化（从首页按钮开始）

**用户的意图（10-23 原话大意）**：现在整个页面看着太“静”，想适当优化，但不要太酷炫、太复杂。首页按钮动效是这一轮的起点。

**现状**（10-23 盘点）：

- 全站反馈基本只有悬停变色：`transition-colors` 约 70 处，悬停样式以 `hover:text-fg`、`hover:underline`、`hover:border-*` 为主。
- 全局 `src/styles.css` 只有 4 个关键帧动画：`snowfall`、`fade-up`、`gcpd-seizure-takeover`、`crt-blink`。
- 内容不会随滚动进场；`IntersectionObserver` 只用在章节导航、装备关联和哥谭模型。

**建议的分寸**（沿用首页按钮这一轮的做法）：

- 每个元素至多一个小动作，持续不超过约 0.6 秒；只在进场或悬停、聚焦时播一次，除了明确的提示（比如 `<?>`）不做循环。
- 动作要和内容有关，比如卷宗、证物、案卷、地图、终端，不加通用的炫技效果。
- 优先用 CSS，不加新的动画依赖；尊重减弱动态效果；不能影响阅读和点击区域。
- 先给用户方案、确认后再做，一次做一类，逐个看效果。

**候选方向**（待用户挑选，都还没做）：

1. 区块进场：首页各区块和核心卷宗卡片第一次滚到视口时轻微上浮、淡入，各只播一次；可复用现有的 `fade-up`。
2. 卡片悬停：卷宗、人物、地点卡片悬停时有一点抬起和边缘提亮，或者露出一个档案编号小标签，替代现在单纯的变色。
3. 正文链接：下划线从左向右画出，替代直接出现下划线。
4. 区块标题：英文小标题（kicker）进场时像终端一样逐字打出；只用在少数几处，避免和 rataalada 重复。
5. 数字：首页统计数字第一次进入视口时滚动计数。
6. 页面切换：路由之间加一个很短的淡入。

建议从 1 和 2 开始，影响面最大、风险最低。

### 3.1 本轮完成（10-23，提交 `1ac78f1`）

用户选了 1、2、3 三类，逐类看过效果并确认；4、5、6 未做（4 与 rataalada 重复，5、6 与档案主题关系弱），本轮到此结束。

| 类别 | 效果 | 范围 |
| --- | --- | --- |
| 1 区块进场 | 内容第一次滚进屏幕时，记录顶部的细分隔线先从左向右画出，条目随后上浮约 10px 淡入；同一批错开 60ms，单个约 0.57 秒，只播一次 | 首页序言、情报看板、核心卷宗标题与四张大卡；/people 各阵营标题、说明与人物条目；/dossier 各章节标题；`.archive-refined` 页面里的所有 `.archive-record`（访谈、幕后、地点详情等）自动生效 |
| 2 卡片悬停 | 悬停或键盘选中时，顶边一条 2px 血红线从左向右画出，约 0.3 秒 | 图片卡 `.archive-card`（首页四张、演员表）；记录行（`.archive-record > .archive-row-link` 或同时带两个类的链接，如人物名册、地点列表、幕后城市列表），红线盖在记录原有的灰色分隔线上。翻页和小链接不加 |
| 3 正文链接 | 下划线从左向右画出，约 0.25 秒，位置和原下划线一致；折行时逐行画 | 带 `hover:underline` 的普通行内链接（约 55 处）；inline-flex / block 等按钮式链接保持原下划线 |

**用户明令禁止**：卡片或列表条目左侧的竖线（悬停、选中或静态都不行）。第 2 类最初做成“左侧红色索引条 + 文字右移”，用户当即否掉，已改为顶边红线。

实现要点：

- 进场：`src/components/scroll-reveal.tsx`（在 `__root.tsx` 挂载）和 `scroll-reveal.css`。脚本只把首次看到时仍在视口 92% 线以下的元素设为 `data-reveal-state="wait"`，进入视口后设为 `in`，播完设为 `done`（列表重排时不重播）。首屏、无脚本、减弱动态效果都直接显示，打印也强制显示。新内容靠 `MutationObserver` 自动接入；对话框内的元素不处理。其他地方要用：普通元素加 `data-reveal`，要画分隔线的加 `data-reveal="rule"`，并用 `--reveal-rule` 指定线色。
- 悬停与下划线：`src/components/archive-hover.css`（`__root.tsx` 引入）。悬停只在 `(hover: hover)` 设备上生效，键盘 `:focus-visible` 同样触发；减弱动态效果时直接显示最终状态。
- 页面里只加了标记：`src/routes/index.tsx`、`dossier.tsx`、`people.index.tsx`。
- 逐帧检查脚本（忽略目录）：`src/local-tools/riddle-card-proto/` 下的 `reveal-check.mjs`、`hover-check.mjs`、`link-check.mjs`，都截桌面 1280、手机 390、减弱动态效果三种情况。

验证：每类做完都跑了 typecheck、ESLint，以及导航、分区反馈、卷宗层级、阅读、探索、筛选搜索、链接、弹层焦点、恢复、时间线、探索反馈 11 组 UI 测试，95/95 通过；没有改双语文案，所以没跑 `i18n:check`、`content:check`。这一轮的预览借用另一会话在 8080 开的同目录开发服务器。

### 3.2 人物名册互动与首页入口（10-23，紧接 3.1）

用户的出发点：首页四个入口里，人物名册是最“平”的一块（静态列表，约 30 人里只有 7 人有纸质档案），要让四个互动板块的丰富程度差不多。各项均先给方案、做原型、经用户确认。

| 改动 | 效果 |
| --- | --- |
| 档案柜（`/people` 默认视图） | 名册改为钢制档案柜，一个阵营一个抽屉。点抽屉面板拉开或合上（默认拉开第一个），档案夹从面板后依次升起；抽屉最里面是墨绿索引卡，写阵营名和简介。每人一份牛皮纸档案夹，标签错开，带 SV-PE 编号。指针移上或键盘选中时档案夹抽出一截，露出回形针证件照、身份、名字、演员和状态章；点击打开纸质档案。手机上第一次点按抽出，第二次打开。顶部横条印“GCPD · RECORDS”，右侧“关系网 →”通往卷宗页的人物关系图 |
| 统一纸质档案 | 所有人点开都是纸质档案弹层。原有 7 份设定集档案不变；其余人由名册资料生成（身份、生平、出场记录、相关地点、剧照），中英文各用各自的资料。证物栏分别写“证物 · 设定集 N 件”和“剧照 · N 张” |
| 档案里的“关系”一栏 | 生平之后列出此人的关系（小证件照、关系类型、名字，数据与卷宗页关系图同源），点一下原地换成对方档案：滑入、回到顶部、焦点移到新名字；浏览器后退可逐份翻回。完整关系图仍只在卷宗页 |
| 首页第一个按钮 | “调阅卷宗”改为“人物名册”（`/people`）。按钮当抽屉面板：进页时一份档案夹从按钮上沿后抽出（标签写编号和名字，露出回形针小照片），停留后落回，只露一条空白标签边；文件夹图标同时打开。每次悬停换一个人（谜语人、布鲁斯、企鹅人、赛琳娜、戈登、法尔科内、阿尔弗雷德）。按钮与倒计时之间加宽 16px，避免档案夹碰到“天/时”字样。颜色由红色实心改为骨白描边，和另外三个按钮同一种样式 |
| 顶部栏 | “电影档案”下拉去掉“哥谭地点”（首页已有“夜巡哥谭”入口）；页脚和正文里的地点链接保留 |
| 区块进场修复 | 3.1 的进场脚本会在 React 接管服务器渲染的页面之前改动元素，开发时每页报一条水合不匹配。现在等元素被 React 接管后再处理，6 个页面复核不再报 |

过程中被否掉的：档案柜条目悬停时的“左侧竖线”（用户明令禁止，见 3.1）；首页按钮的“嫌疑人照片”和“按钮被拉开”两个方向（用户选了抽档案夹）。

实现要点：

- 档案柜：`src/components/people-cabinet.tsx`、`people-cabinet.css`；页面 `src/routes/people.index.tsx` 只渲染页头、档案柜和档案弹层，原列表与 `RosterEntry` 已删。尺寸用 `--pc-guide`（索引卡露出高度）、`--pc-step`（档案夹间距）、`--pc-lift`（抽出高度）控制，手机另设一组。档案夹静止时只露出标签那一条，所以只有那一条可点，这是有意的。
- 纸质档案：`src/lib/person-file-view.ts` 的 `personFile()` 返回设定集档案或生成的记录档案；`src/components/person-dossier.tsx` 接收它，新增 `onOpenPerson`（关系栏）。`#file-<id>` 对所有人有效。
- 首页按钮：`src/components/home-entries.tsx` 的 `FILES` 是抽出的七个人（编号、名字、照片）。为了首页不加载整个名册，这几项是手抄自 `src/lib/people.ts`，名册顺序变动时要同步。标签文字用 `t.nav.people`；`home.viewDossier` 文案已删。
- 逐帧检查脚本（忽略目录 `src/local-tools/riddle-card-proto/`）：`cabinet-check.mjs`、`person-file-check.mjs`、`relations-check.mjs`、`hydration-probe.mjs`、`entry-people.mjs`（打印首页七人的编号与照片），以及截图范围上调后的 `home-entries-check.mjs`。

验证：typecheck、ESLint、`i18n:check`、`content:check` 通过；人物档案数据测试、内容治理测试和 11 组 UI 测试共 105 项通过；首页按钮另跑导航、链接、恢复、搜索、分区反馈和内容治理 55 项通过。桌面 1280、手机 390、减弱动态效果都逐帧看过。

已知旧问题（不是这一轮引入的）：打开带 `#` 的地址（如 `/dossier#cast`、`/people#file-bella`）时，顶部栏服务器渲染的选中项和页面加载后不一致，开发环境报一条水合警告；显示正常，待单独修。

### 3.3 人物关系网独立页面（10-23，紧接 3.2）

用户认为档案柜做好后，关系网不该再是电影档案页里的一块，要单独成页；卷宗页留简短入口（用户选定）。

| 改动 | 效果 |
| --- | --- |
| 新页面 `/people/relations` | 页头“FILES / NETWORK · 人物关系网”和用法说明；关系图原有功能不变（阵营、关系类型筛选，拖动缩放，全屏，点连线看关系），画布高度随屏幕（`calc(100svh - 13rem)`，最低 480px）。图自带的说明段在此页不显示，避免和页头重复 |
| 点人物开纸质档案 | 关系图里的“打开档案 / 打开完整人物档案”在此页改为当页弹出纸质档案（`#file-<id>`），档案里的关系可继续翻，关闭后回到图上原选中状态；手机全屏里打开时先退出全屏，不叠两层弹窗。组件不传 `onOpenFile` 时仍链接旧人物详情页（目前没有别处使用） |
| 卷宗页“人物关系”一节 | 去掉关系图，只留一句说明和“打开人物关系网 →”；章节目录里的“人物关系”保留 |
| 入口改指向新页面 | 顶部栏“电影档案”下拉的“人物关系”、档案柜顶部“关系网 →”、人物名册页头链接、人物详情页的“关系图”链接。回顾页“查看完整演职员名册与关系图谱，请前往电影档案”未改（同时指演职员） |
| 顶部栏 | “电影档案”下拉再去掉“人物名册”（首页已有入口）；页脚和正文链接保留，打开 `/people` 时“电影档案”仍高亮 |

实现要点：

- 页面 `src/routes/people.relations.tsx`（静态路由优先于 `people.$id`，`src/routeTree.gen.ts` 已随之重新生成）；关系图外层仍是 `<section id="relations">`，原测试选择器可沿用。
- `src/components/relation-map.tsx` 新增可选参数 `page`（整页高度、不显示自带说明）和 `onOpenFile`（打开纸质档案），三处人物链接改用内部 `PersonLink`。
- `#file-<id>` 的读写抽到 `src/lib/use-person-file.ts`（`usePersonFile`、`FILE_NUMBERS`），人物名册和关系网两页共用。
- 测试 `exploration-feedback-ui`、`ui-recovery-ui` 里打开关系图的地址由 `/dossier#relations` 改为 `/people/relations`。
- 检查脚本（忽略目录）：`network-page-check.mjs`、`dossier-entry-shot.mjs`、`nav-links.mjs`。

验证：typecheck、ESLint、`i18n:check`、`content:check` 通过；人物档案、内容治理、时间线关联与 12 组 UI 测试共 123 项通过；`/people/relations`、`/dossier`、`/people` 无水合警告；桌面 1280、手机 390、减弱动态效果下打开档案、翻关系、关闭、全屏打开都正常。

## 4. 关键文件

- 首页按钮：`src/components/home-entries.tsx`、`src/components/home-entries.css`、`src/routes/index.tsx`
- 人物名册：`src/components/people-cabinet.tsx`/`.css`、`src/lib/person-file-view.ts`、`src/lib/use-person-file.ts`、`src/components/person-dossier.tsx`/`.css`、`src/routes/people.index.tsx`
- 人物关系网：`src/routes/people.relations.tsx`、`src/components/relation-map.tsx`
- 全站动效：`src/components/scroll-reveal.tsx`/`.css`、`src/components/archive-hover.css`
- 全局样式与动画：`src/styles.css`
- 贺卡：`src/lib/case-cards.ts`、`src/components/case-card-*.tsx`、`public/media/case-cards/`
- 文案规则：`CONTENT_GUIDE.md`，以及 `scripts/content-governance.test.mjs`

## 5. Git 状态

见 PROJECT_STATUS 的“工作与发布”。
