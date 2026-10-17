import { bilingual as b, type ArchiveGear, type GearPlate, type GearSource } from "./gear-archive";

const BOOK: GearSource = {
  source: "The Art of The Batman · Alextoons",
  sourceUrl: "https://alextoons.com/blog/brucewaynethebatman",
  sourceTier: "archive",
};
const SPECIMEN_ARCHIVE: GearSource = {
  source: "特约藏家实拍 · 典藏参考档案 / Collector Archive Specimen",
  sourceUrl: "https://alextoons.com/blog/brucewaynethebatman",
  sourceTier: "archive",
};
const RECONSTRUCTION_SOURCE: GearSource = {
  source: "Semper Vigilans 专题概念复原 / Archive Visual Reconstruction",
  sourceUrl: "https://alextoons.com/blog/brucewaynethebatman",
  sourceTier: "archive",
};
const BRANDIT: GearSource = {
  source: "Brandit · MA1 Jacket",
  sourceUrl: "https://brandit-wear.com/en/MA1-Jacket/3149.1.S",
  sourceTier: "official",
};
const ROTHCO: GearSource = {
  source: "Rothco · MA-1 Flight Jacket",
  sourceUrl: "https://www.rothco.com/upload/dealertools/Size%20Charts/MA-1-FlightJacket-SizeChart-8.pdf",
  sourceTier: "official",
};
const CAT: GearSource = {
  source: "CAT Workwear · Trademark Work Pants",
  sourceUrl: "https://catworkwear.com/products/trademark-trouser-black",
  sourceTier: "official",
};
const SHOEI: GearSource = {
  source: "SHOEI · EX-ZERO / CJ-3 / V-480",
  sourceUrl: "https://www.shoei.com/worldwide/en/helmet/fullface/ex-zero/",
  sourceTier: "official",
};

const WALKING_PHOTO: GearPlate = {
  src: "/media/gear-archive/drifter-outfit.jpg",
  title: b("流浪者步行装束", "Drifter walking outfit"),
  caption: b("低檐帽深嵌于兜帽内，围巾掩住下半张脸；重磅夹克袖袋与外挂工具袋轮廓分明。", "The cap nests beneath the heavy hood with a scarf masking the lower face; sleeve pocket and utility cargo pouches clearly visible."),
  stage: b("服装档案照片", "Wardrobe archive photograph"),
  credit: "The Art of The Batman · Unit photography",
  provenance: BOOK,
  preview: "/media/gear-archive/drifter-outfit-preview.jpg",
};
const MAKEUP_PHOTO: GearPlate = {
  src: "/media/gear-archive/dossier-drifter-makeup.jpg",
  title: b("眼周残妆与炭黑晕染", "Cowl residue and smoky eye makeup"),
  caption: b("脱下头罩与兜帽后的眼周实态：化妆部门未清除眼窝炭黑，保留高附着力炭黑在眼睑与眼窝周围形成的晕染与龟裂层。", "With the cowl and hood removed, the remaining black makeup clings to the sockets and lower lids—retaining the smudged, broken residue of high-adhesion pigment."),
  stage: b("造型档案标本", "Costume archive specimen"),
  credit: "特约藏家实拍 · 典藏参考档案 / Collector Archive Specimen",
  provenance: SPECIMEN_ARCHIVE,
};
const BACKPACK_PHOTO: GearPlate = {
  src: "/media/gear-archive/dossier-drifter-backpack.jpg",
  title: b("背包与背带侧向结构", "Backpack and harness in profile"),
  caption: b("实拍档案展示外置多层储物袋、高强度尼龙织带走线与斜向负重受力点。", "Specimen photography showing outer utility pockets, heavy-duty nylon webbing routing, and angled load points."),
  stage: b("装备档案标本", "Equipment archive specimen"),
  credit: "特约藏家实拍 · 典藏参考档案 / Collector Archive Specimen",
  provenance: SPECIMEN_ARCHIVE,
};
const WORKWEAR_PHOTO: GearPlate = {
  src: "/media/gear-archive/dossier-drifter-workwear.jpg",
  title: b("飞行夹克与重型工装裤", "Bomber jacket and heavy work trousers"),
  caption: b("实拍档案记录夹克袖袋拉链、格纹衬衫下摆与大腿外侧垂挂式立体工具袋的立体裁片。", "Specimen photography documenting the bomber sleeve zip pocket, flannel check shirt hem, and suspended 3D utility cargo panels."),
  stage: b("服装档案标本", "Costume archive specimen"),
  credit: "特约藏家实拍 · 典藏参考档案 / Collector Archive Specimen",
  provenance: SPECIMEN_ARCHIVE,
};
const RECONSTRUCTION: GearPlate = {
  src: "/media/gear-archive/turntable-drifter-reconstruction.webp",
  title: b("流浪者四视图", "Drifter four-view sheet"),
  caption: b("Semper Vigilans 专题复原图：正面、四分之三、侧面与背面形态。", "Archive reconstruction: front, three-quarter, side, and back elevations."),
  stage: b("专题概念复原", "Archive visual reconstruction"),
  credit: "Semper Vigilans 专题概念复原",
  provenance: RECONSTRUCTION_SOURCE,
};
const HELMET_FRAME: GearPlate = {
  src: "/media/gear-archive/dossier-drifter-helmet.webp",
  title: b("骑行头盔正面截帧", "Riding helmet, front view"),
  caption: b("电影实景截帧：按扣式短帽檐、三处圆形固定件、深色内置镜片与越野风格护颏。", "Film frame showing the snap-on peak, three round fasteners, dark inner shield, and scrambler chin bar."),
  stage: b("电影画面截帧", "Film frame"),
  credit: "Warner Bros. / DC · via Spotern",
  provenance: {
    source: "The Batman · film frame via Spotern",
    sourceUrl: "https://medias.spotern.com/spots/w640/383/383390-1672495654.jpg",
    sourceTier: "archive",
  },
};

