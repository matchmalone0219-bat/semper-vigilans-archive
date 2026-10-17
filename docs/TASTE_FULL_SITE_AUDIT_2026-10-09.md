# Semper Vigilans 全站 UI 与交互审核

审核日期：2026-10-09。开发副本：`/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive`。依据 [design-taste-frontend SKILL.md](/Users/dinghaowei/.codex/skills/design-taste-frontend/SKILL.md)，采用保留品牌的审核模式。

## 结论

网站已经有鲜明的电影档案身份：黑红底色、工业字体、电影画面、方角、纸张档案和绿色谜语人终端相互匹配。当前最值得做的优化是降低操作负担、补齐键盘交互、改善长篇资料的定位与阅读，而不是统一换肤。

记录 **15 项改进：P1 3 项、P2 8 项、P3 4 项**。P1 表示应优先处理的可用性问题，P2 表示主要体验改进，P3 表示打磨项；这是本次工作优先级，不是正式合规评级。另有 3 项待实机复核，单独列出，不计入已确认发现。

按用户最新说明，**搜索页响应超时跳过，不列为站点缺陷，也不继续诊断**。搜索仅审查布局、筛选状态与结果呈现。本轮只审核和保存报告，没有修改产品界面、提交、推送或发布。

## 覆盖范围与证据

- 构建清单有 55 个公开路径：15 个主要内容入口、25 个人物详情、13 个地点详情，以及 `/map`、`/theories` 两个兼容跳转。额外检查 `/login` 的返回首页逻辑。
- 主要页面、共享组件、人物与地点详情模板均做源码审查；详情页按共同模板覆盖，**没有逐一打开 38 个详情页，也没有重新核验全部资料事实**。
- 新生成 GitHub Pages 子目录构建成功。13 个主要页面取得有效的 1200×800 桌面截图与页面指标。手机 390×844 实际检查了首页和菜单。
- 地图与终端现有专项测试 **19/19 通过**，包含地图窄屏、平面/沙盘、地标入口、键盘焦点返回、WebGL 降级，以及谜题完成、文件回看和重启。测试运行在 Vite 测试服务；桌面截图来自静态构建，二者证据不混用。
- 装备交互沿用紧邻本轮、相同代码状态的 10/10 专项记录与桌面/手机双图截图，标注为前一轮证据，没有重复宣称本轮重跑。
- 审核浏览器后续部分导航未稳定取得页面内容，因此地图主页面视觉、详情页视觉及其余手机布局以源码、专项测试和既有证据为主，**不宣称完成全站所有设备的人工验收**。空白的搜索/地图捕获已排除，不用于证明页面故障。
- 没有运行完整测试、整套内容/翻译/媒体检查；按用户要求留到整体优化收尾统一执行。本次构建用于取得可信的审核预览。

[55 路径覆盖清单](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/output/taste-full-site-audit-20261009/coverage.csv) · [有效页面指标](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/output/taste-full-site-audit-20261009/pages.json) · [专项测试日志](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/output/taste-full-site-audit-20261009/focused-tests.log) · [构建日志](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/output/taste-full-site-audit-20261009/build.log)

