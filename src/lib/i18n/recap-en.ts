import type { Locale } from "./types";
import type { RecapWork, GothamEra } from "@/data/recap";
import { FILM } from "@/data/film";

export const RECAP_HEADER_EN = {
  title: "Recap & Gotham Timeline",
  subtitle: "GOTHAM TIMELINE & RECAPS",
  lede: "A comprehensive chronological narrative timeline of The Batman Epic Crime Saga: spanning the ancestral Wayne scandals, Riddler's terror campaign, the catastrophic seawall flood, through Oz Cobb's bloody syndicate war in The Penguin, leading straight into the winter crucible of Part II.",
  quickNavTitle: "Story Universe Navigation",
  timelineTitle: "Gotham Chronological Timeline",
  timelineLede: "Events arranged in in-universe chronological order. For real-world production logs, release dates, and shooting schedules, visit Film Dossier · Shoot Log.",
  recapsTitle: "Deep Story Recaps",
  recapsLede: "Detailed narrative breakdowns of all canon works in Matt Reeves' universe: characters, themes, and open plot threads leading into Part II.",
  boardTitle: "Sequel Evidence & Character Status Board",
  boardLede: "Confirmed character statuses and faction standing heading into the winter of The Batman: Part II:",
};

export const TIMELINE_BEATS_EN: Record<string, { when: string; span: string; title: string; line: string; published: string; form: string }> = {
  before: {
    when: "Formative Years (1997–2010s)",
    span: "Thomas Wayne's mayoral bid to 17-year-old Bruce's custom muscle cars",
    title: "Before the Batman",
    line: "Bruce discovers the abandoned subterranean rail terminal beneath Wayne Tower, building his workshop while working under aliases; Edward Nashton struggles in the neglected orphanage.",
    published: "2022",
    form: "Official Prequel Novel",
  },
  "year-one": {
    when: "One Year Prior to Film (6-Issue Canon Arc)",
    span: "KTMJ accounting audits to Halloween infiltration",
    title: "Riddler: Year One",
    line: "Forensic accountant Edward Nashton uncovers the multi-billion Renewal fund laundering conspiracy, witnesses Batman in action, launches rataalada.com, and descends into vigilante terror.",
    published: "2022–2023",
    form: "DC Black Label Limited Series",
  },
  "the-batman": {
    when: "Year Two of Vigilance · Halloween Murders",
    span: "A seven-day hardboiled noir detective investigation",
    title: "The Batman",
    line: "The Riddler systematically executes corrupt officials before detonating the harbor seawalls; Batman undergoes a profound metamorphosis from pure vengeance into a symbol of hope.",
    published: "2022",
    form: "Theatrical Feature Film",
  },
  "the-penguin": {
    when: "One Week Post-Flood · The Power Vacuum",
    span: "8-episode limited series chronicling Oz Cobb's ruthless ascendance",
    title: "The Penguin",
    line: "With Carmine Falcone dead, Oz Cobb exploits the catastrophic flood to wage war on rival families, eliminating all emotional vulnerabilities to crown himself the new kingpin.",
    published: "2024",
    form: "HBO Original Limited Series",
  },
  "part-two": {
    when: "Weeks Post-Series · Deep Winter",
    span: `Theatrical Release: ${FILM.releaseLabelEn}`,
    title: "The Batman: Part II",
    line: "A brutal winter envelops Gotham; practical shoots in Glasgow capture squad cars pursuing the snow-treaded Batmobile, while Bruce is escorted through civil protests outside London courts.",
    published: "2028",
    form: "Theatrical Feature Film",
  },
};

