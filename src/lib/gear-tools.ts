import { bilingual as b, type ArchiveGear, type GearPlate } from "./gear-archive";

const PREVIEWS: Record<string, string> = {
  "/media/gear-archive/belt.jpg": "/media/gear-archive/belt-preview.jpg",
  "/media/gear-archive/magnetic-charge-sketch.jpg":
    "/media/gear-archive/magnetic-charge-sketch-preview.jpg",
  "/media/gear-archive/magnetic-charge.jpg": "/media/gear-archive/magnetic-charge-preview.jpg",
  "/media/gear-archive/nunchucks.jpg": "/media/gear-archive/nunchucks-preview.jpg",
  "/media/gear-archive/finger-taser.jpg": "/media/gear-archive/finger-taser-preview.jpg",
  "/media/gear-archive/light-flare.jpg": "/media/gear-archive/light-flare-preview.jpg",
  "/media/gear-archive/adrenaline-injector.jpg":
    "/media/gear-archive/adrenaline-injector-preview.jpg",
  "/media/gear-archive/lens-reader-study.jpg": "/media/gear-archive/lens-reader-study-preview.jpg",
  "/media/gear-archive/earpiece-study.jpg": "/media/gear-archive/earpiece-study-preview.jpg",
  "/media/gear-archive/drifter-outfit.jpg": "/media/gear-archive/drifter-outfit-preview.jpg",
  "/media/gear-archive/forearm-spikes.jpg": "/media/gear-archive/forearm-spikes-preview.jpg",
  "/media/gear-archive/gauntlet-release.jpg": "/media/gear-archive/gauntlet-release-preview.jpg",
};

function plate(
  src: string,
  title: GearPlate["title"],
  caption: GearPlate["caption"],
  part = 5,
): GearPlate {
  return {
    src,
    preview: PREVIEWS[src],
    title,
    caption,
    stage: b("设定集图版", "Art-book plate"),
    credit: "The Art of The Batman",
    provenance: {
      source: "The Art of The Batman · Alextoons",
      sourceUrl:
        part === 4
          ? "https://alextoons.com/blog/2022/8/29/the-art-of-the-batman-pt4"
          : part === 8
            ? "https://alextoons.com/blog/brucewaynethebatman"
            : "https://alextoons.com/blog/2022/9/2/the-art-of-the-batman",
      sourceTier: "archive",
    },
  };
}

const USE = b("用途与构想", "Use & concept");

const HOT_TOYS_CARRY = { source: "Hot Toys MMS641 · 1/6 收纳说明", sourceUrl: "https://sideshow-prod-media.s3.amazonaws.com/admin-media/assets/documents/24d04b22-ed2e-4d7d-b370-c8071342f32e_product-instructions-910596-hot-toys-batman-and-bat-signal-set_pdf_658617c76266c.pdf", sourceTier: "official" as const };
const INART_CARRY = { source: "INART · The Batman 1/6 展示图", sourceUrl: "https://global.inart.studio/products/the-batman-2022", sourceTier: "official" as const };


