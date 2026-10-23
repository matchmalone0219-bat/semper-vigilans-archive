// Riddle cards that can be handled in 3D (10-22): a folded card in front of its envelope. Built from the art book's
// flat scans (src/local-tools/riddle-card-proto/cut-ev01.js): one clean die-cut taken from the cover (picture,
// moon and skull) shapes every face; the cover carries its artwork and the inside pages the lettering lifted from
// the inside spread. Sizes are the texture pixels; the card is drawn 1 unit tall.

export type CardFace = "cover" | "frontInside" | "backInside";

export type CaseCardModel = {
  /**
   * The front page: its outside (the cover, spine on the left when closed) and its inside. `spill`: texture pixels
   * of the cover's die-cut that reach past the fold; both front textures are then `width + spill` wide. `edge`:
   * texture pixels from the fold to the page's outer edge at mid-height, where the open/close hotspot sits, when
   * that is short of `width` (a die-cut bulging past the edge elsewhere).
   */
  front: { cover: string; inside: string; width: number; spill?: number; edge?: number };
  /** The back page: its inside and its plain outside. */
  back: { inside: string; outside: string; width: number };
  height: number;
  /**
   * The envelope: its front (the address set on its paper, envelope-fronts.js), its paper colour for the back and
   * flap, and its size [width, height] in card heights (the card is drawn 1 tall), after the replica envelopes.
   */
  envelope: {
    texture: string; color: string; size: [number, number];
    /** A pouch of aluminised fire-resistant fabric instead of paper: metallic sheen, its weave on the back and flap. */
    foil?: { weave: string };
  };
  source: { zh: string; en: string };
  /**
   * A card with body (10-22): each page's outline (outline.json: texture pixels, from the riddle-card-proto relief
   * scripts), extruded to card thickness; per face an optional relief (normal map) and surface (roughness in green,
   * metalness in blue) for raised or pressed-in print and gloss. `stock`: the plain card's roughness and the colour
   * of its cut edge. An outline with `front.holes` makes the front page two layers, the cover's top layer cut
   * through where the holes are and the layer under it showing there.
   */
  solid?: {
    outline: string;
    faces?: Partial<Record<CardFace, { normal?: string; surface?: string }>>;
    stock?: { roughness?: number; edge?: string };
  };
};

