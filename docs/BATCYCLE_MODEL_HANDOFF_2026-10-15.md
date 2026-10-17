# 蝙蝠机车建模与网页样板交接

更新日期：2026-10-16（Asia/Shanghai）  
本文为当前交接入口，更新并替代本文件此前简版。范围以蝙蝠机车为主；既有蝙蝠车仅列关联入口，不重述其旧装配状态。


## 接续验收完成（2026-10-16）

原任务 `01a13407-0179-7142-a36e-13297e64f1a2` 中断后，在本次聊天接续完成原车把、连续座垫和油箱拼缝修复版的网页核查。内置浏览器控制返回 transport closed，改用 Playwright CLI 在现有 8080 预览上完成；这不表示 Codex 断连问题已修复。

- 16 张交付 WebP 与 Gemini 网站文件、当前 HTTP 返回逐字节相同；16 条来源记录唯一且与交付来源表一致，机车及身体原 STL 的 SHA-256 均匹配。
- 浏览器逐一解码八视角的灰模及材质图片，全部为 1600px 宽；下一视角完整循环、水平拖动、缩放、复位、方向键与 Home 检查通过。复位回到左前方及 1 倍缩放，保留当前材质模式。
- 档案及图片对照打开/关闭后保留视角、缩放、材质；档案关闭后焦点返回触发按钮。1280px、390px、320px 中文页面无横向溢出，结束停在中文左前方材质视图、1 倍缩放。
- `node --test scripts/gear-archive.test.mjs scripts/gear-feedback-ui.test.mjs`：15 项通过。机车组件、数据及装备路由的定向 TypeScript 检查通过；`check-viewer-types.mjs` 应从 Gemini 网站目录运行，以正确解析 Vite 环境类型。
- 仍可见此前已记录的 SiteChrome 导航 SSR 属性不匹配提示（`data-selected/className`）；本次未扩大范围修改导航。几何和 GLB 检查沿用既有记录，本次没有重跑模型流水线。
- 本次只补交接与检查记录，没有修改模型、图片或网站源码，没有保存网页截图、构建、提交、推送或发布。模型外形仍待用户确认。

本轮记录：`/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/takeover-20261016/verification.json`；图片哈希与 HTTP 核对：`takeover-assets-verification-20261016.json`。本次改前的两份交接资料备份在 `takeover-20261016/before/`。

## 本次追加：原车把回装与油箱竖缝修复（2026-10-16）

用户发现车把在骑手身体 STL 内，要求加入；另指出油箱侧面明显竖向分割线。本次已替换六个旧程序化车把对象，并修复油箱拼缝。网页仍是本地样板，未获用户外形验收。

