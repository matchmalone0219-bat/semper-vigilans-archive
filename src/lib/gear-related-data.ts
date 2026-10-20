// Copy and frames for the two related records below the Batcave (#related): the Corvette under the press flashes at
// City Hall, and the Bat-Signal on the half-built skyscraper. Neither lives in the cave, so they skip the stage frame.
import { bilingual, type Bilingual } from "./gear-archive";

export type RelatedHotspot = {
  x: number;
  y: number;
  label: Bilingual;
  detail?: Bilingual;
};
export type CorvetteFrame = {
  src: string;
  /** object-position inside the 3:2 window; the art-book sheet holds two 3:2 frames stacked. */
  position: string;
  caption: Bilingual;
  credit: Bilingual;
  hotspots: RelatedHotspot[];
};

export const CORVETTE_FRAMES: CorvetteFrame[] = [
  {
    src: "/media/corvette.jpg",
    position: "38% 50%",
    caption: bilingual(
      "市政厅台阶前：1963 款雪佛兰 Corvette Sting Ray 伏在湿冷石街上。车牌 Y29 1XL，低矮机盖在冷雨反光下如黑曜石般凝重。",
      "At the City Hall steps: the 1963 Corvette Sting Ray on wet cobblestones. Bearing Gotham plate Y29 1XL, its cowl gleaming like obsidian in the downpour.",
    ),
    credit: bilingual("哥谭市政厅现场抓拍", "Gotham City Hall press photojournalism"),
    hotspots: [
      {
        x: 44,
        y: 58,
        label: bilingual("发动机盖双凹槽与中央脊线", "Twin recessed hood grilles & central spine"),
        detail: bilingual("修长低矮的玻璃纤维机盖嵌有仿战机进气口凹槽，在冷雨反光下呈现如黑曜石般的漆面。", "Sculpted fiberglass cowl with jet-inspired recessed vents, gleaming like wet obsidian in the downpour."),
      },
      {
        x: 31,
        y: 83,
        label: bilingual("哥谭车牌 Y29 1XL 与镀铬前杠", "Gotham plate Y29 1XL & split chrome bumper"),
        detail: bilingual("悬挂哥谭私人车牌与纤细镀铬保险杠，闭合的跳灯让整车前脸在市长追悼会外显得冷峻而内敛。", "Bearing civilian Gotham plate Y29 1XL on delicate chrome bumpers; closed headlamps give the coupe a restrained, solitary poise."),
      },
    ],
  },
  {
    src: "/media/gear-archive/corvette-sheet.jpg",
    position: "50% 0%",
    caption: bilingual(
      "市长追悼会现场：在黑色警车与媒体长焦镜头的包围中，这辆传承自老韦恩时代的古董跑车低吼着切入雨幕。",
      "Outside the mayoral memorial: surrounded by police cruisers and telephoto lenses, the heirloom sports car cuts through the downpour with a low growl.",
    ),
    credit: bilingual("市政厅外围新闻抓拍", "City Hall exterior press photojournalism"),
    hotspots: [
      {
        x: 45,
        y: 60,
        label: bilingual("修长机盖与中央脊线", "Elongated hood & central spine ridge"),
        detail: bilingual("经典的长车头短车尾比例，容纳着大排量 V8 的低频轰鸣，与地下蝙蝠战车形成文明与野性的对照。", "Classic long-hood short-deck proportions housing a roaring V8, the civilian counterweight to the savage Batmobile."),
      },
      {
        x: 66,
        y: 16,
        label: bilingual("身后成列的现代黑色警车", "GCPD sedans forming the blockade"),
        detail: bilingual("严密包围市政厅的警灯与黑轿车群，将孤身前来的韦恩继承人烘托为格格不入的异类。", "Modern black sedans and flashing lightbars isolate the reclusive heir as an alienated ghost in the crowd."),
      },
    ],
  },
  {
    src: "/media/gear-archive/corvette-sheet.jpg",
    position: "50% 100%",
    caption: bilingual(
      "车尾：绝版分体式后窗（Split Window）。仅存在于 1963 单一年份的传奇设计，将外界窥探视线隔绝于阴影之后。",
      "The tail: the legendary split rear window. A one-year-only icon from 1963, sealing off peering eyes behind shadows.",
    ),
    credit: bilingual("底片档案 · 尾部结构", "Negative Archive · Rear Architecture"),
    hotspots: [
      {
        x: 49,
        y: 25,
        label: bilingual("1963 绝版分体式后窗脊柱", "1963-exclusive split-window central pillar"),
        detail: bilingual("由拉里·筱田与比尔·米切尔操刀的中央脊线后窗。因阻隔后视镜视线次年即遭取消，却成为影史与车史绝唱。", "Central dorsal seam designed by Larry Shinoda and Bill Mitchell, cancelled in 1964 for rearview obstruction, now an immortal classic."),
      },
      {
        x: 76,
        y: 62,
        label: bilingual("四联圆形经典尾灯", "Quad circular tail lamps"),
        detail: bilingual("深红色分立式圆形尾灯，如夜色潜行时消失在哥谭迷雾中的最后两对红星。", "Deep crimson round taillights, vanishing like two pairs of dying embers into the Gotham fog."),
      },
    ],
  },
];

