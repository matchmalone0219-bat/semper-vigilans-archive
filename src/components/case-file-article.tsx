// One case file and the Arkham deleted scene, shared by /cases, the map's case-folder drawer and the Arkham place
// page (10-19), so the dossier text and layout live in one place. Callers supply the wrapper and the folder tab.
import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ARKHAM_SCENE, type CaseFile } from "@/lib/cases";

const EXHIBIT_CIPHER_PUZZLE: Record<string, string> = {
  "ev-01-card": "card-01",
  "ev-02-card": "card-02",
  "ev-02-rataalada": "trailer-cipher",
};

type PhotoPin = {
  id: string;
  x: number;
  y: number;
  labelZh: string;
  labelEn: string;
  noteZh: string;
  noteEn: string;
  exhibitId?: string;
};

// In-place forensic inspection markers mapped to the 4:3 cropped scene stills of each case file.
const CASE_PHOTO_PINS: Record<string, readonly PhotoPin[]> = {
  "case-01-mitchell": [
    {
      id: "m-tape",
      x: 34,
      y: 62,
      labelZh: "「NO MORE LIES」封口胶带",
      labelEn: "\"NO MORE LIES\" Duct Tape",
      noteZh: "死者面部被工业银色管道胶带多层缠裹，红笔写下指控标语；凶器镀铬地毯压边器后在谜语人公寓起获。",
      noteEn: "Silver industrial duct tape wrapped across the victim's face with red lettering; the carpet tucker weapon was later recovered in Nashton's flat.",
      exhibitId: "ev-01-knife",
    },
    {
      id: "m-entry",
      x: 62,
      y: 24,
      labelZh: "首次联手勘验书房",
      labelEn: "Joint Study Inspection",
      noteZh: "戈登顶住警队内部质疑，首次将义警直接带入市长官邸二楼核心现场，并当场提取致蝙蝠侠首封贺卡。",
      noteEn: "Gordon brought Batman directly into the mayor's study despite precinct pushback, recovering the first card addressed to the Batman.",
      exhibitId: "ev-01-card",
    },
  ],
  "case-02-savage": [
    {
      id: "s-cage",
      x: 42,
      y: 68,
      labelZh: "双通道老鼠迷宫头笼",
      labelEn: "Twin-Channel Rat Maze",
      noteZh: "由铁丝网、透明亚克力前窗与双侧导管焊接而成的拘束装置，内设单向闸门与诱饵仓。",
      noteEn: "Welded wire mesh and acrylic headgear fitted with twin tubes, a one-way gate, and a bait chamber.",
      exhibitId: "ev-02-cage",
    },
    {
      id: "s-lamp",
      x: 33,
      y: 31,
      labelZh: "法医台冷光勘验区",
      labelEn: "Morgue Exam Lamp",
      noteZh: "地下停尸间勘验台一旁起获紫色手写信封，内附疯科学家贺卡与指向暗网的第二段密文。",
      noteEn: "Beside the morgue exam table, investigators recovered the purple envelope holding the Mad Scientist card and second cipher.",
      exhibitId: "ev-02-envelope",
    },
  ],
  "case-03-colson": [
    {
      id: "c-phone",
      x: 20,
      y: 21,
      labelZh: "绑缚式实时连线手机",
      labelEn: "Taped FaceTime Phone",
      noteZh: "胶带固定在右手与胸前的加密手机，接通后开启三道现场公审谜题。",
      noteEn: "Taped smartphone opening the live encrypted FaceTime interrogation for three timed riddles.",
      exhibitId: "ev-03-phone",
    },
    {
      id: "c-collar",
      x: 48,
      y: 36,
      labelZh: "C4 定时炸药项圈",
      labelEn: "C4 Explosive Collar",
      noteZh: "重型钢制闭锁项圈，内嵌 C4 炸药、三位数密码盘、LED 倒计时与防拆水银倾斜传感器。",
      noteEn: "Steel locking collar packing C4, a three-digit keypad, countdown LED, and anti-tamper mercury tilt switch.",
      exhibitId: "ev-03-collar",
    },
    {
      id: "c-env",
      x: 47,
      y: 69,
      labelZh: "胸前「TO THE BATMAN」信封",
      labelEn: "Chest-Taped Yellow Envelope",
      noteZh: "以工业胶带横向固定在西装胸前，内装「我只需一通电话」加密折叠贺卡。",
      noteEn: "Yellow envelope taped across Colson's chest holding the \"Just a Phone Call Away\" cipher card.",
      exhibitId: "ev-03-envelope",
    },
  ],
  "case-04-annika": [
    {
      id: "a-trunk",
      x: 49,
      y: 42,
      labelZh: "后备箱弃尸与扼颈痕",
      labelEn: "Trunk Recovery & Strangulation",
      noteZh: "40 号街雨夜码头废弃车辆后备箱内发现遗体，颈部提取深色压迫淤血，确认为徒手扼颈致机械性窒息。",
      noteEn: "Recovered in an abandoned car trunk at Pier 40; neck bruising confirmed manual strangulation.",
      exhibitId: "ev-04-trunk",
    },
    {
      id: "a-motive",
      x: 68,
      y: 58,
      labelZh: "灭口动机指向 44 Below",
      labelEn: "44 Below Motive Link",
      noteZh: "安妮卡在陪同市长出入地下贵宾室期间意外知悉法尔科内的线人身份，护照亦遭扣押于市长保险柜。",
      noteEn: "Annika learned Falcone's informant status while at 44 Below; her passport was later pulled from Mitchell's safe.",
      exhibitId: "ev-04-safe",
    },
  ],
  "case-05-flood": [
    {
      id: "f-blast",
      x: 31,
      y: 56,
      labelZh: "7 处大堤应力点同步起爆",
      labelEn: "Seven Synchronized Seawall Blasts",
      noteZh: "暗网信徒按谜语人公寓地板下起获的工程蓝图，将 7 辆炸药货车停靠在承重弱点同时引爆。",
      noteEn: "Seven explosives-packed vans detonated simultaneously at structural weak points marked on Nashton's floor blueprint.",
      exhibitId: "ev-05-blueprint",
    },
    {
      id: "f-surge",
      x: 53,
      y: 59,
      labelZh: "防洪堤坍塌与海水倒灌",
      labelEn: "Seawall Collapse & Flood Surge",
      noteZh: "外围防洪大堤全面溃决，海水迅速灌入城区，避难市民被迫集中撤往哥谭广场花园体育馆。",
      noteEn: "The breached seawall flooded downtown streets, driving displaced residents into Gotham Square Garden.",
      exhibitId: "ev-05-flare",
    },
    {
      id: "f-arkham",
      x: 78,
      y: 56,
      labelZh: "阿卡姆收押后远程触发",
      labelEn: "Observed from Arkham Cell",
      noteZh: "谜语人被收押后隔窗目睹计划执行；体育馆穹顶埋伏的信徒随即向市长与市民开火。",
      noteEn: "Nashton watched the blasts from his Arkham cell as armed followers opened fire from the arena rafters.",
      exhibitId: "ev-05-mask",
    },
  ],
};
import { ARKHAM_SCENE_EN, CASE_FILES_EN } from "@/lib/i18n/cases-en";
import { CASE_CARD_MODELS } from "@/lib/case-cards";
import { CaseCardButton } from "@/components/case-card-viewer";
import "@/components/case-file.css";

