# 卡片样式收敛第三批 · 2026-10-09

本轮继续人物详情 `/people/$id` 与地点详情 `/places/$id`，沿用前两批的图片入口、档案条目和操作层。开发只在 Gemini 副本实施，原目录未同步，装备页、原有校准、资料数据与素材未改。

## 设计判断与改动

这是保留品牌的电影档案页改进。继续使用 `DESIGN_VARIANCE 4`、`MOTION_INTENSITY 2`、`VISUAL_DENSITY 6`：页面保持资料密度，用留白、图片和横线建立层级，动效只提供反馈。依据 [全站 Taste 审核](TASTE_FULL_SITE_AUDIT_2026-10-09.md)，使用 [design-taste-frontend](/Users/dinghaowei/.codex/skills/design-taste-frontend/SKILL.md) 的保留品牌模式。

### 人物详情

- 320px 英文布鲁斯关系列表原本将页面撑到 376px，说明越过视口右侧。现在手机上姓名、状态和关系说明分行，桌面仍在同一条记录内左右排列；头像不被压缩，长文字能换行。
- 出场作品和对应说明并入一个完整链接，点击说明也到达原来的作品章节。
- 上一/下一人物名称取消省略号，允许换行；标签从 10px 调至 12px，导航取消独立竖向包装，复用悬停和焦点样式。随机档案行为保留。
- 手机人物名从 48px 调至 36px，并增加长词换行；桌面字号保留。关联地点继续整项点击，增加图片之间的留白和可见键盘焦点。
- 仅人物详情向 `StillGrid` 与 `ArchiveDisclosure` 传入当前语言。英文看图入口与灯箱控件使用英文，访谈计数为 `items`；其他调用保留原来的默认行为。

### 地点详情

- 地上/地下和楼内关联空间取消方框、独立背景与内边距包装，改为顶部横线和整行资料入口。
- 关联人物取消棋盘式网格外框，复用人物条目的横向分隔、头像、状态和名称层级。
- 取景记录的全部内容与留白都属于同一个链接；城市、作品和参观说明的小字提高到 12px，长元信息允许换行。
- 手机上取景标题与地图入口纵向排列；长地点名与档案导航名称可换行，手机头部留白稍减。既有上下空间关系、图片、全文和链接目标保留。

新增样式只有详情页导航链接的最小 44px 高度，其余复用 `src/archive-layout.css`。共享组件只补语言参数，没有改动灯箱缩放、切图、退出或折叠状态逻辑。

## 交付前复核

| Taste / 项目约束 | 本轮结论 |
| --- | --- |
| 保留模式与参数 | 延续暗色、黑红、方角和原有图片；参数 4/2/6 有上述阅读与反馈用途 |
| 容器与点击范围 | 关联空间、人物、取景不再重复套框；出场和取景说明可点击；无新增左侧竖线、左侧色条或伪元素强调 |
| 强调色与可读性 | 功能红字沿用 `#f0777c`；对实色 `#050505` 为 7.410:1；图片背景仍需按实际背景单独检查，共享品牌标志未改 |
| 字号、形状、导航 | 手机标题、长姓名与元信息允许换行；保持方角；相关导航点击高度至少 44px，构建版档案导航实测 68px |
| 焦点与动作 | 资料入口显示 2px 浅色焦点；Enter 打开图片，切图、缩放还原、Esc/按钮关闭、折叠展开关闭均观察 |
| 动效与减少动效 | 无新增展示动画；本轮行背景过渡沿用前两批的减少动效分支；共享折叠与灯箱的其他审核项仍单独保留 |
| 内容与原图 | 原有正文、引语、身份状态、图片、来源及地理关联保留，数据文件未改 |
| 营销专用清单 | 不新增营销 CTA、表单、logo wall、bento、marquee、版本广告或衬线风格；不为限制标签数量、标题行数、资料长列表或标点而改写档案内容 |

