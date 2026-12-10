// "Track the Riddler" on the Gotham map (10-19): the film's clue trail in order, each step tied to the archive it
// comes from (cases.ts, places.ts, the film beats in recap.ts). Steps with a placeId are found on the map; scenes
// with no building on the map (the mayor's home and car, Savage, the memorial, the chase, Annika, the corner diner)
// open as archive cards only, with no coordinates made up for them. The order and the scene details were checked
// against the film's full dialogue (the fandom transcript of The Batman, 10-20).

export type TrailRegion = "uptown" | "midtown" | "downtown";
type Text = { zh: string; en: string };

export type TrailStep = {
  id: string;
  when: Text;
  title: Text;
  line: Text;
  /** Map place the player finds; absent for scenes with no building on the map. */
  placeId?: string;
  region?: TrailRegion;
  /** The case this scene belongs to: its case sheet (title, victim, briefing) opens at the first step naming it. */
  caseId?: string;
  /**
   * Case-folder exhibits unlocked on reaching this step; each of the 22 exhibits belongs to exactly one step, and
   * one may come from a case whose sheet is still sealed (an exhibit found before its case is understood).
   */
  evidenceIds?: string[];
  /** Cases whose "revelations" section opens on reaching this step: the truth the case points to. */
  reveals?: string[];
  /** Order in the film not yet checked. */
  unverified?: boolean;
};

