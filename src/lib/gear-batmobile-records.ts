import type { ArchiveGear, Bilingual, GearPlate, GearSource } from "./gear-archive";

// Local helper keeps this module free of runtime imports, so gear-archive can import the shared plates.
const b = (zh: string, en: string): Bilingual => ({ zh, en });

// Batmobile part dossiers. Facts follow the "The Batmobile" chapter of The Art of The Batman
// (body text, James Chinlund's sidebars and his handwritten sketch notes) and its unit photography.
const BOOK: GearSource = {
  source: "The Art of The Batman · Alextoons",
  sourceUrl: "https://alextoons.com/blog/thebatmobile",
  sourceTier: "archive",
};
const THORP: GearSource = {
  source: "Ash Thorp · ALT Creative",
  sourceUrl: "https://www.altcinc.com/work/batman",
  sourceTier: "official",
};
const SHEET = b("设定集图版", "Art-book plate");
const CONCEPT = b("概念设计", "Concept design");
const FILM = b("影片画面", "Film frame");

const sheet = (src: string, preview: string, zh: string, en: string, captionZh: string, captionEn: string): GearPlate => ({
  src,
  preview,
  title: b(zh, en),
  caption: b(captionZh, captionEn),
  stage: SHEET,
  credit: "The Art of The Batman",
  provenance: BOOK,
});

export const BATMOBILE_PLATES = {
  frame: sheet(
    "/media/gear-archive/batmobile-frame.jpg",
    "/media/gear-archive/batmobile-frame-preview.jpg",
    "车架与防滚架草图",
    "Frame and roll-cage sketches",
    "Chinlund 的侧视草图标出前后轴、车灯位置与车尾框架，下方一幅为“防滚架制作”。",
    "Chinlund's side elevations mark the axles, headlight space and tail-end cage; the lower drawing is titled “fabrication of roll cage”.",
  ),
  rearElevation: sheet(
    "/media/gear-archive/batmobile-rear-elevation.jpg",
    "/media/gear-archive/batmobile-rear-elevation-preview.jpg",
    "车尾正视与车身草图",
    "Rear elevation and bodywork sketches",
    "车尾正视图旁注“防滚架需要 100% 耐用”与“焊点要牢”，下方透视图标出火焰排气口与车门板细节。",
    "The rear elevation notes “Roll cage needs 100% durability” and “strong weld points”; the perspective below marks flame-exhaust openings and door panelling.",
  ),
  rearStructure: sheet(
    "/media/gear-archive/batmobile-rear-structure.jpg",
    "/media/gear-archive/batmobile-rear-structure-preview.jpg",
    "车尾框架与蝙蝠胎纹",
    "Rear framework and bat tread",
    "车尾框架包住引擎，右侧画出轮胎截面与“蝙蝠胎纹”。",
    "The rear framework surrounds the engine; the right column draws tyre sections and the “bat tread”.",
  ),
  engine: sheet(
    "/media/gear-archive/engine-layout.jpg",
    "/media/gear-archive/engine-layout-preview.jpg",
    "后置引擎布局草图",
    "Rear engine layout sketches",
    "俯视图注明引擎压在后轮上方，侧视图标出变速箱与座舱后部的关系。",
    "The top view notes that the engine sits over the rear wheel; the side view relates the transmission to the rear of the cab.",
  ),
  thorpRear: {
    src: "/media/gear-archive/batmobile-a.jpg",
    title: b("Ash Thorp 设计 · 车尾", "Ash Thorp design · rear"),
    caption: b("车尾正视：两侧尾鳍向外伸展，中间是外露的引擎。", "Rear view: the fins stretch outward on either side of the exposed engine."),
    stage: CONCEPT,
    credit: "Ash Thorp / ALT Creative",
    provenance: THORP,
  },
  thorpSide: {
    src: "/media/gear-archive/batmobile-b.jpg",
    title: b("Ash Thorp 设计 · 车尾斜侧", "Ash Thorp design · rear three-quarter"),
    caption: b("车尾斜侧剪影，引擎位于后轮上方，尾鳍向后延伸。", "Rear three-quarter silhouette with the engine above the rear wheel and the fin reaching back."),
    stage: CONCEPT,
    credit: "Ash Thorp / ALT Creative",
    provenance: THORP,
  },
  filmRear: {
    src: "/media/engine.jpg",
    title: b("影片画面 · 车尾", "Film frame · rear"),
    caption: b("红色尾灯之间露出引擎与车尾框架，蝙蝠侠站在车后。", "The engine and rear framework sit between the red tail lights as Batman stands behind the car."),
    stage: FILM,
    credit: "The Batman · 2022",
    provenance: { source: "BatcaveCN · 现有专题图片库", sourceUrl: "https://github.com/matchmalone0219-bat/semper-vigilans-archive/blob/main/public/media/engine.jpg", sourceTier: "archive" },
  },
} satisfies Record<string, GearPlate>;