人物章节截图中的整节红色外轮廓是既有锚点焦点反馈，没有新增为卡片外框。图注、访谈作品标签和部分取景资料仍使用现有源语言字段，本轮不宣称整站英文遗漏全部修复。共享模态焦点管理（A01）仍属于后续交互修复范围。

## 必要范围检查

| 检查 | 结果 |
| --- | --- |
| 最终类型检查 | `npm run typecheck`，exit 0 |
| 最终 GitHub Pages 构建 | `npm run build:github-pages`，exit 0，55 条静态路由；保留既有大 chunk 提示 |
| 内容治理 | `node --test scripts/content-governance.test.mjs`，7/7；最终功能标签补丁未改变该检查的内容输入 |
| 差异检查 | `git diff --check`，exit 0 |
| 人物关系 320px | 页面由 376px 收回 320px；关系标题点击后顶部 144px，手机导航底部 118px |
| 中文人物关系 | 390px 手机及 1280×900 桌面截图核对 |
| 长姓名、单张剧照 | Kenzie 英文 320px，页面无横向溢出，标题在 288px 宽内分为两行；保留一张剧照入口 |
| 人物切换 | Kenzie 下一人物到 Mitchell；随机到 Mitchell Son；URL 与显示标题确认 |
| 出场整行点击 | 点击作品说明到 `/recap#the-batman` |
| 英文图片交互 | Enter 打开；下一张标题改变；Zoom in、Reset zoom 状态互换；Esc 与按钮均能关闭 |
| 英文访谈折叠 | 显示 `7 items`，展开显示 7 条额外摘录，再关闭 |
| 地点关联 | 韦恩塔与蝙蝠洞、法尔科内豪宅与冰山俱乐部，通过对应完整入口双向往返 |
| 关联人物 | 地点页阿尔弗雷德入口到 `/people/alfred`，显示 Alfred Pennyworth 标题 |
| 地点英文窄屏 | 蝙蝠洞、冰山俱乐部、市政厅在 320px 下页面宽度均等于视口 |
| 取景整项点击 | 点击参观说明到 `/craft#st-georges`，目标顶部 136px，导航底部 118px |
| 构建版与键盘 | 子目录下中文韦恩塔模板和图片正常显示；Tab 从地下入口移到布鲁斯，出现 2px 浅色焦点 |

按用户约定，未跑完整六项收尾工作流，搜索超时继续跳过。以上是模板与代表性状态的范围检查，不等于所有人物、地点和所有设备状态均已人工验收。

## 证据与接续

- [320px 英文关系列表修改前](../output/playwright/card-style-refinement-third-20261009/people-relations-before-en-320.png) / [修改后](../output/playwright/card-style-refinement-third-20261009/people-relations-after-en-320.png)
- [中文人物关系手机截图](../output/playwright/card-style-refinement-third-20261009/people-relations-mobile-zh-390.png)
- [长人物名手机截图](../output/playwright/card-style-refinement-third-20261009/people-long-name-en-320.png)
- [长地点名手机截图](../output/playwright/card-style-refinement-third-20261009/place-cave-mobile-en-320.png)
- [构建版中文地点截图](../output/playwright/card-style-refinement-third-20261009/place-wayne-desktop-zh-build.png)
- [10 张截图与范围观察清单](../output/playwright/card-style-refinement-third-20261009/manifest.json)
- [类型检查日志](../output/playwright/card-style-refinement-third-20261009/typecheck.log)、[构建日志](../output/playwright/card-style-refinement-third-20261009/build.log)、[内容检查日志](../output/playwright/card-style-refinement-third-20261009/content-governance.log)
- [本轮五个文件修改前备份](../output/card-refinement-third-backup-20261009/)

8080 Gemini 开发预览与 8081 构建预览继续保留，临时浏览器尺寸已恢复。当前保留的构建预览页为 `http://127.0.0.1:8081/semper-vigilans-archive/places/wayne-tower`。

本轮未提交、推送或发布。人物与地点详情已沿用收敛后的条目样式；后续继续处理其余长篇页面的层级、共享弹层焦点和手机导航，完成全部优化后再统一执行完整验证。
