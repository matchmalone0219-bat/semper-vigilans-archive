// Lightweight Batsuit turntable metadata kept in the /gear route chunk so the
// 750 KB SVG outline geometry (gear-front-materials.ts & gear-body-regions.ts)
// only loads once the reader opens the Batsuit stage.

export interface BodyMaterialMeta {
  readonly id: string;
  readonly name: { readonly zh: string; readonly en: string };
  readonly recordId: string;
  readonly view: number;
  readonly focus?: { readonly x: number; readonly y: number };
  readonly armorSrc: string;
  readonly capeSrc: string;
}

export const PERSON_FORM_PORTRAITS: Record<string, string> = {
  "suit": "/media/gear-archive/form-batsuit.jpg",
  "drifter-kit": "/media/gear-archive/form-drifter.jpg"
};

export const BODY_TURNTABLE_VIEWS = [
  {
    "id": "front",
    "zh": "正面",
    "en": "Front",
    "cropX": 0,
    "cropWidth": 335,
    "centerX": 170,
    "src": "/media/gear-archive/turntable-armor.jpg"
  },
  {
    "id": "three-quarter",
    "zh": "四分之三",
    "en": "Three-quarter",
    "cropX": 335,
    "cropWidth": 300,
    "centerX": 483,
    "src": "/media/gear-archive/turntable-armor.jpg"
  },
  {
    "id": "side",
    "zh": "侧面",
    "en": "Side",
    "cropX": 635,
    "cropWidth": 205,
    "centerX": 733,
    "src": "/media/gear-archive/turntable-armor.jpg"
  },
  {
    "id": "back",
    "zh": "背面",
    "en": "Back",
    "cropX": 840,
    "cropWidth": 360,
    "centerX": 1013,
    "src": "/media/gear-archive/turntable-cape.jpg"
  }
] as const;

