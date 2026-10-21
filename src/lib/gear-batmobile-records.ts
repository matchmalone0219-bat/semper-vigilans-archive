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
      "剥离原车顶与外饰、基于重载钢架彻底重构的改装肌肉车车体。车尾向外延伸为气动尾鳍，兼顾高速下压力与后置引擎散热。",
      "A muscle-car chassis stripped of civilian panelling and rebuilt on a heavy-duty steel frame, extending rearward into functional aerodynamic fins.",
    ),
    film: b(
      "里夫斯要求战车在黑夜中宛如不可阻挡的恐怖巨兽破空现身；摄影指导格雷格·弗莱瑟（Greig Fraser）先期利用缩比实体模型反复测试掠射布光，以低角度微光勾勒其凌厉轮廓。",
      "Reeves wanted the machine to burst from shadows like an unrelenting creature of horror; cinematographer Greig Fraser utilized physical scale models to calibrate raking rim light along its predatory profile.",
    ),
    filmDetails: [
      b(
        "里夫斯要求战车在黑夜中宛如不可阻挡的恐怖巨兽破空现身；摄影指导格雷格·弗莱瑟（Greig Fraser）先期利用缩比实体模型反复测试掠射布光，以低角度微光勾勒其凌厉轮廓。",
        "Reeves wanted the machine to burst from shadows like an unrelenting creature of horror; cinematographer Greig Fraser utilized physical scale models to calibrate raking rim light along its predatory profile.",
      ),
      b(
        "在雨夜追击的高速实录中，双侧尾鳍高高耸立于深红尾灯之上，形成一道坚固的侧向防护翼板，将中央轰鸣外露的双涡轮增压后置引擎严密包络。",
        "In high-speed pursuit footage, the twin fins rise flanking the crimson tail markers, forming protective aerodynamic shields that frame the thundering exposed rear powerplant.",
      ),
    ],
    design: b(
      "布鲁斯·韦恩自制改装理念的直接体现：脱离了韦恩企业完备工业流水线的部件供给，他直接取用老式肌肉车底盘，在地下工坊内亲手切除车顶、重焊主梁结构。",
      "Bruce Wayne's mechanical obsession materialized: devoid of Wayne Enterprises' corporate supply lines, he repurposed an old muscle-car platform, chopping the roof and re-welding structural frame rails in subterranean isolation.",
    ),
    designDetails: [
      b(
        "整车拒绝任何多余的华丽装饰，每一道冲压棱线皆服务于力量感与实战抗损。钦伦德（James Chinlund）将这套构思确立为：保留经典道奇战马（Charger）的肌肉基因，但在韦恩塔地底改造为一辆兼具高强度撞击与越障能力的改装战车。",
        "Stripped of decorative luxury, every stamped crease answers to brute force and combat survivability. James Chinlund defined the concept: preserving the muscular stance of a classic Dodge Charger, re-engineered in the depths of Wayne Tower for heavy impact and barrier breaching.",
      ),
      b(
        "由高空或高位视角俯瞰，车体顶梁、轮拱与进气道的走线自然收束为一道冷峻的蝙蝠头罩暗纹。车表覆盖特种耐火哑光黑涂层，既在暴雨中消除反光以维持隐蔽，又具备抵御近距火网的高温阻燃特性。",
        "Viewed from elevated perches, the cabin canopy, blistered fenders, and intake channels subtly resolve into a sharp bat cowl motif. Matte-black fire-retardant skin eliminates reflective sheen in rainstorms while resisting direct blast heat.",
      ),
      b(
        "车尾气动尾鳍的设计由阿什·索普（Ash Thorp）主导成型：团队摒弃了刻板夸张的传统翼片，将车尾外侧边缘向后、向外拉出两柄双侧气动导流板，在兼顾高速下压力的同时为中央引擎让出巨大的排气风道。",
        "The aerodynamic fins were conceived by Ash Thorp: breaking away from overt theatrical wings, the rear flanks stretch into twin aero blades that stabilize high-speed tracking while venting heat around the exposed powerplant.",
      ),
      b(
        "整车保持未经涂饰的硬核工业改装质感，在哥谭雨夜与窄巷穿行中兼具低调隐匿性与实战耐久度。",
        "The vehicle deliberately maintains an unpolished industrial silhouette, slipping unnoticed through Gotham's decaying avenues with durable utilitarian focus.",
      ),
    ],
    plates: [P.frame, P.thorpRear, P.thorpSide, P.rearElevation],
  }),
  part("frame", {
    name: b("防撞杠与全车贯通钢梁", "Front Bumper & Longitudinal Spine"),
    summary: b(
      "从前部推土撞角贯穿全车直至尾梁的实心硬化钢骨架，专为极端突防撞击与吸收高能冲击而铸造。",
      "A massive hardened-steel backbone extending from front ram bumper to tail assembly, engineered for heavy breaching impact and kinetic absorption.",
    ),
    film: b(
      "功能绝对凌驾于外形：战车被赋予无论前方遭遇重型障碍、路障或追击拦截皆能持续突防、绝不停滞的物理破坏力。",
      "Function rigorously dictating form: the vehicle is engineered to hammer forward uninterrupted, blowing through obstacles and blockades regardless of frontal resistance.",
    ),
    design: b(
      "整辆战车的骨骼支柱：一道坚不可摧的实心重载钢梁纵贯底盘，布鲁斯正是围绕这套推土撞角与受力中脊逐步构建出整车的悬挂与装甲外壳。",
      "The physical backbone of the machine: an impenetrable structural steel spine traverses the chassis, around which Bruce fabricated the suspension, roll cage, and ballistic skin.",
    ),
    designDetails: [
      b(
        "前端配备高韧性实心钢制推土防撞杠，直接咬合在纵梁前端，在正面高速碰撞中吸收全部反作用力，赋予其直接撞碎水泥砖墙、横扫拦截车流的破障破坏力。",
        "The forward solid-steel ramming bumper integrates directly into the longitudinal spine, absorbing collision forces and allowing the vehicle to breach masonry walls and scatter vehicular blockades.",
      ),
      b(
        "底盘经深度加固并维持极低离地间隙以降低重心；侧裙下方布置大通量排气管路，后悬挂专门追加了特级多级阻尼避震器，以稳固承托车尾沉重的机械配重。",
        "The reinforced floor pans hug the pavement for maximum ground effects; heavy side exhausts run flush beneath the sills, backed by dual heavy-duty shock absorbers to support the massive tail bias.",
      ),
    ],
    plates: [P.frame, P.rearElevation],
  }),
  part("cage", {
    name: b("座舱防滚架与尾部联轴骨架", "Roll Cage & Rear Axle Subframe"),
    summary: b(
      "全面包裹乘员座舱并向后硬连至后轴的厚壁管状框架，为极端翻滚与结构扭曲提供最终生存保障。",
      "Heavy tubular steel lattice encircling the cockpit and bridging to the rear axle, engineered for rollover survival and high-torsion rigidity.",
    ),
    film: b(
      "自侧窗与后挡风玻璃望去，黑色厚壁防滚钢管紧贴座舱内壁，以多点三角支撑包裹着狭窄的驾驶座。",
      "Visible through side and rear glazing, structural black tubing hugs the cabin perimeter, locking the cramped driving cell in multi-point triangulated support.",
    ),
    design: b(
      "独立受力笼式结构：自前挡风立柱紧密包络座舱，并在后部向下延伸焊死在后轴托架与引擎外框上，将车顶管梁与底盘钢架熔铸为不可分割的抗扭刚体。",
      "An integrated survival shell: sweeping from the A-pillars to encompass the cabin, then anchoring directly into the rear axle cradle and engine bulkheads for rigid torsional union.",
    ),
    designDetails: [
      b(
        "工程手稿严格标注“全焊接点必须具备 100% 极限抗撕裂强度”。主防滚环、X 形交叉强化斜撑与侧窗上纵管直接分担了车顶与底盘的应力，即使在腾空飞跃与数吨重击下亦绝不变形。",
        "Technical drafts require 100% durability and full-penetration weld integrity. The primary hoop, X-bracing, and overhead rails absorb kinetic crush energy, keeping the driver envelope intact under airborne landings and rollover impacts.",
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
      "特效团队在车尾安装喷火装置：深红尾灯之间喷出真实火焰，在夜景追逐戏中带来强烈的视听冲击与压迫感。",
      "The special effects unit rigged genuine ignition flues into the tail assembly: framed by glowing red lights, roaring jet flame blasts into the dark, creating powerful visual impact during night chases.",
    ),
    design: b(
      "概念图将外露引擎放在后轴上方，中央喷口强化加速时的力量感。实拍汽油车的工作发动机设在前舱，车尾则以塑料和铝制假引擎搭配甲醇喷火装置完成效果。",
      "The concept places an exposed engine over the rear axle, with a central outlet emphasizing acceleration. On the petrol filming cars, the working engine was up front; a plastic-and-aluminum dummy rear engine housed methanol flame effects.",
    ),
    designDetails: [
      b(
        "全开放式造型展现银色金属引擎外壳、排气弯管与涡轮立管；密集管路和喷口让车尾保留强烈的高温机械观感。",
        "The open design exposes a silver metallic engine shell, headers and turbo risers, using dense pipework and the flame outlet to suggest heat and mechanical force.",
      ),
      b(
        "实拍阶段剧组共打造四台战车实车（含三台重型内燃机动力车与一台定制大扭矩静音电动特技车）。电动底盘节省出的前舱空间为精密车载特技液压设备提供了充足的配装容积。",
        "Production built four functional hero vehicles (three powered by combustion powerplants and one custom high-torque electric rig). The electric chassis freed up frontal volume to house complex stunt and camera rigs.",
      ),
    ],
    plates: [P.filmRear, P.engine, P.rearStructure],
  }),
  part("wheels", {
    name: b("全地形热熔战术轮胎（蝙蝠胎纹）", "Tactical All-Terrain Tyres (Bat Tread)"),
    summary: b(
      "特宽全地形重载防弹轮胎，深槽定制蝙蝠胎纹兼顾了泥泞脱困与恶劣路面强力抓地。",
      "Extra-wide heavy-duty puncture-resistant tyres with custom deep-groove Bat Tread engineered for mud clearance and aggressive off-road traction.",
    ),
    film: b(
      "底盘调校兼顾了平路极速与高落差飞跃：定制大行程独立悬挂与坚固轮毂共同承受住了越过火海与从断桥腾空下坠的剧烈触地冲击。",
      "Chassis geometry balances high-speed tracking and high-altitude jumps: long-travel independent suspension and forged steel hubs withstand brutal impacts from fiery leap landings.",
    ),
    design: b(
      "枪灰色磨损涂层的锻造钢制轮毂，搭配宽体全地形胎壁。胎面开有特制的蝙蝠胎纹，加深的深槽花纹块兼顾了泥水排导与碎石路面的咬合抓地力。",
      "Gunmetal forged-steel wheels wrapped in wide all-terrain rubber. The custom Bat Tread features deep, wide-spaced lugs engineered for mud evacuation and high-friction grip on debris-strewn roads.",
    ),
    designDetails: [
      b(
        "轮拱内侧预留超大行程悬挂回弹间隙，匹配大尺寸宽幅外抛轮距，结合多活塞赛车卡钳与高抗热衰退碳陶瓷刹车盘，确保高速追猎时的毫秒级制动力。",
        "Substantial fender clearance accommodates violent wheel articulation, coupled with a wide track offset and multi-piston calipers clamped to high-temp brake rotors for instantaneous deceleration.",
      ),
    ],
    plates: [P.rearStructure],
  }),
  part("cockpit", {
    name: b("战术驾驶舱与全景环视", "Tactical Cockpit & 360° Panoramic Rig"),
    summary: b(
      "单兵战斗坐席、定制三辐运动方向盘与发光战术终端构成的极简驾驶舱，支持 360 度自由环顾。",
      "Minimalist driving cell housing a single bucket seat, three-spoke wheel, and auxiliary tactical displays, supporting 360-degree free cabin inspection.",
    ),
    film: b(
      "夜间驾驶舱内仅靠发光的按键背光与侧向中控屏幕照亮布鲁斯冷峻的面孔；剥离了传统民用轿车的一切隔音与舒适内衬，纯粹服务于人车合一的极限操控。",
      "Illuminated solely by backlit switches and auxiliary CRT displays, the austere cabin strips away all soundproofing and passenger comfort, locking the driver into complete mechanical unison.",
    ),
    design: b(
      "极度压低的防弹挡风玻璃与轻量化仪表台：方向盘包裹防滑皮革，中央控制台由铸铝与裸钢打造，金属换挡杆与气动增压阀触手可及。",
      "A chopped ballistic windshield fronting a Spartan dashboard: leather-bound steering rim, raw cast-aluminum console, and mechanical shifters within immediate glove reach.",
    ),
    designDetails: [
      b(
        "座舱副驾侧与后侧空间全部让位于电气走线管箱、液压管路与车载灭火系统；定制贴合的深桶型赛车座椅为布鲁斯身披重甲时的剧烈侧向过载提供牢固侧向侧翼支撑。",
        "The passenger floor and bulkhead are repurposed for wiring harnesses, hydraulic lines, and suppression gear; the tailored racing bucket seat wedges Bruce's armored torso against lateral G-forces.",
      ),
    ],
    plates: [P.frame, P.engine],
  }),
].map((record) => [record.id, record]));

/** Former dossier anchors that now resolve to a Batmobile part. */
export const BATMOBILE_RECORD_ALIASES: Readonly<Record<string, string>> = { turbine: "batmobile-engine", "batmobile-fins": "batmobile-body" };
