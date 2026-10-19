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
// Floor rings in render pixels, measured from the opaque bounds of the eight colour views (side views span about
// x 105–1490; wheels touch near y 787–825 for the Batcycle, 814–874 for the Drifter's bike). These renders number
// their views the other way from the Batmobile: the next view swings the front to screen right.
export const MOTORCYCLE_ORBITS = {
  batcycle: { cx: 800, cy: 796, rx: 690, ry: 62 },
  drifter: { cx: 800, cy: 840, rx: 690, ry: 62 },
} as const;
export const MOTORCYCLE_HEADINGS = BATCYCLE_VIEWS.map((_, index) => -index * 45);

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

// Overlay alignment: scale and offset (pixels of the 1600 x 1000 render) that put the Drifter motorcycle's front and
// rear tyre contacts on the Batcycle's in each view, so the overlay compares the bikes at equal wheelbase. Contacts
// are the lowest vertices of each scene projected through its render camera (both bikes share the Batcycle's camera
// rule since 10-17; see docs/BATCAVE_INTERACTION_HANDOFF_2026-10-17.md section 15). Residual under 2 px.
export const DRIFTER_OVERLAY_ALIGN: Record<string, { scale: number; x: number; y: number }> = {
  "front": { scale: 0.9462, x: 42.3, y: 4.2 },
  "front-left": { scale: 0.9141, x: 70.8, y: 20.2 },
  "left": { scale: 1.008, x: -2.0, y: -34.0 },
  "rear-left": { scale: 0.9088, x: 76.1, y: 19.7 },
  "rear": { scale: 0.9346, x: 53.1, y: 8.4 },
  "rear-right": { scale: 0.9023, x: 76.2, y: 24.5 },
  "right": { scale: 1.008, x: -10.9, y: -34.4 },
  "front-right": { scale: 0.9207, x: 60.3, y: 14.8 },
};

// Two-bike comparison: the entry stage of the motorcycle bay. Both bikes turn together through the same eight views.
export const MOTORCYCLE_COMPARE_COPY = {
  title: { zh: "机车对照", en: "Motorcycle comparison" },
  subtitle: {
    zh: "两台模型复原 · 同一视角对照",
    en: "Two model reconstructions · seen from the same angle",
  },
  modes: { zh: "对照方式", en: "Comparison mode" },
  pair: { zh: "并排", en: "Side by side" },
  overlay: { zh: "叠影", en: "Overlay" },
  hint: {
    zh: "左右拖动两车同步转动，Home 复位",
    en: "Drag left or right to turn both bikes; Home resets",
  },
  overlayHint: {
    zh: "拖动中线对照轮廓；两车按轴距对齐，并非真实比例",
    en: "Drag the divider to compare outlines; aligned by wheelbase, not to true scale",
  },
  divider: { zh: "对照线位置", en: "Divider position" },
  inspect: { zh: "细看", en: "Inspect" },
  sheet: { zh: "车检单", en: "Inspection sheet" },
  closeSheet: { zh: "收起车检单", en: "Close inspection sheet" },
  item: { zh: "项目", en: "Item" },
  rows: {
    code: { zh: "编号", en: "No." },
    category: { zh: "类别", en: "Category" },
    summary: { zh: "概要", en: "Summary" },
    film: { zh: "片中", en: "In the film" },
    design: { zh: "设计", en: "Design" },
    dossier: { zh: "档案", en: "Dossier" },
  },
  open: { zh: "调阅档案", en: "Open dossier" },
  back: { zh: "返回机车对照", en: "Back to comparison" },
  // The stage already compares the two models; this opens their design art side by side.
  compare: { zh: "设定图对照", en: "Compare design art" },
  views: { zh: "机车视角", en: "Motorcycle views" },
  previous: { zh: "上一视角", en: "Previous view" },
  next: { zh: "下一视角", en: "Next view" },
} as const;