- **车把原件**：`/Users/dinghaowei/Downloads/Knight Models - 26-07_bw/Unsupported/Batman_The_Batman_On_Bike_Body_Unsupported.stl`，947,604 个三角面；SHA-256 `492af2b318466968cdde5c5423c5b6df992750f92a968853882d98b491bcb3e1`。原拉杆、控制座/套环、外侧端部保留 51,609 个面、26,699 个源顶点；共享刚性装配，三个奇异值均为 1，不单独缩放左右件。腰部接合面和左右端部轴线用于装配；腰部面心采样距中位数约 0.058、95% 约 0.263 原模型单位，是微缩件配准依据，不是电影道具尺寸认证。
- **车把补建边界**：原件与手掌融合；遮住的握把、手部接触留下的小面缺口、短内侧连接另外补回。原可见车把表面并未重塑。源车把仍有微小开边，当前用于网页外观样板，不是已完成封闭修复的打印件。记录见 `body-source-inventory.json`、`body-assembly.json`、`body-handlebars-extraction.json` 与 `handlebars-20261015/validation.json`。
- **油箱根因与修复**：竖缝主要位于左侧镜像补回区域的 Y=-3 接合带，旧局部平滑把相邻面向两边拉开。仅焊接或局部布尔补片仍有折痕，均未接入网页。最终将原油箱表面与既有后肩重建成同一个连续壳体，体素间距 0.05 原模型单位，再平顺旧拼接带；车头、仪表及原油箱盖高于 Z=22.5 的部分保留在原车体。详见 `tank_continuity.py` 与 `tank-continuity-20261015/`。
- **检查边界**：连续油箱边界边/非流形边均为 0；跨旧拼缝 305 次射线采样无漏点。275 个原可见侧面射线对照，X 方向最大差约 0.00835、95% 约 0.00345 原模型单位；这不是全曲面 Hausdorff 误差。修补区外 417,690 个原车体顶点未移位；座垫和车把等其余对象逐点一致；前后轮原顶点检查仍为 0 位移。
- 已重新输出全部 16 张图片、独立 GLB，并按原 asset 键刷新 Gemini 开发副本的 16 条来源记录，新增身体 STL 来源。其他来源记录保持不变；HTTP 与站内图片均逐字节匹配。
- 当前主流程：原件准备后，`render-reference-bike.py` 调用 `source_handlebars.py`；`polish-joins.py` 在旧平滑之后调用 `tank_continuity.py`，防止重跑后再次出现竖缝。现成场景改动后的重渲染用 `render-current-bike.py`，再运行 `finalize-model.py`、相关验证、`package-bike.py` 和 `refresh-bike-media.py`。
- `repair-seat-continuity.py`、`repair-source-handlebars.py` 都从各自改前快照重放，不能直接作为最终更新入口，否则会丢失后续车把或油箱修复。油箱当前重放入口 `repair-tank-continuity.py` 使用的改前场景已含新座垫及原车把。

## 本次追加：座垫连续性修正

用户指出前段座垫像凸出来的一块板，应与后段接成一体。本轮删除旧独立前段补片，并替换原后段坐垫上部，重建从油箱尾端到车尾的单一连续座垫；统一前后宽度与肋纹，边缘收回到原座垫范围，底部嵌入座垫底座，消除悬空。此修改仍待用户视觉确认，不代表已验收。

- 几何检查：座垫只有 1 个连通分量，边界边与非流形边均为 0；45 个底座接触采样通过，底部嵌入约 0.04 原模型单位。
- 座垫替换体以外核对 420,577 个原车体顶点，最大位移为 0；前后轮原顶点检查仍为 0 位移。
- 已更新完整精度场景、轻量 GLB、八视角的全部 16 张网页图片及原有来源条目；未改网页交互源代码。
- 复现使用 `seat_continuity.py`（已接入主模型脚本）；本轮修复脚本为 `repair-seat-continuity.py`，验证脚本为 `validate-seat-continuity.py`，记录在模型目录 `seat-continuity-20261015/`。`before/` 保留本次改前模型、图像、来源表与交接文档。

## 1. 接手先读：当前状态与最新反馈

**当前成果是已接入本地网页的纯摩托样板，形态仍待用户确认；不能把测试通过写成用户已验收。**

用户明确选择：“纯摩托：分离骑手，并补齐遮住的车体区域”。之后指出试修“修变形了”，要求“找设定图来补上”。已退回原始网格，纠正公共打印姿态，参考设计师设定补建；早期方块补片版本已弃用。

用户在座垫反馈前询问：“你改了后轮大小了？”上一轮答复是：当前版本未单独缩放后轮，完整精度模型中检查的后轮原顶点位置一致。**这句话是尺寸核对结论，不代表用户接受目前的视觉比例，也不构成缩小后轮的指令。**

接手后如继续处理外形，应先用同一相机、同一姿态对比原件与修补件，再结合设定图定位差异。不要为了回应“看着大”自行调整轮径、轮宽、轴距、车身长宽或整体俯仰；需要改变原件比例时，应先明确具体偏差及依据。

本轮没有提交、推送、合并、构建或发布。只保留本地开发成果。

## 2. 唯一开发副本与预览入口

