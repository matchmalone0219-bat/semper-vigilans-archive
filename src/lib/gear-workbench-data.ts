import type { ArchiveGear } from "./gear-archive";
import regions from "./gear-workbench-regions.json";
import partRegions from "./gear-workbench-parts.json";

export const WORKBENCH_MAIN = "/media/gear-archive/workbench-model/main.webp";
export const WORKBENCH_REGIONS = regions as Record<string, { path: string; box: number[] }>;
export const WORKBENCH_COPY = {
  title: { zh: "工作台", en: "Workbench" },
  back: { zh: "返回蝙蝠洞", en: "Return to Batcave" },
  hint: { zh: "选择装备，查看结构与档案", en: "Select equipment to inspect its form and archive" },
  returnItem: { zh: "放回工作台", en: "Return to workbench" },
  archive: { zh: "查看档案", en: "Open archive" },
  inspectHint: { zh: "点其他装备切换，点空处或 Esc 放回", en: "Pick another piece to switch; tap empty space or Esc to put it back" },
  loadingError: { zh: "工作台图像暂时无法显示，请从目录选择装备。", en: "The workbench image is unavailable. Select equipment from the catalogue." },
  // Work tags and the inspection mat (10-17).
  benchHint: { zh: "点工签或装备，查看工单", en: "Pick a tag or a piece to read its work order" },
  inspected: { zh: "已检视", en: "Inspected" },
  nextPiece: { zh: "下一件", en: "Next piece" },
  card: { zh: "工单", en: "Work order" },
  category: { zh: "类别", en: "Category" },
  summary: { zh: "概要", en: "Summary" },
  design: { zh: "设计", en: "Design" },
  read: { zh: "阅读", en: "Read" },
  source: { zh: "来源图", en: "Source plate" },
  // Parts of a lit piece that can be picked on their own (10-20).
  partOf: { zh: "所在设备", en: "Part of" },
  backToPiece: { zh: "返回试验台", en: "Back to the bench" },
  partsHint: { zh: "点头罩或胸甲，单独查看", en: "Pick the cowl or the armour to look at it on its own" },
} as const;

export type WorkbenchPart = {
  id: string;
  /** The lit piece the part sits on. */
  parent: string;
  name: { zh: string; en: string };
  summary: { zh: string; en: string };
  /** The suit dossier the part opens. */
  record: string;
  plate: { src: string; title: { zh: string; en: string }; stage: { zh: string; en: string }; credit: string };
  /** The bottom centre of its small tag, just above the part, in the 1600 x 1000 render. */
  tag: [number, number];
  region: { path: string; box: number[] };
};

const PART_REGIONS = partRegions as Record<string, { path: string; box: number[] }>;
const ART_BOOK = { stage: { zh: "设定集图版", en: "Art-book plate" }, credit: "The Art of The Batman · Warner Bros. / DC" };

// The ballistics bench carries the test cowl on its vise and the torso armour on its target frame. Outlines come from
// object masks of the same v09 camera (analysis/v09/render-parts-mask.py, package-parts.py).
export const WORKBENCH_PARTS: WorkbenchPart[] = [
  {
    id: "ballistics-cowl",
    parent: "ballistics-bench",
    name: { zh: "测试头罩", en: "Test cowl" },
    summary: {
      zh: "夹在弹道试验台台钳上的皮质头罩，表面留着浅浅的冲击凹痕。",
      en: "The leather cowl clamped in the ballistics bench vise, its surface marked with shallow impact dents.",
    },
    record: "cowl",
    plate: { src: "/media/gear-archive/workbench-ballistics-cowl.jpg", title: { zh: "台钳上的测试头罩", en: "Test cowl on the vise" }, ...ART_BOOK },
    tag: [187, 356],
    region: PART_REGIONS["ballistics-cowl"],
  },
  {
    id: "ballistics-armor",
    parent: "ballistics-bench",
    name: { zh: "测试胸甲", en: "Test torso armour" },
    summary: {
      zh: "绑在立式靶架上的胸甲：胸前留着徽记安装位，下方三道向上的腹部人字形甲片，用来在出勤前测试胸甲的防弹极限。",
      en: "The torso armour strapped to the upright target: an empty emblem mount on the chest and three upward abdominal chevrons, used to test the armour's ballistic limits before a patrol.",
    },
    record: "chest-armor",
    plate: { src: "/media/gear-archive/workbench-ballistics-armor.jpg", title: { zh: "靶架上的测试胸甲", en: "Torso armour on the target" }, ...ART_BOOK },
    tag: [461, 124],
    region: PART_REGIONS["ballistics-armor"],
  },
];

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
