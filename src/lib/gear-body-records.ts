import { bilingual, LOADOUT, SUIT_OVERVIEW, type ArchiveGear, type GearPlate, type GearSource } from "./gear-archive";

const CREDITS: GearSource = {
  source: "The Credits · Glyn Dillon / David Crossman",
  sourceUrl: "https://www.motionpictures.org/2022/03/how-the-batman-costume-designers-created-a-grittier-realer-batsuit/",
  sourceTier: "press",
};
const SLASHFILM: GearSource = {
  source: "/Film · Glyn Dillon / David Crossman",
  sourceUrl: "https://www.slashfilm.com/802930/the-batman-has-a-suit-inspired-by-vietnam-adam-west-and-the-grim-reaper-interview/",
  sourceTier: "press",
};
const loadout = (id: string) => LOADOUT.find((item) => item.id === id)!;
const BOOK_3: GearSource = {
  source: "The Art of The Batman · Alextoons",
  sourceUrl: "https://alextoons.com/blog/2022/8/26/the-art-of-the-batman-pt3",
  sourceTier: "archive",
};
const BOOK_4: GearSource = {
  ...BOOK_3,
  sourceUrl: "https://alextoons.com/blog/2022/8/29/the-art-of-the-batman-pt4",
};
const SAM_WILLIAMS: GearSource = {
  source: "Sam Williams · The Batman costume department",
  sourceUrl: "https://www.zbrushcentral.com/t/sam-williams-the-batman-2022-costume-dept-work/430157",
  sourceTier: "official",
};
const USER_PHOTO: GearPlate["provenance"] = { source: "用户提供 · 实物照片", sourceTier: "archive" };
const photoPlate = (src: string, zh: string, en: string, captionZh: string, captionEn: string, provenance: GearPlate["provenance"] = SAM_WILLIAMS, credit = "Warner Bros. / DC · via Sam Williams"): GearPlate => ({
  src,
  title: bilingual(`实物图 · ${zh}`, `Physical photograph · ${en}`),
  caption: bilingual(captionZh, captionEn),
  stage: bilingual("实物照片", "Physical photograph"),
  credit,
  provenance,
});
const loadoutPlate = (src: string) => [...SUIT_OVERVIEW.plates, ...LOADOUT.flatMap((item) => item.plates)].find((p) => p.src === src);
const artPlate = (src: string, zh: string, en: string, captionZh: string, captionEn: string, provenance: GearSource = BOOK_4): GearPlate => ({
  src,
  // Reuse the loadout plate's preview and its translated note slip for the same art-book page.
  preview: loadoutPlate(src)?.preview,
  annotation: loadoutPlate(src)?.annotation,
  title: bilingual(`设定集图 · ${zh}`, `Art-book concept · ${en}`),
  caption: bilingual(captionZh, captionEn),
  stage: bilingual("设定集图版", "Art-book plate"),
  credit: "The Art of The Batman · Warner Bros. / DC",
  provenance,
});