| 用途 | 位置 |
| --- | --- |
| 唯一网站开发目录 | `/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive` |
| 当前摩托样板 | [本地蝙蝠机车预览](http://127.0.0.1:8080/gear#batcycle-look) |
| 蝙蝠洞全景 | [本地蝙蝠洞](http://127.0.0.1:8080/gear#batcave) |
| 模型处理目录 | `/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis` |
| 本交接文档 | `/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/docs/BATCYCLE_MODEL_HANDOFF_2026-10-15.md` |

`/Users/dinghaowei/Downloads/batcavecn/semper-vigilans-archive` 是旧网站副本，不继续开发，也不要向 Gemini 反向覆盖。`batcavecn/batcycle/analysis` 用于模型处理，和“唯一网站开发副本”是不同用途。

开始修改前阅读网站目录中的 `AGENTS.project.md`、`CONTENT_GUIDE.md`，以及 [装备页交互档案](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/docs/GEAR_ARCHIVE.md)。仓库已有许多其他模块的未提交改动；只改本次目标文件，不做全局还原或批量格式化。

## 3. 原始 STL 与比例基准

原件完整路径：

`/Users/dinghaowei/Downloads/Knight Models - 26-07_bw/Unsupported/Batman_The_Batman_On_Bike_Bike_Unsupported.stl`

- 文件大小：49,569,184 字节；991,382 个三角面。
- SHA-256：`c3e55c0f40300791b01884638d097b8139e30ae84fd5d3858f610f9a59393fda`。
- 原文件保持不变；详细清单：[inventory.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/inventory.json)。
- 原件将摩托与部分骑手腰部、一侧腿靴融合在同一主网格内，不能按对象名称直接删除骑手。
- 原件没有可直接用于网页的原始贴图。现有材质是预览重建，不能标成电影道具原贴图。
- 原件是微缩雕塑，本文测量均按“原模型单位”记录，没有把它转换成实车毫米规格。

### 后轮问题的核对口径

[validation.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/validation.json) 中保存了最终完整精度场景的核对结果：

| 检查区域 | 检查原顶点数 | 原顶点到最终网格的最大最近点距离 |
| --- | ---: | ---: |
| 前轮区域 | 92,844 | 0 |
| 后轮区域 | 60,611 | 0 |

原始网格到摆正场景的仿射拟合三个奇异值约为 `1.00000000048 / 0.99999999970 / 0.99999999944`，最大残差约 `0.00000134` 原模型单位，支持公共刚性变换、未作非等比缩放的结论。

检查口径是**原顶点到完整精度场景的最近点距离**，不是双向拓扑完全一致检查；也不是逐点证明轻量 GLB 与原 STL 相同。GLB 做过减面，不能把上述数字引用成“GLB 所有原顶点完整保留”或“整车所有区域都没有改动”。

目前没有把可复核的前后轮直径比写为定值。若用户继续关注后轮观感，应补同相机叠图与轮胎外轮廓/轮宽测量，避免用不同视角截图直接推断尺寸变化。

## 4. 设定图来源与用途

设计师 Ash Thorp 的一手作品页：

- [THE BATMAN · ALT Creative](https://www.altcinc.com/work/batman)
- [THE BATMAN — BATCYCLE + DRIFTER BIKE · ArtStation](https://ashthorp.artstation.com/projects/xYNarX)

注意作品页同时有 Batcycle 和 Drifter Bike；本轮补建使用 Batcycle 系列，不混用流浪者摩托设计。

| 对照内容 | 本地参考文件 |
| --- | --- |
| 侧面轮廓、油箱与座垫高差 | [047-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_005_2022-03-06_14.04.54.jpg](/Users/dinghaowei/Downloads/batcavecn/reference-materials/the-batman-equipment-supplement-20261007/images/vehicles/047-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_005_2022-03-06_14.04.54.jpg) |
| 油箱曲面与外露车架 | [051-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_012_2022-03-06_14.09.44.jpg](/Users/dinghaowei/Downloads/batcavecn/reference-materials/the-batman-equipment-supplement-20261007/images/vehicles/051-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_012_2022-03-06_14.09.44.jpg) |
| 座垫收尾和后部结构 | [045-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_003_2022-03-06_14.04.05.jpg](/Users/dinghaowei/Downloads/batcavecn/reference-materials/the-batman-equipment-supplement-20261007/images/vehicles/045-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_003_2022-03-06_14.04.05.jpg) |
| 另一侧结构 | [052-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_013_2022-03-06_14.10.04.jpg](/Users/dinghaowei/Downloads/batcavecn/reference-materials/the-batman-equipment-supplement-20261007/images/vehicles/052-BATMAN_GRADE_AT_001_BATCYCLE_AT_001_013_2022-03-06_14.10.04.jpg) |

参考图哈希与用途完整记录：[repair-reference-map.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/references/repair-reference-map.json)；总览：[设定图联系表](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/references/official-concept-contact.jpg)。

图中主要依据：独立圆润油箱、薄而收窄的座垫、座下外露三角管架、分离式车把和发动机下护板。不要再用厚方板填满座下空间，也不要把底护板直接当成打印插接块删掉。

## 5. 已实施的模型修改

先由原轮毂共面法线恢复整车姿态。此前只纠正前后倾斜，漏掉打印侧倾，导致切割和补件对不齐；新版本增加完整公共姿态校正，记录在 [upright-pose.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/upright-pose.json)。该步骤整体旋转/位移，比例为 1。

随后分离融合的腰部及腿靴，按以下范围修补：

| 区域 | 当前做法 |
| --- | --- |
| 骑手遮挡的左侧机械与车架 | 用原件完好另一侧的局部结构镜像接回，不是直接从照片得到的精确机械复原 |
| 油箱连续壳体 | 原油箱表面与后肩统一为连续壳体，消除左侧竖缝；保留车头、仪表和原油箱盖上部，形状采样差见本次追加记录 |
| 整块座垫 | 删除旧独立前补片及原后段座垫上部，前后重建成连续闭合曲面，统一宽度、肋纹并贴合底座 |
| 车把、握把与拉杆 | 从骑手身体 STL 提取原控制座、拉杆及外侧端部，刚性装配；手掌遮挡的握把等局部另行补齐 |
| 前后轮 | 保留原件尺寸；切割体中显式保护后轮区域 |
| 车头、车尾、底护板 | 保留原主体；不把底护板再作为无依据的打印块删除 |
| 拼接边界 | 旧机械接合保留受限平滑；油箱改为连续壳体，避免旧平滑再次拉开竖缝，轮胎不动 |

遮挡区采用另一侧结构是**实现选择**；补建区仍需用户按视觉效果判断。不能把它写成已经证实的左右完全对称机械结构，也不能将整车都称为未修改原件。

早期切割/方块补片模型已移入 [rejected-block-patches](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/rejected-block-patches)，包括旧 `batcycle.glb`、`batcycle-pure-bike.blend`。这些不是当前交付，不要因文件名短就重新接入网页。

## 6. 当前交付文件

| 文件 | 用途 | 大小 |
| --- | --- | ---: |
| [batcycle-reference-repair.blend](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/batcycle-reference-repair.blend) | 最终完整精度可编辑场景 | 86,643,002 字节 |
| [batcycle-reference-repair.glb](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/batcycle-reference-repair.glb) | 独立轻量预览模型 | 4,226,452 字节 |
| [delivery/](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/delivery) | 八视角 × 灰模/材质，共 16 张 WebP | 2,313,962 字节 |
| [renders/](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/renders) | 渲染 PNG，用于重新压缩 | 1600×1000 |
| [delivery-provenance.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/delivery-provenance.json) | 16 张图片来源及修补说明 | 元数据 |
| [before-web/](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/before-web) | 首次接入前的装备路由与来源表 | 对照备份 |

轻量 GLB：184,848 三角面、13 个网格，重新导入通过；与完整精度场景整体边界最大差约 0.00655 原模型单位。详细结果：[glb-validation.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/glb-validation.json)。

交接时模型文件 SHA-256：

- `batcycle-reference-repair.blend`：`32de164351f398edeeff522d1f3fbcbcff13c1c11a96bc9c616ead5f331b9f28`
- `batcycle-reference-repair.glb`：`49e9ce7426db6b73d9b87a54828250f4936b8cb0043cabe0acbd38881654d3b0`

网页灰模八图 1,138,362 字节，材质八图 1,175,600 字节。合计约 2.31 MB，是两套全部图片之和；打开页面不会一次下载全部图。GLB 约 4.23 MB，仅作独立预览，当前网页不加载 GLB 或原始 STL。

## 7. 网站接入与交互

网站根目录统一为 `/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive`。

| 文件/目录 | 本轮作用 |
| --- | --- |
| `src/components/gear-batcycle-turntable.tsx` | 新摩托固定视角预览组件 |
| `src/lib/gear-batcycle-data.ts` | 八视角、双语按钮及来源标签 |
| `src/routes/gear.tsx` | Batcycle 分支、档案返回锚点和焦点处理 |
| `public/media/gear-archive/batcycle-model/` | 16 张站内 WebP |
| `docs/gear-assets.json` | 追加 16 条模型渲染来源，旧条目保持不变 |
| `src/components/gear-batmobile.css` | 复用已有样式，本轮没有改写该样式文件 |

八个视角为正面、左前、左侧、左后、背面、右后、右侧、右前。**这是八个离散固定视角切换，不是浏览器实时自由三维旋转。**

交互包括水平拖动、左右按钮、方向键切换；Home/复位回默认左前方及 1 倍缩放；支持 1～1.8 倍缩放和灰模/材质切换。左右相邻视角预加载。档案返回 `#batcycle-look`，保留角度、缩放、材质及触发按钮焦点；图片对照返回也保留角度与缩放。

原机车档案和更换车型入口继续使用。图片加载失败时设计为回退既有 Ash Thorp 设计图并更换来源标签。融合网格尚未拆成可靠部件，本轮未加入部位点击，也未制作摩托驾驶位；此前“驾驶位第一视角”讨论属于蝙蝠车，不能自动扩展为摩托新需求。

## 8. 验证记录与边界

本轮已经完成：

- 原 STL 哈希核对、公共变换尺度检查、完整精度模型前后轮区域顶点核对。
- GLB 导出网格退化面清理、三角化以及重新导入检查。
- `node --test scripts/gear-archive.test.mjs scripts/gear-feedback-ui.test.mjs`：15 项通过，0 失败。
- 新组件、数据和装备路由三个文件的定向 TypeScript 检查通过；脚本：[check-viewer-types.mjs](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/check-viewer-types.mjs)。
- 浏览器实测八视角循环、水平拖动、缩放、材质切换、Home/方向键、档案状态/焦点恢复、更换车型取消、图片对照开合。
- 320px 英文、390px 中文和 1280px 桌面无横向溢出；结束时恢复默认窗口和中文。
- 16 张站内图片与模型交付文件逐字节一致，原素材来源条目保持不变。

记录入口：[validation.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/validation.json)、[web-verification.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/web-verification.json)、[export-cleanup.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/export-cleanup.json)、[glb-validation.json](/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis/glb-validation.json)。

这些检查不等于外形验收，也不等于全站验证。图片失败回退分支未做主动断图测试。浏览器日志另出现 SiteChrome 导航 `data-selected/className` 的 SSR 属性不匹配提示，堆栈不在新增机车组件；本轮没有扩大范围修复导航。

按用户项目规则，不保存网页截图；完整类型检查、全套测试、内容/双语/媒体检查和构建留待蝙蝠洞大更新收尾统一进行，不要每次局部调整重复全跑。发布须另有用户明确授权，尤其不要推送会自动部署的主分支。

## 9. 后续修改与复现流程

优先级首先是回应形态反馈，而非增加新交互：

1. 阅读本文、原件和四张设定参考，打开当前本地样板。
2. 若继续核查后轮，固定相机/取景和共同刚性姿态，制作原件与修补件的对照，分别量外轮廓、轮宽和轴距；将保留区与补建区区分清楚。
3. 确认是几何、姿态、材质边界还是取景带来的观感差异，再做有依据的局部修改。不要自行把原轮放大或缩小。
4. 仅重新生成受影响输出；几何或材质变化涉及各角度时，更新整套对应渲染，避免混用新旧视角图。
5. 图片替换后，按 `asset` 键更新来源表中**已有**的 16 条记录，不追加同名重复条目；保留其他模块数据与用户改动。
6. 做相关范围检查，更新本文和 `docs/GEAR_ARCHIVE.md`，保留本地预览，不自行发布。

原车把准备顺序：`inspect-body-source.py` → `segment-joints.py` → `align-body-bars.py` → `extract-body-handlebars.py`。已有 `body-handlebars.npz` 可直接复用；不使用较早的自由配准试验 `align-body-joint.py`。

模型脚本顺序，均位于 `/Users/dinghaowei/Downloads/batcavecn/batcycle/analysis`：

| 顺序 | 脚本 | 输出/用途 |
| --- | --- | --- |
| 1 | `align-bike.py` | 读取保留的 `oriented.npz`，生成 `upright.npz`、公共姿态记录 |
| 2 | `render-reference-bike.py`（Blender） | 从源索引网格执行骑手分离和补建，保存 `batcycle-reference-base.blend` |
| 3 | `polish-joins.py`（Blender） | 从 base 做接缝修整，再调用 `tank_continuity.py` 生成连续油箱，输出最终渲染 |
| 4 | `finalize-model.py`（Blender） | 清理导出网格，保存完整精度 repair 场景；减面/三角化导出独立 GLB |
| 5 | `validate-bike.py`、`check-glb.py`（Blender） | 顶点/尺度及轻量模型重新导入检查 |
| 6 | `package-bike.py` | PNG 转 WebP，并生成大小统计和来源记录 |

`original-indexed.npz`、`oriented.npz`、`upright.npz` 是当前流程的基准数据；不要把已弃用的 `prepare-pure-bike.py` / `render-bike.py` 当成现行流程。其余未列入流程的试修脚本和诊断图也不能仅凭修改时间判断为最终版本。

`install-bike.py` 是**首次安装脚本**，已执行过。它断言尚未导入新组件并追加来源表，不可作为后续刷新脚本重跑。

使用的 Blender 为 4.5.14 LTS。用户已预先挂载，本轮直接复用：

`/Users/dinghaowei/Downloads/batcavecn/batmobile/tools/vol/Blender.app/Contents/MacOS/Blender`

此前 `/private/tmp/batmobile-blender-4.5.14-complete.dmg` 已不存在，不再依赖旧临时路径。用户预先挂载的工具保持原样，不自动卸载。

Python 分析依赖 NumPy/SciPy，图片压缩依赖 Pillow；不需要为了查看现有样板重跑模型流水线。

## 10. 关联蝙蝠车任务

本轮没有改写蝙蝠车模型、部位分区、驾驶位或其材质文件。其后续工作先看 [装备页交互档案](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/docs/GEAR_ARCHIVE.md) 中现有最新条目，再参考 [原蝙蝠车交接](/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive/docs/BATMOBILE_STL_INTERACTION_HANDOFF_2026-10-12.md)。较早交接不能覆盖后续已确认的装配修正。

用户此前关于蝙蝠车“前低后高、保留前后轮拱间隙、后轮恢复原尺寸”的要求属于该车型；接手时不要与本轮摩托的轮胎尺寸核对混为同一份模型结论。
