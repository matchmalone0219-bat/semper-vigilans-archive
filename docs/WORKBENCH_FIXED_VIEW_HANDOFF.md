# 工作台交接 · 原生头罩与摊平胸腹甲（2026-10-17）

## 接手先看

> 10-17 晚：网页交互已改成“工签 + 检视台”，并接入统一外框，见 `BATCAVE_INTERACTION_HANDOFF_2026-10-17.md` 第 17 节。下文的模型与资产说明仍然有效。

当前已接入本地网页的是 **v08**。本轮完成了模型、渲染与局部交互检查；用户最后要求是“参考蝙蝠洞互动里战衣白模正面，把胸甲和战衣纹路走向摊平”。用户随后要求写交接，未再逐项评价 v08 外观；不要把技术检查通过写成外观已获用户确认。

- 网站唯一开发位置：`/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive`。
- 当前模型／脚本根目录：`/Users/dinghaowei/Downloads/batcavecn/workbench/analysis/v08`。
- 预览：[主工作台](http://127.0.0.1:8080/gear#workbench)；[日记阅读](http://127.0.0.1:8080/gear#journal)。服务状态需接手时检查，不照抄旧文档里“8080 未监听”的历史描述。
- 主工作台是单一固定视角。网页使用渲染图和 SVG 轮廓交互；原生 BLEND／GLB 是建模资产，当前网页不加载工作台 GLB。
- 不提交、推送、合并或部署。整体蝙蝠洞大更新仍在本地完善，完整检查留到整体收尾；发布授权需用户明确给出。执行规则先看网站根目录 `AGENTS.project.md`。

## 用户要求与被否定的做法

1. 用户要求参考真实照片修改模型，明确否定“把参考图切碎贴在模型上”。**不得恢复 v07 照片投射，不得用照片颜色／高度／法线／置换替代造型建模。** 普通材质和程序生成的皮革颗粒／磨损纹理可以保留。
2. 用户否定过耳朵与头罩的硬接、断口；耳根必须顺着主壳曲面过渡。v08 将前后壳与耳根焊成一个主要连通的网格，再加贴合表面的缝线。
3. 用户否定过碎片化、花瓣状的胸甲。最新基准是站内战衣白模正面：左右成组的宽胸甲、中央接缝、腹部连续向上收拢的折线，摊平到试验板；不能重新发明不对称碎片。
4. 本轮使用站内白模图与已有轮廓数据作形体参考，**没有读取或直接复用那张白模的原始三维网格**。新胸甲是重新建模的样件，不能写成“从原始角色模型直接拆出”。
5. “其他的都还行”指用户接受继续保留其余方向；不要借修改头罩／胸甲重做桌体、枪械、机车、人物或日记。已认可的 v06 夹具、线缆和桌面小件保留。
6. 用户之前已决定《哥谭项目》只从工作台实体日记进入。旧卷宗页卡片／导航不要恢复；旧收藏链接跳转兼容保留。

## 最终模型

- `model-specimens.py`：头罩前后壳与耳根焊接成连续几何。真实镂空眼孔、连续的面罩下缘、短鼻梁、浅弹痕和隆边、眼孔包边、额头弧形缝线、短缝针及鼻侧缝线均为几何细节。主壳一个主要连通分量，124440 顶点；独立缝线及眼缘是贴合主壳的几何件。
- `armor-site-front.py`：采用站内 `turntable-armor.webp` 首个正面和既有用户胸甲／徽记轮廓数据，建立浅曲率摊平胸腹甲。18 个实体／衬底网格形成左右对称胸甲、中央接缝、三层向上收拢的腹甲折线、侧肋片、底部插片和完整织物衬底。徽记处为浅安装底槽，不另复制人物佩带的胸前刀。肩部吊带与两道试块织带独立建模。
- `refine-props.py` 保留 v06 的枪械静态外形、夹具、插接线缆、排插、盘线、纸张和维修小件；用户后来明确其他部分可以，本轮仅重做头罩／胸腹甲。与 v06 比较，中央工作台、其他四项装备、日记、265 个已认可弹道区物件及主相机签名完全一致。
- 头罩／胸腹甲使用普通材质、程序生成的颗粒／磨损纹理；18 张内嵌材质图是原三屏及五套磨损贴图。用户参考照片和站内白模图仅在 `references/` 保存，不会载入场景成为贴图。
- 主工作台保持单一固定视角。五项装备各四张单件视图；弹道区依次为整体、头罩、胸腹甲及枪械近景。头罩／胸腹甲特写隐藏无关枪架以便检查样件，主图与整体图完整保留。

`workbench-grey-v08.blend` 为完整可编辑场景，`workbench-grey-v08.glb` 为 910 网格／563762 三角面；重新导入与原生边界差为零。21 张 WebP 共 551040 字节，六个索引遮罩和网站轮廓由同一主相机生成。主图 1600×1000、单件 1200×900。原生文件包括完整几何，网页继续采用渲染图交互。

## 验证与保护

- `revision-validation.json`：一体头罩、18 个胸腹样件网格、照片未加载为材质、其他已认可物件与固定相机保留。
- `glb-validation.json`：导出／导入面数和边界一致。
- `asset-verification.json`：21 张交付、站内文件与 HTTP 响应逐字节一致；六个轮廓一致；工作台样式保持。
- `web-verification.json`：1280px 中文、390px 中文和 320px 英文，五项装备真实轮廓点击、20 张近景、拖动／缩放／键盘、档案返回与焦点、目录和主图失败回退通过，无横向溢出或页面异常。保留既有 SiteChrome 导航 SSR 提示，未扩大处理。
- `journal-verification.json`：三视口实体日记点击、两篇中英原文、篇章切换、关闭焦点、旧链接跳转和旧卷宗页无日记入口通过。
- 另一任务同期修改了 `cases.ts`／英文案例文件的卷宗部分；本轮未写这些文件。按导出的 `BRUCE_JOURNALS` 与 `BRUCE_JOURNALS_EN` 比较，日记内容与本轮之前完全相同。
- 另一任务同期更新蝙蝠车 16 条来源。`install-web.py` 仅替换本轮 21 个工作台资源键，当前 122 条其他来源保持。局部合并前后快照在 `before-install/asset-merge-{input,output}.json`；不能以历史整表覆盖当前来源表。

`before/` 是本轮开始时的网页／媒体快照，`before-install/` 是合并时快照。v07 的照片投射方案已按用户要求弃用，没有安装到网页；v08 是当前使用版本。v05 的日记唯一入口和人物挂载分工保持。

没有保存网页截图，没有完整构建、提交、推送或发布。

## 关键文件与定位

以下网站文件都位于 `/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive` 下；模型文件位于上文 v08 根目录。

| 范围 | 文件 | 作用 |
| --- | --- | --- |
| 整体建模与相机 | `build-workbench.py` | 创建六组场景物件，调用细化脚本，导出原生文件并生成主图、遮罩和近景 |
| 头罩几何 | `model-specimens.py` | 镂空、曲面、耳根焊接、凹痕、包边与缝线；末尾调用胸甲脚本 |
| 摊平胸腹甲 | `armor-site-front.py` | 当前胸甲唯一造型来源；分片、折线与浅曲率均在这里修改 |
| 其余道具与环境 | `refine-props.py` | 接线、排插、盘线、夹具、枪械静态外形与维修小件 |
| 磨损纹理来源 | `../v06/make-wear-textures.py`、`textures/` | 当前 v08 直接保留生成好的纹理；不要引入参考照片贴图 |
| 打包与来源 | `package-workbench.py`、`delivery-provenance.json` | PNG → WebP、六个遮罩 → SVG 轮廓、模型来源摘要 |
| 局部安装 | `install-web.py` | 仅替换 21 个工作台资源键与对应媒体、轮廓 |
| 网页场景 | `src/components/gear-workbench.tsx`、`.css` | 固定主图、点选、单件查看、缩放、目录与键盘 |
| 网页数据 | `src/lib/gear-workbench-data.ts`、`gear-workbench-regions.json` | 工作台文案和同相机物件轮廓 |
| 日记界面 | `src/components/gotham-journal.tsx`、`.css` | 两篇切换、中英对照、关闭与焦点恢复 |
| 日记原文 | `src/lib/cases.ts`、`src/lib/i18n/cases-en.ts` | `BRUCE_JOURNALS`、`BRUCE_JOURNALS_EN`；不要复制第二份正文 |
| 场景与弹层集成 | `src/routes/gear.tsx` | 工作台、装备档案、日记与 URL 状态 |
| 旧入口兼容 | `src/routes/cases.tsx` | 旧日记锚点跳转；不再呈现日记卡片和章节导航 |
| 站内交付目录 | `public/media/gear-archive/workbench-model/` | 当前 21 张 WebP |
| 来源总表 | `docs/gear-assets.json` | 多任务共用，只局部合并本轮键 |

## 参考与交互约定

- 头罩原始照片：`/Users/dinghaowei/Desktop/187419fe05b26648a28cd1a9b68f4346.jpg`。
- 战衣试验照片：`/Users/dinghaowei/Desktop/995b505a1eb37b505139097f2362ef85.jpg`。
- **最新胸腹甲造型基准**：网站 `public/media/gear-archive/turntable-armor.webp` 的第一个正面；几何参考快照为 `references/site-turntable-armor.webp`。
- 原有用户胸甲／徽记轮廓：网站 `output/gear-chest-refinement-20261010/site-materials/paths.json`；本轮快照 `references/site-chest-paths.json`。
- 来源与用途：`references/source-map.json`。这些参考都不加载为模型贴图；原图不覆盖。
- 六组 ID：`compact-nunchucks`、`zip-tie-cuffs`、`lens-reader`、`ballistics-bench`、`batarang-launcher`、`gotham-journal`。
- 前五项装备各四张近景；第六项日记点击直接阅读，不先打开装备近景。日记有三篇：`journal-oct-31`、`journal-nov-01`、`journal-nov-06`。
- 弹道组四张图的含义已经调整：`0` 整体台、`1` 头罩与台钳、`2` 胸腹甲样件、`3` 静态枪械外形；不再把四张都解释为整台的四角度。
- 照明／信号棒、注射器、黏弹备弹、护臂短刺已从桌面移除，人物原有挂载入口保留；双节棍、双环束带保留为概念样品，不虚构随身袋位。历史核对见 `../v04/PLACEMENT_AUDIT.md`。
- 试验台和轨道的成人尺度保留：弹道台 0.98 × 2.44 m，胸甲试块 0.65 × 0.24 × 0.84 m，落地靶架约 2 m，蝙蝠镖轨道 2.38 m、承托台 2.66 m。均为复原工作尺寸，不写成电影道具测绘值。

## 接续步骤与易错点

1. 先展示当前 v08 主图和两张样件近景，按用户接下来的意见修改。胸甲继续以站内正面白模的折线和比例为基准；头罩按用户照片修曲率和结构，不恢复照片投射。
2. 后续实质建模建议复制到新版本目录，保留当前 v08 与验证记录；同步修改脚本中硬编码的版本号、导出名和相关引用。只做文档修改不需要重新渲染。
3. 当前主相机为正交：位置 `(3.5,-7.2,4.6)`，目标 `(0,0.20,0.94)`，`ortho_scale=6.25`。修改几何或相机后，主图和六个物件遮罩必须同批重新生成，不能沿用旧轮廓。
4. 建模检查可用 `WORKBENCH_SPECIMENS_ONLY=1`，它只生成主图和头罩／胸甲两张近景。**这个模式仍会输出 COMPLETE 标记，不能据此当作 21 张图已全部生成。** 应在新目录检查输出数量，避免旧渲染混入新交付。
5. 完整生成后确认 21 张 PNG、六张遮罩以及正常结束日志，再打包。Blender 可能在 Python 报错时仍返回退出码 0，不能只看退出码；原生导出发生在渲染之前，也不能以 BLEND 存在判断整轮成功。
6. `package-workbench.py` 会遍历渲染目录，必须保持准确的 21 张图。预览时的旧 PNG 不要混进新版本。正常交付不为日记额外生成四张装备图。
7. 安装前重新备份当前网站的工作台媒体、轮廓、相关文件及来源表。当前安装脚本有历史快照断言，后续版本应按新起点调整；不要跳过并发检查。
8. `docs/gear-assets.json`、`GEAR_ARCHIVE.md`、`src/routes/gear.tsx` 正由多任务共享。来源只替换工作台的 21 个键，其他条目逐条保留。来源总数会变，122 是本轮合并时的数量，不是永久校验常量。
9. 卷宗任务同期修改 `cases.ts` 与英文案例文件；判断日记是否保持，应比较两个日记导出数组，不对整个案例文件做旧快照覆盖或字节恢复。
10. 本轮没有运行完整六项构建／测试。只在后续有相关改动时再跑必要范围检查；全站收尾统一执行项目规定的六项检查。无新增功能改动时，不要为了交接重复渲染和完整测试。

## 复现命令

在 v08 根目录运行以下命令。建模脚本会导出／重写本版本的原生模型和渲染，实际修改前优先复制新版本。

```bash
cd /Users/dinghaowei/Downloads/batcavecn/workbench/analysis/v08

# 完整生成：原生场景、GLB、主图、六个遮罩与20张装备近景
/Users/dinghaowei/Downloads/Gemini/batmobile/tools/vol/Blender.app/Contents/MacOS/Blender -b -t 6 --python build-workbench.py

# 必要的几何与导出检查
/Users/dinghaowei/Downloads/Gemini/batmobile/tools/vol/Blender.app/Contents/MacOS/Blender -b --python verify-revision.py
/Users/dinghaowei/Downloads/Gemini/batmobile/tools/vol/Blender.app/Contents/MacOS/Blender -b --python check-export.py

# 完整渲染后打包；安装前按本轮起点检查并刷新备份
python3 package-workbench.py
python3 install-web.py

# 8080开发服务运行后检查；网页截图不保存
python3 verify-assets.py
node verify-web.mjs
node verify-journal.mjs
```

若 8080 未启动，在网站唯一开发目录运行 `npm run dev`；不要回到旧网站副本启动另一个版本。Blender 当前为只读挂载，用户此前要求保留安装／挂载以便后续使用，不主动卸载。

## 版本与历史范围

| 版本 | 作用 | 接手处理 |
| --- | --- | --- |
| v03 | 成人尺度试验台、长轨道和试块比例 | 保留尺寸，不恢复早期过小装置 |
| v04 | 随身装备与桌面分工 | 沿用挂载核对，不把已移除工具放回桌面 |
| v05 | 实体日记和唯一阅读入口 | 保持；旧卡片移除见 `../v05/sole-entry/verification.json` |
| v06 | 枪械／夹具外形、线缆和维修小件 | 已纳入 v08，用户说其他部分可保留 |
| v07 | 照片投射与碎片胸甲试验 | 用户已否定，未接入网页，禁止恢复 |
| v08 | 原生头罩与按站内正面白模重建的摊平胸腹甲 | 当前本地预览版本，外观等待用户继续反馈 |

机车、蝙蝠车及战衣分层是并行模块，不以本文替代其交接。流浪者机车见网站 `docs/DRIFTER_BIKE_WEB_HANDOFF_2026-10-16.md`，两台机车材质见 `docs/MOTORCYCLE_MATERIALS_2026-10-17.md`；蝙蝠洞全局原型和分层任务见 `docs/BATCAVE_INTERACTION_HANDOFF_2026-10-17.md`。这些旧文档中与本轮冲突的工作台、日记、截图和来源状态，以本文及当前 `AGENTS.project.md` 为准；其他模块以各自最新交接为准。