export const BODY_MATERIAL_META: readonly BodyMaterialMeta[] = [
  {
    "id": "chest-armor",
    "name": {
      "zh": "胸甲",
      "en": "Chest armor"
    },
    "recordId": "suit",
    "view": 0,
    "armorSrc": "/media/gear-archive/material-chest-armor-front-armor.png",
    "capeSrc": "/media/gear-archive/material-chest-armor-front-cape.png"
  },
  {
    "id": "chest-blade",
    "name": {
      "zh": "胸前蝙蝠徽记",
      "en": "Bat emblem"
    },
    "recordId": "chest-blade",
    "view": 0,
    "armorSrc": "/media/gear-archive/material-chest-blade-front-armor.png",
    "capeSrc": "/media/gear-archive/material-chest-blade-front-cape.png"
  },
  {
    "id": "shoulder-armor",
    "name": {
      "zh": "肩甲",
      "en": "Shoulder armor"
    },
    "recordId": "suit",
    "view": 0,
    "armorSrc": "/media/gear-archive/material-shoulder-armor-front-armor.png",
    "capeSrc": "/media/gear-archive/material-shoulder-armor-front-cape.png"
  },
  {
    "id": "cowl",
    "name": {
      "zh": "蝙蝠头罩",
      "en": "Bat cowl"
    },
    "recordId": "cowl",
    "view": 0,
    "focus": {
      "x": 50.625,
      "y": 10.453808752025932
    },
    "armorSrc": "/media/gear-archive/material-cowl-front-armor.png",
    "capeSrc": "/media/gear-archive/material-cowl-front-cape.png"
  },
  {
    "id": "belt",
    "name": {
      "zh": "实用腰带",
      "en": "Utility belt"
    },
    "recordId": "belt",
    "view": 0,
    "focus": {
      "x": 50.625,
      "y": 44.89
    },
    "armorSrc": "/media/gear-archive/material-belt-front-armor.png",
    "capeSrc": "/media/gear-archive/material-belt-front-cape.png"
  },
  {
    "id": "boots",
    "name": {
      "zh": "军靴与皮革护腿",
      "en": "Combat boots and gaiters"
    },
    "recordId": "suit",
    "view": 0,
    "focus": {
      "x": 50.375,
      "y": 85.89951377633712
    },
    "armorSrc": "/media/gear-archive/material-boots-front-armor.png",
    "capeSrc": "/media/gear-archive/material-boots-front-cape.png"
  },
  {
    "id": "undersuit",
    "name": {
      "zh": "底衣",
      "en": "Undersuit"
    },
    "recordId": "suit",
    "view": 0,
    "focus": {
      "x": 50,
      "y": 50
    },
    "armorSrc": "/media/gear-archive/material-undersuit-front-armor.png",
    "capeSrc": "/media/gear-archive/material-undersuit-front-cape.png"
  },
  {
    "id": "forearm-armor",
    "name": {
      "zh": "战术护臂",
      "en": "Tactical gauntlet"
    },
    "recordId": "suit",
    "view": 0,
    "focus": {
      "x": 50.875,
      "y": 42.544570502431114
    },
    "armorSrc": "/media/gear-archive/material-forearm-armor-front-armor.png",
    "capeSrc": "/media/gear-archive/material-forearm-armor-front-cape.png"
  },
  {
    "id": "cowl",
    "name": {
      "zh": "蝙蝠头罩",
      "en": "Bat cowl"
    },
    "recordId": "cowl",
    "view": 1,
    "focus": {
      "x": 46.650000000000006,
      "y": 11.831442463533225
    },
    "armorSrc": "/media/gear-archive/material-cowl-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-cowl-three-quarter-cape.png"
  },
  {
    "id": "chest-armor",
    "name": {
      "zh": "胸甲",
      "en": "Chest armor"
    },
    "recordId": "suit",
    "view": 1,
    "focus": {
      "x": 49.150000000000006,
      "y": 28.363047001620746
    },
    "armorSrc": "/media/gear-archive/material-chest-armor-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-chest-armor-three-quarter-cape.png"
  },
  {
    "id": "chest-blade",
    "name": {
      "zh": "胸前蝙蝠徽记",
      "en": "Bat emblem"
    },
    "recordId": "chest-blade",
    "view": 1,
    "focus": {
      "x": 46.025000000000006,
      "y": 25.121555915721235
    },
    "armorSrc": "/media/gear-archive/material-chest-blade-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-chest-blade-three-quarter-cape.png"
  },
  {
    "id": "shoulder-armor",
    "name": {
      "zh": "肩甲",
      "en": "Shoulder armor"
    },
    "recordId": "suit",
    "view": 1,
    "focus": {
      "x": 64.775,
      "y": 23.905996758508913
    },
    "armorSrc": "/media/gear-archive/material-shoulder-armor-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-shoulder-armor-three-quarter-cape.png"
  },
  {
    "id": "belt",
    "name": {
      "zh": "实用腰带",
      "en": "Utility belt"
    },
    "recordId": "belt",
    "view": 1,
    "focus": {
      "x": 45.400000000000006,
      "y": 44.570502431118314
    },
    "armorSrc": "/media/gear-archive/material-belt-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-belt-three-quarter-cape.png"
  },
  {
    "id": "boots",
    "name": {
      "zh": "军靴与皮革护腿",
      "en": "Combat boots and gaiters"
    },
    "recordId": "suit",
    "view": 1,
    "focus": {
      "x": 54.150000000000006,
      "y": 85.89951377633712
    },
    "armorSrc": "/media/gear-archive/material-boots-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-boots-three-quarter-cape.png"
  },
  {
    "id": "undersuit",
    "name": {
      "zh": "底衣",
      "en": "Undersuit"
    },
    "recordId": "suit",
    "view": 1,
    "focus": {
      "x": 50,
      "y": 50
    },
    "armorSrc": "/media/gear-archive/material-undersuit-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-undersuit-three-quarter-cape.png"
  },
  {
    "id": "cowl",
    "name": {
      "zh": "蝙蝠头罩",
      "en": "Bat cowl"
    },
    "recordId": "cowl",
    "view": 2,
    "focus": {
      "x": 44.150000000000006,
      "y": 12.155591572123177
    },
    "armorSrc": "/media/gear-archive/material-cowl-side-armor.png",
    "capeSrc": "/media/gear-archive/material-cowl-side-cape.png"
  },
  {
    "id": "chest-armor",
    "name": {
      "zh": "胸甲",
      "en": "Chest armor"
    },
    "recordId": "suit",
    "view": 2,
    "focus": {
      "x": 43.775000000000006,
      "y": 26.25607779578606
    },
    "armorSrc": "/media/gear-archive/material-chest-armor-side-armor.png",
    "capeSrc": "/media/gear-archive/material-chest-armor-side-cape.png"
  },
  {
    "id": "chest-blade",
    "name": {
      "zh": "胸前蝙蝠徽记",
      "en": "Bat emblem"
    },
    "recordId": "chest-blade",
    "view": 2,
    "focus": {
      "x": 41.150000000000006,
      "y": 25.526742301458672
    },
    "armorSrc": "/media/gear-archive/material-chest-blade-side-armor.png",
    "capeSrc": "/media/gear-archive/material-chest-blade-side-cape.png"
  },
  {
    "id": "shoulder-armor",
    "name": {
      "zh": "肩甲",
      "en": "Shoulder armor"
    },
    "recordId": "suit",
    "view": 2,
    "focus": {
      "x": 53.650000000000006,
      "y": 23.66288492706645
    },
    "armorSrc": "/media/gear-archive/material-shoulder-armor-side-armor.png",
    "capeSrc": "/media/gear-archive/material-shoulder-armor-side-cape.png"
  },
  {
    "id": "belt",
    "name": {
      "zh": "实用腰带",
      "en": "Utility belt"
    },
    "recordId": "belt",
    "view": 2,
    "focus": {
      "x": 44.775000000000006,
      "y": 43.354943273906
    },
    "armorSrc": "/media/gear-archive/material-belt-side-armor.png",
    "capeSrc": "/media/gear-archive/material-belt-side-cape.png"
  },
  {
    "id": "boots",
    "name": {
      "zh": "军靴与皮革护腿",
      "en": "Combat boots and gaiters"
    },
    "recordId": "suit",
    "view": 2,
    "focus": {
      "x": 52.275000000000006,
      "y": 85.89951377633712
    },
    "armorSrc": "/media/gear-archive/material-boots-side-armor.png",
    "capeSrc": "/media/gear-archive/material-boots-side-cape.png"
  },
  {
    "id": "undersuit",
    "name": {
      "zh": "底衣",
      "en": "Undersuit"
    },
    "recordId": "suit",
    "view": 2,
    "focus": {
      "x": 50,
      "y": 50
    },
    "armorSrc": "/media/gear-archive/material-undersuit-side-armor.png",
    "capeSrc": "/media/gear-archive/material-undersuit-side-cape.png"
  },
  {
    "id": "forearm-armor",
    "name": {
      "zh": "战术护臂",
      "en": "Tactical gauntlet"
    },
    "recordId": "suit",
    "view": 2,
    "focus": {
      "x": 54.025000000000006,
      "y": 40.923824959481365
    },
    "armorSrc": "/media/gear-archive/material-forearm-armor-side-armor.png",
    "capeSrc": "/media/gear-archive/material-forearm-armor-side-cape.png"
  },
  {
    "id": "forearm-armor",
    "name": {
      "zh": "战术护臂",
      "en": "Tactical gauntlet"
    },
    "recordId": "suit",
    "view": 1,
    "focus": {
      "x": 50.9,
      "y": 41.73419773095624
    },
    "armorSrc": "/media/gear-archive/material-forearm-armor-three-quarter-armor.png",
    "capeSrc": "/media/gear-archive/material-forearm-armor-three-quarter-cape.png"
  },
  {
    "id": "cape",
    "name": {
      "zh": "披风与翼装",
      "en": "Cape and wingsuit"
    },
    "recordId": "cape",
    "view": 3,
    "focus": {
      "x": 48.65,
      "y": 43.76
    },
    "armorSrc": "/media/gear-archive/material-cape-back-cape.png",
    "capeSrc": "/media/gear-archive/material-cape-back-cape.png"
  }
];

