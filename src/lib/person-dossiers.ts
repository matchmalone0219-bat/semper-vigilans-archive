// Person case files opened from the people roster. Text follows the character chapters of
// The Art of The Batman (Alextoons scans); quotes are literal translations with their speaker.
// Story events stay in the case files (cases.ts) and are linked, not retold here.

export type Bilingual = { zh: string; en: string };
export type DossierQuote = { text: Bilingual; speaker: Bilingual };
export type DossierSection = { heading: Bilingual; paragraphs: Bilingual[]; quotes?: DossierQuote[] };
export type DossierEvidence = {
  src: string;
  preview: string;
  title: Bilingual;
  caption: Bilingual;
  stage: Bilingual;
};
export type DossierLink = { label: Bilingual; href: string };
export type PersonDossier = {
  id: string;
  alias: Bilingual;
  occupation?: Bilingual;
  /** Overrides the stamp otherwise derived from the roster status. */
  stamp?: Bilingual;
  sections: DossierSection[];
  links: DossierLink[];
  evidence: DossierEvidence[];
  source: { title: string; url: string };
};

const b = (zh: string, en: string): Bilingual => ({ zh, en });
const q = (zh: string, en: string, speakerZh: string, speakerEn: string): DossierQuote => ({ text: b(zh, en), speaker: b(speakerZh, speakerEn) });
const STAGE = {
  unit: b("剧组摄影", "Unit photography"),
  still: b("影片剧照", "Film still"),
  concept: b("概念设计", "Concept art"),
  graphic: b("平面设计", "Graphics"),
  costume: b("服装实物", "Costume"),
  comic: b("漫画参照", "Comic reference"),
};
const ev = (src: string, preview: string, stage: Bilingual, title: Bilingual, caption: Bilingual): DossierEvidence => ({
  src,
  preview,
  title,
  caption,
  stage,
});
const BOOK = "The Art of The Batman · Alextoons";