| 页面 / 模板 | 本轮证据 | 判断与建议 |
| --- | --- | --- |
| 首页 `/` | 桌面截图、手机截图、源码 | 主视觉和三个主要入口清楚；情报看板的嵌套入口、影音弹层和红字可读性需要打磨 |
| 电影档案 `/dossier` | 桌面截图、指标、各子组件 | 首屏重复说明明显；前作数字缺少作品归属；关系图与弹层需补键盘细节 |
| 世界观 `/recap` | 桌面截图、源码 | 故事线与现实拍摄日志已区分；长篇阅读中缺少持续章节定位 |
| 艺术溯源 `/roots` | 桌面截图、源码 | 漫画图片与比较结构有内容价值；开场目录离开首屏后不再可见 |
| 幕后 `/craft` | 桌面截图、源码 | 配乐、摄影、取景分区清楚；小红字、元信息及章节滚动需要统一 |
| 画廊 `/gallery` | 桌面截图、StillGrid/Lightbox 源码 | 大幅图片适合电影主题；灯箱焦点和英文界面遗漏优先补齐 |
| 访谈 `/interviews` | 桌面截图、源码 | 18px 主要引文和原文对照值得保留；筛选选中状态、回访记忆与空结果恢复可改善 |
| 重案 `/cases` | 桌面截图、源码 | 卷宗编号、物证与日记有角色语义；卡片内多重框线与小红字偏重 |
| 收藏 `/merch` | 桌面截图、源码 | 111 件藏品已有厂牌检索、网格和重置；控件语义、筛选记忆及固定栏位置需改善/复核 |
| 人物名册 `/people` | 桌面截图、源码 | 派系组织与整卡跳转清楚；状态小字需改善，网格边线无需误判为左侧强调条 |
| 人物详情 `/people/$id`（25） | 共同模板与数据入口 | 上一/下一/随机、关联地点及访谈组织合理；超长姓名、无图/少图和英文状态需后续实机抽样 |
| 地点地图 `/places` | 源码、13 项地图交互子检查 | 平面替代、地标键盘入口、焦点返回均已有实现；三层控制及手机详情遮挡需保留实机复核 |
| 地点详情 `/places/$id`（13） | 共同模板与数据入口 | 地上/地下、楼内关联及人物整行跳转清楚；不同长度标题和关系分支需后续实机抽样 |
| 蝙蝠洞 `/gear` | 本轮桌面截图、源码、前轮专项与手机证据 | 高清背景、双半屏选择、紧凑目录已落实；保留用户校准及原位纸条，不恢复旧方框布局 |
| 终端 `/rataalada` | 桌面截图、源码、完成流程专项 | 绿色终端、选项、进度和重启成立；全局答题键与文件灯箱的冲突优先处理 |
| 搜索 `/search` | 源码；超时按用户要求跳过 | 修正功能文字对比度、筛选语义和结果摘要；不记录响应超时故障 |
| 手记 `/notes/waiting-for-gotham` | 桌面截图、源码 | 单栏文章、留白与正文节奏较好；保留站长原文与个人表达，仅统一功能控件 |
| `/map`、`/theories`、`/login` | 跳转源码与构建清单 | `/map` 保留查询与锚点到地点页；另外两项返回首页，无需当作独立页面重设计 |

## 优先处理的 3 项

### A01 · P1：共享图片与影音弹层缺少完整焦点管理

**证据：源码确认。** [Lightbox](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/lightbox.tsx:40) 有滚动锁、Esc、前后切图，却没有打开时移入焦点、Tab 循环、背景 inert 和关闭后恢复焦点。[首页影音弹层](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/index.tsx:218) 同样缺少这些处理，且 dialog 没有可访问名称。终端文件侧栏在手机接近全屏覆盖，也没有对应焦点/退出管理。

影响：键盘使用者可能仍在背后页面操作，Tab 跳出覆盖层；视觉上打开了弹层，操作上下文却没有切换。这里没有将地图的 `aria-modal=false` 非模态详情错误要求为焦点陷阱：地图已实现关闭焦点和返回入口，专项通过。

建议：以现有装备档案的焦点处理或原生 dialog 为参考，补齐弹层打开、循环、Esc、关闭返回和命名；按场景保留图片缩放、左右切换与纸条阅读。36px/32px 关闭按钮可扩大至约 44px 触摸区域，不需要改变图标本身。[WAI 模态对话框规范](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) 明确说明焦点进入、Tab 留在弹层、Esc 和关闭后的返回行为。

验收：用键盘打开图片/影音，焦点立即可见；连续 Tab/Shift+Tab 不进入背景；Esc 只关闭最上层；回到原触发位置，页面滚动位置保持。

### A02 · P1：品牌深红被用作小号功能文字，部分对比度不足

**证据：页面截图、字号指标与颜色计算。** 现有 `#c4161c` 对 `#050505` 为 3.376:1，对 `#101010` 为 3.152:1，对 `#171717` 为 2.970:1。搜索结果类别是 10px 深红字；选中搜索分类为深红底、近黑字，同样只有 3.376:1。其他页面的日期、状态、厂牌和来源类红字多为 10–14px。

