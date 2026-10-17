import type { ArchiveGear } from "./gear-archive";
import regions from "./gear-workbench-regions.json";

export const WORKBENCH_MEDIA = "/media/gear-archive/workbench-model";
export const WORKBENCH_REGIONS = regions as Record<string, { path: string; box: number[] }>;
export const WORKBENCH_COPY = {
  title: { zh: "工作台", en: "Workbench" },
  provenance: { zh: "模型陈列", en: "Model display" },
  back: { zh: "返回蝙蝠洞", en: "Return to Batcave" },
  hint: { zh: "选择装备，查看结构与档案", en: "Select equipment to inspect its form and archive" },
  returnItem: { zh: "放回工作台", en: "Return to workbench" },
  archive: { zh: "查看档案", en: "Open archive" },
  inspectHint: { zh: "左右拖动查看装备，Home 复位", en: "Drag to inspect equipment; Home resets" },
  previous: { zh: "上一角度", en: "Previous angle" },
  next: { zh: "下一角度", en: "Next angle" },
  zoomIn: { zh: "放大装备", en: "Zoom in on equipment" },
  zoomOut: { zh: "缩小装备", en: "Zoom out of equipment" },
  reset: { zh: "复位装备", en: "Reset equipment" },
  loadingError: { zh: "工作台图像暂时无法显示，请从目录选择装备。", en: "The workbench image is unavailable. Select equipment from the catalogue." },
  reference: { zh: "设定参考", en: "Design reference" },
  // Work tags and the inspection mat (10-17).
  benchHint: { zh: "点工签或装备，取到检视台", en: "Pick a tag or a piece to take it to the inspection mat" },
  inspected: { zh: "已检视", en: "Inspected" },
  nextPiece: { zh: "下一件", en: "Next piece" },
  card: { zh: "工单", en: "Work order" },
  category: { zh: "类别", en: "Category" },
  summary: { zh: "概要", en: "Summary" },
  design: { zh: "设计", en: "Design" },
  read: { zh: "阅读", en: "Read" },
  angle: { zh: "视角", en: "View" },
} as const;

// Where each paper tag hangs (x, y of its top centre) and the point its string ties to, in the 1600 x 1000 main render.
// Tags sit in empty parts of the scene: the corners above the tables and the band below the main desk.
export const WORKBENCH_TAGS: Record<string, { tag: [number, number]; anchor: [number, number] }> = {
  "ballistics-bench": { tag: [170, 70], anchor: [420, 330] },
  "lens-reader": { tag: [840, 40], anchor: [840, 205] },
  "batarang-launcher": { tag: [1420, 90], anchor: [1300, 420] },
  "gotham-journal": { tag: [430, 840], anchor: [575, 530] },
  "zip-tie-cuffs": { tag: [730, 860], anchor: [714, 545] },
  "compact-nunchucks": { tag: [1010, 840], anchor: [926, 603] },
};

export const WORKBENCH_JOURNAL: ArchiveGear = {
  id: "gotham-journal", name: { zh: "《哥谭项目》夜巡日记", en: "The Gotham Project journal" },
  category: { zh: "夜巡日记", en: "Patrol journal" }, summary: { zh: "布鲁斯·韦恩的夜巡记录。", en: "Bruce Wayne's patrol journal." },
  film: { zh: "电影开场与终局日记旁白。", en: "The film's opening and closing journal voiceovers." },
  design: { zh: "皮面笔记本、封套与束带。", en: "Leather journal, folio and securing strap." }, plates: [],
};