export const GOTHAM_ERAS_EN: Record<number, { era: string; note: string; beats: { when: string; title: string; line: string; source: string }[] }> = {
  0: {
    era: "I. Arkham Dynasty & The Wayne Tragedy (Martha's Childhood–2002)",
    note: "Two founding dynasties unite, mental illness records are sealed, until gunfire in Crime Alley shatters the philanthropic myth.",
    beats: [
      {
        when: "Martha's Youth",
        title: "The Arkham Tragedy & Concealed Trauma",
        line: "Martha experiences severe familial trauma; powerful influence seals the medical records. She undergoes psychiatric treatment at Arkham State Hospital, an explosive secret later weaponized by Riddler.",
        source: "The Batman",
      },
      {
        when: "1997",
        title: "Edward Abandoned at Orphanage",
        line: "Infant Edward Nashton is left on the steps of Gotham Orphanage; his mother, suffering from severe mental illness, commits suicide inside Arkham State Hospital.",
        source: "Riddler: Year One",
      },
      {
        when: "1997",
        title: "Wayne Manor Repurposed into Orphanage",
        line: "Thomas and Martha Wayne officially donate their ancestral estate to create the Gotham Orphanage as a civic philanthropic endeavor.",
        source: "Before the Batman",
      },
      {
        when: "1997",
        title: "Thomas Runs for Mayor & Founds Renewal",
        line: "Thomas Wayne announces his mayoral candidacy and establishes the multibillion-dollar Gotham Renewal Fund; young Edward catches his first glimpse of Bruce in the orphanage choir.",
        source: "Before the Batman",
      },
      {
        when: "Campaign Trail",
        title: "Thomas Asks Falcone to Silence Reporter",
        line: "To halt investigative reporter Edward Elliot from exposing Martha's psychiatric history, Thomas appeals to Carmine Falcone; Falcone takes it upon himself to murder Elliot, permanently binding the Waynes to the mob.",
        source: "Riddler: Year One / The Batman",
      },
      {
        when: "Circa 2002",
        title: "Thomas & Martha Wayne Murdered in Crime Alley",
        line: "Leaving a screening at the Monarch Theater, the Waynes are shot dead on Park Row. Ten-year-old Bruce is orphaned; Gotham plunges unchecked into institutional collapse.",
        source: "Core Canon Lore",
      },
    ],
  },
  1: {
    era: "II. Divergent Paths of Youth (2003–2010s)",
    note: "In the decade following the murders, Bruce and Edward follow drastically opposing trajectories within the same city.",
    beats: [
      {
        when: "Early Adolescence",
        title: "Edward's Renewal Scholarship Denials",
        line: "Following the Waynes' deaths, orphanage conditions deteriorate; Edward's repeated academic scholarship applications are heartlessly rejected, planting deep seeds of class resentment.",
        source: "Riddler: Year One",
      },
      {
        when: "Age 17 (Summer)",
        title: "Bruce Discovers Subterranean Rail Station",
        line: "Returning from boarding school to Wayne Tower, Bruce uncovers the abandoned Wayne Terminus private train station deep underground, converting it into a clandestine workshop.",
        source: "Before the Batman",
      },
      {
        when: "Age 17 (Summer)",
        title: "Racing Under the Alias 'Paul'",
        line: "Dressed in an early prototype of his drifter gear, Bruce races a custom muscle car under the pseudonym 'Paul', encountering street racer Dax.",
        source: "Before the Batman",
      },
      {
        when: "Age 17 (Summer)",
        title: "Alfred's Combat & Moral Guidance",
        line: "Alfred trains Bruce in military combat and forensic science, warning that reckless street racing is an avoidance mechanism and redirecting his obsession toward discipline.",
        source: "Before the Batman",
      },
      {
        when: "Young Adulthood",
        title: "Delivery Job Incident Fuels Class Retaliation",
        line: "Working as a delivery courier, Edward is nearly struck by joyriding wealthy youths; he retaliates by planting an explosive in their exhaust pipe, expanding his hatred to the entire ruling elite.",
        source: "Before the Batman",
      },
    ],
  },
  2: {
    era: "III. First Year of the Cape (Year One)",
    note: "Bruce dons armor to launch his nocturnal crusade as 'Vengeance'; Edward operates as an unassuming forensic accountant.",
    beats: [
      {
        when: "Year One",
        title: "The Batman Patrols as 'Vengeance'",
        line: "Bruce develops tactical armor and recording contact lenses, terrorizing criminals in the rain; Lieutenant Jim Gordon emerges as his sole reliable GCPD ally.",
        source: "The Batman Lore",
      },
      {
        when: "Concurrent",
        title: "Edward Joins KTMJ Accounting Firm",
        line: "Utilizing savant-level mathematical skills, Edward Nashton joins KTMJ as a forensic accountant, meticulously mapping Gotham's financial and illicit money flows.",
        source: "Riddler: Year One",
      },
    ],
  },
  3: {
    era: "IV. The Audit & The Awakening (One Year Prior to Film)",
    note: "The six-issue storyline of Riddler: Year One: forensic auditing, witnessing Batman, launching the cipher network.",
    beats: [
      {
        when: "Issue 1",
        title: "Phony Pet Shelter & Witnessing Batman",
        line: "Edward uncovers $10,000 weekly wire transfers from a pet charity to waterfront dummy corporations; that night behind Iceberg Lounge, he witnesses Batman brutally subdue mobsters to save Annika.",
        source: "Riddler: Year One",
      },
      {
        when: "Issue 2",
        title: "Tracing Falcone's Drops Network & Police Corruption",
        line: "Edward traces dummy accounts to Falcone's 'Drops' narcotics operation; attempting to blow the whistle, he discovers Detective William Kenzie and senior GCPD ranks are on the mob payroll.",
        source: "Riddler: Year One",
      },
      {
        when: "Issue 3",
        title: "The Renewal Laundering Mechanism Unveiled",
        line: "Edward's audit confirms Renewal funds have been systematically plundered by Mayor Mitchell, Commissioner Savage, and DA Colson under Falcone's direction; disillusioned, he resolves on lethal extrajudicial action.",
        source: "Riddler: Year One",
      },
      {
        when: "Issue 4",
        title: "Birth of the Riddler & rataalada.com",
        line: "Edward purchases surplus winter combat gear and a military combat knife, launching the encrypted portal rataalada.com to recruit online followers with cryptographic ciphers.",
        source: "Riddler: Year One",
      },
      {
        when: "Issue 5",
        title: "Cryptographic Journals & Seawall Blast Blueprint",
        line: "Edward calculates Gotham's hydrological depression below sea level, mapping a synchronized seven-van bomb plot along the seawalls to flood the city on Election Night.",
        source: "Riddler: Year One",
      },
      {
        when: "Issue 6",
        title: "Eliminating Higgins & Infiltrating the Mayor's Home",
        line: "Edward blackmails his corrupt supervisor into suicide. On Halloween night, disguised in his military green combat mask, he breaks into Mayor Mitchell's home, leaving the first 'To the Batman' envelope.",
        source: "Riddler: Year One",
      },
    ],
  },
  4: {
    era: "V. The Halloween Murders & The Great Flood (The Batman)",
    note: "The theatrical narrative of The Batman: serial assassinations, mayoral conspiracy unmasked, seawalls blown, and the arena rescue.",
    beats: [
      {
        when: "Halloween Night",
        title: "Mayor Mitchell Murdered; The First Cipher",
        line: "Mayor Don Mitchell Jr. is assassinated in his study. Riddler leaves a cipher addressed to Batman, drawing the vigilante into forensic homicide investigations with Gordon.",
        source: "The Batman",
      },
      {
        when: "Day 2–3",
        title: "Commissioner Savage & DA Colson Targeted",
        line: "Commissioner Savage is murdered; DA Gil Colson is kidnapped with a neck-bomb collar and driven into Mitchell's funeral, forced to answer ciphers before exploding live on air.",
        source: "The Batman",
      },
      {
        when: "Day 4–5",
        title: "Iceberg Lounge Raid & Highway Chase",
        line: "Following the drug trail, Batman and Gordon raid the Iceberg Lounge to question Oz. Batman overturns the Penguin's car with the Batmobile during a rain-soaked highway chase, then rules him out as the informant.",
        source: "The Batman",
      },
      {
        when: "Day 6",
        title: "Annika's Murder & Falcone's Assassination",
        line: "Annika's murder leads Selina to discover that Falcone is both her father and the informant who betrayed Maroni. As Falcone is brought out of the club under arrest, the Riddler shoots him from across the street.",
        source: "The Batman",
      },
      {
        when: "Election Night",
        title: "Seawall Bombing & Gotham Square Garden Siege",
        line: "Although the Riddler is confined to Arkham, his followers detonate explosive vans along the seawall. Water floods Gotham Square Garden as they attempt to assassinate the newly elected mayor, Bella Reál.",
        source: "The Batman",
      },
      {
        when: "During the Flood",
        title: "Cutting the Live Cable & Lighting the Rescue Flare",
        line: "Batman removes the folding blade from his chest to cut a high-voltage cable, then lights a red flare to lead trapped civilians to safety, completing his shift from vengeance toward protecting the city.",
        source: "The Batman",
      },
      {
        when: "Flood Aftermath",
        title: "Selina Leaves Gotham & the Bat-Signal Lights Up",
        line: "Selina heads to Blüdhaven while Bruce stays in Gotham. Gordon activates the Bat-Signal on the rooftop, and the Joker shares an unsettling smile with the Riddler inside Arkham.",
        source: "The Batman",
      },
    ],
  },
  5: {
    era: "VI. Underworld War & The Rise of the Kingpin (The Penguin)",
    note: "The HBO series narrative: Carmine Falcone's empire crumbles; Oz Cobb outmaneuvers Sofia Falcone to seize undisputed criminal supremacy.",
    beats: [
      {
        when: "One Week After the Flood",
        title: "The Drug Supply Vacuum & Oz's Ambitions",
        line: "Falcone's fall disrupts Gotham's drug supply chain. Oz Cobb refuses to remain a subordinate and plots to control the production and distribution of a new drug.",
        source: "The Penguin",
      },
      {
        when: "Episodes 2–3",
        title: "Sofia Returns from Arkham & Purges the Family",
        line: "After her father framed her as a serial killer and had her confined to Arkham for ten years, Sofia Falcone regains her freedom, purges those who betrayed the family and contests Oz for power.",
        source: "The Penguin",
      },
      {
        when: "Episodes 4–5",
        title: "Victor Becomes Oz's Trusted Deputy",
        line: "Oz takes in Victor Aguilar, a street teenager who lost his parents in the flood, and trains him as his deputy to help navigate the rival Falcone and Maroni families.",
        source: "The Penguin",
      },
      {
        when: "Episodes 6–7",
        title: "Gang Warfare in Crown Point",
        line: "Oz provokes a brutal clash between the Falcone remnants and Maroni forces in impoverished Crown Point, using underground tunnels and drug laboratories to strike at both syndicates.",
        source: "The Penguin",
      },
      {
        when: "Episode 8 Finale",
        title: "Oz Murders Victor & Claims the Underworld Throne",
        line: "After eliminating his rivals and becoming Gotham's new crime boss, Oz strangles his loyal deputy Victor to remove an emotional vulnerability that others could exploit.",
        source: "The Penguin",
      },
      {
        when: "Series Epilogue",
        title: "Sofia Returns to Arkham & the Bat-Signal Reappears",
        line: "Defeated, Sofia returns to Arkham and receives a letter from her half-sister Selina. Oz moves into a penthouse overlooking Gotham as the Bat-Signal appears again in the night sky.",
        source: "The Penguin",
      },
    ],
  },
  6: {
    era: "VII. Winter Approaches & Part II Evidence",
    note: "A forward look at the winter-set sequel through public set activity, interviews, and the new power balance after The Penguin.",
    beats: [
      {
        when: "Weeks After the Series Finale",
        title: "Winter Dressing Across Post-Flood Gotham",
        line: "Public Glasgow set material shows artificial snow, seasonal dressing, and dense police/emergency-vehicle staging. Heating, transport, public safety, and reconstruction all emerge as possible pressure points in this winter version of Gotham.",
        source: "Public set material · Glasgow winter shoot log",
      },
      {
        when: "Day Exterior",
        title: "Alfred Performs CPR on Bruce in the Snow",
        line: "The August 28 Glasgow Bridge shoot captured Alfred performing CPR on a prone Bruce while a blonde woman held a child nearby; another setup appeared to show Bruce with his hands restrained.",
        source: "Set dispatch · Aug. 28, 2026 shoot log",
      },
      {
        when: "Night Exterior",
        title: "Batmobile Avoids a Truck on Snow-Covered Streets",
        line: "The August 29 night shoot captured the Batmobile avoiding an oncoming truck and moving alongside police cars, with aerial footage showing a snow-dressed closed street.",
        source: "Set dispatch · Aug. 29, 2026 shoot log",
      },
      {
        when: "Under Kingston Bridge",
        title: "Damaged Batmobile & Stunt Rigging",
        line: "The August 31 location displayed a heavily damaged Batmobile prop alongside rollover cable framing and a stunt sled, plus Gotham municipal signs and graffiti dressing.",
        source: "Set dispatch · Aug. 31, 2026 shoot log",
      },
      {
        when: "Night Exterior",
        title: "GCPD Motorcycle Chase & Bloodied Batsuit",
        line: "The September 4 Glasgow shoot captured the revised cowl and full suit while a stunt performer rode a GCPD motorcycle through vehicle stunts and an armed-police confrontation. The suit carried obvious stage blood and battle damage; final story context remains unknown.",
        source: "Set dispatch · Sept. 4, 2026 shoot log",
      },
      {
        when: "Part II Returning Cast",
        title: "The Penguin Is Confirmed to Return",
        line: "Colin Farrell is confirmed to return as Oz Cobb. The Penguin finale establishes Oz's new position in Gotham's underworld, but his exact function and screen time in Part II remain limited to what has been disclosed in interviews and the eventual film.",
        source: "ScreenRant · Colin Farrell interview",
      },
      {
        when: "New Cast",
        title: "Multiple New Cast Members, Roles Undisclosed",
        line: "Scarlett Johansson, Sebastian Stan, Charles Dance, Sebastian Koch, Brian Tyree Henry and others are confirmed to have joined the production; their roles remain undisclosed.",
        source: "Variety · May 14, 2026 casting report",
      },
      {
        when: "Sept. 11, 2026",
        title: "Stan Discusses the Film's Feel and Long Shoot",
        line: "Sebastian Stan used The Godfather Part II as an on-set comparison in Variety and described the movie as grounded and real. Asked about the remaining production period at TIFF, he said it would continue for 'a very long time' and called it 'a long winter.' His role remains undisclosed.",
        source: "Variety / TIFF red-carpet interview",
      },
      {
        when: "Day Exterior",
        title: "London Protest Scene: Bruce Escorted Through Crowd",
        line: "The September 13 St Paul's Cathedral shoot showed Pattinson's Bruce escorted by GCPD through protesters, with Gordon also present. Signs and costumes prompted Court of Owls and Anarky theories, but those character readings remain fan speculation.",
        source: "IGN · Sept. 13, 2026 London set report",
      },
      {
        when: FILM.releaseLabelEn,
        title: "Current North American Theatrical Date",
        line: `The current North American theatrical date is ${FILM.releaseLabelEn}. If the studio changes the schedule, this archive follows the canonical FILM release fact.`,
        source: "Variety · July 16, 2026 release-date report",
      },
    ],
  }
};

export const BOARD_EN = [
  { who: "Gotham City", state: "Still reeling from catastrophic seawall flooding, the city faces freezing winter temperatures with crippled municipal infrastructure, power grids, and law enforcement." },
  { who: "Bruce Wayne / The Batman", state: "Robert Pattinson returns. Filmed in Glasgow in battle-worn armor with winter vehicle modifications, and in London navigating hostile civilian protests outside municipal courts." },
  { who: "Edward Nashton / The Riddler", state: "Confined to maximum-security Arkham State Hospital. Formed a nascent bond with an unidentified inmate (The Joker) in the first film's closing scenes." },
  { who: "Lieutenant Jim Gordon", state: "Jeffrey Wright confirmed returning, photographed in Gordon's signature trench coat amid court protest sequences filmed on September 13 in central London." },
  { who: "Oz Cobb / The Penguin", state: "Colin Farrell confirmed returning. Having eliminated his rivals and murdered his protege Victor, Oz reigns supreme over Gotham's illicit narcotics empire." },
  { who: "New Cast Ensemble", state: "Scarlett Johansson, Sebastian Stan, Charles Dance, Sebastian Koch, and Brian Tyree Henry join the production in undisclosed pivotal roles." },
];
