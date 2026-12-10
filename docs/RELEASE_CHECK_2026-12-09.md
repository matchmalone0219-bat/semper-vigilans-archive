# 发布前完整检查（2026-12-09）

> 本文为修复前快照。后续修复及全部通过的最终结论见 [发布前修复与复测](RELEASE_FIXES_2026-12-09.md)。

结论：**检查未通过，当前不建议推送 main。** 本次已完整执行一次现有 `npm test`，不是抽测；全量为 348 项，通过 310 项、失败 38 项、取消 0、跳过 0，耗时 1480.384 秒（约 24 分 40 秒）。38 个失败计数包含 **26 个具体失败和 12 个父测试组的连带失败**，不代表 38 个独立功能缺陷。

基线：当前本地 `main`，HEAD `7a35224`，包含工作区中全部现有未提交修改及未跟踪的新源码和 GLB。未提交、推送或触发部署。本轮保留原有代码和素材，仅新增检查报告及更新状态记录。

## 安装与运行环境

- 本机 Node v24.19.0 / npm 11.17.0；原始全量测试在项目实际目录运行，测试文件串行执行（`--test-concurrency=1`）。
- 使用当前 `package.json`、`package-lock.json` 在独立临时目录执行 `npm ci --no-audit --no-fund`，退出码 0，安装 340 个包。现有安装中的非可选依赖版本也与锁文件一致。
- 另使用 CI 同系列的 Node v22.23.5 和干净安装依赖复核：lint、typecheck、GitHub Pages 构建通过；时间线单元测试仍为 2/4 失败。没有把 Node 22 的局部复核当作完整 CI 通过。
- 两种静态包在源码副本中构建，以避免与开发测试争写路由生成文件；源码核对一致（排除本地校准工具和自动生成的路由文件）。GitHub Pages 又在实际项目目录构建一次，日志见下。
- 补充 Node 22 浏览器复核出现加载等待超时后停止，未纳入完整测试统计。全量执行的一段时间还运行了成品冒烟检查，渲染、加载和采样类失败需要隔离复测；不能仅据本轮超时认定对应功能一定损坏。

## 类型检查

`npm run typecheck` 通过。干净依赖及 Node 22 复核也通过。

## 代码检查

`npm run lint` 通过，0 错误 / 0 警告；`git diff --check` 通过。

## 内容检查

`npm run content:check` 通过。

## 双语检查

`npm run i18n:check` 通过。

## 媒体检查

`npm run media:check` 通过，扫描 776 个文件，保留 66 条尺寸/文件体积提示。仓库媒体重复、孤立引用、MIME 和杂文件检查通过；未为消除提示而删改素材。

## 依赖安全审计

`npm audit --audit-level=high` **失败（退出码 1）**。当前安装与干净安装均为 12 个受影响依赖：2 critical、1 high、7 moderate、2 low。此数字是受影响包的数量，不是独立公告数量。

| 依赖 | 锁定版本 | 最高等级 |
| --- | --- | --- |
| better-auth | 1.6.30 | critical |
| cross-spawn | 7.0.6 | critical |
| vite | 8.2.1 | high |

现有 GitHub PR 与 main 部署工作流都执行此审计，它会直接阻断 CI。静态成品的实际攻击面需按代码使用情况判断，本报告不把依赖公告直接等同于网站已存在可利用入口。未自动升级依赖，也未使用 `--force`。可选修复计划 dry-run 长时间无结果后停止，不作为修复完成证据。

## 全量自动化测试

`npm test` **失败（退出码 1）**：348 项 / 310 通过 / 38 失败 / 0 跳过。完整日志保留，不以局部重跑覆盖原始结果。

已定位的关键原因：

