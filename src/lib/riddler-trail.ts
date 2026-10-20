// "Track the Riddler" on the Gotham map (10-19): the film's clue trail in order, each step tied to the archive it
// comes from (cases.ts, places.ts, the film beats in recap.ts). Steps with a placeId are found on the map; the four
// scenes with no building on the map (the mayor's home, Savage, the memorial, Annika) open as archive cards only.
// No step adds facts the archives do not hold. The order follows the film beats in recap.ts; the orphanage, which
// recap.ts does not place, was checked against the film (10-19).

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
  caseId?: string;
  /**
   * Case-folder exhibits unlocked on reaching this step; each of the 21 exhibits belongs to exactly one step, and
   * one may come from another case than caseId (the rataalada letter, found at the Iceberg Lounge step).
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
      zh: "市长唐·米切尔在官邸书房遇害，脸上缠满写着 NO MORE LIES 的胶带。谜语人留下第一张写给蝙蝠侠的加密贺卡，戈登把蝙蝠侠带进了现场。",
      en: "Mayor Don Mitchell is murdered in his study, his face bound in tape reading NO MORE LIES. The Riddler leaves his first coded card for the Batman, and Gordon brings the Batman onto the scene.",
    },
    caseId: "case-01-mitchell",
    evidenceIds: ["ev-01-card", "ev-01-knife", "ev-01-shears"],
  },
  {
    id: "gcpd-evidence",
    when: { zh: "案发之后", en: "After the murder" },
    title: { zh: "GCPD 物证室", en: "GCPD evidence room" },
    line: {
      zh: "戈登力排众议，把蝙蝠侠带进物证室和停尸间，一起勘验谜语人留下的线索。",
      en: "Over his colleagues' objections, Gordon brings the Batman into the evidence room and the morgue to go over what the Riddler left behind.",
    },
    placeId: "gcpd",
    region: "downtown",
    caseId: "case-01-mitchell",
    evidenceIds: ["ev-01-thumb"],
    reveals: ["case-01-mitchell"],
  },
  {
    id: "savage",
    when: { zh: "案发第 2–3 天", en: "Days 2–3" },
    title: { zh: "局长萨维奇遇害", en: "Commissioner Savage" },
    line: {
      zh: "警察局长萨维奇遭捕杀，现场又多了一封写给蝙蝠侠的贺卡。",
      en: "Police Commissioner Savage is hunted down and killed, and another card addressed to the Batman is left behind.",
    },
    caseId: "case-02-savage",
    evidenceIds: ["ev-02-cage", "ev-02-card", "ev-02-envelope"],
  },
  {
    id: "memorial",
    when: { zh: "案发第 2–3 天", en: "Days 2–3" },
    title: { zh: "市长追悼会", en: "The mayor's memorial" },
    line: {
      zh: "地方检察官科尔森被套上定时项圈炸弹闯进市长追悼会。他怕法尔科内报复家人，拒绝说出告密者，被当众炸死。",
      en: "District Attorney Colson is driven into the mayor's memorial wearing a timed collar bomb. Fearing Falcone's revenge on his family, he will not name the informant and is killed in front of everyone.",
    },
    caseId: "case-03-colson",
    evidenceIds: ["ev-03-collar", "ev-03-envelope", "ev-03-phone", "ev-03-matrix"],
    reveals: ["case-03-colson"],
  },
  {
    id: "iceberg",
    when: { zh: "案发第 4–5 天", en: "Days 4–5" },
    title: { zh: "冰山俱乐部 · 44 Below", en: "Iceberg Lounge · 44 Below" },
    line: {
      zh: "蝙蝠侠和戈登顺着毒品线索突袭冰山俱乐部，审问奥兹；地下夹层 44 Below 是法尔科内交易与政客受贿的据点。",
      en: "Following the drug trail, the Batman and Gordon raid the Iceberg Lounge and question Oz; the hidden floor 44 Below is where Falcone deals and pays off officials.",
    },
    placeId: "iceberg",
    region: "downtown",
    caseId: "case-04-annika",
    // The rataalada letter: the Spanish wordplay is worked out after the raid (case two's revelation opens here).
    evidenceIds: ["ev-04-lounge", "ev-02-rataalada"],
    reveals: ["case-02-savage"],
  },
  {
    id: "orphanage",
    when: { zh: "案发第 4–5 天深夜", en: "Days 4–5 · night" },
    title: { zh: "韦恩孤儿院", en: "Wayne orphanage" },
    line: {
      zh: "旧韦恩庄园改建的孤儿院，幼年的爱德华·纳什顿在这里长大。谜语人借这处荒废建筑揭开韦恩家族慈善背后的秘密，蝙蝠侠和戈登在这里找到指向托马斯·韦恩过往的录像。",
      en: "The old Wayne manor turned orphanage, where young Edward Nashton grew up. The Riddler uses the derelict building to expose what lay behind the Wayne charity, and the Batman and Gordon find footage pointing at Thomas Wayne's past.",
    },
    placeId: "orphanage",
    region: "uptown",
  },
  {
    id: "annika",
    when: { zh: "案发第 6 天", en: "Day 6" },
    title: { zh: "安妮卡遇害", en: "Annika" },
    line: {
      zh: "瑟琳娜的朋友安妮卡遇害。顺着她的死，瑟琳娜查明法尔科内既是自己的生父，也是当年出卖马罗尼的“老鼠”。",
      en: "Selina's friend Annika is killed. Through her death Selina learns that Falcone is both her father and the “rat” who sold out Maroni.",
    },
    caseId: "case-04-annika",
    // The mayor's safe and Annika's passport: what they mean only becomes clear with her death.
    evidenceIds: ["ev-04-portrait", "ev-04-trunk", "ev-04-safe"],
  },
  {
    id: "falcone",
    when: { zh: "案发第 6 天", en: "Day 6" },
    title: { zh: "法尔科内顶层豪宅", en: "Falcone's penthouse" },
    line: {
      zh: "冰山俱乐部楼上是法尔科内发号施令的地方。他被揭穿是告密者，被捕步出俱乐部时，遭对街埋伏的谜语人当场狙杀。",
      en: "Above the Iceberg Lounge is where Falcone gives his orders. Exposed as the informant, he is shot dead by the Riddler from across the street as he is led out of the club under arrest.",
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
      zh: "冰山俱乐部正对面的狭窄公寓。谜语人在这里盯着法尔科内，贴满剪报线索图，向追随者发布暗杀指令和炸坝蓝图。第一处现场留下的地毯压边器在这里有了答案：蝙蝠侠掀开地毯，下面就是炸坝的地图；屋里还找到了他的手写日记。警方随后查封了这里。",
      en: "A cramped flat facing the Iceberg Lounge. From here the Riddler watched Falcone, papered the walls with clippings and sent his followers kill orders and the plan to blow the seawall. The carpet tucker from the first crime scene pays off here: the Batman pulls up the carpet and finds the seawall map beneath it, and the Riddler's handwritten journal turns up in the room. The police seal it afterwards.",
    },
    placeId: "riddler-room",
    region: "downtown",
    caseId: "case-05-flood",
    evidenceIds: ["ev-05-blueprint", "ev-05-journal", "ev-05-confession"],
  },
  {
    id: "arkham",
    when: { zh: "大选之前", en: "Before the election" },
    title: { zh: "阿卡姆州立医院", en: "Arkham State Hospital" },
    line: {
      zh: "谜语人落网后被关进阿卡姆。他人在牢里，安排好的计划还在继续。",
      en: "Once caught, the Riddler is locked up in Arkham. He is behind bars, but the plan he set in motion goes on.",
    },
    placeId: "arkham",
    region: "uptown",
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
  {
    id: "signal",
    when: { zh: "灾后", en: "After the flood" },
    title: { zh: "GCPD 天台", en: "GCPD rooftop" },
    line: {
      zh: "戈登在警局天台正式点亮蝙蝠信号灯。",
      en: "Gordon lights the Bat-Signal on the police headquarters roof.",
    },
    placeId: "gcpd",
    region: "downtown",
  },
];

/** Opens the Arkham interrogation notes in the case folder. */
export const ARKHAM_STEP_ID = "arkham";