export const TOOLS: ArchiveGear[] = [
  {
    id: "light-flare",
    mounting: b("后腰右侧双插套；长短照明工具分别收纳。", "Rear right belt: paired sleeves for the long and short lighting tools."),
    sources: [HOT_TOYS_CARRY, INART_CARRY],
    related: [{ label: b("人物挂载位置", "Batsuit carry region"), href: "/gear#belt" }],
    name: b("照明与信号棒", "Light & flare"),
    category: b("照明工具", "Lighting"),
    usageLabel: USE,
    summary: b(
      "集成高强度白光照明管与红光遇险求救信号的紧凑伸缩棒状装具，可收纳于腰带战术插套。",
      "A compact telescoping baton combining high-intensity white inspection illumination and red emergency signaling, holstered on the tactical duty belt.",
    ),
    film: b(
      "洪灾搜救现场的引导标识：布鲁斯点燃高亮度红色照明棒涉水领路，指引受困民众撤离积水区域。",
      "A guidance beacon amidst flooded ruins: Bruce wades through surging waters with a red signal flare, leading stranded survivors toward safety.",
    ),
    design: b(
      "设定集图版拆解了高压电筒与化学信号棒的双重结构，通过滚花防滑握把与伸缩套管满足执勤携带要求。",
      "Art-book schematics break down the dual utility of inspection torch and chemical flare, using knurled grips and collapsible sleeves to fit duty belt holsters.",
    ),
    filmDetails: [
      b(
        "腰带照明工具在日常勘查中作为暗处搜索的重要光源。战术腰带同时配备紫外线荧光检测灯与束带式手铐，覆盖了微量血痕勘查与现场控制等执法全流程；而这根便携照明棒则提供了广角无死角的泛光照明。",
        "The belt lighting kit serves as an essential search asset in routine crime-scene sweeps. The tactical belt integrates forensic UV lights alongside zip-tie cuffs, spanning chemical trace forensics and subject containment; while this compact baton provides wide-angle flood lighting in subterranean dark.",
      ),
      b(
        "在体育馆穹顶坍塌后的洪灾搜救中，布鲁斯点燃红色照明棒，在齐腰深的水流中高高举起引领被困市民撤离。在叙事层面上，这一情节标志着他从最初纯粹制造恐惧的复仇义警，转变为在灾难中引导受灾者的救助者。",
        "In the flooded stadium aftermath, Bruce strikes the red flare, holding it aloft through surging waters to guide trapped citizens. Narratively, this marks his transition from an agent of fear and vengeance to a protector aiding those in peril.",
      ),
    ],
    designDetails: [
      b(
        "工程手稿深入研究了照明棒的伸缩与快拆联动机制：发光管身可完全缩入耐磨外壳中，将整体长度缩短至 15 厘米以便插入腰带模组；金属尾盖设有双向锁止按键与防水 O 型密封圈，确保其在极端泥水浸泡下仍能稳定激发生效。",
        "Engineering drafts examine the telescoping extension and rapid-draw latching: the illuminator tube retracts flush into a rugged protective sleeve, trimming overall length to six inches for belt pouch stowage; while a dual-detent metal tailcap and watertight O-rings guarantee flawless activation even submerged in toxic floodwaters.",
      ),
      b(
        "着色概念图将驱动电路与高容量锂电池集中在带深滚花防滑纹理的铝合金手柄内部，发光部分采用磨砂扩散聚碳酸酯透镜。其严谨硬朗的工业倒角与耐磨阳极氧化黑处理，与腰带上其他单兵执勤装具保持着严密的家族化美学。",
        "Rendered concept plates pack driver electronics and high-drain lithium cells within an aggressively knurled aluminum handle, fronted by a frosted polycarbonate diffuser lens. Crisp beveled shoulders and hard-anodized black coatings visually harmonize the baton with every other weapon system on the utility belt.",
      ),
    ],
    plates: [
      plate(
        "/media/gear-archive/light-flare.jpg",
        b("照明与化学信号棒总成", "Illumination and signal baton assembly"),
        b(
          "伸缩双模套管、滚花铝合金握把与广角扩散发光体。",
          "Dual-mode telescoping sleeve, knurled aluminum handle, and wide-angle diffuser.",
        ),
      ),
    ],
  },
  {
    id: "adrenaline-injector",
    mounting: b("腰前右侧长袋，对应注射器式小工具的收纳位置。", "Front right belt: the long pouch matching the injector-shaped utility tool."),
    sources: [HOT_TOYS_CARRY, INART_CARRY],
    related: [{ label: b("人物挂载位置", "Batsuit carry region"), href: "/gear#belt" }],
    name: b("急救注射器", "Emergency injector"),
    category: b("急救工具", "Emergency equipment"),
    summary: b(
      "腰带应急快速自注射装置，内置肾上腺素强化药剂，专供在濒死重创下强行激活心肺与战斗机能。",
      "A rapid auto-injector holstered on the belt, primed with emergency adrenaline to reboot cardiopulmonary drive and combat reflex under catastrophic trauma.",
    ),
    film: b(
      "体育馆高空钢架搏斗中中弹受创，布鲁斯拔出注射器扎入大腿急救，在药剂刺激下迅速恢复行动能力并压制持枪者。",
      "Taking point-blank buckshot in the stadium climax, a fading Bruce drives the injector into his thigh, roaring back to consciousness in a savage chemical surge.",
    ),
    design: b(
      "设定集揭示其为针对战损研制的单兵肾上腺素注射器，紧凑滚花合金圆筒带有液位观察窗与防误触机械保险。",
      "The art book designates it as a combat adrenaline auto-injector, encased in a knurled alloy cylinder with a fluid inspection window and mechanical safety interlock.",
    ),
    filmDetails: [
      b(
        "在哥谭广场花园顶棚的搏斗中，布鲁斯遭到近距离枪击重创，悬在钢梁边缘。在体力严重透支的情况下，他取出这枚装有亮绿色药剂的应急注射器扎入大腿肌肉。药剂迅速刺激神经与心血管系统，促使他迅速摆脱休克状态并恢复近身压制能力。",
        "In the ferocious catwalk struggle atop Gotham Square Garden, Bruce absorbs a devastating close-quarters blast, hanging over the abyss near cardiac arrest. Fighting slipping consciousness, he wrenches this emerald-fluid injector from his belt and drives the needle through his suit into femoral muscle. The chemical surge jolts his cardiovascular system awake, igniting an adrenaline-fueled final assault.",
      ),
      b(
        "这个施药瞬间直观展现了写实设定下的身体负荷：蝙蝠侠同样会骨折与陷入休克，必须依赖准备周密的创伤急救装具来维持生理机能。",
        "This harrowing self-injection underscores the brutal physical mortality at the core of Batman: he bleeds, breaks ribs, and goes into shock. He survives not through superhuman immunity, but through rigorous trauma medical preparation and sheer indomitable will.",
      ),
    ],
    designDetails: [
      b(
        "设定集结构剖面图拆解了注射器的内部机械：耐压合金保护筒内封装高纯度药液玻璃安瓿与高回弹触发弹簧，底部设有一触即发的强力冲压针头；药管中央开有长条形视窗，便于在暗光下快速核验药液存量与清澈度，两端滚花端盖具备出色的防滑抓握力。",
        "Art-book sectional blueprints break down the internal mechanics: a heavy-walled alloy canister houses a hermetic glass ampoule and a high-load firing spring that drives the penetrator needle through Kevlar; a longitudinal inspection window allows rapid fluid inventory in the dark, bookended by aggressively knurled caps for gloved purchase.",
      ),
      b(
        "道具造型兼具军规急救医疗笔与战术穿刺器的双重特征：明快的绿色视窗在纯黑战衣与腰带间构成醒目的功能标记，顶端按压机械解脱保险可在遭遇剧烈翻滚撞击时杜绝意外误触，展现出严谨的战地创伤医学工程考量。",
        "The prop design marries the ergonomics of a military auto-injector with a tactical strike tool: the vivid emerald window creates an unmistakable focal point against the matte black loadout, while a positive mechanical thumb lock eliminates accidental discharge during extreme combat falls.",
      ),
    ],
    plates: [
      plate(
        "/media/gear-archive/adrenaline-injector.jpg",
        b("战斗应急注射器内部剖面", "Combat adrenaline injector cross-section"),
        b(
          "耐压合金外壳、高载荷弹簧冲压针头与绿色液位观察窗。",
          "Alloy protective sleeve, high-load spring-driven needle, and emerald inspection window.",
        ),
      ),
    ],
  },
  {
    id: "magnetic-charge",
    mounting: b("腰前左侧备弹夹，位于扣具左侧。", "Front left belt: ammunition clip beside the buckle."),
    sources: [HOT_TOYS_CARRY, INART_CARRY],
    related: [{ label: b("人物挂载位置", "Batsuit carry region"), href: "/gear#belt" }],
    name: b("磁吸黏弹与腰带夹", "Magnetic charges & belt clip"),
    category: b("爆破工具", "Breaching equipment"),
    usageLabel: USE,
    summary: b(
      "扁平圆形定向爆破磁吸黏弹，配有渐进式环形倒计时灯与三联装快拔腰带夹，支持遥控或定时定点破障。",
      "Flat circular magnetic shaped charges featuring progressive LED countdown dials and a three-round rapid-draw belt clip for precision demolition.",
    ),
    film: b(
      "扩展自黏弹发射器的单兵手持破障体系：既可徒手吸附在装甲钢门上定时引爆，亦可与发射筒联动实现远距投送。",
      "An expansion of the sticky-charge system: deployed by hand via powerful magnetic bases or launched through the pneumatic gun for standoff standoff breaching.",
    ),
    design: b(
      "爆炸分解图呈现磁铁底盘、聚能装药腔与环形发光时钟；专用腰带夹通过背部插扣实现戴手套下的盲操抽取。",
      "Exploded schematics detail the magnetic foot, shaped-charge liner, and circular dial; a dedicated three-cell clip ensures blind one-handed extraction with gloved hands.",
    ),
    filmDetails: [
      b(
        "这套圆形磁吸黏弹提升了破障作业的效率与可控性。扁平圆盘底座内嵌高强钕铁硼磁铁，能牢固吸附在任何钢铁门轴、通风锁扣或机械连杆上；顶端中央设有一触式按压激活钮，配合外圈环形倒计时灯带，让布鲁斯在分秒必争的突入行动中直观掌控安全撤离时间。",
        "These circular magnetic charges bring demolition down to surgical precision. High-grade neodymium magnets in the base latch securely onto structural iron beams, vault hinges, or steel grates; a central tactile arming plunger and outer circular LED dial give Bruce immediate visual feedback on detonation timing under heavy fire.",
      ),
      b(
        "专用三联装腰带夹挂载于后腰侧，开式卡槽设计支持单手自上而下快速滑脱拔取。布鲁斯无需视线脱离战场，即可在潜行移动中连续取出三枚黏弹完成多点同步定点布设，展现出特种突击作战的战术严密性。",
        "A three-round rapid-draw caddy rides on the rear hip, engineered with open guide channels for swift, blind upward slide extraction. Bruce can strip charges without breaking visual contact with hostiles, stringing synchronized multi-point breaches across fortified choke points.",
      ),
    ],
    designDetails: [
      b(
        "分层爆炸图清晰展现了弹体的工业微构架：顶部抗冲击阳极氧化铝外壳、内部微电子定时芯片与发光二极管环、聚能微型爆炸装药层以及底部橡胶包裹的高强磁性吸盘。各层之间设有精密防潮密封圈，确保其在哥谭连绵阴雨中绝不短路失灵。",
        "Layered exploded diagrams reveal the internal micro-architecture: a CNC-machined top housing, timing microprocessor board with LED ring, shaped-charge payload, and rubberized magnetic base. Precision elastomeric gaskets between tiers guarantee complete waterproof reliability in Gotham's perpetual downpours.",
      ),
      b(
        "草图阶段还探讨了更方正的弹体与腰带夹轮廓，最终定型为边缘倒圆的紧凑圆饼造型。这一改动不仅降低了在腰间剧烈运动时的钩挂风险，更使其外径恰好吻合气动黏弹发射枪的发射筒内径，完成了‘手抛吸附’与‘枪射投送’两套系统的口径通用化。",
        "Early concept explorations evaluated bulkier rectangular charge profiles before converging on chamfered disc geometry. This profile eliminates snag hazards on belt webbing while matching the bore diameter of the pneumatic launcher barrel, standardizing ammunition between manual magnetic placement and stand-off launching.",
      ),
    ],
    plates: [
      plate(
        "/media/gear-archive/magnetic-charge.jpg",
        b("聚能黏弹与三联装快拔腰带夹", "Shaped charges and three-round rapid-draw clip"),
        b("钕铁硼磁吸底座、环形渐进发光时钟与盲拔腰带插槽。", "Neodymium magnetic foot, circular progressive LED timer, and blind-draw belt slots."),
      ),
      plate(
        "/media/gear-archive/magnetic-charge-sketch.jpg",
        b("黏弹微架构分层工程图", "Exploded micro-architecture schematics"),
        b("微电子定时芯片、聚能破障装药腔与弹性密封圈分解。", "Timing microprocessor board, shaped-charge payload, and elastomeric seals."),
      ),
    ],
  },
  {
    id: "compact-nunchucks",
    name: b("紧凑双节棍", "Compact nunchucks"),
    category: b("概念装备", "Concept equipment"),
    usageLabel: USE,
    summary: b("设定集中的紧凑双节棍设计，包含并拢收纳与链节展开两种形态。", "A compact nunchuck concept showing closed storage and extended chain configurations."),
    film: b("近战装具设计构想，作为工作台上的结构研究样品。", "A close-combat design concept displayed as a workshop study."),
    design: b("图版研究双柄、连接链和紧凑收纳的外形关系。", "The plate studies the two handles, connecting chain and compact storage form."),
    filmDetails: [b("紧凑双节棍属于设定集中的近战装具构想。", "The compact nunchucks belong to the art book close-combat concepts."), b("桌面模型呈现双柄与连接链的展开关系。", "The workshop model shows the paired handles and connecting chain.")],
    designDetails: [b("图版并列展示收纳短棍与双节展开形态。", "The plate pairs the stowed baton and extended nunchuck configurations."), b("该设计保留为独立结构样品。", "The design remains an independent workshop specimen.")],
    plates: [
      plate(
        "/media/gear-archive/nunchucks.jpg",
        b("双节棍收纳短棍与链条展开姿态", "Nunchucks stowed baton and deployed chain configuration"),
        b(
          "双柄并拢收纳、连接链与展开形态。",
          "Paired handles, connecting chain, and closed and extended configurations.",
        ),
      ),
    ],
  },
  {
    id: "finger-taser",
    name: b("指部电击器", "Finger taser"),
    category: b("手套装具", "Glove equipment"),
    usageLabel: USE,
    summary: b(
      "嵌入战术手套指端的微型高压电击电弧发生器，掌面与指腹维持触觉感知以兼顾取证搜查。",
      "Micro high-voltage arc discharge electrodes embedded in tactical glove tips, leaving palms and finger pads unhindered for forensic trace recovery.",
    ),
    film: b(
      "近身控制与贴身制敌时的要害打击：指尖触碰瞬间释放脉冲电流使目标肌肉痉挛，同时不剥夺搜查细小线索的指间触感。",
      "Precision electroshock delivered during close-quarters grappling: pulsed arcs paralyze target musculature on contact without compromising tactile sensitivity for minute clues.",
    ),
    design: b(
      "设定集图版展示了指尖电极嵌入、手背导线排布与实物道具手套，实现了近身制敌与物证勘验的相互兼顾。",
      "Art-book plates pair fingertip electrodes and dorsal wire routings with prop photography, achieving an elegant coexistence of incapacitating combat and forensic dexterity.",
    ),
    filmDetails: [
      b(
        "指部电击器将近距瘫痪手段无缝融入蝙蝠侠的手部格斗技。在近身缠斗或锁喉擒拿时，指尖微型电极可在触及目标神经丛或颈动脉窦的瞬间释放高频电弧脉冲，在零距离破坏目标行动能力并引起肌肉痉挛而失去抵抗，省去了拔取外部电击枪的繁琐动作。",
        "The finger taser integrates silent incapacitation straight into Batman's hand-to-hand combat system. In close clinch grappling or chokes, micro-electrodes at the fingertips discharge high-voltage pulsed currents into neural clusters or carotid arteries, incapacitating hostiles instantly without needing to draw an external stun gun.",
      ),
      b(
        "更为关键的是其对侦探工作的兼顾：布鲁斯需要进行现场侦查，拾取凶案现场极其微小的字条、细绳与化学残渣。设计团队将电击电极严格限制在指甲外缘与指尖顶端，指腹依然保留高敏度触觉感知与抓握摩擦力，使近身制敌手段与精细勘查得以兼顾。",
        "Critically, the tool never compromises detective tradecraft: Bruce must collect fragile cipher slips, severed cords, and chemical traces. By keeping electrodes strictly on nail margins and fingertips, the pulp of his fingers retains high tactile fidelity, letting combat capability coexist with delicate crime-scene handling.",
      ),
    ],
    designDetails: [
      b(
        "图版深入研讨了微型电极的电气布置：柔性高绝缘扁平导线沿手背指关节自然顺延，避开频繁弯折的手指内侧；高压脉冲逆变电容与微型电池组被巧妙隐藏在护腕硬质夹层内，由大拇指轻触食指侧面的微动开关单点触发，杜绝握拳时的误触短路。",
        "Blueprints detail the electrical circuitry: flexible flat insulated leads route along the back of the knuckles, bypassing high-friction flex zones inside the palm; pulse inverter capacitors and micro-power cells tuck within the wrist bracer, activated via an index-finger micro-switch to eliminate short circuits while clenching fists.",
      ),
      b(
        "实物道具照片清晰记录了手套表面的分层质感：重磅牛皮与防割凯夫拉内衬上贴附着薄型合金导电触片，外露走线展现出布鲁斯在工作台上手工焊制改装的真实痕迹。这种‘不加修饰的裸露改装感’使其与纯科幻超级英雄道具划清了本质界限。",
        "Photographs of the physical costume glove capture realistic layered textures: thin conductive alloy contacts bond over heavy leather and slash-proof Kevlar, with exposed hand-soldered leads testifying to Bruce's solitary work at the bench. This raw, unadorned aesthetic separates the equipment decisively from sci-fi fantasy.",
      ),
    ],
    plates: [
      plate(
        "/media/gear-archive/finger-taser.jpg",
        b("战术手套电击系统与实物改装", "Tactical glove electroshock system and prop modifications"),
        b(
          "指尖电弧触点、手背柔性绝缘导线与保留指腹触觉的皮革掌面。",
          "Fingertip arc contacts, flexible dorsal leads, and tactile-preserving leather palm.",
        ),
      ),
    ],
  },
  {
    id: "throwing-spikes",
    mounting: b("前臂外侧成排储架；掌侧为抓钩发射机构。", "Outer forearm racks; the grapnel sits on the palm side."),
    sources: [HOT_TOYS_CARRY, INART_CARRY],
    related: [{ label: b("人物挂载位置", "Batsuit carry region"), href: "/gear#forearm-armor" }],
    name: b("护臂投掷短刺", "Forearm throwing spikes"),
    category: b("前臂挂载", "Forearm fittings"),
    usageLabel: USE,
    summary: b(
      "外装于护臂储架的高抗拉特种钢投掷短刺（Bō-Shuriken），辅以外侧储架与单手快速拔取卡槽。",
      "High-tensile steel throwing rods (Bō-Shuriken) mounted on the outer gauntlet rack, secured in quick-release tension clips.",
    ),
    film: b(
      "出勤随身远距压制飞行道具：自前臂外侧顺势拔出甩掷，击毁光源、破坏引信或击落对手手中的武器。",
      "A carried projectile for standoff suppression: drawn effortlessly from the outer forearm to shatter floodlights, sever cords, or disable armed wrists.",
    ),
    design: b(
      "手绘线稿明确将其注记为 throwing sticks 与 bō-shuriken；双侧分工使外侧五联装短刺与掌侧弹簧抓钩互不干扰。",
      "Sketches explicitly designate the fittings as throwing sticks and bō-shuriken; bilateral architecture isolates the five outer rods from the inner spring grapnel.",
    ),
    filmDetails: [
      b(
        "护臂外侧成排装载的高抗拉钢制投掷短刺（Bō-Shuriken），是蝙蝠侠在不使用火器的前提下实现中远距离压制的投掷装具。在潜行渗透或遭遇对抗中，布鲁斯可顺着挥臂动作自前臂外侧储架拔取投掷，用于击毁探照灯具、切断悬吊缆绳或击落敌方武器。",
        "The parallel high-tensile steel throwing rods (Bō-Shuriken) mounted along the outer gauntlet afford standoff kinetic suppression without resorting to firearms. In infiltration sweeps, Bruce draws these spikes smoothly from the outer forearm rack to smash overhead floodlights, sever cables, or disarm adversaries across the room.",
      ),
      b(
        "这些短刺在外形轮廓中构成了特征鲜明的前臂结构。它们在提供远程投掷功能的同时，也作为前臂外侧的硬质强化筋，在近身格挡中抵御劈砍冲击，将携行功能与肢体防御结合在同一组件上。",
        "These cylindrical steel spikes form a distinct mechanical profile along the forearm. Functioning both as rapidly accessible throwing rods and rigid exterior reinforcements to deflect edge impacts, they integrate equipment carriage and passive arm defense into a single assembly.",
      ),
    ],
    designDetails: [
      b(
        "Glyn Dillon 在手稿中明确使用了东方古武术‘棒手里剑’（Bō-Shuriken）与‘投掷棒’（Throwing Sticks）的原始技术注记。外侧储架可容纳 5 枚高硬度双头穿甲钢刺，每枚钢刺均经过精密动平衡车削，尾部带有细密防滑滚花以便双指牢固夹持，尖端经过高频淬火具备极强的穿甲贯穿力。",
        "Glyn Dillon's notes explicitly apply the martial terminology of Bō-Shuriken and throwing sticks. The outer rack houses five high-hardness double-ended armor-piercing spikes, each spin-balanced on a lathe with knurled tails for two-finger pinching and induction-hardened chisel tips for maximum structural penetration.",
      ),
      b(
        "结构设计图着重展示了外侧储架与护臂基座的安装逻辑：储架底板通过阻尼弹簧卡簧分别锁紧 5 枚短刺，外力拔出顺滑而剧烈冲撞中绝不脱落；储架下方垫有双道缝线厚单宁布与缓冲胶垫，与掌侧的抓钩发射滑轨形成物理绝缘，确保双方在极端作战中各自独立运转。",
        "Engineering schematics demonstrate how the outer rack integrates onto the bracer: spring-tensioned leaf detents retain each spike, releasing smoothly upon an intentional draw while resisting dislodgement during hard falls; heavy double-stitched denim cushions the base, keeping the dart magazine completely isolated from the palm grapnel.",
      ),
    ],
    plates: [
      plate(
        "/media/gear-archive/forearm-spikes.jpg",
        b("外侧五联装手里剑与实物装具", "Outer five-spike rack and prop assembly"),
        b("高频淬火穿甲双头钢刺、成排阻尼卡簧与防割单宁衬垫。", "Induction-hardened double-ended steel spikes, leaf detents, and heavy denim lining."),
        4,
      ),
      plate(
        "/media/gear-archive/gauntlet-release.jpg",
        b("五枚短刺储架与快速拔取工程草图", "Five-spike rack and rapid-draw engineering sketches"),
        b(
          "外侧储架装配逻辑、F-Lock 战术扣带与内侧滑轨物理绝缘结构。",
          "Outer rack mounting, F-Lock tactical webbing, and guide rail physical isolation.",
        ),
        4,
      ),
    ],
  },
  {
    id: "zip-tie-cuffs",
    name: b("束带式手铐", "Zip-tie cuffs"),
    category: b("概念工具", "Concept tool"),
    usageLabel: USE,
    summary: b("柔性双环束带式约束工具构想，作为桌面设计样品陈列。", "A flexible double-loop restraint concept displayed as a desktop design specimen."),
    film: b("实拍战衣外层未见专门收纳该束带的专属袋位。", "No dedicated pouch for this flex-cuff design is visible on the film suit."),
    design: b("腰带图版提供装具与附包布局参考；Hot Toys 的配件清单另列手铐，未细分为本图中的双环束带。", "The belt plate supplies pouch-layout context. Hot Toys lists handcuffs separately without identifying them as this double-loop flex-cuff design."),
    filmDetails: [b("桌面陈列的是双环束带式约束工具构想。", "The desktop specimen is a double-loop flex-cuff concept."), b("实拍战衣外层未见对应规格的随身袋位。", "No dedicated carry pouch matching this form is visible on the film suit.")],
    designDetails: [b("腰带图版提供闭合附包与扣具的外形参考。", "The belt plate provides closed-pouch and buckle reference."), b("Hot Toys 1/6 清单列有手铐，但未将其细分为这件双环束带。", "The Hot Toys 1/6 list includes handcuffs without identifying them as this double-loop flex-cuff form.")],
    plates: [
      plate(
        "/media/gear-archive/belt.jpg",
        b("腰带多功能装具矩阵布局", "Multi-role duty belt matrix layout"),
        b("黑色皮革腰带、闭合附包与金属扣具的外形参考。", "Black leather belt, closed pouches, and metal buckle reference."),
        4,
      ),
    ],
  },
  {
    id: "lens-reader",
    name: b("镜片读取器与数据终端", "Lens reader & data terminal"),
    category: b("侦查设备", "Surveillance equipment"),
    usageLabel: USE,
    summary: b(
      "连接记录镜片与车间主机的三防便携数据终端与浸润式感应读取底座，实现前线侦查视频的极速转存与解密。",
      "A rugged field terminal and inductive fluid-well docking station bridging recording lenses with mainframes for instant data retrieval and decryption.",
    ),
    film: b(
      "完成潜入任务后回收视网膜镜片影像：将隐形眼镜浸入读取槽，现场录制的声画数据瞬时投射至分析大屏，拼合犯罪网络拼图。",
      "Recovering retinal lens feeds after missions: seating the contact lens into the dock transfers captured audio and video to the analysis wall, connecting syndicate clues.",
    ),
    design: b(
      "Matthew Savage 的概念稿细致推敲了圆柱感应舱、旋转防尘锁扣与军规加固外壳，构建出令科技隐形于现实的硬核外设系统。",
      "Matthew Savage's concept drafts detail cylindrical inductive docks, rotating dust covers, and hardened enclosures, grounding advanced tech in rugged peripherals.",
    ),
    filmDetails: [
      b(
        "镜片读取器是整套微型光学情报网的关键解密枢纽。当瑟琳娜结束冰山俱乐部的惊险潜入后，布鲁斯在现场或车间将微型隐形眼镜小心夹入读取器的特制浸润凹槽中；设备通过圆周微型触点与感应线圈瞬间激活镜片内置闪存，将未压缩的高清第一人称影像直接导入控制台进行多源分析。",
        "The lens reader is the decryption nexus of the micro-optic intelligence network. Following Selina's tense infiltration of the club, Bruce seats the spent contact lens into the reader's fluid dock; inductive pin arrays interface with onboard flash storage, streaming uncompressed POV footage onto the analysis consoles.",
      ),
      b(
        "这一装置将‘单兵现场侦查’无缝链接到‘情报研判中枢’。布鲁斯与阿尔弗雷德得以在安全屋中逐帧倒回关键画面、放大涉案嫌疑人佩戴的特殊袖扣或文件公章，使现场惊险捕捉的蛛丝马迹转化为不可辩驳的铁证。",
        "The hardware bridges field reconnaissance with investigative analysis. Back in the sanctuary, Bruce and Alfred scrub through crucial frames, magnifying cuff links, ledger seals, and whispered conversations to forge indisputable chains of evidence.",
      ),
    ],
    designDetails: [
      b(
        "Matthew Savage 在 Lens Reader 2.0 手稿中详尽推演了微观接触界面的工程实现：读取仓内设有一圈微型镀金探针触点与电感能量发射线圈，能够自适应镜片周边的同心导电线路；外部配有高精度旋转开合防尘盖与硅胶减震衬套，确保在颠簸的车内也能完成无损数据拷贝。",
        "Matthew Savage's Lens Reader 2.0 sheets map the microscopic interface: the dock integrates gold-plated pogo pins and inductive power coils that self-align with the lens's concentric traces; a rotating dust seal and shock-mounted sleeve ensure data transfers proceed without corruption even in transit.",
      ),
      b(
        "除车间台式读取基座外，设计团队还专门推演了可随身携带的军规加固便携手持终端：深色阳极氧化铝外壳配有橡胶防撞角与物理按键，腰带侧袋可随时收纳备用加密固态存储卡，赋予布鲁斯在任何突发恶劣环境下独立提取并销毁情报的战术自由。",
        "Alongside the workshop desktop dock, the art book explores a hardened field terminal: an anodized aluminum shell with rubber bumpers and physical keys, paired with belt-carried encrypted SSD modules to give Bruce field extraction and sanitization capability under adverse conditions.",
      ),
    ],
    plates: [
      plate(
        "/media/gear-archive/lens-reader-study.jpg",
        b("浸润式读取底座与便携加固终端", "Fluid-well dock and hardened field terminal"),
        b(
          "圆周镀金探针触点、旋转防尘密封盖与战术数据转存接口推演。",
          "Gold pogo-pin arrays, rotating dust cover, and tactical data-transfer interfaces.",
        ),
      ),
    ],
  },
  {
    id: "surveillance-earpiece",
    name: b("监听耳机", "Surveillance earpiece"),
    category: b("通讯设备", "Communications"),
    summary: b(
      "微型骨传导隐藏式入耳监听耳机，与隐形眼镜协同作业，构筑第一人称视线追踪与实时暗中战术语音通讯。",
      "A miniature bone-conduction covert in-ear transceiver pairing with recording lenses to enable live POV tracking and whispered tactical comms.",
    ),
    film: b(
      "瑟琳娜卧底潜入时的暗中联络工具：布鲁斯在场外通过耳机实时指引观察路线与应对话术，提供场外侦查支援。",
      "The covert lifeline during Selina's undercover infiltration: Bruce whispers escape routes and conversational counters into her ear, dodging lethal mob interrogations.",
    ),
    design: b(
      "手绘线稿细致模拟耳廓人体工学贴合弧度与深色隐蔽外壳，与大型光学监视基站同图呈现，构筑立体监控体系。",
      "Drafts model concha ergonomics and darkened covert shells, presented alongside heavy optical surveillance stations to form an integrated listening network.",
    ),
    filmDetails: [
      b(
        "这枚隐形监听耳机是布鲁斯与瑟琳娜暗中联络的关键通讯工具。当瑟琳娜穿梭于充斥着保镖与涉案权贵的贵宾包厢时，布鲁斯的冷静指令通过微型耳机直接送入她的耳道——无论是提醒她身后逼近的保镖，还是提示她应对盘问的交谈策略，这件装备为现场侦查提供了及时的场外预警。",
        "This covert in-ear transceiver serves as Selina's lifeline behind enemy lines. As she maneuvers through VIP lounges crawling with mob enforcers, Bruce whispers steady tactical directions into her ear canal—spotting trailing muscle and feeding counter-lines to disarm suspicious officials.",
      ),
      b(
        "声音与画面的实时回传改变了侦查潜入的协作方式：布鲁斯在车内通过视网膜镜片同步观察现场，并通过微型耳机向瑟琳娜提供即时指示，实现了场外与现场的协同配合。",
        "Real-time audio-visual transmission changes the operational dynamic: Bruce views the scene through the retinal feed and supplies immediate instructions via the earpiece, coordinating off-site analysis with frontline infiltration.",
      ),
    ],
    designDetails: [
      b(
        "概念图纸深入推敲了耳机的耳廓解剖学适配：微型外壳采用亲肤哑光黑色医用树脂，依照人体外耳道三维弧度精细塑形，确保塞入后极度隐蔽且在剧烈奔跑甩头时绝不松脱；内置微型受话器与防风噪滤波麦克风，即使在低声耳语时也能保持极高信噪比。",
        "Concept drawings engineer precise auricular fit: cast in skin-safe matte black medical resin shaped to human concha anatomy, the earpiece seats invisibly and resists expulsion during running; an integrated bone-conduction receiver and noise-filtering mic capture faint whispers with crystal fidelity.",
      ),
      b(
        "该图版将微型个人耳塞与更庞大的远程光学侦查设备并列于同一张纸面上：从几毫米大小的入耳单元，到带有散热格栅、重型镜头筒与精密微调旋钮的三脚架远程基站，展示了从单兵实时通讯到远程定点监视的技术设备。",
        "The sheet pairs the micro in-ear bud with heavy tripod-mounted optical surveillance stations: from millimeter-scale covert transducers to heavy zoom lenses with cooling ribs, illustrating equipment spanning tactical comms to fixed optical surveillance.",
      ),
    ],
    plates: [
      plate(
        "/media/gear-archive/earpiece-study.jpg",
        b("耳道骨传导耳机与远程光学基站", "Concha transceiver and long-range optical stations"),
        b(
          "下部为人体耳廓仿生哑光树脂耳机，上部为长焦透镜侦查装置。",
          "Lower studies of concha-molded resin earpiece; upper studies of telephoto optics.",
        ),
      ),
    ],
  },
  {
    id: "drifter-kit",
    name: b("流浪者侦查装束", "Drifter surveillance outfit"),
    category: b("便装侦查", "Undercover surveillance"),
    summary: b("飞行夹克、重磅连帽衫、外挂袋重型工装裤与战术背包组成布鲁斯游荡哥谭街头的便装；鸭舌帽与改装全盔分别对应隐匿步行与高速机车骑行。", "A heavy bomber jacket, dark hoodie, multi-pocket work trousers, and tactical backpack assemble Bruce’s street surveillance outfit, switching between cap and customized helmet for walking and riding."),
    film: b("布鲁斯以流浪者装束刺探哥谭底层脉动，在披上重甲战衣前完美隐没于城市人流与阴影之中。", "Bruce navigates Gotham's criminal underworld as the Drifter, dissolving into crowds and alley shadows before donning the Batsuit."),
    design: b("军规制服与劳工服饰的混搭、多重织物遮蔽以及残存的眼周炭黑残痕，共同构筑出处于双重身份夹缝中的布鲁斯·韦恩。", "Utilitarian military surplus, blue-collar workwear, tiered fabric concealment, and lingering cowl eye black together portray Bruce Wayne suspended in the rift between two identities."),
    filmDetails: [b("蝙蝠侠与深居简出的布鲁斯·韦恩代表着两个极端，人物亟需一个游走于两极边缘的中间状态，使他能够毫无破绽地混入哥谭拥挤的街头。马特·里夫斯由此借用了弗兰克·米勒《蝙蝠侠：元年》的核心概念：布鲁斯在穿上战衣之前，以“流浪者”作为另一副伪装身份游荡，在日记里暗中记录整座城市的脉动，并将战衣随身压缩在背包里。帕丁森表示：“然后他变身成蝙蝠侠，去面对它。我一直很喜欢这个点子，有点像肮脏版的超人钻进电话亭。”", "With Batman at one end and the reclusive Bruce Wayne at the other, the character required a grounded middle ground capable of blending into Gotham's crowded streets unrecognised. Reeves drew upon Frank Miller's Year One, where prior to adopting the suit Bruce moves through the underworld as an alter ego: the drifter, logging the city's pulse in a journal with the Batsuit stowed in a backpack. Pattinson: “Then he transforms into Batman and . . . he confronts it. I always liked the idea, kind of the grimy version of Superman going into the phone box.”"), b("流浪者装束构成了布鲁斯在街头活动的隐形盔甲。MA-1 飞行夹克、重磅连帽内搭、耐磨工装裤与战术背包，不仅隔绝了外界对他上层名流身份的辨识，更巧妙提供了随身携带沉重战衣的掩护。", "The Drifter attire functions as Bruce's invisible street armor. A bomber, hoodie, work trousers, and backpack form an understated outfit for observing the city and carrying his Batsuit."), b("步行状态由鸭舌帽、兜帽和战术围巾层叠遮盖，仅露出带有顽固炭黑残妆的眼周；跨上机车后，定制全盔与内置暗色镜片接替织物遮挡，使整套装束在潜行侦查与高速突围间流畅切换。", "The walking look layers a cap, hood and scarf around smudged black eye makeup. For riding, a motorcycle helmet replaces the cap and raised hood; the jacket, trousers and backpack remain.")],
    designDetails: [b("服装设计总监杰奎琳·杜兰（Jacqueline Durran）阐释流浪者装束的双重源流：“一是《元年》，二是一个想法：在现代人群里怎样才能隐形。那么你要穿什么？”罗伯特·帕丁森深度参与了这套装束的推导：“他很想往工装方向推，认为在现代人群里最能让你隐形的，是穿某种制服。他特别提到了曼哈顿的码头工人和他们穿的那种工装，你从人群里经过，没人会注意。”", "Costume designer Jacqueline Durran says there were two influences on the Drifter costume: “One was Year One, and one was just the idea of how you are invisible in a modern crowd. So, what do you wear?” She says Pattinson was involved in its evolution: “He really wanted to push the workwear, and the idea that what makes you most invisible in a modern crowd is if you're wearing some sort of uniform. He specifically spoke about the dock workers in Manhattan and the kind of workwear they wear, and you just pass in the crowd unnoticed.”"), b("杜兰与帕丁森深入推导了实用工装构想：宽松剪裁的厚实夹克、CAT 风格的外挂工具袋与补强裁片，贴合城市体力劳动者的着装轮廓，使身形矫健的布鲁斯得以毫无违和地匿迹于哥谭码头与建筑工地的人潮中。", "Jacqueline Durran and Pattinson explored workwear as a way for Bruce to blend into a modern crowd. The roomy jacket, hanging tool pockets and reinforced trousers give the outfit an everyday worker’s silhouette."), b("化妆设计总监内奥米·唐恩（Naomi Donne）则通过真实佩戴测试，确立了脱下头罩后眼周残妆（cowl residue）的疲惫晕染质感。这套装束在步行软质遮蔽与骑行硬质头盔之间无缝流转，在着装与视觉层面呈现了布鲁斯在双重身份夹缝中的过渡状态。", "Naomi Donne retained a grounded, tired appearance for Bruce. Walking and riding share the clothing, while soft head coverings give way to the motorcycle helmet, shield and chin bar.")],
    related: [{ label: b("见 人物档案：布鲁斯·韦恩", "See the person file: Bruce Wayne"), href: "/people#file-bruce" }],
    plates: [
      plate("/media/gear-archive/drifter-outfit.jpg", b("流浪者步行装束", "Drifter walking outfit"), b("低檐帽深嵌于兜帽内，围巾掩住下半张脸；重磅夹克袖袋与外挂工具袋轮廓分明。", "The cap nests beneath the heavy hood with a scarf masking the lower face; sleeve pocket and utility cargo pouches clearly visible."), 8),
      {
        src: "/media/gear-archive/dossier-drifter-helmet.webp",
        title: b("骑行头盔正面截帧", "Riding helmet, front view"),
        caption: b("电影实景截帧：按扣式短帽檐、三处圆形固定件、深色内置镜片与越野风格护颏。", "Film frame showing the snap-on peak, three round fasteners, dark inner shield, and scrambler chin bar."),
        stage: b("电影画面截帧", "Film frame"),
        credit: "Warner Bros. / DC · via Spotern",
        provenance: { source: "The Batman · film frame via Spotern", sourceUrl: "https://medias.spotern.com/spots/w640/383/383390-1672495654.jpg", sourceTier: "archive" },
      },
    ],
    sources: [{ source: "The Art of The Batman · Alextoons", sourceUrl: "https://alextoons.com/blog/brucewaynethebatman", sourceTier: "archive" }],
  },
];