1. **时间线真实关联回归。** `src/data/recap.ts:290` 将事件标题改为“割断高压电缆与点燃照明弹”，但 `src/lib/timeline-connections.ts:32` 仍用旧标题“割断高压电缆与点燃希望照明弹”作为映射键。生成逻辑（同文件第 55–56 行）退回 `era-4-event-5` 和空关联列表，原 `flood-rescue` 锚点消失，相关档案关联丢失。两条单元失败在 Node 24 和 Node 22 均复现；三个视口的时间线 UI 随后因找不到该事件而失败。
2. **旧搜索词未随文案更新。** `scripts/publish-smoke.mjs:149` 与 `scripts/search-ui.test.mjs:338` 仍搜索“希望的火种”；当前 `journal-nov-06` 标题已为“洪灾之后 · 告别复仇”（`src/lib/cases.ts:358`）。原搜索词没有结果，成品测试无法点击下一步。应更新测试输入并继续验证后续流程，不能恢复旧文案来迎合测试。
3. **关系筛选名称预期过期。** `scripts/exploration-feedback-ui.test.mjs:80` 等待“宿敌 (”按钮；前台实际使用中文翻译字典中的“敌对”（`src/lib/i18n/translations/zh.ts:207`）。“敌对 / 腐败”是关系图元信息的备用标签，并非此处实际显示的文字。该失败与选择最新人物本身是否正确应分别判断。
4. **布局、渲染与等待问题仍需隔离复核。** 短屏对比弹层控件边界、桌面全屏造型选择器、摩托返回比较页、驾驶舱加油热光增强和怠速镜头采样未通过；其他多项在 `goto` 的 `networkidle` / `load` 等待阶段超时。尚未将它们全部归类为产品缺陷或测试时序缺陷。

26 个具体失败如下，父测试组连带失败不重复列出：

| # | 测试位置 | 用例 | 首条错误 |
| --- | --- | --- | --- |
| 1 | `scripts/archive-exploration-ui.test.mjs:146:11` | comparison stays usable on a short 320px screen and dismisses on history navigation | AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: |
| 2 | `scripts/exploration-feedback-ui.test.mjs:58:11` | rapid person selection keeps the latest dossier and original relationship semantics | locator.click: Timeout 10000ms exceeded. |
| 3 | `scripts/filter-search-ui.test.mjs:109:13` | merch 1280px zh: query, maker and view survive history; reset keeps view and gallery | page.goto: Timeout 10000ms exceeded. |
| 4 | `scripts/gear-batmobile-heat-ui.test.mjs:92:14` | desktop | AssertionError [ERR_ASSERTION]: throttle raises pipe heat above idle |
| 5 | `scripts/gear-batmobile-heat-ui.test.mjs:92:14` | reduced motion | AssertionError [ERR_ASSERTION]: throttle raises pipe heat above idle |
| 6 | `scripts/gear-batmobile-motion-ui.test.mjs:57:14` | desktop motion | AssertionError [ERR_ASSERTION]: idle keeps a fine continuous rhythm |
| 7 | `scripts/gear-batmobile-motion-ui.test.mjs:57:14` | mobile motion | AssertionError [ERR_ASSERTION]: idle keeps a fine continuous rhythm |
| 8 | `scripts/gear-cave-scene-ui.test.mjs:14:15` | scene geometry and entry visibility at 1280 × 720 | AssertionError [ERR_ASSERTION]: selection fills the viewport |
| 9 | `scripts/gear-cave-scene-ui.test.mjs:14:15` | scene geometry and entry visibility at 1440 × 900 | AssertionError [ERR_ASSERTION]: selection fills the viewport |
| 10 | `scripts/gear-cave-scene-ui.test.mjs:14:15` | scene geometry and entry visibility at 390 × 844 | page.goto: Timeout 30000ms exceeded. |
| 11 | `scripts/gear-cave-scene-ui.test.mjs:14:15` | scene geometry and entry visibility at 320 × 568 | page.goto: Timeout 30000ms exceeded. |
| 12 | `scripts/gear-cave-scene-ui.test.mjs:121:13` | touch rotation, vertical scrolling and reduced motion | page.goto: Timeout 30000ms exceeded. |
| 13 | `scripts/gear-feedback-ui.test.mjs:203:13` | both motorcycle forms commit once, and missing animation events cannot strand a selection or dossier | locator.waitFor: Timeout 10000ms exceeded. |
| 14 | `scripts/gear-material-ui.test.mjs:21:13` | 1280px zh no-preference | page.goto: Timeout 30000ms exceeded. |
| 15 | `scripts/gotham-model-ui.test.mjs:11:1` | Downtown model preserves landmark navigation and degrades to the flat map | page.goto: Timeout 15000ms exceeded. |
| 16 | `scripts/navigation-ui.test.mjs:135:11` | chapter centering changes only the horizontal scroller and honors reduced motion | page.goto: Timeout 10000ms exceeded. |
| 17 | `scripts/rataalada-seizure.test.mjs:52:1` | final puzzle reveals seizure page; files remain accessible; restart resets progress | page.goto: Timeout 15000ms exceeded. |
| 18 | `scripts/reading-archive-ui.test.mjs:35:83` | 1280px zh: save, refresh, resume, delete, empty states and focus | page.goto: Timeout 10000ms exceeded. |
| 19 | `scripts/reading-archive-ui.test.mjs:35:83` | 390px zh: save, refresh, resume, delete, empty states and focus | page.goto: Timeout 10000ms exceeded. |
| 20 | `scripts/search-ui.test.mjs:283:11` | homepage featured interview links to its individual highlighted quote | page.waitForFunction: Timeout 12000ms exceeded. |
| 21 | `scripts/search-ui.test.mjs:332:11` | interview and case search results land on exact records and journals | locator.waitFor: Timeout 12000ms exceeded. |
| 22 | `scripts/timeline-connections.test.mjs:16:1` | every timeline event keeps its original chronology, words, source and stable unique anchor | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: |
| 23 | `scripts/timeline-connections.test.mjs:43:1` | timeline relations use existing bilingual dossiers and local imagery without guessing unpublished roles or equipment versions | TypeError: Cannot read properties of undefined (reading 'archives') |
| 24 | `scripts/timeline-ui.test.mjs:40:13` | 1280px zh: seven eras, original records, changing relations, keyboard, refresh and return | TypeError: Cannot read properties of undefined (reading 'eraIndex') |
| 25 | `scripts/timeline-ui.test.mjs:40:13` | 390px zh: seven eras, original records, changing relations, keyboard, refresh and return | TypeError: Cannot read properties of undefined (reading 'eraIndex') |
| 26 | `scripts/timeline-ui.test.mjs:40:13` | 320px en: seven eras, original records, changing relations, keyboard, refresh and return | TypeError: Cannot read properties of undefined (reading 'eraIndex') |

## GitHub Pages 构建与成品检查

`npm run build:github-pages` 构建通过，生成 56 个静态路由、53 个 sitemap URL。Node 22 与干净依赖复核通过。保留大于 500 kB 的 JS 分块提示，未调整素材精度或拆分现有功能来消除提示。

`npm run test:publish` **失败**：桌面中文路由元信息检查已通过，在上述旧日记搜索词处超时。该脚本在桌面失败即退出，不能宣称后续手机英文成品流程已通过。

## EdgeOne 构建与成品检查

`npm run build:edgeone` 在干净依赖副本中通过。

`npm run test:publish -- edgeone` **失败**：同样通过桌面中文路由元信息检查后，在 `scripts/publish-smoke.mjs:150` 等待旧搜索结果超时；后续手机英文流程未完成。

## 推送前需完成

1. 修复时间线映射，保留既有稳定锚点及关联资料。
2. 处理依赖审计的 high / critical 阻断项，验证升级兼容性。
3. 同步已更名的测试预期；隔离复查其余 UI、加载和渲染采样失败，按证据修复。
4. 同一最终代码版本再次完整通过现有发布门禁及两种成品冒烟测试，再决定推送。
5. 提交需包含当前新增 TSX、CSS、工具模块及两份引擎 GLB；仅提交已跟踪文件会遗漏新功能依赖。

## 本地证据

原始日志位于忽略目录 `output/release-check-20261209/`，仅在本机留存，不会随 Git 提交：

- `npm-test.log`、`npm-test-result.json`、`failures.txt`、`failure-index.json`：完整回归及逐项失败。
- `checks.json` 及 lint / typecheck / content / i18n / media / diff 日志：基础门禁。
- `audit.json`、`lock-audit.json`、`audit-summary.json`：当前安装与干净安装审计。
- `npm-ci.log`、`npm-ci-result.json`：干净安装。
- `build-github-pages.log`、`build-github-pages-local.log`、`publish-github-pages.log`：GitHub Pages 构建及原始成品失败。
- `clean-results.json`、`clean-build-edgeone.log`、`clean-publish-edgeone.log`：EdgeOne 检查。
- `node22-checks.json`、`node22-*.log`、`timeline-unit-recheck.log`：Node 22 基础门禁和时间线复核；`node22-ui-result.json` 明确记录补充浏览器复核未完成，不作为验收通过。
- `source-copy-check.json`、`git-readiness.json`：副本一致性与提交文件快照。