/** The redweld folder: tab row, typed case sheet with the scene photo, and the evidence prints. */
const clue = (index: number) => String(index + 1).padStart(2, "0");

/** A placeholder for what the Riddler trail has not reached yet (the map's case folder unlocks it step by step). */
function Sealed({ at, isEn, short = false }: { at: number; isEn: boolean; short?: boolean }) {
  const when = isEn ? `unlocks at clue ${clue(at)}` : `追查到线索 ${clue(at)} 后解锁`;
  return <span className="cf-sealed">{short ? when : isEn ? `Sealed · ${when}` : `未解密 · ${when}`}</span>;
}

export function CaseFileBody({ file, isEn, tab, idPrefix = "", highlightId, evidenceLockedUntil, sheetLockedUntil = null, revelationLockedUntil = null }: {
  file: CaseFile;
  isEn: boolean;
  /** The numbered folder tab (a copy-link button on /cases, a plain label elsewhere). */
  tab: ReactNode;
  /** Prefix for element ids, so the drawer's copy never clashes with the page's anchors. */
  idPrefix?: string;
  highlightId?: string | null;
  /** On the trail: the step an exhibit unlocks at, or null once it is open. Absent: everything is open (/cases). */
  evidenceLockedUntil?: (evidenceId: string) => number | null;
  /**
   * On the trail: the step the case sheet (title, victim, briefing, still) opens at, or null. An exhibit found
   * before the trail reaches its case shows in the inventory while the sheet stays sealed.
   */
  sheetLockedUntil?: number | null;
  /** On the trail: the step the "revelations" section opens at, or null. */
  revelationLockedUntil?: number | null;
}) {
  const en = CASE_FILES_EN[file.id];
  const pick = (zh: string, value?: string) => (isEn && value ? value : zh);
  const photoPins = CASE_PHOTO_PINS[file.id] ?? [];
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const activePin = photoPins.find((pin) => pin.id === activePinId) ?? null;

  function jumpToExhibit(exhibitId: string) {
    const el = document.getElementById(`${idPrefix}${exhibitId}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <>
      <div className="cf-tabs">
        {tab}
        <span className="cf-tab-kind" aria-hidden="true">{isEn ? "Case file" : "重案卷宗"}</span>
      </div>
      <div className="cf-folder">
        {sheetLockedUntil !== null ? (
          <div className="cf-sheet" data-sealed="">
            <span className="cf-stamp" aria-hidden="true">{isEn ? "Sealed" : "封存"}</span>
            <h3>{isEn ? "Case file sealed" : "案情未解密"}</h3>
            <p className="cf-title-en">{file.caseNo}</p>
            <p className="mt-4"><Sealed at={sheetLockedUntil} isEn={isEn} /></p>
          </div>
        ) : (<>
        <div className="cf-sheet">
          <span className="cf-stamp" aria-hidden="true">{isEn ? "Confidential" : "机密"}</span>
          <h3>{isEn ? file.titleEn : file.title}</h3>
          {isEn ? null : <p className="cf-title-en">{file.titleEn}</p>}
          <dl className="cf-fields">
            <dt>{isEn ? "Date" : "日期"}</dt><dd>{pick(file.date, en?.date)}</dd>
            <dt>{isEn ? "Place" : "地点"}</dt><dd>{pick(file.location, en?.location)}</dd>
            <dt>{isEn ? "Victim" : "受害者"}</dt><dd>{pick(file.victim, en?.victim)}<span>{pick(file.victimRole, en?.victimRole)}</span></dd>
          </dl>
          <section className="cf-section">
            <h4><span>01</span>{isEn ? "Case briefing" : "案情简述"}</h4>
            <p>{pick(file.summary, en?.summary)}</p>
          </section>
          <section className="cf-section">
            <h4><span>02</span>{isEn ? "Modus operandi & signatures" : "作案手段与作案特征"}</h4>
            <p>{pick(file.method, en?.method)}</p>
          </section>
          <section className="cf-section">
            <h4><span>03</span>{isEn ? "Forensic & historical revelations" : "司法与历史揭秘"}</h4>
            {revelationLockedUntil !== null ? <p><Sealed at={revelationLockedUntil} isEn={isEn} /></p> : <p>{pick(file.revelation, en?.revelation)}</p>}
          </section>
        </div>
        <figure className="archive-image cf-photo" style={{ "--cf-tilt": `${file.caseNo.charCodeAt(file.caseNo.length - 1) % 2 ? 1.2 : -1.4}deg` } as CSSProperties}>
          <div className="cf-photo-frame">
            <img src={file.image} alt={file.imageAlt} />
            {photoPins.map((pin, pinIndex) => {
              const selected = activePinId === pin.id;
              const code = String(pinIndex + 1).padStart(2, "0");
              return (
                <button
                  key={pin.id}
                  type="button"
                  className="cf-photo-pin"
                  aria-pressed={selected}
                  aria-label={`${isEn ? "Forensic note" : "现场勘验点"} ${code}: ${isEn ? pin.labelEn : pin.labelZh}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  onClick={() => setActivePinId((prev) => (prev === pin.id ? null : pin.id))}
                >
                  <span>{code}</span>
                </button>
              );
            })}
          </div>
          {activePin ? (
            <div className="cf-photo-note" role="region" aria-live="polite">
              <div className="cf-photo-note-head">
                <strong>{isEn ? activePin.labelEn : activePin.labelZh}</strong>
                <button
                  type="button"
                  className="cf-photo-note-close"
                  onClick={() => setActivePinId(null)}
                >
                  {isEn ? "Close" : "收起"}
                </button>
              </div>
              <p>{isEn ? activePin.noteEn : activePin.noteZh}</p>
              {activePin.exhibitId && !(evidenceLockedUntil?.(activePin.exhibitId) ?? null) ? (
                <button
                  type="button"
                  className="cf-photo-note-jump"
                  onClick={() => jumpToExhibit(activePin.exhibitId!)}
                >
                  {isEn ? "Jump to exhibit below ↓" : "定位至下方对应证物 ↓"}
                </button>
              ) : null}
            </div>
          ) : (
            <figcaption>
              {isEn ? "Attached still" : `附图 · ${file.imageAlt.replace(/^剧照：/, "")}`}
              {photoPins.length ? (
                <span className="cf-photo-hint">
                  {isEn ? ` · ${photoPins.length} forensic markers (click to inspect)` : ` · 含 ${photoPins.length} 处勘验标点，点击可查看注记`}
                </span>
              ) : null}
            </figcaption>
          )}
        </figure>
        </>)}
        <section className="cf-evidence" aria-labelledby={`${idPrefix}${file.id}-evidence`}>
          <h4 id={`${idPrefix}${file.id}-evidence`}>
            {isEn ? `Key evidence inventory · ${file.evidences.length}` : `现场提取关键物证 · ${file.evidences.length} 件`}
          </h4>
          <ul>
            {file.evidences.map((ev, index) => {
              const enEv = en?.evidences[ev.id];
              const lockedUntil = evidenceLockedUntil?.(ev.id) ?? null;
              if (lockedUntil !== null) {
                // Sealed: the exhibit's letter is shown, nothing of what it is.
                return (
                  <li key={ev.id} id={`${idPrefix}${ev.id}`} data-sealed=""
                    className={`cf-exhibit cf-exhibit-sealed scroll-mt-28 ${highlightId === ev.id ? "ring-2 ring-blood ring-offset-2 ring-offset-bg" : ""}`}
                    style={{ "--cf-tilt": `${index % 2 ? 0.9 : -0.8}deg` } as CSSProperties}>
                    <div className="cf-exhibit-tag">
                      <span className="cf-exhibit-no">{isEn ? "Exhibit" : "证物"} {String.fromCharCode(65 + index)}</span>
                      <h5>{isEn ? "Sealed" : "未解密"}</h5>
                      <p><Sealed at={lockedUntil} isEn={isEn} short /></p>
                    </div>
                  </li>
                );
              }
              return (
                <li key={ev.id} id={`${idPrefix}${ev.id}`}
                  className={`cf-exhibit scroll-mt-28 ${highlightId === ev.id ? "ring-2 ring-blood ring-offset-2 ring-offset-bg shadow-[0_0_24px_rgba(196,22,28,0.6)]" : ""}`}
                  style={{ "--cf-tilt": `${index % 2 ? 0.9 : -0.8}deg` } as CSSProperties}>
                  {ev.image ? (
                    <div className="cf-exhibit-print">
                      <img src={ev.image} alt={ev.imageAlt ?? ev.name} loading="lazy" decoding="async" />
                      {CASE_CARD_MODELS[ev.id] ? (
                        <CaseCardButton model={CASE_CARD_MODELS[ev.id]} name={isEn ? ev.nameEn : ev.name}
                          poster={ev.image} posterAlt={ev.imageAlt ?? ev.name} isEn={isEn} />
                      ) : null}
                    </div>
                  ) : null}
                  <div className="cf-exhibit-tag">
                    <span className="cf-exhibit-no">
                      {isEn ? "Exhibit" : "证物"} {String.fromCharCode(65 + index)} · {pick(ev.type, enEv?.type)}
                    </span>
                    <h5>{isEn ? ev.nameEn : ev.name}</h5>
                    {isEn ? null : <p className="cf-exhibit-en">{ev.nameEn}</p>}
                    <p>{pick(ev.desc, enEv?.desc)}</p>
                    {EXHIBIT_CIPHER_PUZZLE[ev.id] ? (
                      <p className="mt-2">
                        <Link
                          to="/rataalada"
                          hash={`decode=${EXHIBIT_CIPHER_PUZZLE[ev.id]}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold tracking-wider text-blood-text underline-offset-4 hover:underline"
                        >
                          {isEn ? "Decrypt in Cipher Workbench →" : "在密码本中破译此密电 →"}
                        </Link>
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}

/** The Arkham interrogation: still, how it was released, overview and points. "wide" puts the still beside the text. */
export function ArkhamSceneBody({ isEn, layout = "wide", image = true }: { isEn: boolean; layout?: "wide" | "stacked"; image?: boolean }) {
  const scene = isEn ? ARKHAM_SCENE_EN : ARKHAM_SCENE;
  const release = (
    <p className="mt-3 text-xs leading-relaxed text-faint">
      {isEn
        ? `Scene Setting: ${ARKHAM_SCENE_EN.setting}. Officially released by Warner Bros. on rataalada.com following theatrical run.`
        : `场景设置：${ARKHAM_SCENE.setting}。华纳官方于电影上映后在病毒网站 rataalada.com 正式解密释出。`}
    </p>
  );
  const still = image ? (
    <img src="/media/places/arkham.jpg"
      alt={isEn ? "Arkham State Hospital: Inmate and Batman" : "阿卡姆州立医院：神秘囚犯背影与隔着铁丝防暴玻璃的蝙蝠侠"}
      className="aspect-[16/9] w-full object-cover" />
  ) : null;
  const text = (
    <>
      <p className="text-pretty text-sm leading-relaxed text-fg/90">{scene.overview}</p>
      <div className="mt-6 space-y-6">
        {scene.points.map((pt) => (
          <div key={pt.heading} className="border-t border-fg/10 pt-4">
            <h3 className="font-sans text-base font-black tracking-tight text-blood-text">{pt.heading}</h3>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">{pt.body}</p>
          </div>
        ))}
      </div>
    </>
  );
  if (layout === "stacked") {
    return (
      <div className="space-y-6">
        <div>{still}{release}</div>
        <div>{text}</div>
      </div>
    );
  }
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">{still}{release}</div>
      <div className="lg:col-span-7">{text}</div>
    </div>
  );
}
