# 流浪者单件四视角 · 2026-10-17

本文件中素材与提示词的相对路径均以 `/Users/dinghaowei/Downloads/batcavecn/drifter-equipment/image-turntables-20261017/` 为根目录。

用户已放弃 Blender 建模路线，改用固定四视角生图。本轮先完成头盔样件；其余鸭舌帽、连帽内搭、外套、裤子、背包和鞋子尚未生成。

当前图稿为 `helmet/helmet-four-view-v04.png`，使用内置 image_gen。v01 为首次四视角；用户认为帽檐偏短，v03 加长帽檐，v04 为留出单件裁切空间的排布版本。v02 的延长不明显，未采用。旧 Blender 场景与渲染均不作为当前网页素材。

主参考是此前下载的 SHOEI EX-ZERO、V-480 实物结构图，以及已认可的流浪者头盔版四视角。参考位于 `../helmet-20261017/references/`；官方入口：

- https://www.shoei.com/products/helmet/fullface/ex-zero/
- https://www.shoei.com/products/parts/visor/v-480.html

提示词见 `helmet/prompt-v01.txt`、`helmet/prompt-v03.txt`、`helmet/prompt-v04.txt`。图稿保持生成的透明通道；网页衍生图仅分开裁切、统一显示高度和加透明留白，不重画细节或移除背景。记录见 `helmet/asset-manifest-v04.json`。

当前本地原型入口：http://127.0.0.1:8091/stages.html?t=drifter 。点击第 10 件头盔打开单件展示，四个固定视角支持按钮、左右拖动和键盘切换；保留原档案入口。正式站 8080 的人物展示尚未替换。

安装位置是 Gemini 唯一开发副本的 `src/local-tools/batcave-proto/`：新增 `helmet-fourview.tsx`、`helmet-fourview.css` 和 `assets/helmet-image-fourview-v04/`；`stages.tsx` 仅增加头盔入口分流并使用新正面图。其他证物、展台、档案文案及正式组件未改。初始安装器留存为 `install-prototype.py`，当前版本已安装，不要再次直接运行；后续更新应按当前文件局部合并。

必要范围验证：组件定向类型检查通过；四图透明通道、完整轮廓、安装前后字节一致性通过；浏览器检查四角度、键盘、拖动、Esc 焦点恢复、原档案入口和加长帽檐的侧面。证据见 `verification.json`。未保存网页截图，未运行整站构建或完整测试，未提交、推送或发布。

当前样件仍待用户评价外形，不代表造型已获认可。后续按用户反馈继续用 image_gen 修图，不回到 Blender 路线。
