// Copy and frames for the two related records below the Batcave (#related): the Corvette under the press flashes at
// City Hall, and the Bat-Signal on the half-built skyscraper. Neither lives in the cave, so they skip the stage frame.
import { bilingual, type Bilingual } from "./gear-archive";

export type RelatedHotspot = { x: number; y: number; label: Bilingual };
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
    position: "50% 50%",
    caption: bilingual("拍摄现场停放的 1963 款 Corvette Sting Ray", "The 1963 Corvette Sting Ray parked on location"),
    credit: bilingual("现场照片", "Location photo"),
    hotspots: [
      { x: 52, y: 61, label: bilingual("发动机盖上的两处凹槽格栅", "Twin recessed grilles in the hood") },
      { x: 60, y: 85, label: bilingual("翻出的隐藏式四灯", "Hidden quad headlamps, rotated open") },
    ],
  },
  {
    src: "/media/gear-archive/corvette-sheet.jpg",
    position: "50% 0%",
    caption: bilingual("驶抵市政厅：湿路上的长车头", "Arriving at City Hall: the long hood on wet stone"),
    credit: bilingual("剧组工作照 · 《The Art of The Batman》", "Unit photography · The Art of The Batman"),
    hotspots: [
      { x: 45, y: 60, label: bilingual("修长的发动机盖与中央隆起", "Long hood with its centre bulge") },
      { x: 66, y: 16, label: bilingual("身后成列的现代黑色轿车", "A line of modern black sedans behind") },
    ],
  },
  {
    src: "/media/gear-archive/corvette-sheet.jpg",
    position: "50% 100%",
    caption: bilingual("车尾：只有 1963 款才有的分体后窗", "The tail: a split rear window only the 1963 car has"),
    credit: bilingual("剧组工作照 · 《The Art of The Batman》", "Unit photography · The Art of The Batman"),
    hotspots: [
      { x: 49, y: 25, label: bilingual("分体式后窗", "Split rear window") },
      { x: 76, y: 62, label: bilingual("四个圆形尾灯", "Four round tail lamps") },
    ],
  },
];

// Frame 0 is the 3D lamp (a 3D-print model of the film prop, see docs/gear-assets.json); its poster stands in while
// the model loads. The lamp face is the dossier plate; the two sky frames are cut from a collage of film stills the
// user supplied (735 px wide, to be swapped for full-resolution frames under the same names).
export const SIGNAL_POSTER = "/media/gear-archive/signal/bat-signal-poster.jpg";
export const SIGNAL_FRAMES: { src: string; thumb?: string; caption: Bilingual; credit: Bilingual }[] = [
  {
    src: SIGNAL_POSTER,
    thumb: "/media/gear-archive/signal/bat-signal-thumb.jpg",
    caption: bilingual("信号灯三维模型", "The Bat-Signal in 3D"),
    credit: bilingual("三维模型 · 依影片道具制作的打印件", "3D model · print replica of the film prop"),
  },
  {
    src: "/media/gear-signal.jpg",
    caption: bilingual("影片里的灯面：气割蝙蝠遮片焊在百叶前", "The lamp face in the film: a torch-cut bat welded across the slats"),
    credit: bilingual("影片画面", "Film still"),
  },
  {
    src: "/media/gear-archive/signal-sky-night.jpg",
    caption: bilingual("夜里，光束从楼顶升起，在云底投出蝙蝠", "At night the beam climbs from the roof and throws the bat on the cloud base"),
    credit: bilingual("影片画面", "Film still"),
  },
  {
    src: "/media/gear-archive/signal-sky-dusk.jpg",
    caption: bilingual("天色未暗，云上的蝙蝠依然可见", "Before full dark the bat still shows on the clouds"),
    credit: bilingual("影片画面", "Film still"),
  },
];

export const RELATED_COPY = {
  openRecord: bilingual("查看完整档案", "Open full record"),
  corvette: {
    title: bilingual("闪光灯下", "Under the flashbulbs"),
    hint: bilingual("市政厅门口，记者认出了布鲁斯。按下快门。", "Outside City Hall the press spots Bruce. Press the shutter."),
    shutter: bilingual("按下快门", "Press the shutter"),
    again: bilingual("再拍一张", "Take another"),
    frames: bilingual("底片", "Contact strip"),
    taken: bilingual("已拍 {n} / {total}", "{n} / {total} taken"),
  },
  signal: {
    title: bilingual("合闸点亮", "Throw the switch"),
    on: bilingual("合闸", "Switch on"),
    off: bilingual("拉闸", "Switch off"),
    offCaption: bilingual("废弃的半建摩天楼顶，一盏锈蚀的探照灯。灯没有亮。", "A rusted searchlight on an abandoned, half-built skyscraper. The lamp is dark."),
    litCaption: bilingual("灯亮了：百叶和蝙蝠遮片挡在光前，光束沿灯筒射向天空。", "Lit: the slats and the bat mask stand in front of the light as the beam leaves the drum."),
    dragHint: bilingual("左右拖动转动信号灯；点控制箱上的拉杆也能合闸。", "Drag to turn the lamp; the lever on the control box throws it too."),
    toSky: bilingual("看夜空", "To the sky"),
    modelLabel: bilingual("蝙蝠信号灯三维模型", "3D model of the Bat-Signal"),
    frames: bilingual("画面", "Views"),
    // The opening voice-over, translated directly.
    quote: bilingual("当那道光照上天空，它不只是召唤……它是警告。", "When that light hits the sky, it's not just a call. It's a warning."),
  },
};