来源：[颜色定义](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/styles.css:4)、[搜索分类](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/search.tsx:337)、[结果类别](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/search.tsx:445)、[收藏厂牌](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/merch.tsx:439)。普通文字目标至少 4.5:1，大号文字门槛 3:1；标志文字有例外，不能把红色字标当作同类失败。[W3C 对比度说明](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

建议：保留品牌深红的标志、边线和实色按钮背景，为小号功能文字设置更明亮的红色；正文型状态/日期优先灰白，配合字号和字重。选中分类改为浅色字，现有 `#ececec` 对深红约 5.110:1。不要把所有红色装饰一刀切替换。

验收：对实色背景的状态、类别、链接逐项核算；图片背景上的字还需检查实际最差背景；缩小至手机后仍能辨认类别和状态。

### A03 · P1：终端答题快捷键与文件灯箱快捷键会同时响应

**证据：源码确认的冲突条件，未额外手工触发。** [终端全局键盘监听](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/riddler-terminal.tsx:98) 在非输入框上接收 A/B/C/D、1–4 与 Y/N；没有根据文件侧栏或灯箱是否打开暂停。[灯箱监听](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/lightbox.tsx:48) 也在 window 上处理 A/D 切图。父页面打开文件时继续保留终端组件。

影响：正在查看奖励图片时，A/D 可以同时被终端当成答题/继续选择；查看文件不应改变背后的挑战进度。普通完整通关测试通过，不能据此认定覆盖层之间的快捷键也通过。

建议：只让当前最上层交互接收这些按键。打开文件/密码本时暂停终端答题快捷键，关闭后恢复；保留快捷答题这个已有便利。

验收：在已解锁图片的灯箱内按 A/D，只有图片变化，题目与已解答数不变；关闭灯箱和侧栏后快捷答题恢复。直接重复按键及减少动效模式也检查。

## 主要体验改进的 8 项

| 编号 | 问题与依据 | 建议 / 验收 |
| --- | --- | --- |
| A04 · P2 | 续集档案的“基本信息”先展示 `$770.8M`、`3 OSCARS`、`4 BAFTA`、`53 MIN`，没有明确前作归属，容易与续集当前信息混读。[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/dossier/dossier-facts.tsx:10) | 标明《新蝙蝠侠》（2022）并置于前作回顾/实体特辑的适当层级；提名继续明确写“提名”。此项审查信息归属，不重新认证数字事实 |
| A05 · P2 | 手机菜单展开 42 个站内入口，并重复语言/返回主站功能；390×844 第一屏仍看不到收藏和暗号。实际按 Esc 后菜单保持打开，焦点仍在关闭按钮。菜单锁滚动但未限制焦点。[截图](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/output/taste-full-site-audit-20261009/mobile-menu.jpg)、[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/site-chrome.tsx:175) | 先显示五个主分区，子目录按需展开，记住当前分区；补 Esc、初始焦点和返回焦点。子链接约 30px 高可扩大触摸范围。44px 是推荐目标，不能把所有不足 44px 都宣称为 WCAG AA 失败；AA 是 24px 或符合间距等例外。[W3C 触摸目标说明](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| A06 · P2 | 档案首屏有主介绍、再介绍、长状态段三层说明。1200×800 下章节目录约 y=574，首个正文标题约 y=756，实际资料被推至首屏底端。[截图](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/output/taste-full-site-audit-20261009/desktop-dossier.jpg)、[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/dossier.tsx:68) | 保留一个简短介绍和清楚的当前状态；详细背景落入相关章节。优先整理这一页，再按需调整其他长篇头部；不要全站统一压成同一个模板 |
| A07 · P2 | `/roots` 约 26495px、`/recap` 约 16665px；两页目录在开场后离开视野。长本身不等于缺陷，但中途找下一分区或返回比较时负担增加。[溯源目录](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/roots.tsx:61)、[世界观](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/recap.tsx:77) | 在保留全文的前提下增加持续可用的简短章节定位，当前分区清楚可见；作品条目提供轻量回到本分区入口。不要默认折叠全部资料，也不要为减少长度删除内容 |
| A08 · P2 | 搜索类别、访谈作品/人物、收藏厂牌和视图切换主要靠颜色表示选择，缺少 aria-pressed 等选中语义。访谈/收藏筛选仅存在组件状态，重新挂载后不能恢复。[访谈](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/interviews.tsx:111)、[收藏](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/merch.tsx:210)、[搜索](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/search.tsx:337) | 为切换按钮补语义；检索框补持久 label，结果数量以克制的状态通知呈现。访谈空结果给“清除筛选”直接入口；需要分享/回访的筛选写入 URL。搜索已有 URL 状态、历史与无结果恢复，保留 |
| A09 · P2 | 英文功能界面仍有中文：StillGrid“查看大图”、调用 Lightbox 未传 locale、ArchiveDisclosure“条”、返回顶部名称、关系图快速人物名称等。[图片网格](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/still-grid.tsx:26)、[折叠](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/archive-disclosure.tsx:33)、[人物快捷区](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/relation-map.tsx:1218) | 补功能组件语言传递和名称。访谈原文对照、作品原名、站长原文不是翻译遗漏。语言 store 已更新 html lang，根布局的默认 zh-CN 不列为现有切换故障 |
| A10 · P2 | 搜索标题与摘要都单行 truncate，长标题和相近线索不易在点击前区分。[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/search.tsx:449) | 手机允许标题两行、摘要一至两行；类别适度放大。方向键高亮与读屏选中状态同步。保留整行点击、输入法组合键保护和已有分类浏览 |
| A11 · P2 | 返回顶部隐藏时仅 opacity/pointer-events 处理，仍可被 Tab 聚焦；首页 AX 中已经出现“已阅读 0%”的按钮。共享导航也缺少跳至正文入口。[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/scroll-to-top.tsx:55) | 隐藏按钮移出键盘序列/可访问树，出现时恢复；加入只在键盘聚焦时显示的跳至正文链接。验收：页面顶部 Tab 不遇到看不见的按钮，长导航可以直接跳过 |

## 打磨的 4 项

| 编号 | 发现 | 建议 |
| --- | --- | --- |
| A12 · P3 | [故事线索](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/dossier/dossier-plot.tsx:86) 直接显示截短的 `FILE //` 内部 id；多处章节同时使用编号、英文眉题、印章、重边框与红光 | 删除对读者无意义的内部 id；减少同一层级重复包装。保留有剧情语义的案件编号、谜语人文件名、作品版本与来源分类，不批量改写正文 |
| A13 · P3 | 雪花、颗粒、终端打字与造型跳动已有减少动效处理；返回顶部和章节自动横向定位仍直接使用 smooth，折叠动画未统一覆盖。[顶部](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/scroll-to-top.tsx:38)、[章节](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/components/chapter-nav.tsx:85) | 补齐这些局部的减少动效分支；章节定位仅移动横向容器，避免意外影响纵向阅读。纵向跳动目前是需复核风险，未记作已复现故障 |
| A14 · P3 | 错误组件只有“档案中断”和原始错误字符串，没有可操作的恢复入口。[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/lib/error-component.tsx:5) | 增加重新载入与返回档案/首页，前台用简短人类可读提示，技术细节留给诊断。此前开发预览模块异常不等于发布版故障，本项只评价错误态设计 |
| A15 · P3 | 根布局依赖 Google Fonts 的三字体家族、多个字重。[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/__root.tsx:42) | 保留现有字体方向；先测常用访问环境，再考虑本地字体与必要字重。构建的地图大分块是加载成本线索，不是已测出的卡顿或超时，不据此承诺性能数值 |

## 待实机复核，不计入已确认问题

1. **收藏手机固定栏堆叠。** 控制台是多行响应布局，章节栏却用固定 `top-[7.25rem]` / `sm:top-[7.5rem]`；需在 390px、窄屏和英文状态滚动时测真实几何，确认是否互相遮挡。若有重叠，用同一个堆叠容器或实际控制栏高度解决。[源码](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/src/routes/merch.tsx:308)
2. **详情页与地图手机视觉。** 抽样布鲁斯、长人物名、无/少剧照、韦恩塔/蝙蝠洞上下关系、阿卡姆与孤儿院；核对标题换行、固定导航遮挡、地标标签及详情关闭入口。地图专项已有窄屏无横向溢出证据，仍不能替代全部视觉状态。
3. **关系图全屏与缩略图构图。** 关系图 SVG 主要是指针交互，但有独立人物按钮与文字关系列表，不应宣称整张关系网只能用鼠标；需再验证全屏键盘路径。StillGrid 的 cover 裁切是缩略图选择，原图灯箱仍保留；抽样人物头部、片场横幅与艺术封面后再决定 object-position/比例，不统一强制所有缩略图 contain。

## 已落实、继续保留

- 用户 1750×733 蝙蝠洞原素材及真实比例；不是再次生成或从网上换图。
- 人物和摩托左右各半屏的满屏图片选择，覆盖式标题与名称、整幅图片点击、轻跳反馈。手机并排裁切属于既定设计，完整设定图仍在档案中。
- 战衣四视角、已校准轮廓、局部聚焦后主动查看档案、最高层详情、纸条原位覆盖及手机放大阅读。
- 工作台九项紧凑目录与仅两项关联档案；旧版遮挡、比例失配与科尔维特混入车区等已处理问题不重新列作当前未修复项。
- 黑红品牌、方角、电影主视觉、必要法律/身份声明、版本与原版 ARG/专题适配区分；绿色终端和白色设定稿具有内容用途，不套用普通营销页的统一配色要求。
- 未发现以左侧色条强调卡片的新实现。人物列表外侧网格线、地图控件分隔、表格列线不是强调卡片的左侧装饰；后续改造仍严格禁止左侧竖线卡片。
- 手记原文、访谈直接引文、用户已经确定的文案与布局。Taste 的通用文案规则不授权重写这些材料。

## 建议实施顺序和范围检查

1. 先处理 A01–A03：共享弹层、功能文字对比度、终端覆盖层快捷键。范围检查只覆盖受影响的弹层、键盘路径和终端流程。
2. 再处理 A05、A08–A11：导航与检索控件。检查菜单、筛选回访、语言切换、空结果和手机点击范围；搜索超时仍不纳入本轮缺陷。
3. 再处理 A04、A06、A07：档案归属、首屏层级和长篇定位。逐页调整，保留资料全文与用户文案，不顺带改正式主站首页。
4. 完成手机待复核项和 P3 打磨后，才做整体收尾：类型、完整测试、内容、翻译、媒体和 GitHub Pages 构建六项检查，再完成桌面/手机关键路径验收。不得每次小改重复跑完整套件。

本报告记录审核时的结论与实施清单；后续落实情况以以下实施进度及各轮结果文档为准，装备前三轮内容继续保留。

## 实施进度（2026-10-10）

A01、A03、A05、A11 与 A13 指定控件已落地，详情见 [弹层与导航优化结果](INTERACTION_REFINEMENT_2026-10-10.md)，相关专项 22/22。

A04、A06、A07 已在 [档案层级与长篇定位结果](DOSSIER_HIERARCHY_REFINEMENT_2026-10-10.md) 落地：续集/前作信息分区、档案首屏压缩、制作动态原日志入口、溯源/回顾持续目录与作品返回。A12 中档案首屏、章节编号和故事线索内部 ID/重包装已处理，其他模板仍待逐项收敛。本轮相关测试 14/14（含测试组），类型与数据保留核查通过。

A08、A10 已在 [筛选回访与搜索阅读结果](FILTER_SEARCH_REFINEMENT_2026-10-10.md) 落地：访谈/收藏筛选地址持久化、刷新与历史恢复、空结果及焦点恢复、选中语义和数量通知；搜索两行标题/摘要、分类操作及键盘高亮/读屏同步。范围测试24/24（含测试组）通过，另有焦点补齐后的必要子集和英文封面/检索框专项。A02中搜索分类选中文字、A09中收藏漫画封面功能语言在本轮处理。

A02、A09 继续按其他模板补齐；A12其他模板及A14/A15等剩余打磨尚未整体完成。此前卡片三批结果继续保留。本文上方证据描述记录审核时状态，不再代表每项问题仍未处理。后续按用户要求跳过截图，完整验证仍留到整体收尾。


补充收尾（2026-10-10）：A14 已完成，关系图全屏接入共享弹层并通过完整焦点循环与退出返回。A09 快速人物/图片名称、日志计数及单复数补齐；A02 画廊/手记/地图/灯箱与首页功能文字复用明亮红色，品牌及图形语义保留。390px 中文与 320px 英文地图三城区平面/3D、代表性详情及字体不可用备用阅读路径已补充复核，详见 [本轮结果](UI_RECOVERY_REFINEMENT_2026-10-10.md)。20 个实测子项、类型与格式通过（含父组 22 项）。A12 其他模板重复包装、其余全站语言/对比度状态、正常字体加载评估与最终六项验证继续待办；不将本轮写成全站全部完成。


## 最终收尾与验收（2026-10-12）

剩余 A12 章节重复包装、A02 功能悬停、A09 英文摄影图片名称及 A15 正常字体加载／故障路径已在 [最终结果](UI_VISUAL_FINAL_ACCEPTANCE_2026-10-12.md) 收尾。既有 A01–A14 实施成果一并回归；本次六项完整验证全部通过，完整测试 318/318（含父组），无失败／取消／跳过。

静态公开入口 55 条、实际浏览器渲染 54 条及 28 个手机中英文入口宽度检查通过；收藏固定栏两种语言／尺寸的共享容器几何通过。地图三城区、长名称／少图片详情及全屏关系图等由现有专项再次验证。Chrome 搜索浏览器响应超时仍按用户要求跳过，未归因于站点；开发服务中的原搜索专项仍执行。正常字体本地加载与字体失效时备用阅读路径均已检查，不扩展为所有网络环境的性能承诺。

保留 21 条来源图尺寸提示及大构建分块提示。没有保存新的网页截图，也没有提交、推送或发布。上方旧报告与旧“待办”文字记录各自日期的状态；当前状态以本段和最终结果为准。