export const RIDDLER_TRAIL: TrailStep[] = [
  {
    id: "mayor-home",
    when: { zh: "万圣节第 1 夜", en: "Halloween · night 1" },
    title: { zh: "市长官邸", en: "The mayor's residence" },
    line: {
      zh: "万圣节夜，市长唐·米切尔独自在官邸书房遇害，脸上缠满写着 NO MORE LIES 的胶带，右手拇指被割走。戈登把蝙蝠侠带进现场，局长萨维奇当场反对。谜语人留给蝙蝠侠的第一张贺卡出了个谜：骗子死了会做什么？",
      en: "On Halloween night Mayor Don Mitchell is murdered alone in his study, his face bound in tape reading NO MORE LIES and his right thumb cut off. Gordon brings the Batman onto the scene over Commissioner Savage's objections. The Riddler's first card for the Batman asks a riddle: what does a liar do when he's dead?",
    },
    caseId: "case-01-mitchell",
    // The carpet tucker is only known for the murder weapon after the Riddler is caught (clue 16).
    evidenceIds: ["ev-01-card"],
  },
  {
    id: "mayor-car",
    when: { zh: "案发之后", en: "After the murder" },
    title: { zh: "市长座驾 · 拇指 U 盘", en: "The mayor's car · the thumb drive" },
    line: {
      zh: "贺卡的密文解出一个词：Drive。蝙蝠侠和戈登在市长的车里找到连着那根拇指的 U 盘，里面是市长和一名年轻女子在冰山俱乐部的照片。照片随即从戈登的账号发给了各家媒体。",
      en: "The card's cipher comes out as one word: Drive. In the mayor's car the Batman and Gordon find a USB drive on the severed thumb, holding photos of the mayor with a young woman at the Iceberg Lounge. The drive then sends the photos to every newsroom from Gordon's account.",
    },
    caseId: "case-01-mitchell",
    evidenceIds: ["ev-01-shears", "ev-01-thumb"],
    reveals: ["case-01-mitchell"],
  },
  {
    id: "iceberg",
    when: { zh: "案发之后", en: "After the murder" },
    title: { zh: "冰山俱乐部", en: "The Iceberg Lounge" },
    line: {
      zh: "蝙蝠侠独自闯进冰山俱乐部，和门口的打手动了手，向企鹅人奥兹追问照片上的女子，也第一次见到在吧台工作的瑟琳娜。他跟上瑟琳娜，得知她在找失踪的朋友安妮卡，而市长扣下了安妮卡的护照。",
      en: "The Batman walks into the Iceberg Lounge alone, fights his way past the door and presses Oz, the Penguin, about the woman in the photos; there he first sees Selina, who works the bar. Following her, he learns she is looking for her missing friend Annika, whose passport the mayor had taken.",
    },
    placeId: "iceberg",
    region: "downtown",
    evidenceIds: ["ev-04-safe"],
  },
  {
    id: "savage",
    when: { zh: "第 2 夜", en: "Night 2" },
    title: { zh: "局长萨维奇遇害", en: "Commissioner Savage" },
    line: {
      zh: "警察局长萨维奇被发现死去，头上套着老鼠迷宫头笼。谜语人在网上发视频，说他会一次又一次地杀下去，直到这座城市的真相被揭开。现场又是一张写给蝙蝠侠的贺卡。",
      en: "Police Commissioner Savage is found dead, his head in a rat-maze cage. The Riddler posts a video saying he will kill again and again until the truth about the city is unmasked. Another card addressed to the Batman is left behind.",
    },
    caseId: "case-02-savage",
    evidenceIds: ["ev-02-cage", "ev-02-card", "ev-02-envelope"],
  },
  {
    id: "44-below",
    when: { zh: "第 2 夜", en: "Night 2" },
    title: { zh: "44 Below · 瑟琳娜的镜片", en: "44 Below · Selina's lens" },
    line: {
      zh: "冰山俱乐部楼下的 44 Below 是黑帮的地下会所。瑟琳娜戴着蝙蝠侠给的隐形摄像镜片混进去，一边打听安妮卡的下落；蝙蝠侠透过她的眼睛，看到地方检察官吉尔·科尔森也在这里。",
      en: "Below the Iceberg Lounge, 44 Below is the mob's own club. Selina goes in wearing the Batman's contact-lens camera, asking after Annika as she goes; through her eyes he sees District Attorney Gil Colson there.",
    },
    placeId: "iceberg",
    region: "downtown",
    evidenceIds: ["ev-04-lounge"],
  },
  {
    id: "memorial",
    when: { zh: "案发第 2–3 天", en: "Days 2–3" },
    title: { zh: "市长追悼会", en: "The mayor's memorial" },
    line: {
      zh: "追悼会前，阿尔弗雷德译出老鼠迷宫里的密文：你是 el rata alada，“带翅膀的老鼠”，也就是告密者。追悼会上，科尔森戴着定时项圈炸弹被逼着闯了进来；他宁死也不说出谜语人要的那个告密者，被当众炸死。",
      en: "Before the memorial Alfred works out the cipher from the rat maze: you are el rata alada, the rat with wings, a stool pigeon. At the memorial Colson is driven in wearing a timed collar bomb; rather than name the informant the Riddler asks for, he dies in front of everyone.",
    },
    caseId: "case-03-colson",
    evidenceIds: ["ev-03-collar", "ev-03-envelope", "ev-03-phone", "ev-03-matrix", "ev-02-rataalada"],
    reveals: ["case-03-colson"],
  },
  {
    id: "gcpd",
    when: { zh: "追悼会之后", en: "After the memorial" },
    title: { zh: "GCPD 总部", en: "GCPD headquarters" },
    line: {
      zh: "蝙蝠侠被扣在警局，警察们围上来要揭下他的面具。他反问：科尔森宁可死也不肯开口，他在怕谁？戈登帮他脱身。随后他认出缉毒警肯齐，正是在冰山俱乐部和他交过手的人。",
      en: "The Batman is held at the station while the officers close in to unmask him. Colson would rather die than talk, he says: who was he afraid of? Gordon lets him get away. Then he recognises Kenzie, a narcotics detective, as one of the men he fought at the Iceberg Lounge.",
    },
    placeId: "gcpd",
    region: "downtown",
    reveals: ["case-02-savage"],
  },
  {
    id: "penguin",
    when: { zh: "案发第 4–5 天", en: "Days 4–5" },
    title: { zh: "追车与审问企鹅人", en: "The chase and Oz" },
    line: {
      zh: "蝙蝠侠和戈登盯上企鹅人的毒品交易，蝙蝠车一路追到底，把奥兹的车撞翻。两人逼问他是不是那只“带翅膀的老鼠”；奥兹却说这句西班牙语连语法都是错的。谜语人随即发来新的谜题，答案是：孤儿。",
      en: "The Batman and Gordon stake out the Penguin's drug deal; the Batmobile runs him down and flips his car. They press him on whether he is the rat with wings, and Oz points out the Spanish is not even grammatical. Then the Riddler sends a new riddle, and the answer is: an orphan.",
    },
    caseId: "case-02-savage",
  },
  {
    id: "orphanage",
    when: { zh: "案发第 4–5 天深夜", en: "Days 4–5 · night" },
    title: { zh: "韦恩孤儿院", en: "Wayne orphanage" },
    line: {
      zh: "谜题指向韦恩家捐出的旧庄园，后来改成的孤儿院早已烧毁，幼年的爱德华·纳什顿就在这里长大。蝙蝠侠和戈登在废墟墙上看到 RENEWAL IS A LIE，还看到托马斯·韦恩当年宣布设立“新生基金”的竞选录像。",
      en: "The riddle points to the old manor the Waynes gave away, later an orphanage, long since burned, where young Edward Nashton grew up. In the ruin the Batman and Gordon find RENEWAL IS A LIE on the wall and the campaign film in which Thomas Wayne announced the Renewal Fund.",
    },
    placeId: "orphanage",
    region: "uptown",
  },
  {
    id: "annika",
    when: { zh: "案发第 6 天", en: "Day 6" },
    title: { zh: "安妮卡遇害", en: "Annika" },
    line: {
      zh: "一个寄给布鲁斯的邮包炸弹炸伤了阿尔弗雷德。瑟琳娜告诉蝙蝠侠，安妮卡的尸体在肯齐的车里找到了；争吵中她说出了自己的身世：法尔科内是她的父亲。",
      en: "A mail bomb meant for Bruce leaves Alfred badly hurt. Selina tells the Batman that Annika's body was found in Kenzie's car, and in the argument that follows says who her father is: Falcone.",
    },
    caseId: "case-04-annika",
    // The card that came with the mail bomb belongs to case five: it is answered only in Arkham.
    evidenceIds: ["ev-04-portrait", "ev-04-trunk", "ev-05-hellcard"],
  },
  {
    id: "signal",
    when: { zh: "案发第 6 天", en: "Day 6" },
    title: { zh: "未完工大楼 · 蝙蝠信号灯", en: "Unfinished skyscraper · the Bat-Signal" },
    line: {
      zh: "蝙蝠信号灯亮起，蝙蝠侠和戈登都以为是对方点的。原来是瑟琳娜抓住了肯齐；肯齐拿走的手机里，有安妮卡被带走那晚打来的语音：逼问她市长说过什么、又扼死她的，是法尔科内。",
      en: "The Bat-Signal is lit, and the Batman and Gordon each think the other lit it. Selina has caught Kenzie; on the phone he took from her is the message Annika left the night she was taken, in which Falcone asks what the mayor told her and then strangles her.",
    },
    caseId: "case-04-annika",
  },
  {
    id: "falcone",
    when: { zh: "案发第 6 天", en: "Day 6" },
    title: { zh: "法尔科内被捕", en: "Falcone's arrest" },
    line: {
      zh: "戈登把录音交给电视台，在冰山俱乐部逮捕了法尔科内。瑟琳娜持枪赶来要替母亲报仇，被蝙蝠侠拦下；法尔科内被押出俱乐部时，被对街埋伏的谜语人一枪击毙。",
      en: "Gordon gives the recording to the news and arrests Falcone at the Iceberg Lounge. Selina arrives with a gun to settle it for her mother and the Batman stops her; as Falcone is led out of the club, the Riddler shoots him dead from across the street.",
    },
    placeId: "iceberg",
    region: "downtown",
    reveals: ["case-04-annika"],
  },
  {
    id: "riddler-room",
    when: { zh: "案发第 6 天", en: "Day 6" },
    title: { zh: "谜语人出租公寓", en: "The Riddler's apartment" },
    line: {
      zh: "枪手刚从冰山俱乐部对面的公寓撤走。蝙蝠侠和戈登冲进去：他一直在这里盯着法尔科内，墙上贴满剪报，屋里堆着上千本写满字和密码的账本，那是谜语人的手写日记。",
      en: "The shooter has just left the flat facing the Iceberg Lounge. The Batman and Gordon break in: he had been watching Falcone from here all along, the walls papered with clippings, the room stacked with thousands of ledgers covered in his writing and ciphers, the Riddler's handwritten journals.",
    },
    placeId: "riddler-room",
    region: "downtown",
    evidenceIds: ["ev-05-journal"],
  },
  {
    id: "diner",
    when: { zh: "案发第 6 天", en: "Day 6" },
    title: { zh: "街角餐馆", en: "The corner diner" },
    line: {
      zh: "有目击者看见一个人在枪响后顺着消防梯下来，走进街角的餐馆。警察冲进去时，谜语人正独自坐在吧台前，刚点了一份南瓜派，就这样被捕。他留下的最后一张贺卡封面写着“我的告白”。",
      en: "A witness saw a man come down the fire escape after the shots and walk into the corner diner. When the police rush in, the Riddler is sitting alone at the counter, having just ordered a slice of pumpkin pie, and is taken. The last card he leaves is headed “My Confession”.",
    },
    evidenceIds: ["ev-05-confession"],
  },
  {
    id: "arkham",
    when: { zh: "大选之前", en: "Before the election" },
    title: { zh: "阿卡姆州立医院", en: "Arkham State Hospital" },
    line: {
      zh: "谜语人被关进阿卡姆，点名要见蝙蝠侠。他以为蝙蝠侠和自己是一路人；蝙蝠侠不认，他便唱起歌来，暗示外面的事已经停不下来了。",
      en: "Locked up in Arkham, the Riddler asks for the Batman. He takes the Batman for a partner in his work; when the Batman will have none of it, he starts to sing, as if what is coming can no longer be stopped.",
    },
    placeId: "arkham",
    region: "uptown",
  },
  {
    id: "carpet",
    when: { zh: "大选前一天", en: "The day before the election" },
    title: { zh: "再搜公寓 · 地毯压边器", en: "The apartment again · the carpet tucker" },
    line: {
      zh: "回到公寓，马丁内斯说起杀害市长的凶器原来是一把地毯压边器。蝙蝠侠掀开地毯，下面就是炸坝的地图；谜语人预先录好的视频说，七辆货车已经停在防洪大堤沿线，大选之夜就会引爆。",
      en: "Back at the flat, Martinez mentions that the mayor was killed with a carpet tucker. The Batman pulls up the carpet and finds the seawall map beneath; a video the Riddler recorded in advance says seven vans are parked along the seawall, set to go off on election night.",
    },
    placeId: "riddler-room",
    region: "downtown",
    evidenceIds: ["ev-01-knife", "ev-05-blueprint"],
  },
  {
    id: "seawall",
    when: { zh: "大选之夜", en: "Election night" },
    title: { zh: "防洪大堤", en: "The seawall" },
    line: {
      zh: "谜语人信徒在七处受力点同步引爆炸药货车，大堤溃坝，海水灌进低洼街区。",
      en: "The Riddler's followers detonate explosive-laden vans at seven stress points; the seawall gives way and the sea pours into the low streets.",
    },
    placeId: "seawall",
    region: "downtown",
    caseId: "case-05-flood",
  },
  {
    id: "arena",
    when: { zh: "洪灾现场", en: "In the flood" },
    title: { zh: "哥谭广场花园体育馆", en: "Gotham Square Garden" },
    line: {
      zh: "信徒在体育馆伏击新当选市长贝拉·蕾尔。蝙蝠侠割断带电电缆，点燃红色照明弹，带着受困的市民撤离。",
      en: "The followers ambush mayor-elect Bella Reál in the arena. The Batman cuts the live cable and lights a red flare to lead the trapped crowd out.",
    },
    placeId: "gsg",
    region: "downtown",
    caseId: "case-05-flood",
    evidenceIds: ["ev-05-mask", "ev-05-flare"],
    reveals: ["case-05-flood"],
  },
];