const P = BATMOBILE_PLATES;
const CATEGORY = b("蝙蝠战车部位", "Batmobile part");
const USAGE = b("用途与制作", "Use & production");
// The design tab shows designDetails when present, so the lead design paragraph is folded in first.
const part = (id: string, record: Omit<ArchiveGear, "id" | "category" | "sources" | "usageLabel">): ArchiveGear => ({
  id: `batmobile-${id}`,
  category: CATEGORY,
  usageLabel: USAGE,
  sources: id === "engine" ? [BOOK, {
    source: "Road & Track · Dominic Tuohy / James Chinlund",
    sourceUrl: "https://www.roadandtrack.com/car-culture/a40773532/the-batman-batmobile/",
    sourceTier: "press",
  }] : [BOOK],
  ...record,
  designDetails: [record.design, ...(record.designDetails ?? [])],
});

export const BATMOBILE_PART_RECORDS: Readonly<Record<string, ArchiveGear>> = Object.fromEntries([
  part("body", {
    name: b("车身与气动外廓", "Bodywork & Aero Silhouette"),
    summary: b(
      "剥离原车顶与民用饰板、在钢架上重构的改装肌肉车车体。车尾两侧向外伸展为导流尾鳍，包夹外露的后置引擎。",
      "A muscle-car body stripped of civilian panels and rebuilt on a heavy steel frame, extending rearward into twin fins framing the exposed engine.",
    ),
    film: b(
      "里夫斯希望战车在夜色中像恐怖片里的危险造物般现身；摄影指导格雷格·弗莱瑟（Greig Fraser）先用缩比模型测试低角度掠射光，勾勒出车身轮廓。",
      "Reeves wanted the car to emerge from darkness like a threat in a horror film; cinematographer Greig Fraser used scale models to test low raking light across its silhouette.",
    ),
    filmDetails: [
      b(
        "里夫斯希望战车在夜色中像恐怖片里的危险造物般现身；摄影指导格雷格·弗莱瑟（Greig Fraser）先用缩比模型测试低角度掠射光，勾勒出车身轮廓。",
        "Reeves wanted the car to emerge from darkness like a threat in a horror film; cinematographer Greig Fraser used scale models to test low raking light across its silhouette.",
      ),
      b(
        "雨夜追车镜头里，两侧尾鳍立在红色尾灯上方，把中央外露的后置引擎和喷焰口框在车尾视线中心。",
        "In the rain-soaked chase sequence, the twin rear fins rise above the red tail lights, framing the exposed engine and central flame outlet.",
      ),
    ],
    design: b(
      "车身延续布鲁斯自制改装的思路：没有动用韦恩企业的生产线，而是取用老式肌肉车底盘，在地下车间切掉原车顶、重新焊接承重车架。",
      "The bodywork reflects Bruce's home-built approach: rather than drawing on Wayne Enterprises production lines, he started with an old muscle-car chassis, chopped the roof, and welded new structural rails in the underground workshop.",
    ),
    designDetails: [
      b(
        "车身省去了民用轿车的装饰线条，折面与加强筋都服务于抗撞击与耐用性。美术指导詹姆斯·钦伦德（James Chinlund）将其定位为保留经典道奇战马（Charger）轮廓、但在韦恩塔地下改造成可应对冲撞与越障的改装车。",
        "Civilian trim is stripped away so every fold and brace serves impact resistance and durability. Production designer James Chinlund framed it as keeping the stance of a classic Dodge Charger while rebuilding it beneath Wayne Tower for collisions and obstacles.",
      ),
      b(
        "从高位俯瞰，座舱顶梁、宽体轮拱与进气道走向收束出克制的蝙蝠头罩轮廓。车身采用耐高温哑光黑涂层，在雨夜减少反光，也适应近距离火焰与碰撞环境。",
        "From above, the roof rails, flared fenders, and intake lines form a restrained bat-cowl silhouette. A matte-black heat-resistant finish cuts rain glare at night and tolerates nearby flame and debris.",
      ),
      b(
        "车尾尾鳍由阿什·索普（Ash Thorp）主导成型：放弃传统夸张的蝙蝠翼造型，将车尾外侧边缘向后、向外拉成两片气动导流板，兼顾高速行驶稳定，也为中央引擎留出散热与排气空间。",
        "The rear fins were shaped by Ash Thorp: moving away from overt bat-wing motifs, the outer rear flanks stretch back and outward into two aero plates that aid high-speed stability while leaving room around the engine for heat and exhaust.",
      ),
      b(
        "整车保留未经抛光的车间改装质感，漆面与接缝偏重实用与耐久，适合在哥谭湿冷街区与窄巷穿行。",
        "The car keeps an unpolished workshop finish, favoring utility and durability across Gotham's wet streets and narrow alleys.",
      ),
    ],
    plates: [P.frame, P.thorpRear, P.thorpSide, P.rearElevation],
  }),
  part("frame", {
    name: b("防撞杠与全车贯通钢梁", "Front Bumper & Longitudinal Spine"),
    summary: b(
      "从前部钢制防撞杠贯穿底盘直至尾梁的实心钢架，用来承受正面冲撞与分散撞击载荷。",
      "A solid steel frame running from the front ram bumper through the chassis to the rear beam, built to take frontal impacts and distribute collision loads.",
    ),
    film: b(
      "车体结构以冲撞通行优先：在追车与突围场景中，战车需要直接撞开路障、护栏或拦截车辆，保持前进而不因车头受损停摆。",
      "Structure comes before styling: in chase and breakout scenes, the car is built to push through barricades, railings, and blocking vehicles without losing mobility from frontal damage.",
    ),
    design: b(
      "全车以一道贯通底盘的重载钢梁为骨架，布鲁斯围绕前防撞杠与主受力纵梁逐步加装悬挂、防滚架和外层护板。",
      "A heavy steel spine runs the length of the chassis; Bruce built the suspension, roll cage, and outer panels around the front ram bumper and this central load-bearing frame.",
    ),
    designDetails: [
      b(
        "车头装有实心钢制防撞杠，直接连接纵梁前端，在正面碰撞中把冲击力导入主车架，以应对撞穿砖墙与推开拦截车辆的受力需求。",
        "A solid-steel front bumper ties directly into the longitudinal rails, channeling frontal impacts into the main frame when breaching masonry or pushing aside blocking cars.",
      ),
      b(
        "底盘经加强处理并压低离地间隙以降低重心；侧裙下方走大口径排气管，后悬挂配有重载多级减震器，用来承托车尾偏重的机械配重。",
        "The reinforced chassis sits low to keep the center of gravity down; large side exhausts run under the sills, and heavy-duty multi-stage rear shocks carry the weight concentrated over the back axle.",
      ),
    ],
    plates: [P.frame, P.rearElevation],
  }),
  part("cage", {
    name: b("座舱防滚架与尾部联轴骨架", "Roll Cage & Rear Axle Subframe"),
    summary: b(
      "包覆座舱并向后焊连至后轴的厚壁管状钢架，在翻滚、腾空落地与撞击中保护驾驶位结构。",
      "A heavy tubular steel cage encircling the cabin and welded back to the rear axle, protecting the driving cell during rollovers, jumps, and collisions.",
    ),
    film: b(
      "透过侧窗和后窗能看到紧贴座舱内壁的黑色厚壁防滚管，以多点三角支撑围住紧凑的驾驶位。",
      "Visible through the side and rear glazing, black heavy-wall steel tubing hugs the cabin interior, bracing the tight driving space with triangulated supports.",
    ),
    design: b(
      "防滚架自前挡风立柱向后包覆座舱，并延伸焊死在后轴托架与引擎外框上，将车顶管架与底盘钢梁连成整体抗扭结构。",
      "The cage sweeps back from the A-pillars around the cabin and welds directly into the rear axle cradle and engine frame, tying roof tubing and chassis rails into one rigid structure.",
    ),
    designDetails: [
      b(
        "设定集手稿旁注写明防滚架“需要 100% 耐用”且“焊点要牢”。主防滚环、X 形交叉斜撑与侧窗纵管共同分担车顶与底盘受力，应对飞跃落地与翻滚冲击。",
        "The art-book sketches note that the roll cage needs 100% durability and strong weld points. The main hoop, X-bracing, and overhead rails share roof and chassis loads during hard landings and rollovers.",
      ),
    ],
    plates: [P.frame, P.rearElevation, P.rearStructure],
  }),
  part("engine", {
    name: b("后置引擎", "Rear engine"),
    summary: b(
      "后置双涡轮引擎造型与中央喷焰口，构成战车最醒目的机械轮廓；实拍车以假引擎外壳容纳喷火特效装置。",
      "An exposed twin-turbo engine design and central flame outlet define the rear silhouette; the filming cars housed flame effects within a dummy engine assembly.",
    ),
    film: b(
      "特效团队在车尾安装喷火装置：红色尾灯之间喷出真实火焰，在雨夜追逐戏里形成直观的视觉与听觉震慑。",
      "The special effects team rigged real flame units into the tail: fire jets out between the red tail lights, adding immediate visual and acoustic presence during the night chase.",
    ),
    design: b(
      "概念图将外露引擎放在后轴上方，中央喷口强化加速时的机械观感。实拍汽油车的工作发动机设在前舱，车尾则以塑料和铝制假引擎搭配甲醇喷火装置完成效果。",
      "The concept places an exposed engine over the rear axle, with a central outlet emphasizing acceleration. On the petrol filming cars, the working engine was up front; a plastic-and-aluminum dummy rear engine housed methanol flame effects.",
    ),
    designDetails: [
      b(
        "全开放式造型展现银色金属引擎外壳、排气弯管与涡轮立管；密集管路和喷口让车尾保留直接的高温机械观感。",
        "The open layout exposes a silver metallic engine shell, headers, and turbo risers, using dense pipework and the flame outlet to convey heat and mechanical weight.",
      ),
      b(
        "实拍阶段剧组共打造四台战车实车（三台内燃机动力车与一台定制大扭矩静音电动特技车）。电动底盘省出的前舱空间用来安置车载特技与摄影支架设备。",
        "Production built four hero cars (three combustion-powered vehicles and one custom high-torque quiet electric stunt car). The electric chassis freed up front-bay space for stunt hydraulics and camera rigs.",
      ),
    ],
    plates: [P.filmRear, P.engine, P.rearStructure],
  }),
  part("wheels", {
    name: b("全地形战术轮胎（蝙蝠胎纹）", "All-Terrain Tyres (Bat Tread)"),
    summary: b(
      "加宽全地形重载轮胎，深槽定制蝙蝠胎纹兼顾雨夜排水、泥泞脱困与复杂路面抓地。",
      "Extra-wide heavy-duty all-terrain tyres with custom deep-groove Bat Tread built for wet drainage, mud clearance, and rough-surface traction.",
    ),
    film: b(
      "底盘调校兼顾高速直道与跃起落地：长行程独立悬挂和重载轮毂承受住了穿越火场与跃起触地时的剧烈冲击。",
      "Chassis setup balances high-speed runs with hard landings: long-travel independent suspension and heavy hubs absorb the impact of clearing fires and airborne drops.",
    ),
    design: b(
      "枪灰色做旧涂层的锻造钢轮毂搭配宽体全地形轮胎。胎面采用特制蝙蝠胎纹，加深的大块花纹槽兼顾雨水泥泞排导与碎石路面的咬合抓地。",
      "Worn gunmetal forged-steel wheels carry wide all-terrain tyres. The custom Bat Tread uses deep, spaced blocks for water and mud evacuation and grip across broken pavement.",
    ),
    designDetails: [
      b(
        "轮拱内侧预留了较大的悬挂压缩行程，配合加宽轮距、多活塞卡钳与耐高温刹车盘，保证高速追逐中的连续制动表现。",
        "Generous fender clearance allows deep suspension travel, paired with a wide track, multi-piston calipers, and high-temperature rotors for repeated hard braking during chases.",
      ),
    ],
    plates: [P.rearStructure],
  }),
  part("cockpit", {
    name: b("驾驶舱与全景环视", "Cockpit & 360° Cabin View"),
    summary: b(
      "单人桶椅、三辐方向盘与发光辅助仪表构成的极简驾驶舱，支持 360 度自由环顾。",
      "A stripped-down driving cell with a single bucket seat, three-spoke wheel, and lit auxiliary gauges, supporting 360-degree cabin inspection.",
    ),
    film: b(
      "夜戏座舱内仅靠按键背光与中控屏幕照亮布鲁斯的脸；车内拆除了民用车的隔音与舒适内饰，只保留驾驶与操控所需的仪表和开关。",
      "At night, backlit switches and console screens provide the only light on Bruce's face; civilian soundproofing and trim are stripped out, leaving only driving controls and gauges.",
    ),
    design: b(
      "压低的防弹前挡风与轻量化仪表台：方向盘包裹防滑皮革，中控台由铸铝与裸钢制成，金属换挡杆和各类机械拨键布置在触手可及的位置。",
      "A low ballistic windshield fronts a sparse dashboard: a leather-wrapped steering wheel, raw cast-aluminum and steel console, metal shifter, and toggle switches set within reach.",
    ),
    designDetails: [
      b(
        "副驾侧与座舱后部空间让位给线束管箱、液压管路和车载灭火筒；深桶型赛车座椅为穿着护甲的驾驶者在急转与碰撞中提供稳固侧向支撑。",
        "The passenger side and rear bulkhead house wiring boxes, hydraulic lines, and fire-suppression canisters; the deep racing bucket seat braces the armored driver during hard turns and impacts.",
      ),
    ],
    plates: [P.frame, P.engine],
  }),
].map((record) => [record.id, record]));

/** Former dossier anchors that now resolve to a Batmobile part. */
export const BATMOBILE_RECORD_ALIASES: Readonly<Record<string, string>> = { turbine: "batmobile-engine", "batmobile-fins": "batmobile-body" };
