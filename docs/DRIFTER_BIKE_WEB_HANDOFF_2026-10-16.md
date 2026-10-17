# 流浪者摩托模型网页接入 · 2026-10-16

当前模型与网页已更新为用户参考修正 v05，见 [当前交接](DRIFTER_BIKE_REFINEMENT_2026-10-16.md)。下文 v04 接入记录保留为历史，不得用旧图覆盖现行版本。

## 当前入口

- 唯一本地开发副本：`/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive`。
- 本地预览：http://127.0.0.1:8080/gear#drifter-bike-look
- 当前模型：`/Users/dinghaowei/Downloads/batcavecn/drifter-bike/analysis/front-v04/drifter-cb750-detail-v04.blend`。
- 模型及接入资料：`/Users/dinghaowei/Downloads/batcavecn/drifter-bike/analysis/front-v04/README.md` 和其 `web/` 子目录。

## 接入内容

从 v04 模型输出八固定视角透明灰模 WebP，1600×1000，共 547,676 字节；正面、左前、左侧、左后、背面、右后、右侧、右前，默认左前。保持当前发动机、胎纹、交叉辐条、车架、新灯壳和端把镜几何，渲染时只隐藏摄影棚地面、设置透明背景并调整相机，未另存或修改模型源文件。

沿用现有机车组件，增加 `motorcycle` 参数。流浪者分支使用自己的素材、标题和参考图，蝙蝠机车保留双材质切换；流浪者当前仅展示已完成的灰模。共用拖动、左右箭头／键盘、Home／复位、1–1.8 倍缩放、图片对照和档案入口。档案返回恢复 `#drifter-bike-look`，保留视角、缩放和触发按钮焦点。切换车型时重置对应组件状态。图片加载失败会切回原有流浪者设定图和参考标签。

这是八个离散固定视角切换，不是实时自由三维旋转。网页不下载 42 MB GLB。原机车档案正文、三张附件和选择卡未改写，也没有添加部位点击或驾驶位。

## 修改范围

- `src/components/gear-batcycle-turntable.tsx`：复用现有机车展示并按车型选择媒体和标签。
- `src/lib/gear-batcycle-data.ts`：新增流浪者媒体清单及中英文标签。
- `src/routes/gear.tsx`：流浪者模型分支、档案返回锚点和返回文案。
- `public/media/gear-archive/drifter-bike-model/`：八张新视角图。
- `docs/gear-assets.json`：新增八条 `derived-model-render` / `extended` 记录，105 条既有记录逐项保持不变。
- `docs/GEAR_ARCHIVE.md`：补充接入记录。

样式沿用现有机车组件，没有改写 CSS。接入前五份目标文件备份及哈希保存在模型 `web/before/`、`before-hashes.json`。网站本来就有大量未提交修改，未重置、覆盖或清理其他修改。

## 验证结果

- 三个变更源码文件定向 TypeScript 检查无诊断；装备数据专项 9 项通过。
- 独立浏览器 1280px 中文、390px 中文、320px 英文：八张图均加载，拖动、方向键、Home、缩放通过，档案和图片对照开合保留状态，档案恢复按钮焦点；页面无横向溢出及未捕获运行异常。
- 主动中断模型图请求后，原设定参考图正常回退。
- 既有蝙蝠机车材质切换回归通过。
- 八张源文件、网站文件和 HTTP 返回逐字节一致；来源键唯一。
- 桌面／手机页面观感已查看；未保存截图文件。浏览器中的两张瞬时截图只用于查看，没有产物归档。
- 既有 SiteChrome 导航 SSR 属性不匹配提示仍出现，位置不在机车组件；本轮未扩大修改。详见 `web/web-verification.json` 的原始浏览器记录。

没有运行完整类型检查、全套测试或构建；按项目约定，留待整体更新收尾。未提交、推送、合并或发布。

## 继续修改

`web/render-web.py` 从当前 v04 模型生成八视角 PNG，渲染记录在 `web/render-provenance.json`；交付 WebP 及来源记录在 `web/delivery/`、`delivery-provenance.json`。源文件哈希会绑定到来源表。更新模型后整套重渲，避免新旧视角混用；按 asset 键更新已有八条来源记录，不追加同名项。

`web/verify-web.mjs` 是本轮接入检查，连接现有本地 8080 服务，不启动或停止其他服务，也不保存截图；完整结果保存在 `web/web-verification.json`。`web/asset-verification.json` 保存字节与来源检查。较早的 v01/v02/v03 仅作历史版本。
