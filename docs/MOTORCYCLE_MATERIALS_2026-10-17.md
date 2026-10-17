# 两台摩托分色与材质细化 · 2026-10-17

> 后续更新：流浪者坐垫已修正厚度、圆角与车架／尾环贴合，材质和灰模均刷新。最新模型及验证见 [坐垫 v06 交接](DRIFTER_SEAT_V06_2026-10-17.md)，下文保留为前一轮材质基准记录。

## 当前成果与入口

本轮只处理分色、表面材质、摄影灯光及网页材质切换。蝙蝠机车与流浪者模型几何、轮胎尺寸、轴距、已有脚踏和链条均保持。

- 蝙蝠机车可编辑材质场景：`/Users/dinghaowei/Downloads/batcavecn/motorcycle-materials/20261017/batcycle/batcycle-refined-materials.blend`。
- 流浪者可编辑材质场景：`/Users/dinghaowei/Downloads/batcavecn/motorcycle-materials/20261017/drifter/drifter-refined-materials.blend`。
- 本地网页：http://127.0.0.1:8080/gear#batcycle-look 与 http://127.0.0.1:8080/gear#drifter-bike-look 。
- `material-comparison.jpg` 为改前／当前整车对照；`material-details.jpg` 为四组材质近景。

原几何基准仍是 `batcycle/analysis/batcycle-reference-repair.blend` 与 `drifter-bike/analysis/refinement-v05/drifter-cb750-detail-v05.blend`。两份文件均未覆盖；后续修改外形时须把本轮材质移植到新基准，或在当前材质场景上编辑后另存，不能直接重放旧生成器覆盖材质。原独立 GLB 未重新导出，网页继续使用固定视角图片，不加载 GLB；程序化纤维与微表面保留在 Blender 中。

## 参考与材质处理

来源文件、哈希、用途见 `references/source-map.json`。使用 Hot Toys / Sideshow 厂商公布的三张蝙蝠机车模型照片、现有 Ash Thorp 参考、流浪者拍摄照、用户提供的外形参考和玩具原始评测照。厂商照片是收藏模型原型展示，不标成电影道具实拍。明显的红蓝环境补光没有直接转成车漆颜色。IMCDb 新下载的蝙蝠机车帧返回 403，未作为已取得图片使用。

- 蝙蝠机车：缎面炭黑涂装、深色机械铸件、金属制动面、磨砂钢和热变色尾排、独立橡胶轮胎及握把、深色座垫和暖色灯面。
- 原主体是融合雕塑网格。轮胎／轮毂／制动面／灯面采用局部材质面分区；机械主体采用有羽化的空间材质区域，替换初次试渲染里横切管件的硬面色斑。不是按整车高度统一渐变，也没有改变网格。
- 流浪者：旧黑漆有克制的斑驳磨耗；发动机铸件深色，散热片外边缘和紧固件是较亮金属；轮圈、辐条、前叉、制动盘的粗糙度与反射分别处理；座垫用暖调细纹皮革；握把、防尘套和轮胎是不同橡胶响应。
- 四条隔热布保留原来的扁平螺旋搭接几何，补哑光纤维法线与灰褐色。滤头褶皱、卡箍、油润链条、镜片和尾灯各自分色。参数是照片重建选值，未当作实物材质测量。
- 中性布光下调整高光和曝光，避免缎面黑被冲成浅灰。全部灰模图片原样保留，不用新灯光覆盖灰模。

## 网页修改

唯一开发副本仍是 `/Users/dinghaowei/Downloads/Gemini/semper-vigilans-archive`。

- `src/components/gear-batcycle-turntable.tsx`：两车型统一支持材质／灰模，默认材质版；按钮动态显示“灰模对照／材质预览”，手机控件可换行且保留文字宽度。
- `src/lib/gear-batcycle-data.ts`：新增流浪者八张 color 资源和中英文对照文案。
- `public/media/gear-archive/batcycle-model/`：原位更新八张 color WebP。
- `public/media/gear-archive/drifter-bike-model/`：新增八张 color WebP。
- `docs/gear-assets.json`：更新八条蝙蝠机车材质来源，新增八条流浪者材质来源。灰模来源保持。其他任务同期更新了蝙蝠车和工作台的 37 条元数据，保持当前内容，没有按本轮旧快照回滚。

两台车材质图总计 1,039,798 字节（蝙蝠机车 343,764，流浪者 696,034）；16 张灰模图片逐字节保持。切换角度、拖动、键盘、缩放和档案入口沿用既有功能，没有添加部位点击或驾驶位。

## 验证与复现

- `batcycle/material-validation.json`：13 个模型对象；`drifter/material-validation.json`：860 个模型对象。全部几何与变换签名在分配材质前后相同，含网格顶点／拓扑、曲线与文字；原源文件 SHA-256 保持。
- `asset-verification.json`：16 张新材质图与网页 HTTP 字节一致、16 张灰模字节不变、原 135 个来源键保留；记录同期范围外元数据变化。
- `web-verification.json`：两车 × 1280px 中文／390px 中文／320px 英文，6 组浏览器检查，每组加载 8 color + 8 clay；切换、缩放、复位、键盘、档案状态和焦点恢复通过，无横向溢出或未捕获脚本异常。
- 三个相关源文件定向类型检查无诊断，装备数据专项 9 项通过。
- 桌面实际显示已查看；网页截图只在内存查看，没有保存或归档。既有 SiteChrome 导航 SSR 提示不在本轮扩大修复范围；检查不代表全站验收。

入口脚本：`inspect-scenes.py` 记录基准；`material-library.py` 定义材质；`build-materials.py -- batcycle|drifter --preview` 建立材质场景及两个预览；`render-remaining.py -- batcycle|drifter` 输出其余六视角和近景；`package-web.py batcycle|drifter` 压缩并记录来源；`install-views.py batcycle|drifter` 更新 Gemini 当前表中对应项；`verify-web.mjs` 使用现有 8080 服务检查。安装器保留执行当时的范围外记录，不拿 before 整表覆盖现行数据。

`before/` 为本轮接入前的两个源码文件、来源表、交接和媒体备份，`before-hashes.json` 为基线。重复执行会覆盖本目录自产模型及图片，手工编辑前另存。Blender 当前在 `/Users/dinghaowei/Downloads/Gemini/batmobile/tools/vol/Blender.app/Contents/MacOS/Blender`；未卸载用户挂载。

本轮未运行整站构建、全套测试或发布；未提交、推送、合并或触发部署。