export const BODY_PART_RECORDS: Readonly<Record<string, ArchiveGear>> = {
  "chest-armor": {
    id: "chest-armor",
    name: bilingual("胸甲", "Chest armor"),
    category: bilingual("胸部防护", "Chest protection"),
    summary: bilingual("独立护板围绕胸前徽记排列，肩带负责固定，板块间的空隙为扭身和出拳保留空间。", "Separate plates surround the chest emblem; shoulder straps secure them while gaps allow torso movement."),
    film: bilingual("胸甲构成战衣正面的主要防护轮廓。徽记嵌在中央，左右护板与下方腹部护片分段衔接，战斗留下的擦痕和凹痕延续到各块表面。", "The chest plates define the suit's protective front. The emblem sits centrally, with separate panels leading into the abdominal plates and visible wear across their surfaces."),
    design: bilingual("David Crossman 从防弹背心和越战时期防护背心的拆解中提取多层凯夫拉织物的概念，把它转化为躯干上的独立面板。Glyn Dillon 的马术防护背心参照则强调板块之间的活动余量。肩带属于胸部装具，但保留织带与甲片的材质区别。", "Crossman's vest studies informed the layered panel design; Dillon's equestrian-vest reference emphasized articulation. The shoulder straps belong to the chest assembly while retaining their woven character."),
    plates: [
      photoPlate("/media/gear-archive/dossier-chest-armor-photo.jpg", "胸甲", "Chest armor", "设定集中的服装实物照片，展示胸甲、嵌入徽记与肩部连接。", "Costume photography from the art book shows the chest plates, inset emblem and shoulder connections.", BOOK_3, "The Art of The Batman · Unit photography"),
      artPlate("/media/gear-archive/dossier-chest-armor-concept.jpg", "胸甲分片", "Chest panels", "设定集的三维设计图展示胸甲分片与肩带连接。", "The art-book 3D design shows separate chest panels and shoulder-strap connections."),
    ],
    sources: [SLASHFILM, BOOK_3, BOOK_4],
  },
  "chest-blade": {
    ...loadout("chest-blade"),
    summary: bilingual("胸前标志也是可取下的切割工具；深色主体、银色刃缘与小面积橙色细节构成它的机械层次。", "The chest emblem doubles as a detachable cutting tool, with a dark body, silver bevels and small orange accents."),
    film: bilingual("哥谭广场花园的救援中，布鲁斯从胸甲取下徽记，用它切断悬垂电缆。蝙蝠标志由身份符号变成救援工具。", "During the Gotham Square Garden rescue, Bruce removes the emblem to cut a hanging cable, turning his symbol into a rescue tool."),
    design: bilingual("Dillon 从飞行中的蝙蝠轮廓发展标志，并让它具备工具用途。Blade 20 草图与实物样件展示折叠、握持和刃部轮廓；样件中的深色表面、亮银色边缘及上缘橙色小件形成不同材质的对比。", "Dillon developed the silhouette from bats in flight and gave it a practical use. Blade 20 studies and samples explore folding, grip and blade profiles, with dark surfaces, silver edges and small orange details."),
    filmDetails: undefined,
    designDetails: undefined,
    plates: [
      photoPlate("/media/gear-archive/dossier-chest-blade-photo.jpg", "胸前蝙蝠徽记", "Chest emblem", "胸前徽记近照展示左右刀刃、固定件、握持纹理与表面划痕。", "The chest-emblem close-up shows both blades, fittings, grip details and surface scratches.", USER_PHOTO, "用户提供"),
      { ...artPlate("/media/gear-archive/chest-knife-sketch.jpg", "胸前刀的折叠与握持研究", "Chest knife folding and grip studies", "Blade 20 手绘研究探索折叠结构、握持方式与刀刃轮廓。", "Blade 20 sketches explore folding, grip and the blade profile.", BOOK_3), annotation: loadout("chest-blade").plates[1]!.annotation },
    ],
    sources: [SLASHFILM, BOOK_3],
  },
  "shoulder-armor": {
    id: "shoulder-armor",
    name: bilingual("肩甲", "Shoulder armor"),
    category: bilingual("肩部防护", "Shoulder protection"),
    summary: bilingual("叠接护片覆盖肩部，边缘与上臂内甲错开，让抬臂、转肩和挥拳仍能完成。", "Overlapping shoulder plates sit clear of the upper-arm panels so the wearer can raise and rotate his arms."),
    film: bilingual("肩甲分布在胸甲两侧，沿肩峰向上臂外侧延伸。分片、接缝和固定带保留了装具拼装感，肩下的袖部与内甲继续随手臂运动。", "The pauldrons extend from either side of the chest over the outer upper arms. Seams and straps convey assembled equipment, while the sleeve and panels underneath move with the arm."),
    design: bilingual("Dillon 将肩甲放进胸部护甲的整体设计，借鉴马术防护背心分段而可活动的结构。护片之间不连成一整块硬壳，肩部防护与关节活动因此能够并存。", "Dillon included pauldrons in the chest-armor design, drawing on the articulated sections of an equestrian vest. Separate pieces balance shoulder coverage with movement."),
    plates: [
      photoPlate("/media/gear-archive/dossier-shoulder-armor-photo.jpg", "肩甲", "Shoulder armor", "电影服装剧照中的肩部叠层护片与磨损表面。", "A costume still shows overlapping shoulder plates and their worn surfaces."),
      artPlate("/media/gear-archive/dossier-shoulder-armor-concept.jpg", "肩部叠层护片", "Overlapping shoulder plates", "设定集三维设计展示肩甲、上臂内甲与活动间隙。", "The art-book 3D design shows the pauldron, upper-arm panel and articulation gaps."),
    ],
    sources: [SAM_WILLIAMS, BOOK_4],
  },
  cowl: {
    ...loadout("cowl"),
    name: bilingual("蝙蝠头罩", "Bat cowl"),
    summary: bilingual("头部、两侧连接片与护颈形成连续造型，皮革观感、缝线和深眼窝共同塑造面罩。", "The head, side connections and collar form a continuous silhouette, shaped by leather-like grain, seams and deep eye sockets."),
    film: bilingual("眼孔和下颌开口露出布鲁斯的目光与表情。头罩两侧延伸到护颈，领部的分节结构配合转头与低头，保持头部与颈部的连续轮廓。", "Eye and jaw openings expose Bruce's gaze and expression. Side sections connect the head to the collar, whose articulated structure accommodates head movement."),
    design: bilingual("造型以拉伸皮革般的表面与头骨凹陷表现自制感。实拍头罩使用聚氨酯橡胶，在预留的凹槽中缝入真实线材，做出皮革拼接的观感；护颈的节片延续近似颈椎的形态。", "The sculpted polyurethane-rubber cowl evokes leather stretched over a skull. Real thread sewn into grooves supplies the handmade seams, while vertebra-like sections continue into the collar."),
    filmDetails: undefined,
    designDetails: undefined,
    plates: [
      photoPlate("/media/gear-archive/dossier-cowl-photo.jpg", "完整头罩与护颈", "Complete cowl and collar", "完整头罩照片保留耳尖、两侧连接片与护颈。", "The complete cowl photograph includes the ears, side connections and collar.", USER_PHOTO, "用户提供"),
      artPlate("/media/gear-archive/cowl.jpg", "头罩造型研究", "Cowl studies", "设定集中的头罩研究展示眼窝、拼接缝线与护颈轮廓。", "Art-book cowl studies show eye sockets, seam lines and the collar profile."),
    ],
    sources: [CREDITS, SLASHFILM, BOOK_4],
  },
  "forearm-armor": {
    ...loadout("gauntlet"),
    id: "forearm-armor",
    name: bilingual("战术护臂", "Tactical gauntlet"),
    summary: bilingual("前臂硬壳以织带固定，金属部件与外壳分层布置；腕部仍留出握持和转动的空间。", "Straps secure a forearm shell with separate metal components, leaving the wrist free to grip and turn."),
    film: bilingual("护臂包覆前臂外侧，和肘部活动织物、手套分开衔接。它也是工具的安装部位：投掷短刺与抓钩装置沿前臂布置，手腕和手掌保持可动。", "The shell meets the flexible elbow fabric and glove as separate sections. Throwing darts and grapnel hardware are arranged along the forearm while the wrist and palm remain mobile."),
    design: bilingual("组合图与结构稿把护甲外壳、固定织带、金属储架和腕部滑轨分开研究。硬壳与金属反光、织带纹理之间的区别，使它像可装配的器材，也让握持工具的动作更清楚。", "Assembly drawings study the shell, retaining straps, metal racks and wrist slider separately. Their contrasting surfaces reinforce the sense of assembled equipment and clarify how a tool reaches the hand."),
    filmDetails: undefined,
    designDetails: undefined,
    plates: [
      photoPlate("/media/gear-archive/dossier-forearm-armor-photo.jpg", "护臂与固定织带", "Gauntlet and straps", "实拍服装中的前臂护壳、金属部件与固定织带。", "The filmed costume shows the forearm shell, metal components and retaining straps."),
      artPlate("/media/gear-archive/gauntlet-assembly.jpg", "护臂工具总成", "Gauntlet assembly", "设定集中的三视角设计拆分护壳、投掷短刺与腕部工具。", "The art-book assembly views distinguish the shell, darts and wrist-mounted tool."),
    ],
    sources: [CREDITS, SAM_WILLIAMS, BOOK_4],
  },
  belt: {
    ...loadout("belt"),
    summary: bilingual("织带、皮革袋体、深色附件与金属扣具组成收纳装具，让常用工具能从腰部取用。", "Webbing, leather pouches, dark fittings and metal buckles keep working tools within reach at the waist."),
    film: bilingual("腰带横跨腹部与裤装之间，袋体与扣具沿腰围排列。它把随身工具集中在腰侧，同时和腿部固定带、枪套形成相连的装具布局。", "Pouches and fittings follow the waist between torso and trousers, organizing tools alongside the leg straps and holster."),
    design: bilingual("Dillon 与 Crossman 采用军警装具的现实逻辑，包括警用弹药袋。不同部件各司其职：织带维持腰围，皮革袋体收纳器材，金属扣具负责连接和开合。黑色与灰色之间的细微差异保留各自材质。", "Police ammunition pouches ground the belt in real equipment. Webbing, pouch bodies and opening hardware remain visibly distinct, even within its restrained black-and-gray palette."),
    filmDetails: undefined,
    designDetails: undefined,
    plates: [
      photoPlate("/media/gear-archive/dossier-belt-photo.jpg", "腰袋与金属扣具", "Pouches and metal buckle", "腰带近照展示压纹皮革袋体、织带、金属扣具和使用痕迹。", "The belt close-up shows embossed leather pouches, webbing, metal hardware and wear.", USER_PHOTO, "用户提供"),
      artPlate("/media/gear-archive/dossier-belt-concept.jpg", "腰带与腿部装具", "Belt and leg equipment", "设定集三维设计展示腰袋、快拆扣、固定带与枪套布局。", "The art-book 3D design shows pouches, the buckle, retaining straps and the holster."),
    ],
    sources: [CREDITS, BOOK_4],
  },
  undersuit: {
    id: "undersuit",
    name: bilingual("底衣", "Undersuit"),
    category: bilingual("活动层与腿部装具", "Flexible layers and leg equipment"),
    summary: bilingual("围绕躯干与四肢的活动层，把腹部护片、上臂内甲、手套和腿部装具纳入同一套穿着系统。", "The wearable system combines the flexible torso and limbs with abdominal panels, upper-arm armor, gloves and leg equipment."),
    film: bilingual("底衣承接奔跑、蹲伏、扭腰和近战动作。腹部护片、上臂内甲与护膝提供分段轮廓；袖部、肘部和裤腿的褶皱保留伸缩空间，绑带与枪套则固定腿侧器材。", "Abdominal panels, upper-arm armor and knee pads sit among flexible sleeves and trousers. Folds permit movement, while straps and a holster secure equipment along the leg."),
    design: bilingual("内层借鉴俄罗斯增压服的侧面与背部系带，并以背部弹性结构支持伸展、出拳。腹部护片延续马术防护背心的分段思路，和腿部面料、手套及装具带保持不同的表面质感。", "Russian pressure-suit lacing and elastic across the back inform the flexible layer. Segmented abdominal protection follows the equestrian-vest reference, alongside contrasting fabric, gloves and equipment straps."),
    plates: [
      photoPlate("/media/gear-archive/dossier-undersuit-photo.jpg", "底衣服装实物", "Physical undersuit garment", "设定集中的服装实物展示腹部护片、袖部与胸部固定结构。", "Costume photography from the art book shows abdominal panels, sleeves and chest fastenings.", BOOK_3, "The Art of The Batman · Unit photography"),
      artPlate("/media/gear-archive/dossier-undersuit-concept.jpg", "底衣与背部系带", "Undersuit and back lacing", "设定集背面概念图展示系带、袖部褶皱与腿部装具。", "The rear concept from the art book shows lacing, sleeve folds and leg equipment.", BOOK_3),
    ],
    sources: [BOOK_3, SLASHFILM],
  },
  boots: {
    id: "boots",
    name: bilingual("军靴与皮革护腿", "Combat boots and gaiters"),
    category: bilingual("足部与小腿", "Feet and lower legs"),
    summary: bilingual("军用战斗靴上加装皮革护腿，小腿包覆、鞋面与厚实鞋底保留各自的材质层次。", "Leather gaiters extend military combat boots, with distinct surfaces across the lower-leg covering, uppers and tread."),
    film: bilingual("靴子与护腿包覆脚部和小腿，衔接裤脚下方的装具。鞋带、接缝与鞋底纹路保留军用鞋靴的形态，适应地面行动和机车骑乘的造型需求。", "Boots and gaiters cover the feet and lower legs beneath the trousers. Laces, seams and tread retain their military character for scenes on foot and on the motorcycle."),
    design: bilingual("制作团队采用奥地利军用战斗靴，道具制作人 Ian Jones 在上方固定皮革护腿，把现成军靴纳入战衣。护腿的较平整皮面、鞋面褶皱与哑光橡胶鞋底形成区别。", "Austrian combat boots were fitted with leather gaiters by costume prop maker Ian Jones. Smooth gaiter panels, creased uppers and matte tread remain distinct."),
    plates: [
      photoPlate("/media/gear-archive/dossier-boots-photo.jpg", "军靴与皮革护腿", "Combat boots and gaiters", "军靴近照展示完整皮革护腿、鞋带、鞋面磨损与鞋底。", "The boot close-up shows the complete leather gaiters, laces, worn uppers and soles.", USER_PHOTO, "用户提供"),
      artPlate("/media/gear-archive/dossier-boots-concept.jpg", "靴子与护腿", "Boots and gaiters", "设定集全身概念图中的小腿与鞋靴细节。", "Lower-leg and boot details from the art-book full-body concept."),
    ],
    sources: [CREDITS, BOOK_4],
  },
  cape: {
    ...loadout("cape"),
    summary: bilingual("仿皮披风从肩部向背面垂落，深色折褶塑造剪影，并与翼装的展开构想相连。", "A faux-leather cape falls from the shoulders down the back, shaping the silhouette and informing the wingsuit concept."),
    film: bilingual("披风随步行和转身形成背后的垂直褶皱。逃离哥谭警局屋顶时，战衣展开翼装，随后用降落伞减速；飞行与落地都保留了动作的重量和冲击。", "The cape folds behind Batman as he moves. His rooftop escape uses a wingsuit followed by a parachute, retaining the weight and impact of flight and landing."),
    design: bilingual("披风使用合成仿皮，让表面与头罩相呼应，同时维持随风和动作摆动的柔软度。制作时按镜头和特技需要准备不同长度与版本；翼装则是另一套展开与飞行结构。", "Synthetic faux leather matches the cowl while remaining supple. Different cape versions serve filming and stunt needs; the wingsuit uses a separate flight structure."),
    filmDetails: undefined,
    designDetails: undefined,
    plates: [
      photoPlate(
        "/media/gear-archive/cape-real.jpg",
        "披风服装实物",
        "Physical costume cape",
        "电影服装实物背重视角：厚质仿真皮革与密织防水布料自立领与肩甲褶皱垂落，展现出厚重硬朗的战术轮廓。",
        "Rear view of the production film costume: heavy faux leather and dense water-resistant textile draping from the stand-up collar and shoulder pleats, presenting an imposing tactical silhouette.",
        USER_PHOTO,
        "电影服装实物档案",
      ),
      artPlate(
        "/media/gear-archive/wingsuit-sketch.jpg",
        "翼装展开概念手稿",
        "Wingsuit deployment concept sketches",
        "Glyn Dillon 绘制的翼装变形三阶段解构手稿：展示披风如何拉伸套入双臂袖套与双腿绑带，在冲压充气作用下化身为极限滑翔翼装的粗粝机械逻辑。",
        "Three-stage wingsuit deployment study by Glyn Dillon: demonstrating how the cape zips along the sleeves, loops over the legs, and snaps into a ram-air wingsuit for emergency high-altitude gliding.",
        BOOK_3,
      ),
    ],
    sources: [SLASHFILM, SAM_WILLIAMS, BOOK_3],
  },
};