export const PERSON_DOSSIERS: Record<string, PersonDossier> = {
  edward: {
    id: "edward",
    alias: b("谜语人", "The Riddler"),
    occupation: b("法务会计", "Forensic accountant"),
    stamp: b("已收押", "In custody"),
    sections: [
      {
        heading: b("角色塑造", "Characterisation"),
        paragraphs: [
          b(
            "蝙蝠侠自称为复仇；而作为他的极端对照，谜语人宣称自己所执行的是“正义”。导演马特·里夫斯摒弃了传统超英起源设定，将谜语人的犯罪行动设计为对哥谭权力阶层的系统性清算：留在凶案现场的加密贺卡与符号密码将布鲁斯·韦恩与托马斯·韦恩的过往牵扯其中，逐步揭开市政高层与黑帮数十年来的利益输送。",
            "If Batman claims vengeance, The Riddler envisions his crusade as justice. Steering away from conventional superhero tropes, Matt Reeves designs The Riddler's crimes as a systematic indictment of Gotham's ruling class: cipher-marked cards left at murder scenes drag Bruce Wayne into his family's past, peeling back decades of municipal kickbacks and syndicate collusion.",
          ),
        ],
        quotes: [
          q("“我觉得很多是关于什么不公平、什么感觉公平、什么一直不公平。腐败的人越来越富，而我们在受苦，这不公平，你知道吗？所以是正义……复仇和正义吧，我想。”", "“I think a lot of it is about what's unfair, what feels fair and what's been unfair. It's not fair that the corrupt are getting richer while we're suffering, you know? And it's justice . . . vengeance and justice, I think.”", "保罗·达诺", "Paul Dano"),
          q("“我希望它是一部黑色电影，像《唐人街》那样——城市本身是一个重要角色，哥谭的腐败史对理解整个故事至关重要。”", "“I wanted it to be a noir, like Chinatown—in which the city itself is a major character, and the history of Gotham's corruption is critical to understanding the whole story.”", "马特·里夫斯", "Matt Reeves"),
        ],
      },
      {
        heading: b("蝙蝠侠的镜像", "Batman's mirror"),
        paragraphs: [
          b(
            "蝙蝠侠与谜语人构成了互为对照的镜像：两人同样背负童年丧亲的创伤，同样对细节怀有近乎执拗的敏锐，并选择以极端手段回应这座城市。达诺将爱德华·纳什顿塑造成一个隐匿于体制边缘的法务会计——凭借对数字、账目与蛛丝马迹的专业审计能力，他在阴暗逼仄的出租屋里复盘出整座城市的洗钱网络与权钱交易链条。",
            "Batman and The Riddler form psychological counterparts: both shaped by childhood loss, obsessed with microscopic detail, and driven to confront the city through extreme measures. Dano portrays Edward Nashton as a forensic accountant at the margins of the system—applying strict audit rigor in his cramped apartment to trace Gotham's illicit financial networks.",
          ),
        ],
        quotes: [
          q("“有一个叫布鲁斯·韦恩的孩子失去了父母，用自己的方式回应创伤，并不轻松，但最终试图用那份痛苦做些好事。另一个人以不同的方式失去了父母，带着那份痛苦，大概也以为自己在做好事，但那也许是误入歧途、方向错了。”", "“You have a kid named Bruce Wayne who loses his parents and responds to his trauma in his way, not with ease, but ends up trying to do something good with that pain. Then you have the trauma of somebody who's lost his parents in a different way and who takes that pain and probably thinks he's doing something good, but it is maybe misguided or misdirected.”", "保罗·达诺", "Paul Dano"),
          q("“我觉得这比布鲁斯真正愿意承认的更相似……很多方面唯一的区别是，谜语人会贯彻到底，真的杀人。”", "“I think it's more similar than Bruce would like to really admit. . . . the only difference in a lot of ways is that The Riddler follows through and kills the people.”", "罗伯特·帕丁森", "Robert Pattinson"),
        ],
      },
      {
        heading: b("面罩与十二宫", "The mask and the Zodiac"),
        paragraphs: [
          b(
            "这一版谜语人的视觉与作案逻辑参照了上世纪的“十二宫杀手”（Zodiac Killer）：向警方与媒体寄送手写密码信，并将案发现场布置为针对公众的审判现场。其标志性头套取材自美军极寒作战面罩，再以透明封箱胶带紧紧缠绕头部，通过彻底抹杀面部生理特征获得绝对的匿名感，以此摆脱个人身份的道德与法律约束。",
            "The Riddler's iconography and methods reference the Zodiac Killer: mailing handwritten ciphers to police and media, and staging crime scenes as public spectacles of retribution. His headgear—an authentic extreme-cold-weather military combat mask sealed with clear packaging tape—erases facial identity entirely, securing the detachment of total anonymity.",
          ),
        ],
        quotes: [
          q("“那种匿名感带来一种可怕的行动自由，因为在面罩后面你不必为自己负责。”", "“That sense of anonymity allows a kind of scary freedom of action because you're not personally accountable behind a mask.”", "马特·里夫斯", "Matt Reeves"),
        ],
      },
      {
        heading: b("账本、密码与谜语卡", "Ledgers, ciphers and riddle cards"),
        paragraphs: [
          b(
            "道具与平面设计团队融合古美索不达米亚楔形文字、中世纪手抄本与十二宫密码，构建出一套专属于谜语人的密码符号体系。所有的手账与给蝙蝠侠的贺卡均由真实墨水手写，纸背上凹陷的重笔压记录着凶手作案时的偏执状态；而用于袭击市长的镀铬地毯压边器，则属于随手可得的铺地毯工装五金工具，展现出冷峻、不带任何修饰的务实凶残。",
            "The graphic and prop teams combined cuneiform glyphs, medieval script, and Zodiac ciphers into a custom cryptographic alphabet. All notebooks and greeting cards were written by hand with heavy pen pressure that physically grooved the paper; meanwhile, the murder weapon—a chrome carpet tucker adapted from everyday flooring trade tools—delivers blunt utility without theatrical ornamentation.",
          ),
        ],
        quotes: [
          q("“我觉得谜语也是一种慰藉，因为那大概是他在孤儿院长大时少数能找到快乐的地方之一，而我不认为那是个愉快的地方。”", "“I think the riddles were also a place of solace because it's probably one of the only places he could find pleasure growing up in the orphanage, which I don't think was a pleasant place.”", "保罗·达诺", "Paul Dano"),
        ],
      },
    ],
    links: [
      { label: b("见 重案卷宗：五起案件", "See the case files: five crimes"), href: "/places#case-01-mitchell" },
      { label: b("见 地点：谜语人出租公寓", "See the location: The Riddler's apartment"), href: "/places/riddler-room" },
    ],
    evidence: [
      ev("/media/people-dossier/riddler-mask.jpg", "/media/people-dossier/riddler-mask-preview.jpg", STAGE.unit, b("市长面部封口胶带", "The mayor's taped face"), b("米切尔市长头部缠裹的银色管道胶带，正面写着红色 NO MORE LIES。", "Silver duct tape wrapped around Mayor Mitchell's head, bearing NO MORE LIES in red.")),
      ev("/media/people-dossier/riddler-persona.jpg", "/media/people-dossier/riddler-persona-preview.jpg", STAGE.unit, b("面罩与便装", "Mask and street clothes"), b("战术面罩伪装状态，与爱德华·纳什顿退去面具后的苍白真实面容。", "The tactical mask persona contrasted with Edward Nashton’s unmasked, pale civilian countenance.")),
      ev("/media/people-dossier/riddler-cipher.jpg", "/media/people-dossier/riddler-cipher-preview.jpg", STAGE.graphic, b("密码符号表", "Cipher icons"), b("剧组原创手绘密码字母对照表，融合楔形符号与现代几何图形。", "Original hand-drawn cipher alphabet correlating ancient cuneiform angles to Latin script.")),
      ev("/media/people-dossier/riddler-ledger.jpg", "/media/people-dossier/riddler-ledger-preview.jpg", STAGE.unit, b("账本", "Account book"), b("绘制巨大问号的破旧账本，内页密布着推算哥谭政客洗钱流向的法务审计笔记。", "Weathered ledger emblazoned with a question mark, filled with forensic audit calculations tracing corrupt money flows.")),
      ev("/media/people-dossier/riddler-journal.jpg", "/media/people-dossier/riddler-journal-preview.jpg", STAGE.unit, b("手写日记", "Handwritten journals"), b("参考查尔斯·克拉姆风格的手写犯罪日记，密不透风的字迹填满每一个边缘。", "Handwritten crime journals inspired by Charles Crumb, packed edge-to-edge with manic marginalia.")),
      ev("/media/people-dossier/riddler-wall.jpg", "/media/people-dossier/riddler-wall-preview.jpg", STAGE.unit, b("“哥谭的真相”剪报墙", "“The truth about Gotham” wall"), b("公寓核心剪报墙：数十起陈年要案、航拍图与偷拍照片构筑的哥谭权力全景腐败网络。", "The apartment dossier wall: decades of cold cases, aerial maps, and surveillance stills mapping Gotham's illicit power network.")),
      ev("/media/people-dossier/riddler-knife.jpg", "/media/people-dossier/riddler-knife-preview.jpg", STAGE.concept, b("镀铬地毯压边器", "Chrome carpet tucker"), b("以商用地毯压边器为原型的定制凶器，兼备击打、钝切与撬压功能。", "Custom murder weapon adapted from a commercial carpet tucker, engineered for bludgeoning and levering.")),
      ev("/media/people-dossier/riddler-card-mad.jpg", "/media/people-dossier/riddler-card-mad-preview.jpg", STAGE.graphic, b("谜语贺卡：狂人", "Riddle card: 'Mad'"), b("手工改造的双联贺卡，封面以讽刺画风印制，内页写有留给蝙蝠侠的手写谜题与暗号。", "Customized greeting card featuring satirical cover graphics, with handwritten ciphers and riddles addressed to the Batman.")),
      ev("/media/people-dossier/riddler-card-phone.jpg", "/media/people-dossier/riddler-card-phone-preview.jpg", STAGE.graphic, b("谜语贺卡：电话", "Riddle card: 'Phone'"), b("带有复古插画封面的谜语卡片，内附用于指引调查员追踪特定通讯节点的线索密码。", "Vintage-style greeting card containing encrypted coordinates and riddles directing investigators to key communication nodes.")),
      ev("/media/people-dossier/riddler-card-hell.jpg", "/media/people-dossier/riddler-card-hell-preview.jpg", STAGE.graphic, b("谜语贺卡：地狱", "Riddle card: 'Hell'"), b("随邮包炸弹寄给布鲁斯的黑色贺卡：铝色防火布信封写着红字「For the Batman」，封面一对黄眼睛，内页刮写「See you in hell」。", "The black card sent with the mail bomb to Bruce: an aluminium-coloured fire-resistant fabric envelope lettered 'For the Batman' in red, a cover of two yellow eyes, and 'See you in hell' scratched inside.")),
      ev("/media/people-dossier/riddler-card-confession.jpg", "/media/people-dossier/riddler-card-confession-preview.jpg", STAGE.graphic, b("谜语贺卡：自白", "Riddle card: 'Confession'"), b("揭露受害者虚伪面具的审判证物卡，正面印有天平与惩戒意象，内含引导警方步入预设圈套的关键线索。", "Evidentiary card unmasking institutional hypocrisy, stamped with moral ciphers calculated to draw investigators deeper into his trap.")),
    ],
    source: { title: `${BOOK} · The Riddler`, url: "https://alextoons.com/blog/theriddler" },
  },

  oz: {
    id: "oz",
    alias: b("企鹅人", "The Penguin"),
    occupation: b("俱乐部老板", "Club owner"),
    sections: [
      {
        heading: b("尚未上位的黑道之王", "A kingpin in waiting"),
        paragraphs: [
          b(
            "在三角桥桥墩下的“冰山俱乐部”内，奥兹·科布坚持别人称他为“奥兹”——带有嘲弄意味的“企鹅人”是他厌恶的绰号。在法尔科内家族的组织架构中，奥兹既是周旋于政客、警员与帮派之间的经营者，也是暗藏野心的中层骨干。他尚不是日后的黑道之王，但在他身上已经能看到未来黑帮巨头的雏形。",
            "Operating the Iceberg Lounge under the Tricorner Bridge, Oz Cobb insists on being called “Oz”—resenting the mocking moniker “Penguin.” Within Carmine Falcone's syndicate hierarchy, Oz manages the club while brokering contacts between corrupt officials and the street. He is not yet the underworld kingpin, but the ambition and ruthlessness are already clearly seeded.",
          ),
        ],
        quotes: [
          q("“所以我们有一个还不是猫女的瑟琳娜·凯尔，但你能看到所有拼图。我们也有一个还不是黑道之王的企鹅人，但你同样能看到那颗种子。”", "“So we have a Selina Kyle who's not yet Catwoman, but you can see all of the pieces. And we have a Penguin who's not yet the kingpin, but you can see the seeds of that as well.”", "马特·里夫斯", "Matt Reeves"),
        ],
      },
      {
        heading: b("认不出的科林·法瑞尔", "The unrecognisable Colin Farrell"),
        paragraphs: [
          b(
            "假体化妆师迈克·马里诺与迈克·方丹改变了科林·法瑞尔的面部轮廓。参考《教父》中弗雷多的性格状态与鲍勃·霍斯金斯的身形特征，团队制作了需要耗时数小时贴合的硅胶假体：下垂的面颊、暗疮疤痕皮肤、微收的眉峰与带有旧伤痕的鹰钩鼻。配合法瑞尔微跛的步态与低沉沙哑的嗓音，呈现出一个在帮派层级中被轻视却随时准备动手的危险角色。",
            "Prosthetic designers Mike Marino and Mike Fontaine altered Colin Farrell's facial structure. Drawing on Fredo from The Godfather and the stocky presence of Bob Hoskins, the team crafted silicone appliances requiring hours of application: jowled cheeks, scarred skin, furrowed brow, and a damaged, hooked nose. Farrell's gravelly vocal delivery and limping gait complete a grounded mob figure who feels constantly slighted and ready to strike.",
          ),
        ],
        quotes: [
          q("“他径直走到我面前，我在里面找科林，却看不到他……我觉得我不认识科林·法瑞尔，我认识的是企鹅人。”", "“He walked right up to me, and I was looking for Colin in there and I couldn't see him. . . . I feel like I don't know Colin Farrell. I know The Penguin.”", "佐伊·克拉维茨", "Zoë Kravitz"),
          q("“我的声音真的听起来不一样了。音色不一样，好像发自另一个位置。听起来更沉重。”", "“My voice actually sounds different. The timbre of it sounds different. It sounds like it's in a different place. It sounds heavier.”", "科林·法瑞尔", "Colin Farrell"),
        ],
      },
      {
        heading: b("服装", "Costume"),
        paragraphs: [
          b(
            "服装设计总监杰奎琳·杜兰将四十年代黑色电影的宽驳领大衣与八十年代复古风格结合。厚重皮革风衣、略显宽大的双排扣西装，配合内衬与领口处若隐若现的暗紫丝质衬衫，在保留漫画中企鹅人标志性紫色要素的同时，塑造出一个既讲究体面又带着江湖市侩气的夜场经营者形象。",
            "Costume designer Jacqueline Durran combined classic 1940s noir tailoring with 1980s retro silhouettes. Heavy leather overcoats, wide-lapelled double-breasted suits, and subtle accents of muted purple silk honor the character's comic origins while presenting a nightclub operator who values ostentation and turf control.",
          ),
        ],
        quotes: [
          q("“我们从漫画里为企鹅人拿来的是紫色。所以撒了一点紫色进去，但我们不想让它太重或太明显。”", "“The thing that we took for The Penguin [from the comics] is the color purple. So there's a little bit of purple sprinkled in, but we didn't want to make it too heavy or too obvious.”", "杰奎琳·杜兰", "Jacqueline Durran"),
        ],
      },
    ],
    links: [{ label: b("见 地点：冰山俱乐部", "See the location: Iceberg Lounge"), href: "/places/iceberg" }],
    evidence: [
      ev("/media/people-dossier/oz-full.jpg", "/media/people-dossier/oz-full-preview.jpg", STAGE.unit, b("全身造型", "Full look"), b("重磅长款皮革大衣内搭暗紫色丝质衬衫，呈现典型的黑道新贵体量。", "Heavy leather trench coat over a muted purple silk shirt, projecting gangster volume.")),
      ev("/media/people-dossier/oz-suits.jpg", "/media/people-dossier/oz-suits-preview.jpg", STAGE.costume, b("西装", "Suits"), b("八十年代阔型西装剪裁实物，领口与袖口处微量点缀紫色细节。", "Custom tailored suits inspired by 1980s mob aesthetics, accented sparingly with purple trim.")),
      ev("/media/people-dossier/oz-umbrella.jpg", "/media/people-dossier/oz-umbrella-preview.jpg", STAGE.unit, b("雨中", "In the rain"), b("哥谭暴雨之夜的实景记录：奥兹撑着标志性黑伞立于座驾侧旁，掩盖警惕目光。", "Rain-soaked Gotham night: Oz beneath his signature umbrella, projecting cautious hostility.")),
      ev("/media/people-dossier/oz-office.jpg", "/media/people-dossier/oz-office-preview.jpg", STAGE.unit, b("办公室", "Office"), b("冰山俱乐部隐秘办公室内的私人会客状态，窗外是舞池昏暗的光影。", "Private domain inside the Iceberg Lounge, overlooking the strobe-lit underworld below.")),
    ],
    source: { title: `${BOOK} · Carmine Falcone and The Penguin`, url: "https://alextoons.com/blog/2022/11/16/carmine-falcone-and-the-penguin" },
  },

  carmine: {
    id: "carmine",
    alias: b("黑帮老大", "Mob boss"),
    occupation: b("法尔科内家族首领", "Head of the Falcone family"),
    sections: [
      {
        heading: b("桥顶的黑帮老大", "The boss at the top of the bridge"),
        paragraphs: [
          b(
            "作为哥谭地下势力的实际控制者，卡尔迈恩·法尔科内将私人居所安置在三角桥顶端的前路桥管理处内。法尔科内这一角色由弗兰克·米勒与大卫·马祖凯利在《蝙蝠侠：元年》中确立，并在杰夫·洛布与蒂姆·塞尔的《漫长的万圣节》中成为经典反派。约翰·特托罗摒弃了常见的张扬教父演法，将法尔科内诠释为一个不动声色、习惯退居阴影中掌控全局的幕后掌权者。",
            "As the quiet controller of Gotham's underworld, Carmine Falcone established his private quarters atop the Tricorner Bridge in the former Department of Tolls. Introduced by Frank Miller and David Mazzucchelli in Batman: Year One and central to Jeph Loeb and Tim Sale's The Long Halloween, Falcone is portrayed by John Turturro not as a theatrical mobster, but as a composed kingpin who wields authority quietly from the shadows.",
          ),
        ],
        quotes: [
          q("“我小时候读漫画，其实我是个佐罗迷——佐罗启发了蝙蝠侠。”", "“When I was a kid, I used to read the comics, and I was actually a big Zorro fan—which inspired Batman.”", "约翰·特托罗", "John Turturro"),
        ],
      },
      {
        heading: b("造型", "Look"),
        paragraphs: [
          b(
            "法尔科内的外形严格遵循漫画原著设定。两颊贴有两道猫爪撕裂留下的旧伤痕，采用硅胶假体制作，在视觉上呼应了他与猫女瑟琳娜·凯尔之间的渊源；萨维尔街（Savile Row）定制的深灰西装搭配复古茶色太阳镜，使他始终保持着有别于街头暴徒的世家体面与居高临下的掌控感。",
            "Falcone's appearance directly reflects his comic counterpart. Subtle cheek scars, applied via small silicone prosthetics, visually echo his connection to Selina Kyle. Savile Row tailored suits and vintage amber sunglasses give him a quiet, patrician authority that separates him from common street enforcers.",
          ),
        ],
        quotes: [
          q("“他有细细的小胡子，脸上有我们做的这些伤疤。那是一块每次都要贴的小假体，也和猫女形成了很好的联系。”", "“He had the thin mustache, and he has these scars on his face that we made. It was a small prosthetic that we applied all the time, and it was a really good link with Catwoman.”", "内奥米·唐恩", "Naomi Donne"),
          q("“世界上许多最有权势的人并不是引人注目的人。他们往后坐，待在阴影里。”", "“Many of the most powerful people in the world are not ones who call attention to themselves. They kind of sit back and stay in the shadows.”", "杰奎琳·杜兰", "Jacqueline Durran"),
        ],
      },
      {
        heading: b("收费站下的办公室", "An office under the toll plaza"),
        paragraphs: [
          b(
            "艺术指导詹姆斯·钦伦德从纽约城市规划者罗伯特·摩西（Robert Moses）的都市传说中汲取空间灵感。法尔科内的顶层居所直接建在跨海大桥的桥梁基座上方：昔日过桥收费通过管道直接吸入办公室的构想，与室内的古典皮沙发、定制台球桌以及暴露在外的重型钢梁构件结合在一起；定制台球杆的青绿涂层则取自桥体钢构在长期海风侵蚀下形成的天然铜绿。",
            "Production designer James Chinlund drew on urban legends surrounding New York master builder Robert Moses. Falcone's penthouse sits built into the structural steelwork of the bridge toll plaza: the lore of toll revenues piped directly into mob vaults meets classic Chesterfield leather, a custom billiard table, and exposed heavy iron rivets. Custom pool cues are finished in verdigris teal, matched to the bridge's weathered bronze patina.",
          ),
        ],
        quotes: [
          q("“传说他的办公室在桥的收费广场下面，收费的钱流进来，就直接通过一根管道进了他的办公室。我一直觉得这对这个反派来说是个绝妙的主意。”", "“Legend has it that his office was beneath a toll plaza in the bridge, and so as the money flowed in from the tolls it went right through a tube into his office. I always thought that was an amazing idea for this villain.”", "詹姆斯·钦伦德", "James Chinlund"),
        ],
      },
    ],
    links: [
      { label: b("见 地点：法尔科内顶层豪宅", "See the location: Falcone's penthouse"), href: "/places/falcone" },
      { label: b("见 重案卷宗：安妮卡案", "See the case files: Annika"), href: "/places#case-04-annika" },
    ],
    evidence: [
      ev("/media/people-dossier/falcone-still.jpg", "/media/people-dossier/falcone-still-preview.jpg", STAGE.unit, b("法尔科内", "Falcone"), b("约翰·特托罗饰演的卡尔迈恩·法尔科内：茶色镜片与深色西装包裹下的黑道教父。", "John Turturro as Carmine Falcone, cloaked in amber eyewear and tailored understated power.")),
      ev("/media/people-dossier/falcone-pool.jpg", "/media/people-dossier/falcone-pool-preview.jpg", STAGE.unit, b("台球室", "Pool room"), b("顶层豪宅中心的高级定制台球桌，四周环绕着哥谭工业时代的厚重铆接钢梁。", "Custom billiards table anchoring the penthouse, framed by heavy riveted bridge architecture.")),
      ev("/media/people-dossier/falcone-cues.jpg", "/media/people-dossier/falcone-cues-preview.jpg", STAGE.concept, b("台球杆", "Pool cues"), b("专属定制台球杆概念稿：球杆端头的青绿色精确取自桥体青铜自然氧化的铜绿色调。", "Bespoke pool cue studies, finished in verdigris teal matched to the bridge's oxidized bronze.")),
      ev("/media/people-dossier/falcone-loft.jpg", "/media/people-dossier/falcone-loft-preview.jpg", STAGE.concept, b("桥下阁楼", "The loft"), b("三角桥顶层阁楼空间概念图：圆形窗外是阴云密布的哥谭天际线，室内充斥工业遗迹与奢华陈设。", "Penthouse loft concept: circular windows framing the Gotham skyline amid industrial structural relics.")),
      ev("/media/people-dossier/falcone-comic.jpg", "/media/people-dossier/falcone-comic-preview.jpg", STAGE.comic, b("《漫长的万圣节》", "The Long Halloween"), b("漫画经典对照：蒂姆·塞尔在《漫长的万圣节》中为法尔科内奠定的细胡与伤疤形象。", "Comic lineage: Tim Sale’s foundational characterization of Falcone in The Long Halloween.")),
    ],
    source: { title: `${BOOK} · Carmine Falcone and The Penguin`, url: "https://alextoons.com/blog/2022/11/16/carmine-falcone-and-the-penguin" },
  },

  selina: {
    id: "selina",
    alias: b("猫女", "Catwoman"),
    sections: [
      {
        heading: b("幸存者，不是受害者", "A survivor, not a victim"),
        paragraphs: [
          b(
            "在正式成为“猫女”之前，瑟琳娜·凯尔首先是一个在哥谭街头设法活下去的幸存者。佐伊·克拉维茨为这一角色注入了敏锐与警戒感：白天在冰山俱乐部工作，夜间换装潜入暗处寻找线索。她不依附于任何阵营，潜入犯罪中枢只为查明好友失踪真相，并清算与生父法尔科内之间的旧账。",
            "Before adopting the Catwoman persona, Selina Kyle is a street survivor trying to navigate Gotham. Zoë Kravitz plays her with guarded wariness: working service shifts at the Iceberg Lounge by day and infiltrating rooftops at night. An independent operator, her actions are driven by finding her missing friend and confronting her unresolved past with Falcone.",
          ),
        ],
        quotes: [
          q("“我不想困在努力做出什么标志性或性感的东西上。我真的希望这是一个女人的故事：她熬过了地狱般的人生，正在想下一步该怎么办。”", "“I didn't want to get trapped in trying to make something iconic or sexy. I really wanted it to be a story about a woman who survived a hell of a life and is trying to figure out what to do next.”", "佐伊·克拉维茨", "Zoë Kravitz"),
          q("“瑟琳娜是个幸存者。她必须在街头活下来，童年有一段时间其实就住在哥谭孤儿院，和谜语人一样。”", "“Selina's a survivor. She had to survive on the streets, and she actually lived for part of her childhood in the Gotham Orphanage, just like The Riddler.”", "马特·里夫斯", "Matt Reeves"),
        ],
      },
      {
        heading: b("《元年》与训练", "Year One and training"),
        paragraphs: [
          b(
            "这一版瑟琳娜的短发造型与街头生存风格，直接参照了弗兰克·米勒与大卫·马祖凯利在《蝙蝠侠：元年》中的设计。克拉维茨在开拍前接受特技指导罗布·阿隆索的严格格斗训练，将敏捷的步法与实用的跆拳道腿法相结合。动作编排避开了表演性质的花哨动作，注重在体型劣势下利用速度与爆发力快速制伏对手。",
            "Selina's cropped hair and street aesthetic draw directly from Frank Miller and David Mazzucchelli's Batman: Year One. Kravitz trained with stunt coordinator Rob Alonzo, developing a combat style that pairs quick footwork with practical tae kwon do strikes. Rather than stylized choreography, the movement emphasizes speed and leverage to counter larger opponents.",
          ),
        ],
        quotes: [
          q("“她和落难少女正好相反。她也非常复杂。你说不准她到底忠于谁，但她会为那些需要帮助的人而战。”", "“She's the opposite of the damsel in distress. She's also very complicated. You don't quite know exactly where her loyalty or her allegiance lies, but she's there to fight for those who need help.”", "迪伦·克拉克（制片人）", "Dylan Clark (producer)"),
        ],
      },
      {
        heading: b("摩托与公寓", "Motorbike and apartment"),
        paragraphs: [
          b(
            "瑟琳娜的摩托基于老款宝马车架改装，由 Cherry Custom Motorcycles 打造，呈现出拼凑组装的务实风格。她的住所位于哥谭东区一家旧剧院上方：房间内藏有绳索、撬锁工具、钩爪与假发。为了实现镜头从室内窗边顺畅下移至巷口车库的连续运镜，剧组在摄影棚搭建时将整间公寓整体架空，契合猫女居高俯瞰观察的习性。",
            "Selina's bike was custom built on a vintage BMW chassis by Cherry Custom Motorcycles, reflecting her habit of assembling gear from available parts. Her loft sits above an old theater in the East End, concealing ropes, lockpicks, climbing hooks, and wigs. To film a continuous shot moving from the window down to the alley garage, production built the entire set on high scaffolding, reinforcing her elevated vantage point.",
          ),
        ],
        quotes: [
          q("“她是用零件把这辆车拼起来的。她也还在旅程的起点，没有什么是完美的。”", "“She's cobbled this bike together from parts. She's at the beginning of her journey too, and nothing's perfect.”", "詹姆斯·钦伦德", "James Chinlund"),
        ],
      },
    ],
    links: [{ label: b("见 重案卷宗：安妮卡案", "See the case files: Annika"), href: "/places#case-04-annika" }],
    evidence: [
      ev("/media/people-dossier/selina-portrait.jpg", "/media/people-dossier/selina-portrait-preview.jpg", STAGE.unit, b("瑟琳娜", "Selina"), b("佐伊·克拉维茨饰演的瑟琳娜·凯尔：兼具机警戒备与游离气质的街头潜入者状态。", "Zoë Kravitz as Selina Kyle: guarded, feral, and perpetually scanning the room.")),
      ev("/media/people-dossier/selina-costume.jpg", "/media/people-dossier/selina-costume-preview.jpg", STAGE.costume, b("服装", "Costume"), b("可脱卸毛领黑色漆皮大衣与紧身作战服，满足夜总会服务生与潜行窃贼的双重身份转换。", "Removable shearling coat layered over skin-tight tactical wear for seamless undercover transitions.")),
      ev("/media/people-dossier/selina-comic.jpg", "/media/people-dossier/selina-comic-preview.jpg", STAGE.comic, b("《蝙蝠侠：元年》", "Batman: Year One"), b("漫画溯源：大卫·马祖凯利在《蝙蝠侠：元年》中确立的瑟琳娜短发与皮衣经典造型。", "Comic heritage: David Mazzucchelli’s iconic short-haired Selina in Batman: Year One.")),
      ev("/media/people-dossier/selina-bike.jpg", "/media/people-dossier/selina-bike-preview.jpg", STAGE.concept, b("瑟琳娜的摩托", "Selina's motorbike"), b("基于宝马车身手工改装的复古极简机车设计稿，突显无冗余护板的骨架机械感。", "Minimalist BMW-based custom cafe racer concept, stripped bare of all unnecessary fairings.")),
      ev("/media/people-dossier/selina-apartment.jpg", "/media/people-dossier/selina-apartment-preview.jpg", STAGE.concept, b("公寓", "Apartment"), b("东区老剧院顶层暗室概念图：狭窄的空间里充斥着生活杂物与严密伪装的潜行装备。", "Concept of the East End apartment: cramped bohemian living quarters hiding covert tactical caches.")),
      ev("/media/people-dossier/selina-section.jpg", "/media/people-dossier/selina-section-preview.jpg", STAGE.concept, b("公寓剖面", "Apartment section"), b("抬高搭建的公寓布景立面剖面手稿，专为实现从室内窗台至底层车库的垂直运镜设计。", "Elevated set elevation schematic, engineered for continuous vertical camera tracks down to the alley.")),
    ],
    source: { title: `${BOOK} · Catwoman, Selina Kyle pt.1`, url: "https://alextoons.com/blog/2022/10/31/catwomen-selina-kyle-pt1" },
  },

  gordon: {
    id: "gordon",
    alias: b("吉姆·戈登警督", "Lieutenant Jim Gordon"),
    occupation: b("GCPD 警督", "GCPD lieutenant"),
    sections: [
      {
        heading: b("六成的信任", "Sixty percent trust"),
        paragraphs: [
          b(
            "自 1939 年《侦探漫画》第 27 期起，吉姆·戈登与蝙蝠侠的合作便是哥谭叙事的核心基石。在警局内部腐败严重的环境下，两人的协作保持着谨慎与戒备：戈登在警局内部面临孤立，而对体制极度怀疑的蝙蝠侠，也仅向他交付了“大约六成”的有限信任。",
            "Since Detective Comics #27 in 1939, Jim Gordon's partnership with Batman has anchored Gotham storytelling. In a department plagued by systemic corruption, their cooperation remains cautious: Gordon works without reliable backup inside the precinct, while Batman extends a guarded, sixty-percent level of trust.",
          ),
        ],
        quotes: [
          q("“布鲁斯其实谁都不信任……蝙蝠侠心里早就定了：‘整个警局我谁都不信，但我信你……有点吧，大概六成。’”", "“Bruce doesn't really trust anyone. . . . Batman is pretty set in stone that ‘I do not trust anyone in the entire police department, but I trust you . . . kind of, probably about sixty percent.’”", "罗伯特·帕丁森", "Robert Pattinson"),
        ],
      },
      {
        heading: b("第二年", "Year Two"),
        paragraphs: [
          b(
            "杰弗里·赖特将戈登塑造成一个疲惫但恪尽职守的一线警官。故事设定在蝙蝠侠行动的“第二年”，两人之间没有成熟的联络体系，办案主要依赖戈登从现场调取的案件卷宗，以及蝙蝠侠在街头搜集的情报。面对同僚的敌视与警局体制的阻力，戈登是蝙蝠侠在哥谭警方内部唯一能够直接沟通的线索渠道。",
            "Jeffrey Wright portrays Gordon as an exhausted, duty-bound frontline detective. Set in 'Year Two' before complex communication networks exist, the investigation relies on case files pulled directly by Gordon and street-level reconnaissance by Batman. Amid institutional hostility from colleagues, Gordon serves as Batman's sole point of contact within the police department.",
          ),
        ],
        quotes: [
          q("“戈登是一个不堪重负的普通人，拼命想要超越哥谭摆在他面前的种种困难。”", "“Gordon is this overwhelmed everyman who's desperate to rise above the difficulties that Gotham is presenting him.”", "杰弗里·赖特", "Jeffrey Wright"),
          q("“我甚至不知道戈登是不是真的那么好，不如说他渴望变好……他是否有能力做到是另一回事，但他至少在努力。”", "“I don't even know if Gordon necessarily is good so much as he's desirous of being so. . . . Whether he has the capacity to be there is another thing, but he's at least trying.”", "杰弗里·赖特", "Jeffrey Wright"),
        ],
      },
    ],
    links: [{ label: b("见 重案卷宗：市长米切尔遇害案", "See the case files: Mayor Mitchell"), href: "/places#case-01-mitchell" }],
    evidence: [
      ev("/media/people-dossier/gordon-still.jpg", "/media/people-dossier/gordon-still-preview.jpg", STAGE.unit, b("戈登", "Gordon"), b("杰弗里·赖特饰演的吉姆·戈登警督：佩戴标志性金丝眼镜，神情凝重审视犯罪现场。", "Jeffrey Wright as Lieutenant Jim Gordon: wire-rimmed glasses, trench coat, surveying the crime scene.")),
      ev("/media/people-dossier/gordon-costume.jpg", "/media/people-dossier/gordon-costume-preview.jpg", STAGE.costume, b("服装", "Costume"), b("饱经风霜的厚重防水警用风衣与警官便服实物，展现一线重案刑警的疲惫质感。", "Weathered tactical trench coat and everyday police tailoring, embodying frontline detective wear.")),
    ],
    source: { title: `${BOOK} · Anatomy of a Scene`, url: "https://alextoons.com/blog/anatomyofascenethebatman" },
  },

  bruce: {
    id: "bruce",
    alias: b("蝙蝠侠", "The Batman"),
    occupation: b("韦恩家族继承人", "Heir to the Wayne family"),
    sections: [
      {
        heading: b("没落的美国王子", "A fallen American prince"),
        paragraphs: [
          b(
            "区别于以往银幕上的社交名流形象，马特·里夫斯笔下的布鲁斯·韦恩更像一位在旧宅中离群索居的“没落美国王子”。父母遇害后，他几乎切断了与上流社会的往来，深居简出。里夫斯在创作剧本时以涅槃乐队（Nirvana）的《Something in the Way》为灵感，并参考格斯·范·桑特取材自柯特·科本的电影《最后的日子》：苍白、消瘦、神情寡言，将继承的巨额财富与全部精力投入到破旧韦恩塔地下车间里的自制装备与夜巡行动中。",
            "Departing from the conventional playboy persona, Matt Reeves envisions Bruce Wayne as a reclusive “fallen American prince.” Following his parents' murder, he largely withdrew from high society. Reeves drew inspiration from Nirvana's “Something in the Way” and Gus Van Sant's Cobain-inspired film Last Days: pale, gaunt, and solitary, pouring his family wealth and energy into homebuilt equipment and night patrols within the decaying Wayne Tower workshop.",
          ),
        ],
        quotes: [
          q("“我们已经看过作为超级富豪花花公子的布鲁斯。但我希望他几乎像一位没落的美国王子……我能想象布鲁斯像一个苍白、有点吸血鬼气质的摇滚明星，住在这座破旧邋遢的老宅里。”", "“We'd already seen Bruce as the ultra-rich playboy. But I wanted him to feel almost like a fallen American prince. . . . I could see Bruce like a pale, somewhat vampiric rockstar in this old, grungy manor.”", "马特·里夫斯", "Matt Reeves"),
        ],
      },
      {
        heading: b("服装与化妆", "Costume and makeup"),
        paragraphs: [
          b(
            "在白天外出时，布鲁斯驾驶着一辆 1963 年分体后窗的黑色雪佛兰 Corvette Sting Ray；其便装剪裁考究却极度收敛。化妆设计总监内奥米·唐恩去除了常规男主角的柔和修饰，保留了卸下面罩后眼周残留的炭黑眼妆（cowl residue）与湿乱发型。服装与造型设计始终在“做减法”，直观呈现出一个长期处于夜巡消耗与心理创伤中的人物状态。",
            "For daylight appearances, Bruce drives a split-window 1963 Chevrolet Corvette Sting Ray; his civilian clothing is cleanly tailored but deliberately stripped of flash. Makeup designer Naomi Donne skipped typical grooming to emphasize the greasy cowl residue lingering around his eyes and unkempt hair. Both wardrobe and makeup consistently 'subtracted' polish, reflecting a man physically and mentally consumed by his nighttime patrols.",
          ),
        ],
        quotes: [
          q("“一切都是在打磨、做减法。总是减，而不是加……他看起来不像花花公子，更像一个饱受折磨的灵魂。”", "“It was all about honing it down and making it less. It was always about taking away rather than adding. . . . He doesn't look like a playboy. He's more like a tortured soul.”", "杰奎琳·杜兰", "Jacqueline Durran"),
          q("“就好像他长高了五英寸。他身上有一种存在感，和镜头关掉时他的样子完全不同。”", "“It's as though he had grown like five inches. He just had a presence about him that's not at all the way he carries himself when the camera is off.”", "杰弗里·赖特", "Jeffrey Wright"),
        ],
      },
    ],
    links: [
      { label: b("见 装备档案：流浪者造型", "See the gear archive: The Drifter"), href: "/gear#drifter-kit" },
      { label: b("见 装备档案：蝙蝠战衣", "See the gear archive: The Batsuit"), href: "/gear#suit" },
    ],
    evidence: [
      ev("/media/people-dossier/bruce-still.jpg", "/media/people-dossier/bruce-still-preview.jpg", STAGE.still, b("布鲁斯", "Bruce"), b("罗伯特·帕丁森饰演的布鲁斯·韦恩：深陷阴影的憔悴面容与沉重的眼神凝视。", "Robert Pattinson as Bruce Wayne: hollow-eyed, intensely withdrawn, carrying the silence of Wayne Tower.")),
      ev("/media/people-dossier/bruce-funeral.jpg", "/media/people-dossier/bruce-funeral-preview.jpg", STAGE.unit, b("葬礼", "The funeral"), b("出席市长葬礼时的公开露面：深黑大衣包裹下的冷峻挺拔体态，与周遭政客形成疏离反差。", "Public appearance at Mayor Mitchell’s funeral: severe black overcoat standing apart from corrupt city officials.")),
      ev("/media/people-dossier/bruce-coat.jpg", "/media/people-dossier/bruce-coat-preview.jpg", STAGE.costume, b("服装", "Costume"), b("量身定制的黑色及膝纯羊毛大衣与正装，舍弃所有繁复装饰，恪守极简与收敛。", "Custom-tailored pure wool overcoat and suit, stripped of ornamentation to reflect spartan focus.")),
      ev("/media/people-dossier/bruce-journal.jpg", "/media/people-dossier/bruce-journal-preview.jpg", STAGE.unit, b("日记", "Journal"), b("“第二年”犯罪侦查手写日记原件，牛皮封套内密布着战术反思与哥谭雨夜的笔录。", "Original handwritten “Year Two” journal, filled with street reconnaissance and psychological field notes.")),
    ],
    source: { title: `${BOOK} · Bruce Wayne The Batman`, url: "https://alextoons.com/blog/brucewaynethebatman" },
  },

  alfred: {
    id: "alfred",
    alias: b("阿尔弗雷德", "Alfred"),
    occupation: b("韦恩家管家", "The Waynes' butler"),
    sections: [
      {
        heading: b("近乎制服", "Almost a uniform"),
        paragraphs: [
          b(
            "作为布鲁斯身边唯一的看护者与助手，安迪·瑟金斯饰演的阿尔弗雷德展现出前特工与军人出身的冷静硬朗。服装总监杰奎琳·杜兰选用六十年代复古马海毛面料与萨维尔街定制剪裁，为他打造出挺拔整洁、近乎制服的西装线条。端正的体态与专注神情，既体现了管家身份的克制，也折射出他对布鲁斯在自我毁灭边缘反复涉险的担忧与拉拽。",
            "As Bruce's sole guardian and assistant, Andy Serkis portrays Alfred Pennyworth with the disciplined background of an ex-intelligence operative. Costume designer Jacqueline Durran used 1960s mohair suiting and Savile Row cuts to craft a sharp, almost uniform-like silhouette. His upright posture and reserved demeanor reflect traditional butler propriety while quietly revealing his concern as Bruce pushes himself toward physical and mental ruin.",
          ),
        ],
        quotes: [
          q("“这是非常传统的英国萨维尔街风格。几乎像一套制服，但又不完全是。太有格调、太讲究剪裁了，不可能真的是制服。”", "“It's a very traditional British Savile Row look. It almost feels like a uniform, but not quite. It's too stylish, too sartorial to actually be a uniform.”", "杰奎琳·杜兰", "Jacqueline Durran"),
        ],
      },
    ],
    links: [{ label: b("见 人物：布鲁斯·韦恩", "See the person: Bruce Wayne"), href: "/people#file-bruce" }],
    evidence: [
      ev("/media/people-dossier/alfred-desk.jpg", "/media/people-dossier/alfred-desk-preview.jpg", STAGE.unit, b("阿尔弗雷德", "Alfred"), b("安迪·瑟金斯饰演的阿尔弗雷德·潘尼沃斯：挺拔考究的萨维尔街西装与坚毅的军人神态。", "Andy Serkis as Alfred Pennyworth: immaculate Savile Row suiting carrying the posture of an ex-soldier.")),
      ev("/media/people-dossier/alfred-card.jpg", "/media/people-dossier/alfred-card-preview.jpg", STAGE.unit, b("书桌", "The desk"), b("书桌密档与放大镜：负责解码谜语人手写暗号并整理韦恩家族绝密档案的工作台。", "The desk workstation: decoding The Riddler’s ciphers and cataloging Wayne family archives.")),
    ],
    source: { title: `${BOOK} · Bruce Wayne The Batman`, url: "https://alextoons.com/blog/brucewaynethebatman" },
  },
};

export const PERSON_DOSSIER_IDS = Object.keys(PERSON_DOSSIERS);