export const BODY_VIEW_HOTSPOTS: Record<number, Record<string, { x: number; y: number }>> = {
  "0": {
    "cowl": {
      "x": 50.625,
      "y": 10.453808752025932
    },
    "surveillance-earpiece": {
      "x": 56.6,
      "y": 15.6
    },
    "contact-lens": {
      "x": 50,
      "y": 14
    },
    "finger-taser": {
      "x": 26.1,
      "y": 51
    },
    "chest-armor": {
      "x": 50,
      "y": 28.6
    },
    "shoulder-armor": {
      "x": 51,
      "y": 24.5
    },
    "chest-blade": {
      "x": 50,
      "y": 27.8
    },
    "belt": {
      "x": 50.625,
      "y": 44.89
    },
    "magnetic-charge": {
      "x": 59.2,
      "y": 44.9
    },
    "adrenaline-injector": {
      "x": 41,
      "y": 45.8
    },
    "grapnel": {
      "x": 30.4,
      "y": 42.5
    },
    "boots": {
      "x": 50.375,
      "y": 85.89951377633712
    },
    "undersuit": {
      "x": 50,
      "y": 50
    },
    "forearm-armor": {
      "x": 50.875,
      "y": 42.544570502431114
    },
    "cape": {
      "x": 53.88,
      "y": 54.76
    }
  },
  "1": {
    "cowl": {
      "x": 46.650000000000006,
      "y": 11.831442463533225
    },
    "surveillance-earpiece": {
      "x": 52.3,
      "y": 14.9
    },
    "contact-lens": {
      "x": 44.9,
      "y": 13.4
    },
    "finger-taser": {
      "x": 26.5,
      "y": 50
    },
    "chest-blade": {
      "x": 46.025000000000006,
      "y": 25.121555915721235
    },
    "gauntlet": {
      "x": 29.3,
      "y": 41.9
    },
    "belt": {
      "x": 45.400000000000006,
      "y": 44.570502431118314
    },
    "throwing-spikes": {
      "x": 74,
      "y": 40
    },
    "grapnel": {
      "x": 32.9,
      "y": 42.3
    },
    "chest-armor": {
      "x": 49.150000000000006,
      "y": 28.363047001620746
    },
    "shoulder-armor": {
      "x": 64.775,
      "y": 23.905996758508913
    },
    "boots": {
      "x": 54.150000000000006,
      "y": 85.89951377633712
    },
    "undersuit": {
      "x": 50,
      "y": 50
    },
    "forearm-armor": {
      "x": 50.9,
      "y": 41.73419773095624
    },
    "cape": {
      "x": 54.65,
      "y": 54.03
    }
  },
  "2": {
    "throwing-spikes": {
      "x": 54,
      "y": 39
    },
    "cowl": {
      "x": 44.150000000000006,
      "y": 12.155591572123177
    },
    "chest-armor": {
      "x": 43.775000000000006,
      "y": 26.25607779578606
    },
    "chest-blade": {
      "x": 41.150000000000006,
      "y": 25.526742301458672
    },
    "shoulder-armor": {
      "x": 53.650000000000006,
      "y": 23.66288492706645
    },
    "belt": {
      "x": 44.775000000000006,
      "y": 43.354943273906
    },
    "boots": {
      "x": 52.275000000000006,
      "y": 85.89951377633712
    },
    "undersuit": {
      "x": 50,
      "y": 50
    },
    "forearm-armor": {
      "x": 54.025000000000006,
      "y": 40.923824959481365
    },
    "cape": {
      "x": 58.84,
      "y": 53.87
    }
  },
  "3": {
    "cowl": {
      "x": 50.02,
      "y": 10.98
    },
    "shoulder-armor": {
      "x": 50.52,
      "y": 22.62
    },
    "forearm-armor": {
      "x": 50.71,
      "y": 41.55
    },
    "belt": {
      "x": 51.4,
      "y": 44.58
    },
    "boots": {
      "x": 51.9,
      "y": 87.31
    },
    "undersuit": {
      "x": 50.21,
      "y": 47.18
    },
    "cape": {
      "x": 48.65,
      "y": 43.76
    },
    "light-flare": {
      "x": 56.6,
      "y": 43.3
    },
    "sticky-bomb-gun": {
      "x": 69.4,
      "y": 58.4
    }
  }
};

export const BODY_REGION_IDS = new Set<string>(["chest-armor","chest-blade","shoulder-armor","cowl","belt","boots","undersuit","forearm-armor","cape"]);
