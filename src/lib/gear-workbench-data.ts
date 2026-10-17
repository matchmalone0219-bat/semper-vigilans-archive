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
} as const;

export const WORKBENCH_JOURNAL: ArchiveGear = {
  id: "gotham-journal", name: { zh: "《哥谭项目》夜巡日记", en: "The Gotham Project journal" },
  category: { zh: "夜巡日记", en: "Patrol journal" }, summary: { zh: "布鲁斯·韦恩的夜巡记录。", en: "Bruce Wayne's patrol journal." },
  film: { zh: "电影开场与终局日记旁白。", en: "The film's opening and closing journal voiceovers." },
  design: { zh: "皮面笔记本、封套与束带。", en: "Leather journal, folio and securing strap." }, plates: [],
};
