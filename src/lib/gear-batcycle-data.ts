export const BATCYCLE_MEDIA = "/media/gear-archive/batcycle-model";
export const BATCYCLE_MEDIA_FILES = [
  "/media/gear-archive/batcycle-model/front-clay.webp",
  "/media/gear-archive/batcycle-model/front-color.webp",
  "/media/gear-archive/batcycle-model/front-left-clay.webp",
  "/media/gear-archive/batcycle-model/front-left-color.webp",
  "/media/gear-archive/batcycle-model/left-clay.webp",
  "/media/gear-archive/batcycle-model/left-color.webp",
  "/media/gear-archive/batcycle-model/rear-left-clay.webp",
  "/media/gear-archive/batcycle-model/rear-left-color.webp",
  "/media/gear-archive/batcycle-model/rear-clay.webp",
  "/media/gear-archive/batcycle-model/rear-color.webp",
  "/media/gear-archive/batcycle-model/rear-right-clay.webp",
  "/media/gear-archive/batcycle-model/rear-right-color.webp",
  "/media/gear-archive/batcycle-model/right-clay.webp",
  "/media/gear-archive/batcycle-model/right-color.webp",
  "/media/gear-archive/batcycle-model/front-right-clay.webp",
  "/media/gear-archive/batcycle-model/front-right-color.webp",
] as const;
export const BATCYCLE_VIEWS = [
  { id: "front", name: { zh: "正面", en: "Front" } },
  { id: "front-left", name: { zh: "左前方", en: "Front left" } },
  { id: "left", name: { zh: "左侧", en: "Left" } },
  { id: "rear-left", name: { zh: "左后方", en: "Rear left" } },
  { id: "rear", name: { zh: "背面", en: "Rear" } },
  { id: "rear-right", name: { zh: "右后方", en: "Rear right" } },
  { id: "right", name: { zh: "右侧", en: "Right" } },
  { id: "front-right", name: { zh: "右前方", en: "Front right" } },
] as const;
export const BATCYCLE_COPY = {
  title: { zh: "蝙蝠机车", en: "Batcycle" },
  provenance: {
    zh: "模型复原 · Ash Thorp 设计参考",
    en: "Model reconstruction · Ash Thorp design reference",
  },
  reference: {
    zh: "Ash Thorp / ALT Creative · 设计图",
    en: "Ash Thorp / ALT Creative · Design illustration",
  },
  change: { zh: "更换车型", en: "Change motorcycle" },
  archive: { zh: "查看档案", en: "View dossier" },
  compare: { zh: "图片对照", en: "Compare images" },
  hint: {
    zh: "左右拖动切换视角，Home 复位",
    en: "Drag left or right to change view; Home resets",
  },
  material: { zh: "材质预览", en: "Material preview" },
  clay: { zh: "灰模对照", en: "Clay comparison" },
  zoomIn: { zh: "放大机车", en: "Zoom in" },
  zoomOut: { zh: "缩小机车", en: "Zoom out" },
  reset: { zh: "复位机车", en: "Reset motorcycle" },
  previous: { zh: "上一视角", en: "Previous view" },
  next: { zh: "下一视角", en: "Next view" },
} as const;

export const DRIFTER_BIKE_MEDIA = "/media/gear-archive/drifter-bike-model";
export const DRIFTER_BIKE_MEDIA_FILES = [
  "/media/gear-archive/drifter-bike-model/front-clay.webp",
  "/media/gear-archive/drifter-bike-model/front-left-clay.webp",
  "/media/gear-archive/drifter-bike-model/left-clay.webp",
  "/media/gear-archive/drifter-bike-model/rear-left-clay.webp",
  "/media/gear-archive/drifter-bike-model/rear-clay.webp",
  "/media/gear-archive/drifter-bike-model/rear-right-clay.webp",
  "/media/gear-archive/drifter-bike-model/right-clay.webp",
  "/media/gear-archive/drifter-bike-model/front-right-clay.webp",
  "/media/gear-archive/drifter-bike-model/front-color.webp",
  "/media/gear-archive/drifter-bike-model/front-left-color.webp",
  "/media/gear-archive/drifter-bike-model/left-color.webp",
  "/media/gear-archive/drifter-bike-model/rear-left-color.webp",
  "/media/gear-archive/drifter-bike-model/rear-color.webp",
  "/media/gear-archive/drifter-bike-model/rear-right-color.webp",
  "/media/gear-archive/drifter-bike-model/right-color.webp",
  "/media/gear-archive/drifter-bike-model/front-right-color.webp",

] as const;
export const DRIFTER_BIKE_COPY = {
  ...BATCYCLE_COPY,
  title: { zh: "流浪者摩托", en: "Drifter motorcycle" },
  provenance: {
    zh: "模型复原 · Honda CB750 Café Racer",
    en: "Model reconstruction · Honda CB750 Café Racer",
  },
  reference: {
    zh: "流浪者摩托 · 设定参考",
    en: "Drifter motorcycle · Design reference",
  },
} as const;