export const CASE_CARD_MODELS: Record<string, CaseCardModel> = {
  "ev-01-card": {
    front: { cover: "/media/case-cards/ev-01/cover.webp", inside: "/media/case-cards/ev-01/inside-left.webp", width: 741 },
    back: { inside: "/media/case-cards/ev-01/inside-right.webp", outside: "/media/case-cards/ev-01/back.webp", width: 741 },
    height: 938,
    envelope: { texture: "/media/case-cards/ev-01/envelope.webp", color: "#4aa870", size: [1.176, 0.952] },
    // "SECRET FRIEND" (red), "Whoo?" (yellow) and the bat are raised glossy ink on the cover, as in the film.
    solid: {
      outline: "/media/case-cards/ev-01/outline.json",
      faces: { cover: { normal: "/media/case-cards/ev-01/cover-normal.webp", surface: "/media/case-cards/ev-01/cover-surface.webp" } },
    },
    source: {
      zh: "据设定集《The Art of The Batman》第 103–104 页重制",
      en: "Rebuilt from The Art of The Batman, pp. 103–104",
    },
  },
  "ev-02-card": {
    // Each page's texture carries the smoke/cloud of the die-cut past its outer edge (110 px).
    front: { cover: "/media/case-cards/ev-02/cover.webp", inside: "/media/case-cards/ev-02/inside-left.webp", width: 887, edge: 777 },
    back: { inside: "/media/case-cards/ev-02/inside-right.webp", outside: "/media/case-cards/ev-02/back.webp", width: 887 },
    height: 953,
    envelope: { texture: "/media/case-cards/ev-02/envelope.webp", color: "#a67cc8", size: [1.11, 0.977] },
    // Embossed (replica photos): the title, "Want to know my name?" and the banner raised on the cover, pressed in on
    // the inside-left page, where the replica's scan shows their impression.
    solid: {
      outline: "/media/case-cards/ev-02/outline.json",
      faces: {
        cover: { normal: "/media/case-cards/ev-02/cover-normal.webp", surface: "/media/case-cards/ev-02/cover-surface.webp" },
        frontInside: { normal: "/media/case-cards/ev-02/inside-normal.webp" },
      },
    },
    source: {
      zh: "封面据设定集《The Art of The Batman》第 105 页重制，内页取自复刻道具扫描",
      en: "Cover rebuilt from The Art of The Batman, p. 105; inside from a scan of a prop replica",
    },
  },
  "ev-03-matrix": {
    front: { cover: "/media/case-cards/ev-03/cover.webp", inside: "/media/case-cards/ev-03/inside-left.webp", width: 893, spill: 148 }, // the receiver
    back: { inside: "/media/case-cards/ev-03/inside-right.webp", outside: "/media/case-cards/ev-03/back.webp", width: 893 },
    height: 1303,
    envelope: { texture: "/media/case-cards/ev-03/envelope.webp", color: "#f2cf3a", size: [1.205, 0.976] },
    // Replica photos: "NEVER FORGET..." raised glossy red; the stars and the receiver's bands metallic gold.
    solid: {
      outline: "/media/case-cards/ev-03/outline.json",
      faces: { cover: { normal: "/media/case-cards/ev-03/cover-normal.webp", surface: "/media/case-cards/ev-03/cover-surface.webp" } },
    },
    source: {
      zh: "据设定集《The Art of The Batman》第 106 页重制，信封字迹取自影片画面",
      en: "Rebuilt from The Art of The Batman, p. 106; envelope lettering from the film",
    },
  },
  "ev-05-confession": {
    front: { cover: "/media/case-cards/ev-05/cover.webp", inside: "/media/case-cards/ev-05/inside-left.webp", width: 529 },
    back: { inside: "/media/case-cards/ev-05/inside-right.webp", outside: "/media/case-cards/ev-05/back.webp", width: 529 },
    height: 824,
    envelope: { texture: "/media/case-cards/ev-05/envelope.webp", color: "#c9452e", size: [1.03, 0.834] },
    solid: { outline: "/media/case-cards/ev-05/outline.json" }, // flat print on card stock
    source: {
      zh: "据设定集《The Art of The Batman》第 108 页重制，信封末尾字母取自复刻道具扫描",
      en: "Rebuilt from The Art of The Batman, p. 108; the envelope's last letter from a scan of a prop replica",
    },
  },
  "ev-05-hellcard": {
    front: { cover: "/media/case-cards/hell/cover.webp", inside: "/media/case-cards/hell/inside-left.webp", width: 356 },
    back: { inside: "/media/case-cards/hell/inside-right.webp", outside: "/media/case-cards/hell/back.webp", width: 356 },
    height: 414,
    // Square pouch, after the replica scan (r01): its width 425 px against the card's 414 px height.
    envelope: { texture: "/media/case-cards/hell/envelope.webp", color: "#c4c1ba", size: [1.04, 1.03], foil: { weave: "/media/case-cards/hell/envelope-weave.webp" } },
    // Glossy black stock, the cover in two layers: the eyes show through two holes cut in its top layer (the replica
    // scan's rings round the eyes); "See you in hell" raised as thick white paint.
    solid: {
      outline: "/media/case-cards/hell/outline.json",
      faces: {
        cover: { normal: "/media/case-cards/hell/cover-normal.webp", surface: "/media/case-cards/hell/cover-surface.webp" },
        frontInside: { normal: "/media/case-cards/hell/inside-normal.webp", surface: "/media/case-cards/hell/inside-surface.webp" },
        backInside: { normal: "/media/case-cards/hell/inside-right-normal.webp", surface: "/media/case-cards/hell/inside-right-surface.webp" },
      },
      stock: { roughness: 0.32, edge: "#1b1b1d" },
    },
    source: {
      zh: "封面和信封取自复刻道具扫描，内页据设定集《The Art of The Batman》第 107 页重制",
      en: "Cover and envelope from a scan of a prop replica; inside rebuilt from The Art of The Batman, p. 107",
    },
  },
};