// Frame 0 is the 3D lamp (a 3D-print model of the film prop, see docs/gear-assets.json); its poster stands in while
// the model loads. The lamp face is the dossier plate; the two sky frames are cut from a collage of film stills the
// user supplied (735 px wide, to be swapped for full-resolution frames under the same names).
export const SIGNAL_POSTER = "/media/gear-archive/signal/bat-signal-poster.jpg";
// The first frame (the 3D lamp) carries no credit line; the film stills keep theirs.
export const SIGNAL_FRAMES: { src: string; thumb?: string; caption: Bilingual; credit?: Bilingual }[] = [
  {
    src: SIGNAL_POSTER,
    thumb: "/media/gear-archive/signal/bat-signal-thumb.jpg",
    caption: bilingual("信号灯三维模型", "The Bat-Signal in 3D"),
  },
  {
    src: "/media/gear-signal.jpg",
    caption: bilingual("影片里的灯面：气割蝙蝠遮片焊在百叶前", "The lamp face in the film: a torch-cut bat welded across the slats"),
    credit: bilingual("影片画面", "Film still"),
  },
  {
    src: "/media/gear-archive/signal-sky-night.jpg",
    caption: bilingual("高压光束穿透雨幕，在低垂铅云映出巨大的蝙蝠阴影", "At night, the beam pierces the rain, throwing a colossal bat silhouette onto the cloud base"),
    credit: bilingual("影片画面", "Film still"),
  },
  {
    src: "/media/gear-archive/signal-sky-dusk.jpg",
    caption: bilingual("暮色苍茫，铅云之上的蝙蝠印记依稀可见", "At dusk, the bat insignia remains etched against the darkening clouds"),
    credit: bilingual("影片画面", "Film still"),
  },
];

export const RELATED_COPY = {
  openRecord: bilingual("查看完整档案", "Open full record"),
  corvette: {
    title: bilingual("闪光灯下", "Under the flashbulbs"),
    hint: bilingual("市政厅石阶前，记者认出了布鲁斯。长焦镜头对焦中……按下快门。", "Outside City Hall, the press spots Bruce. Telephoto lens locking on... Press the shutter."),
    shutter: bilingual("按下快门", "Press the shutter"),
    again: bilingual("再拍一张", "Take another"),
    frames: bilingual("底片", "Contact strip"),
    taken: bilingual("已抓拍 {n} / {total}", "{n} / {total} captured"),
    cleanView: bilingual("纯净视野", "Clean view"),
    showMarkers: bilingual("显示标注", "Show markers"),
    viewfinder: {
      pool: bilingual("哥谭公报 · 记者群", "GOTHAM GAZETTE · PRESS POOL"),
      telemetry: bilingual("1/60秒 · f/2.8 · ISO 800", "1/60s · f/2.8 · ISO 800"),
    },
  },
  signal: {
    title: bilingual("合闸点亮", "Throw the switch"),
    on: bilingual("合闸", "Switch on"),
    off: bilingual("拉闸", "Switch off"),
    offCaption: bilingual("未完工摩天楼顶，锈蚀的防空探照灯在冷雨中沉寂。开关断开，阴影仍在蛰伏。", "Rusted searchlight silent in the rain atop an unfinished tower. The switch is open; the shadows wait."),
    litCaption: bilingual("电闸合上，高压弧光撕裂黑夜。粗钢遮片的巨幅阴影投向低垂铅云——这不只是召唤，更是对整座城市的警告。", "The switch throws home, arc light tearing through the rain. A jagged bat silhouette brands the low clouds—not just a call, but a warning to the whole city."),
    dragHint: bilingual("拖动旋转灯身巡视方位；亦可扳动控制箱手柄切断/接通电源。", "Drag to direct the beam; pull the lever on the control box to toggle power."),
    toSky: bilingual("仰望天幕", "To the clouds"),
    modelLabel: bilingual("蝙蝠信号灯三维模型", "3D model of the Bat-Signal"),
    frames: bilingual("画面", "Views"),
    // The opening voice-over, translated directly.
    quote: bilingual("当那道光照上天空，它不只是召唤……它是警告。", "When that light hits the sky, it's not just a call. It's a warning."),
  },
};