/** Opens the Arkham interrogation notes in the case folder. */
export const ARKHAM_STEP_ID = "arkham";

/** A stored step index kept inside the trail (older or tampered progress may run past its end). */
export function clampTrailStep(index: number) {
  return Math.min(Math.max(0, index), RIDDLER_TRAIL.length - 1);
}

/**
 * What the case folder shows after reaching trail step `reached` (0-based): exhibits unlocked so far, the step each
 * still-sealed exhibit unlocks at, cases opened (a step names the case or unlocks one of its exhibits, given by
 * `caseOfEvidence`), case sheets opened (only a step naming the case: an exhibit found early does not give away the
 * case's title, victim or briefing), cases whose revelations are open, and whether the Arkham notes are.
 */
export function caseFolderAccess(reached: number, caseOfEvidence: (evidenceId: string) => string | undefined) {
  const unlockAt = new Map<string, number>();
  const caseAt = new Map<string, number>();
  const sheetAt = new Map<string, number>();
  const revealAt = new Map<string, number>();
  RIDDLER_TRAIL.forEach((step, index) => {
    const cases = [step.caseId, ...(step.evidenceIds ?? []).map(caseOfEvidence)].filter((id): id is string => !!id);
    for (const id of step.evidenceIds ?? []) if (!unlockAt.has(id)) unlockAt.set(id, index);
    for (const id of cases) if (!caseAt.has(id)) caseAt.set(id, index);
    if (step.caseId && !sheetAt.has(step.caseId)) sheetAt.set(step.caseId, index);
    for (const id of step.reveals ?? []) if (!revealAt.has(id)) revealAt.set(id, index);
  });
  const arkhamAt = RIDDLER_TRAIL.findIndex((step) => step.id === ARKHAM_STEP_ID);
  const lockedUntil = (map: Map<string, number>) => (id: string) => {
    const at = map.get(id);
    return at !== undefined && at > reached ? at : null;
  };
  return {
    /** Step index an exhibit unlocks at; null once it is unlocked (or if no step lists it). */
    evidenceLockedUntil: lockedUntil(unlockAt),
    caseLockedUntil: lockedUntil(caseAt),
    sheetLockedUntil: lockedUntil(sheetAt),
    revelationLockedUntil: lockedUntil(revealAt),
    arkhamLockedUntil: arkhamAt > reached ? arkhamAt : null,
  };
}