export const DRIFTER_PART_RECORDS: Readonly<Record<string, ArchiveGear>> = {
  "drifter-cap": {
    id: "drifter-cap",
    name: b("鸭舌帽", "Baseball cap"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("低矮短帽檐深嵌于兜帽内层，作为步行渗透时的第一层阴影遮蔽。", "A low cap brim nested deep inside the hood, casting the first line of facial shadow during on-foot infiltration."),
    film: b("布鲁斯将鸭舌帽深压在兜帽内，帽檐与围巾共同将面部曝光限制在极窄的眼眶视野中。这是穿行哥谭闹市区时隔绝视线追踪的第一道物理屏障。", "Bruce pulls the cap low beneath his heavy hood, teaming the brim with his scarf to restrict facial exposure to a narrow eye slit—a physical barrier breaking visual tracking in crowded Gotham streets."),
    design: b("深色兜帽内露出一圈磨损的暖色帽檐边缘，打破了头部纯黑剪影的单一反光，使其更具底层街头流浪者的随意感，掩盖战术伪装意图。", "The worn, warmer-toned brim breaking from beneath the dark hood disrupts uniform light reflection, mimicking the unkempt layering of an anonymous street wanderer to conceal tactical intent."),
    plates: [WALKING_PHOTO],
    sources: [BOOK],
  },
  "drifter-hood": {
    id: "drifter-hood",
    name: b("连帽内搭与兜帽", "Hooded layer"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("重磅深色连帽衫内搭于飞行夹克之下，兜帽随步行隐匿与机车突防状态快速切换。", "A heavyweight dark hoodie worn under the bomber, swiftly alternating between pedestrian evasion and high-speed riding."),
    film: b("街头步行时，重磅棉质兜帽紧裹鸭舌帽形成深邃阴影；跨上机车换戴头盔后，兜帽自然堆叠于颈后与夹克立领之间，兼作风阻缓冲。", "On foot, the heavy cotton hood swallows the cap in deep shadow; mounted on the motorcycle, it drops to the nape between the neck and bomber collar, doubling as a wind buffer."),
    design: b("双层厚织棉布的柔软垂坠感与 MA-1 夹克膨胀的尼龙袖管形成质感反差。领口与颈周层叠堆积的织物，有效消解了布鲁斯原本宽阔利落的肩颈线条。", "Heavyweight double-knit cotton contrasts sharply with the bulky nylon bomber sleeves, softening and obscuring Bruce's broad athletic neck and shoulder contours."),
    plates: [WALKING_PHOTO, MAKEUP_PHOTO],
    sources: [BOOK],
  },
  "drifter-eyes": {
    id: "drifter-eyes",
    name: b("眼部烟熏妆", "Smoky eye makeup"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("脱下头罩后残留在眼眶周围的炭黑晕染，是战衣状态延伸至日常肉身的视觉印记。", "Smudged black residue clinging around the eye sockets after removing the cowl, visually bridging his vigilantism with civilian reality."),
    film: b("布鲁斯脱下重甲头罩后，眼周始终附着洗不净的黑色油彩。当他拉低围巾穿行于街头，这层残存的烟熏眼妆具象化了他游荡在“蝙蝠侠”与“布鲁斯·韦恩”双重身份夹缝中的游离状态。", "When Bruce removes the cowl, oily black smudges remain fixed around his eye sockets. Slipping down his scarf in daylight, this lingering shadow embodies his detached existence suspended between Batman and Bruce Wayne."),
    design: b("化妆设计总监内奥米·唐恩（Naomi Donne）颠覆了传统电影男主角的修饰感，参考柯特·科本（Kurt Cobain）的疲惫颓靡质感。团队让帕丁森实际戴上头罩剧烈活动后再行摘除，记录下眼部妆容在汗水与皮革摩擦中形成的真实脱落痕迹（cowl residue），以此为基准调配出耐水性高附着力炭黑膏体。苍白面容、凌乱湿发与深凹眼眶的黑色残痕，共同呈现出长期处于夜巡重压下的生理消耗。", "Makeup design director Naomi Donne rejected conventional leading-man grooming, drawing on Kurt Cobain’s exhausted grunge appearance. Trials were conducted where Pattinson wore the cowl through strenuous movement to map genuine sweat and friction wear—the authentic 'cowl residue'—replicated with durable, high-adhesion black pigment. A hollowed pallor, unwashed hair, and sunken dark eye sockets together visualize physical depletion under relentless nocturnal vigils."),
    plates: [MAKEUP_PHOTO, WALKING_PHOTO],
    sources: [BOOK],
  },
  "drifter-face-cover": {
    id: "drifter-face-cover",
    name: b("遮脸围巾", "Face covering"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("深色弹力混纺织物包裹颈部，拉起时彻底遮盖鼻梁、下颌与胡茬，仅留露双眼。", "A dark stretch-blend fabric looped around the neck, pulled high over the bridge of the nose, jaw, and stubble to isolate the eyes."),
    film: b("与深檐帽、兜帽形成三重咬合。遮掩下半张脸不仅避免街头监控与巡警的面部识别，在雨夜骑行时还能阻挡冷风与泥水飞溅。", "Interlocking with the cap and hood into a three-tier shield. Covering the lower face foils street-level facial recognition cameras and patrols while repelling rain, mud, and road spray during nocturnal rides."),
    design: b("选用无缝管状或粗织折叠结构，边缘自然卷曲。不规则的垂坠褶皱弱化了面部下颚轮廓，比战术防毒面罩或印花头巾更低调且不易引起警觉。", "The raw, rolling edges and relaxed drape blur the sharp jawline, offering complete facial concealment without the aggressive, conspicuous silhouette of tactical masks."),
    plates: [WALKING_PHOTO, BACKPACK_PHOTO],
    sources: [BOOK],
  },
  "drifter-jacket": {
    id: "drifter-jacket",
    name: b("MA-1 式飞行夹克", "MA-1-style bomber jacket"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("宽松重磅飞行夹克具备罗纹领口、袖口与下摆，左上臂设有军规拉链袖袋与暗藏储物余量。", "A roomy heavy-spec bomber featuring ribbed trims, insulated barrel sleeves, and a zipped upper-arm pocket with concealed utility volume."),
    film: b("宽松的版型轻松容纳内部连帽衫与多层暗袋。油污与风雨侵蚀的暗黑缎面在霓虹光影与昏暗雨巷中形成钝感反射，毫不引人注目地游走于街头。", "The oversized fit accommodates the thick hoodie and hidden equipment. Its dull, weather-beaten sheen absorbs neon reflections in rain-soaked alleys, blending effortlessly into dockside crowds."),
    design: b("原型汲取自经典美军 MA-1 飞行夹克（对照 Brandit 与 Rothco 款式结构）。饱满圆润的肩袖剪裁有效掩盖了布鲁斯长期格斗训练带来的精悍肌肉轮廓，呈现蓝领工人的粗粝体态。", "Derived from classic military MA-1 patterns (benchmarked against Brandit and Rothco models). The billowing sleeve and shoulder drape effectively disguises Bruce’s athletic fighting physique under a generic working-class silhouette."),
    plates: [WORKWEAR_PHOTO, WALKING_PHOTO],
    sources: [BOOK, BRANDIT, ROTHCO],
    brandReferences: [{
      name: "Brandit · MA1 Jacket",
      status: b("候选款式", "Candidate model"),
      detail: b("罗纹边缘、翻盖口袋与拉链袖袋对应 MA-1 结构。", "Ribbed edges, flap pockets and a zipped sleeve pocket follow the MA-1 construction."),
      source: BRANDIT,
    }, {
      name: "Rothco · MA-1 Flight Jacket",
      status: b("候选款式", "Candidate model"),
      detail: b("另一项品牌线索；保留与 Brandit 的款式对照。", "A second identification candidate, retained alongside Brandit for comparison."),
      source: ROTHCO,
    }],
  },
  "drifter-shirt": {
    id: "drifter-shirt",
    name: b("格纹衬衫", "Checked shirt"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("露出于夹克罗纹下摆下方的粗纺暗格衬衫，以不对称破损边缘构建平民劳工层叠感。", "Heavy-check flannel peeking below the bomber's ribbed hem, adding blue-collar texture through asymmetric raw edges."),
    film: b("大部分被上层夹克裹住，仅在骑行俯身或跨步时露出灰暗格纹下摆。这一抹生活化织物打破了纯战术色块的警觉感，使整套着装更符合无家可归或倒班工人的混搭特质。", "Largely tucked beneath the jacket, showing its dark check hem only when leaning over the bike or striding forward—a flash of mundane textile dispelling any paramilitary look to mimic a shift worker's casual layering."),
    design: b("细密法兰绒格纹经过做旧与水洗处理，下摆边缘留有摩擦毛边。它在紧绷的工作裤与短身夹克之间形成自然的色彩与质感过渡层。", "Washed and distressed flannel with frayed hems creates a casual buffer between rigid work trousers and the cropped bomber, breaking monochromatic tactical stiffness."),
    plates: [WORKWEAR_PHOTO],
    sources: [BOOK],
  },
  "drifter-trousers": {
    id: "drifter-trousers",
    name: b("工具袋工作裤", "Tool-pocket work trousers"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("耐磨帆布与抗撕裂双层补强拼缝，腰际垂挂外置工具包，兼具器材隐蔽携带与高强度活动能力。", "Heavy canvas trousers reinforced with abrasion-resistant panels and hanging holster tool pockets for rugged mobility and concealed utility."),
    film: b("两侧外垂工具袋在大腿前侧形成独立储物空间，便于在不解开外套的情况下盲操取放轻型撬锁工具或随身侦查配件。深色膝部耐磨垫可承受街头攀爬与潮湿地面下跪侦查。", "Suspended holster pockets over the thighs offer blind access to lockpicks or reconnaissance gear without unzipping the jacket. Reinforced knee panels withstand rough pavement climbing and wet surveillance kneels."),
    design: b("整体版型与分片剪裁高度吻合 CAT Trademark Work Pants 灰黑款。双层膝盖补强、裤腿多功能袋及垂挂式工具兜，完全符合曼哈顿码头工人与重工维修技师的标准化装束，隐形于城市劳工群体中。", "Cut and paneling match CAT Trademark Work Pants in grey/black. Suspended tool holsters, reinforced knees, and heavy fabric echo Manhattan dockworker utility wear, achieving urban invisibility through blue-collar authenticity."),
    plates: [WORKWEAR_PHOTO, WALKING_PHOTO],
    sources: [BOOK, CAT],
    brandReferences: [{
      name: "CAT Workwear · Trademark Work Pants · Grey / Black",
      status: b("外观匹配", "Visual match"),
      detail: b("灰黑拼色、外置工具袋与补强布局相近。", "The grey/black panels, hanging tool pockets and reinforcement layout closely correspond."),
      source: CAT,
    }],
  },
  "drifter-boots": {
    id: "drifter-boots",
    name: b("系带靴", "Lace-up boots"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("深色油皮防滑系带短靴，厚重外底提供机车骑行脚踏抓地力与复杂废墟地形的减震支撑。", "Oiled black lace-up boots with aggressive lug soles, engineered for motorcycle peg grip and debris-strewn foot pursuit."),
    film: b("宽大裤腿自然遮盖靴筒，仅露出沾满哥谭泥浆与工业机油的硬质加固鞋头。无论是疾速操控机车挡杆还是泥泞积水路面突进，均提供可靠制动与支撑。", "Roomy trouser cuffs fall over the shafts, showing only mud-splattered, reinforced toes. Built to kick motorcycle shifters into gear and maintain traction through Gotham’s wet, grease-covered pavements."),
    design: b("结合经典工装伐木靴与战术通勤靴特征。重叠裁片、金属快扣与厚底压条强化硬朗工业感，皮革表面的污渍做旧强化布鲁斯日夜沉沦于哥谭街头的行迹。", "Blending logger boots with tactical durability. Stitched overlays, speed hooks, and deep commando lugs communicate industrial resilience, distressed with realistic grime from the city underbelly."),
    plates: [RECONSTRUCTION],
    sources: [BOOK],
  },
  "drifter-backpack": {
    id: "drifter-backpack",
    name: b("背包", "Backpack"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("深色多仓位重型军规战术背包，加宽受力肩带紧贴夹克，专为便装携带折叠蝙蝠战衣设计。", "A multi-compartment tactical pack with heavy-duty load straps, specifically proportioned to conceal and transport the stowed Batsuit."),
    film: b("布鲁斯穿行街头时的装备包。在换装前，折叠的防弹战衣、战术头罩与核心抓钩装备存放在包内主仓。正如帕丁森形容的‘像是更脏乱版的超人电话亭’，背包承载着他从街头便装快速切换至战备状态所需的全套装备。", "The Drifter's gear pack. Before transformation, the folded armor plates, cowl, and grapnel system are stowed inside its main compartment—described by Pattinson as a 'grimy version of Superman going into the phone box' where he transitions from street clothes into combat gear."),
    design: b("选用粗粝帆布与高强度尼龙织带，外置多组拉链副袋与受力扣具。侧面与背面视角保留饱满的装载容积，加宽尼龙肩带紧紧压在蓬松夹克上，凸显负重穿行的压迫感。", "Constructed with rugged canvas and heavy nylon webbing, featuring outer utility pockets and load-stabilizing straps. The packed volume presses into the bomber jacket, conveying the tangible weight of the armor within."),
    plates: [BACKPACK_PHOTO, WORKWEAR_PHOTO],
    sources: [BOOK],
  },
  "drifter-helmet": {
    id: "drifter-helmet",
    name: b("摩托头盔与内置镜片", "Motorcycle helmet and inner shield"),
    category: b("流浪者装束", "Drifter outfit"),
    summary: b("定制黑色复古越野全盔，集成内置暗色护目镜、三点按扣短帽檐与前突防风护颏。", "Customized all-black vintage scrambler helmet with integrated retractable dark shield, three-stud brow peak, and scrambler chin bar."),
    film: b("机车高速穿行时的专属防护总成。深色内置镜片彻底遮断外界视线，前突紧凑的越野护颏兼具防风防尘与钝击缓冲，填补了未佩戴蝙蝠头罩时的头部防护空缺。", "Bruce's high-speed riding headgear. The tinted inner shield conceals his gaze, while the aggressive chin bar deflects cold air and road debris, protecting his face without relying on the Batsuit cowl."),
    design: b("精确对标 SHOEI EX-ZERO 定制化方案：内嵌式 CJ-3 暗色镜片提供极简无框护目视野，额部通过三颗圆形镀黑按扣固定 V-480 哑光短帽檐。拆卸外露装饰并全黑化处理，契合布鲁斯纯粹务实、无冗余商标的地下改装风格。", "Directly matched to a customized SHOEI EX-ZERO: featuring an internal drop-down CJ-3 smoke shield and a snap-on V-480 peak. Stripped of commercial branding and blacked out, reflecting Bruce’s unbadged, pragmatic garage craftsmanship."),
    plates: [HELMET_FRAME],
    sources: [SHOEI],
    brandReferences: [{
      name: "SHOEI · EX-ZERO + CJ-3 + V-480",
      status: b("外观匹配", "Visual match"),
      detail: b("内置镜片、三按扣短帽檐与护颏轮廓相近；深色镜片配置可作对照。", "The inner shield, three-snap peak and chin profile closely correspond; a dark shield configuration provides a comparison."),
      source: SHOEI,
    }],
  },
};