/**
 * What the case folder shows after reaching trail step `reached` (0-based): exhibits unlocked so far, the step each
 * still-sealed exhibit unlocks at, cases opened (a step names the case or unlocks one of its exhibits, given by
 * `caseOfEvidence`), cases whose revelations are open, and whether the Arkham notes are.
 */
export function caseFolderAccess(reached: number, caseOfEvidence: (evidenceId: string) => string | undefined) {
  const unlockAt = new Map<string, number>();
  const caseAt = new Map<string, number>();
  const revealAt = new Map<string, number>();
  RIDDLER_TRAIL.forEach((step, index) => {
    const cases = [step.caseId, ...(step.evidenceIds ?? []).map(caseOfEvidence)].filter((id): id is string => !!id);
    for (const id of step.evidenceIds ?? []) if (!unlockAt.has(id)) unlockAt.set(id, index);
    for (const id of cases) if (!caseAt.has(id)) caseAt.set(id, index);
    for (const id of step.reveals ?? []) if (!revealAt.has(id)) revealAt.set(id, index);
  });
  const arkhamAt = RIDDLER_TRAIL.findIndex((step) => step.id === ARKHAM_STEP_ID);
  return {
    /** Step index an exhibit unlocks at; null once it is unlocked (or if no step lists it). */
    evidenceLockedUntil: (id: string) => { const at = unlockAt.get(id); return at !== undefined && at > reached ? at : null; },
    caseLockedUntil: (id: string) => { const at = caseAt.get(id); return at !== undefined && at > reached ? at : null; },
    revelationLockedUntil: (id: string) => { const at = revealAt.get(id); return at !== undefined && at > reached ? at : null; },
    arkhamLockedUntil: arkhamAt > reached ? arkhamAt : null,
  };
}
