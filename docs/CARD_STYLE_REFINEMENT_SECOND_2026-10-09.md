# 卡片样式收敛第二批 · 2026-10-09

本轮继续全站 Taste 审核中的卡片减量，范围是人物名册 `/people` 和幕后页 `/craft`。沿用第一批的图片入口、档案条目、操作栏三个层级，保留黑红品牌、方角和既有资料。仅在 Gemini 开发副本实施。

## 已完成

### 人物名册

- 移除双列名册的棋盘式外框和 `archive-card` 装饰，改用横向分隔与留白。
- 头像、身份、姓名、演员和状态仍属于同一个链接，整项打开原人物详情。
- 状态移到独立一行，身份标签减小字距；桌面头像增至 96px，手机保留 80px。
- 文字区域允许收缩和长文本换行，英文姓名、演员名在窄屏不挤出页面。

### 幕后页

- 合并重复的配乐跳转入口，只保留四项带资料摘要的整行索引，加入中英文导航名称。
- 取景城市目录去掉棋盘式外框，城市名和说明合为一个完整链接；地点保留各自的整行入口。
- 地点列表、场景名称对照和配乐索引复用第一批的 hover 与键盘焦点反馈。
- 摄影剧照增加横纵留白，来源文字从 11px 调到 12px，原图、说明和来源链接保留。
- 本页章节导航的链接高度至少 44px；所有既有 ID 目标预留 8.5rem 滚动距离，避免标题被固定导航遮住。

新增规则仍位于 `src/archive-layout.css`，通过两页的 `.archive-refined` 范围启用。未引入包、全局组件或额外动效；未修改人物详情、资料数据、素材或装备页。

## Taste 使用与交付前复核

使用 [design-taste-frontend](/Users/dinghaowei/.codex/skills/design-taste-frontend/SKILL.md) 的保留品牌改进模式，依据已有全站审核逐页实施。设计参数继续为 `DESIGN_VARIANCE 4`、`MOTION_INTENSITY 2`、`VISUAL_DENSITY 6`：档案密度保留，布局变化克制，动效只承担操作反馈。

Skill 的营销页规则按本资料库的语义与用户要求解释，不能为了删标签或限制标题行数而改写资料、引语、地点名、来源或已有文案。其数据表与密集资料界面属于非营销范围；本轮不声称整站全部满足营销模板清单。

| 复核项 | 本轮结论 |
| --- | --- |
| 品牌、主题、强调色和形状 | 保留暗色方角档案系统；功能性强调沿用第一批 `#f0777c`；共享品牌导航不在本轮修改范围 |
| 重复容器与重复跳转 | 人物棋盘外框和幕后重复配乐按钮已移除；无新增左侧竖线 |
| 点击、键盘、触控 | 人物整项跳转、城市整项跳转、配乐 Enter 跳转及 Tab 焦点已观察；章节链接高度 44px |
| 排版与溢出 | 中英文桌面显示核对；英文 390px 与 320px 窄屏核对；长姓名可换行 |
| 图片、来源、内容 | 沿用原有图片与来源，数据文件未变；资料密度、章节编号、地名和现有引语按用户要求保留 |
| 动效、减少动效 | 复用 160ms 背景反馈；沿用第一批的减少动效规则，无新增展示动画 |
| 营销专用项 | 新营销 hero、CTA、logo wall、bento、marquee、版本广告、表单和衬线风格均未引入；不将档案行误作营销按钮 |
| 现有 hero 与共享导航 | 本轮保留；320px 英文标题可能超过两行，作为窄屏资料页适配保留，不通过删文案压成营销页规格 |

章节点击后的整节红色外轮廓来自既有锚点焦点样式，是当前焦点反馈；配乐截图保留了这个状态，不代表新增卡片外框。

## 范围检查

按用户要求，只运行与本轮相关的检查，未运行完整六项收尾工作流，也未测试搜索响应超时。

| 检查 | 结果 |
| --- | --- |
| `npm run typecheck` | 通过，exit 0 |
| `npm run build:github-pages` | 通过，exit 0，准备 55 条静态路由；保留既有大 chunk 提示 |
| `node --test scripts/content-governance.test.mjs` | 7/7 通过 |
| `git diff --check` | 通过 |
| 人物整项链接 | 中文戈登条目进入 `/people/gordon`，详情 h1 为吉姆·戈登 |
| 人物键盘焦点 | Tab 从布鲁斯移至阿尔弗雷德整项，显示 2px 浅色外轮廓 |
| 人物英文窄屏 | 320px 页面宽度等于视口；Alfred Pennyworth 正常换行；390px 有独立截图 |
| 幕后章节点击 | 桌面地图目标顶部 136.125px，导航底部 126px；390px 手机目标顶部 136.125px，导航底部 118px |
| 幕后索引 | 城市整项点击在桌面与手机到达 `#liverpool`；首个配乐主题 Enter 到达 `#batman-theme`，顶部 135.75px，导航底部 126px |
| 幕后英文窄屏 | 390px、320px 页面宽度均等于视口；320px 配乐索引行高 128–129px |

以上是两页的范围观察，不能替代所有路径、所有交互状态和完整手机验收。原先 Chrome 控制连接的不稳定不计为站点缺陷；本轮使用新预览标签完成了上述检查。

## 证据与接续

- [中文人物桌面截图](../output/playwright/card-style-refinement-second-20261009/people-records-desktop-zh.png)
- [人物英文 390px 截图](../output/playwright/card-style-refinement-second-20261009/people-mobile-en-page.png)
- [人物英文 320px 与键盘焦点截图](../output/playwright/card-style-refinement-second-20261009/people-mobile-en-320.png)
- [幕后中文取景目录桌面截图](../output/playwright/card-style-refinement-second-20261009/craft-map-desktop-zh.png)
- [幕后英文取景目录手机截图](../output/playwright/card-style-refinement-second-20261009/craft-map-mobile-en.png)
- [完整截图清单与范围观察](../output/playwright/card-style-refinement-second-20261009/manifest.json)
- [类型检查日志](../output/playwright/card-style-refinement-second-20261009/typecheck.log)、[构建日志](../output/playwright/card-style-refinement-second-20261009/build.log)、[内容检查日志](../output/playwright/card-style-refinement-second-20261009/content-governance.log)
- [本轮修改前备份](../output/card-refinement-second-backup-20261009/)

当前构建预览为 `http://127.0.0.1:8081/semper-vigilans-archive/craft#map`。浏览器临时尺寸已恢复，保留了中文幕后预览页。8080 开发服务已在收尾时恢复，可通过 `http://127.0.0.1:8080/people` 与 `http://127.0.0.1:8080/craft#map` 查看。

完整测试留到全站 UI 优化收尾。本轮未提交、推送或发布。人物详情和其他资料详情页的容器层级、共享手机导航、全站字体与对比度仍属于后续审核项；应保留现有特殊交互，逐页处理。
