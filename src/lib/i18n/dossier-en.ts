import type { Locale } from "./types";
import { FILM, type LogEntry, type LogKind, type PlotItem } from "@/data/film";

export const FACTS_EN: Record<
  string,
  { label: string; value: string; source?: string }
> = {
  "片名": {
    label: "Title",
    value: "The Batman: Part II",
  },
  "导演 / 编剧": {
    label: "Director / Screenplay",
    value: "Directed by Matt Reeves; written by Matt Reeves & Mattson Tomlin",
  },
  "摄影": {
    label: "Cinematography",
    value: "Erik Messerschmidt, ASC (Mank, Mindhunter)",
  },
  "配乐": {
    label: "Score",
    value:
      "Michael Giacchino. On July 28, 2026, the composer stated Reeves wouldn't do it without him, and Reeves replied '100%' confirming his return",
    source: "Matt Reeves @mattreevesLA",
  },
  "制片": {
    label: "Production",
    value: "DC Studios · 6th & Idaho · Dylan Clark Productions",
  },
  "发行": {
    label: "Distribution",
    value:
      `Worldwide theatrical release by Warner Bros. Pictures · North American release on ${FILM.releaseLabelEn} in IMAX & Dolby Cinema`,
    source: "Variety · 2026.07.16",
  },
  "片场制作代号": {
    label: "Working Title",
    value:
      "Semper Vigilans (Latin for 'Always Watchful'). This Latin motto has appeared on UK road signage",
    source: "STV News · Set Signage Report",
  },
  "主摄影": {
    label: "Principal Photography",
    value:
      "Director Matt Reeves shared the first slate photo on June 12, 2026, marking the official start of UK filming",
    source: "Director Social Dispatch · SuperHeroHype",
  },
  "公开外景": {
    label: "Filming Locations",
    value:
      "Liverpool, Glasgow, and London (including St Paul's Cathedral, Kensington, and Canary Wharf), plus a snow-covered cemetery exterior in the UK. Glasgow city center hosted winter road closures starting August 18 before production shifted to London through late November.",
    source: "STV News / The Direct · Location Reports",
  },
  "宇宙归属": {
    label: "Universe Canon",
    value:
      "Direct sequel to The Batman (2022), part of Matt Reeves' standalone 'The Batman Epic Crime Saga', distinct and separate from James Gunn's DCU.",
    source: "DC Studios Official Statement",
  },
  "前作全球票房": {
    label: "First Film Global Box Office",
    value:
      "$772,775,278 worldwide across all releases ($369,801,546 domestic, 47.9%; $402,973,732 international, 52.1%) against a $185M–$200M production budget. Debuted on HBO Max 45 days post-release, reaching an estimated 4.1 million US smart-TV households in its first streaming week according to Samba TV.",
    source: "Box Office Mojo · Box-office statistics",
  },
  "电影工业与学院奖项": {
    label: "Industry Honors & Academy Awards",
    value:
      "Nominated for 3 Academy Awards at the 95th Oscars (Best Makeup & Hairstyling, Best Visual Effects, Best Sound); 4 BAFTA nominations (Cinematography, Production Design, Makeup & Hair, Special Visual Effects); Saturn Award winner for Best Costume Design; ASC Award nominee for Feature Film Cinematography.",
    source: "Academy of Motion Picture Arts and Sciences / BAFTA",
  },
  "实体蓝光与特别收录": {
    label: "Home Video & Bonus Featurettes",
    value:
      "Released on 4K Ultra HD, Blu-ray, and Digital. Key bonus materials include the 53-minute comprehensive documentary 'Vengeance In The Making', two deleted scenes with Reeves' commentary (Scene 52 Arkham Joker interrogation and Scene 56 Selina obtains the 44 Below keycard), the prosthetic makeup featurette 'A Transformation: The Penguin', and stunt breakdown 'Anatomy of the Car Chase'.",
    source: "Warner Bros. Home Entertainment",
  },
};

export const PLOT_EN: Record<
  string,
  {
    text: string;
    source?: string;
    debunkedNote?: string;
    debunkedSource?: string;
  }
> = {
  "confirmed-after-penguin": {
    text: "The sequel directly follows The Batman and The Penguin. Colin Farrell revealed the story picks up a few weeks after Oz Cobb secures his grip over the Gotham underworld in the dead of winter.",
    source: "GamesRadar (quoting Colin Farrell)",
  },
  "confirmed-bruce-center": {
    text: "Director Matt Reeves confirmed that Robert Pattinson's Bruce Wayne will remain the emotional core of the sequel, diving deeper beneath the mask into the character's psyche.",
    source: "Variety (Director Interview)",
  },
  "confirmed-chronological-shoot": {
    text: "During a Variety & CNN Actors on Actors conversation, Sebastian Stan confirmed that The Batman: Part II is being filmed chronologically.",
    source: "ComicBook.com (quoting Actors on Actors)",
  },
  "set-glasgow-snow-chase": {
    text: "In August 2026, Glasgow street locations were blanketed with artificial snow and holiday garlands as the Batmobile engaged in high-speed drifts surrounded by GCPD patrol cars and SWAT armored tactical vans.",
    source: "The Independent / PA · Set Report",
  },
  "set-alfred-cpr": {
    text: "August 28 Glasgow bridge shoot: Alfred is seen kneeling in the snow performing emergency CPR on a fallen Bruce, while a blonde woman holding a young boy watches nearby. A reverse angle shows Bruce with his hands restrained.",
    source: "Set Leak · hoeBread36",
  },
  "set-batmobile-avoids-truck": {
    text: "August 29 night shoot: The Batmobile maneuvers to avoid an oncoming box truck on snow-slicked streets alongside GCPD patrol cars. Drone coverage captured extensive street closures and holiday lights beneath the Kingston Bridge.",
    source: "Set Leak · hoeBread36 / aylissab",
  },
  "set-suit-details": {
    text: "August 30 suit details: High-resolution set photos revealed stunt double Rick English in the updated Batsuit without the cowl, showing modular neck protection, layered ballistic chest plates, and heavy combat weathering.",
    source: "Set Leak · ross_sneddon",
  },
  "set-wrecked-batmobile": {
    text: "August 31 under Kingston Bridge: A heavily damaged stunt Batmobile with a crushed roof and shattered windshield was stationed alongside stunt cars fitted with rollover cages and drift skids.",
    source: "Set Leak · Fraser Wilson / mattatthecinema",
  },
  "set-gcpd-motorcycle": {
    text: "September 4 Glasgow night shoot: Stunt double Rick English in the updated cowl piloted a GCPD-marked tactical motorcycle through snowy streets, jumping over a patrol car and confronting armed officers. The suit bore stage blood and a distinct mustard-yellow tactical utility belt.",
    source: "Set Leak · ciaron97 / Jasraj Sidhu",
  },
  "set-london-protests": {
    text: "September 13 St Paul's Cathedral exterior: Robert Pattinson as Bruce Wayne was escorted by GCPD through an angry mob of protesters to a waiting Bentley. Jeffrey Wright (Gordon) and director Matt Reeves were on set. Protester placards referenced 'Court of Fowls' and 'Anarky'.",
    source: "IGN · London Set Photos Report",
  },
  "set-glasgow-prisoner-van": {
    text: "September 16 Glasgow dispatch: On snowy street sets near Bothwell Street, two GCPD officers escorted an unidentified individual into the back of a police SWAT transport van before driving away.",
    source: "Set Leak · cp_allan / The Batman Saga News",
  },
  "set-london-gcpd-motorcycle": {
    text: "September 20 London night shoot: The GCPD patrol motorcycle (GC-201) seen in Glasgow reappeared on a secure London street alongside a heavy pursuit camera vehicle equipped with multi-axis gyro rigs.",
    source: "Set Leak · UnBoxPHD / The Batman Saga News",
  },
  "set-surrey-graveyard-funeral": {
    text: "November 28 winter cemetery shoot: Set photos showed Robert Pattinson as a sharply dressed, clean-cut Bruce Wayne in a tailored dark suit alongside a snow-covered angel statue, pointing to an undisclosed funeral sequence.",
    source: "/Film · Cemetery Set Photos Report",
  },
  "set-canary-wharf-gta": {
    text: "Late-November Canary Wharf shoot: Interim director Steven Soderbergh filmed winter Gotham scenes in London's financial district, with reports pointing to a Batman building-to-building swinging sequence. A snow-covered Gotham Transit Authority sign listed Burnley Harbor, Sprang Junction, and East Robbinsville, nodding to DC creators Jack Burnley, Dick Sprang, and Frank Robbins.",
    source: "The Direct · Canary Wharf Set Report",
  },
  "rumor-semper-vigilans-court": {
    text: "The sequel's production working title 'Semper Vigilans' (Always Watchful) has led fans to speculate on Gotham's ancient shadow aristocracy, fueling theories about the Court of Owls.",
  },
  "rumor-court-of-fowls": {
    text: "Placards reading 'Court of Fowls / Court of Fouls' during the St Paul's Cathedral courthouse protest scenes prompted speculation regarding the Court of Owls; demonstrators in white masks also spurred rumors of radical anarchist Anarky.",
  },
  "rumor-new-cast-identities": {
    text: "Following the casting announcements of Scarlett Johansson and Sebastian Stan, speculation grew around classic roles such as Harvey Dent (Two-Face), Mr. Freeze, Clayface, and Court of Owls members.",
  },
  "rumor-bruce-on-trial": {
    text: "Set leaks of Bruce Wayne restrained in Glasgow followed by London courthouse protest scenes where Bruce is escorted away under guard suggest Bruce Wayne or Wayne Enterprises may face public criminal prosecution or corruption hearings, potentially prosecuted by Harvey Dent.",
  },
  "rumor-mr-freeze": {
    text: "Between Matt Reeves' viral '#SnowTires' tease, extensive Glasgow snowfall dressing, and the flood aftermath from the first film, fan communities have theorized a grounded, realistic incarnation of Victor Fries (Mr. Freeze) exploiting frozen urban ruins.",
  },
  "debunked-cancelled": {
    text: "Due to extended script revisions and release delays, online rumors claimed The Batman: Part II had been quietly canceled by Warner Bros. or DC Studios.",
    source: "Newsweek · Cancellation Rumor Report",
    debunkedNote:
      "DC Studios co-head James Gunn firmly shut down the rumors in Rolling Stone ('The Batman: Part II is definitely not canceled'). Director Matt Reeves subsequently completed the script, and filming commenced in the UK in June 2026.",
    debunkedSource: "Rolling Stone · James Gunn Interview",
  },
  "debunked-clayface-script": {
    text: "Rumors alleged that Matt Reeves planned to feature Clayface as a grounded villain, but James Gunn ordered script revisions due to DCU's Creature Commandos utilizing the character.",
    source: "Social Media Wire · Culture Crave",
    debunkedNote:
      "James Gunn addressed the claims on Threads: 'Where do these rumors even come from? The script has always been the original one.' He clarified he never intervened or asked Reeves to alter Clayface.",
    debunkedSource: "James Gunn · Threads",
  },
  "debunked-back-to-back": {
    text: "Online speculation suggested the production team was filming The Batman: Part II and an unannounced Part III back-to-back to conserve budget and production schedules.",
    source: "MovieWeb · Rumor Report",
    debunkedNote:
      "In August 2026, when asked directly whether Part II and Part III were secretly shooting concurrently, James Gunn responded on Threads: 'I can deny.'",
    debunkedSource: "James Gunn · Threads",
  },
  "debunked-robin-2025": {
    text: "In August 2025, industry scoopers claimed Matt Reeves' newly delivered script featured Dick Grayson (Robin / The Boy Wonder) as Batman's active sidekick.",
    source: "IGN · Industry Rumor Report",
    debunkedNote:
      "James Gunn dismissed the rumor on Threads as 'nonsense,' noting that only six people had read the completed script at the time.",
    debunkedSource: "IGN · Quoting James Gunn",
  },
  "debunked-hush-main-villain": {
    text: "Widespread online reports claimed Thomas Elliot / Hush had been locked in as the primary villain, citing the flashing 'HUSH!' easter egg in the Riddler's 2022 exposé video.",
    source: "ComicBook · Rumor Report",
    debunkedNote:
      "James Gunn repeatedly stated that rumors of Hush as the sequel's villain were 'totally made up.' Matt Reeves has stressed that the villain choices remain intimately tied to Bruce's internal struggle.",
    debunkedSource: "ComicBook · Quoting James Gunn",
  },
  "debunked-merge-into-dcu": {
    text: "Early in DC Studios' formation, press reports suggested executives were pressuring Matt Reeves to fold his universe into the DCU, making Robert Pattinson the official DCU Batman.",
    source: "Variety · Industry Report",
    debunkedNote:
      "Both James Gunn and Matt Reeves emphatically denied the merger. The Batman Saga remains an independent Elseworlds franchise, while the DCU is developing its own Batman project, The Brave and the Bold.",
    debunkedSource: "DC Studios Official Roadmap",
  },
};

export const CAST_EN: Record<string, { note: string }> = {
  "Robert Pattinson": {
    note: "Confirmed returning. Director Matt Reeves noted the sequel will explore Bruce's inner life more deeply; set leaks confirm the Batmobile engaging GCPD in winter chases.",
  },
  "Jeffrey Wright": {
    note: "Confirmed returning. Wright was spotted as Jim Gordon outside St Paul's Cathedral on September 13; prior Glasgow night shoots revealed police pursuit units on alert.",
  },
  "Andy Serkis": {
    note: "Confirmed returning as Bruce's trusted butler and mentor. Stunt photos show Alfred performing emergency CPR on Bruce in the Glasgow snow; a body double stood in during London protest shoots while Serkis prepped Lord of the Rings: The Hunt for Gollum.",
  },
  "Colin Farrell": {
    note: "Confirmed returning. Following Oz Cobb's ruthless ascension in The Penguin, his underworld syndicate serves as a major tactical force in Gotham.",
  },
  "Jayme Lawson": {
    note: "Confirmed returning as Mayor Bella Reál, tasked with post-flood recovery and navigating escalating friction between City Hall and GCPD leadership.",
  },
  "Gil Perez-Abraham": {
    note: "Confirmed returning as Officer Martinez, Gordon's grounded and observant ally within the departmental ranks.",
  },
  "Sebastian Stan": {
    note: "Joined the cast in an undisclosed role. In a September 2026 Variety interview, Stan compared the atmosphere on set to The Godfather Part II and said filming would continue across the winter.",
  },
  "Scarlett Johansson": {
    note: "Joined the cast in an undisclosed role. Glasgow set photos also show a blonde woman riding in the Batmobile and watching the Kingston Bridge CPR scene.",
  },
  "Charles Dance": {
    note: "Joined the cast in an undisclosed role.",
  },
  "Sebastian Koch": {
    note: "Joined the cast in an undisclosed role.",
  },
  "Brian Tyree Henry": {
    note: "Joined the cast in an undisclosed role.",
  },
  "Barry Keoghan": {
    note: "The mysterious Arkham inmate / Joker from the 2022 film remains a possible returning figure after his final-scene exchange with the Riddler.",
  },
};

export const LOG_EN: Record<
  string,
  {
    title: string;
    body: string;
    locationLabel?: string;
    source?: string;
    /** Optional short English label for a log's video thumbnail. */
    videoTitle?: string;
  }
> = {
  "log-2013-08-22": {
    title: "Ben Affleck Cast as Batman in the DCEU",
    body: "Warner Bros. officially announced Ben Affleck had signed to play Batman across multiple DC films, debuting in Batman v Superman and Justice League while laying groundwork for a standalone feature.",
    source: "Variety",
  },
  "log-2015-07-09": {
    title: "Affleck & Geoff Johns Begin Writing Solo Batman Script",
    body: "Trades revealed Ben Affleck partnered with DC Chief Creative Officer Geoff Johns to pen a standalone Batman screenplay set in the DCEU, with Affleck planning to direct and star.",
    source: "Deadline",
  },
  "log-2016-04-12": {
    title: "CinemaCon: WB Officially Confirms Affleck-Helmed Solo Film",
    body: "Warner Bros. CEO Kevin Tsujihara officially confirmed on stage at CinemaCon that a standalone Batman film written, directed by, and starring Ben Affleck was greenlit under the working title 'The Batman'.",
    source: "The Hollywood Reporter",
  },
  "log-2016-08-29": {
    title: "Deathstroke Test Footage Released; Joe Manganiello Cast",
    body: "Ben Affleck shared unexpected test footage of a fully armored Deathstroke. Geoff Johns and WB subsequently confirmed Joe Manganiello was cast as the principal antagonist Slade Wilson.",
    source: "The Wall Street Journal",
  },
  "log-2017-01-30": {
    title: "Ben Affleck Steps Down as Director",
    body: "Affleck announced he would no longer direct The Batman, citing personal health considerations and the immense toll of directing and starring in a tentpole of this magnitude.",
    source: "Variety",
  },
  "log-2017-02-23": {
    title: "Matt Reeves Steps in as Director & Writer",
    body: "Warner Bros. officially confirmed Matt Reeves would replace Ben Affleck to write and direct the new Batman film. Reeves initiated a complete script overhaul, crafting a gritty, standalone detective noir set in Bruce Wayne's early crime-fighting days.",
    source: "Variety / The Hollywood Reporter",
  },
  "log-2019-01-30": {
    title: "Release Slated for 2021; Ben Affleck Exits the Solo Film",
    body: "Warner Bros. dated Matt Reeves' reboot for June 2021 focusing on a younger Bruce Wayne. Ben Affleck tweeted his blessing to the new team, confirming his departure from this solo Batman project.",
    source: "Deadline",
  },
  "log-2019-05-16": {
    title: "Pattinson & Nicholas Hoult Emerge as Finalists",
    body: "Reports narrowed the search to Robert Pattinson and Nicholas Hoult. Pattinson was preparing to attend The Lighthouse premiere at Cannes; his final Batsuit screen test followed, with Warner Bros. selecting him at the end of May.",
    source: "Variety / The Hollywood Reporter",
  },
  "log-2019-05-31": {
    title: "Robert Pattinson Officially Cast as Batman",
    body: "Following extensive screen tests, Robert Pattinson signed to lead the franchise as Bruce Wayne / Batman. Reeves praised Pattinson's blend of intensity, vulnerability, and craft in art-house cinema.",
    source: "Deadline / Warner Bros.",
  },
  "log-2020-01-27": {
    title: "The Batman Begins Principal Photography in London & Liverpool",
    body: "Director Matt Reeves shared the slate marking Day One of filming in London. The production subsequently utilized Liverpool's St George's Hall and Glasgow Necropolis for Gothic exteriors.",
    source: "Matt Reeves Social Dispatch",
  },
  "log-2022-03-04": {
    title: "The Batman Opens in Global Theaters",
    body: "The Batman debuted worldwide to critical and commercial acclaim, grossing over $770 million globally and establishing Reeves' gritty, grounded Gotham aesthetic.",
    source: "Box Office Mojo",
  },
  "log-2022-04-26": {
    title: "CinemaCon: Warner Bros. Announces Sequel Development",
    body: "At CinemaCon in Las Vegas, Warner Bros. Motion Picture Group officially confirmed The Batman: Part II was in active development with Matt Reeves and Robert Pattinson returning.",
    source: "Variety / The Hollywood Reporter",
  },
  "log-2023-01-31": {
    title: "Initial Release Date Slated for October 3, 2025",
    body: "DC Studios leaders James Gunn and Peter Safran announced the initial slate for DC Studios, formally designating The Batman Saga as an Elseworlds standalone franchise and slating Part II for October 2025.",
    source: "DC Studios Official Announcement",
  },
  "log-2024-03-12": {
    title: "Release Shifted to 2026 Following Hollywood Strikes",
    body: "In the wake of the 2023 WGA and SAG-AFTRA strikes, Warner Bros. adjusted its theatrical slate, moving Part II to October 2026 to grant Reeves and Tomlin adequate writing time.",
    source: "Variety",
  },
  "log-2024-09-19": {
    title: "The Penguin Limited Series Premieres on HBO",
    body: "Starring Colin Farrell as Oz Cobb, the eight-episode HBO original series launched to critical acclaim, chronicling the bloody power struggle for Gotham's underworld following Carmine Falcone's demise.",
    source: "HBO / Warner Bros. Discovery",
  },
  "log-2024-12-27": {
    title: "Release Calendar Adjustment to October 1, 2027",
    body: "Warner Bros. fine-tuned its tentpole production timetable, providing ample pre-production and VFX scheduling for the expansive sequel.",
    source: "Deadline",
  },
  "log-2025-06-27": {
    title: "Director Shares Completed Script Title Page",
    body: "Matt Reeves shared a photograph of the finalized script cover page co-written with Mattson Tomlin, confirming the screenplay was complete and heading into official prep.",
    source: "Matt Reeves Social Dispatch",
  },
  "log-2025-12-03": {
    title: "Press Reports Scarlett Johansson in Talks for Key Role",
    body: "Major entertainment outlets reported that Scarlett Johansson was in active discussions to join the sequel in a prominent undisclosed role.",
    source: "The Hollywood Reporter / Variety",
  },
  "log-2026-05-07": {
    title: "Reeves Teases Batmobile Snow Tires on Monitor",
    body: "Director Matt Reeves posted a behind-the-scenes monitor photo with the hashtag #SnowTires, revealing the rugged Batmobile fitted with heavy winter tread for upcoming cold-weather shoots.",
    source: "Matt Reeves Social Dispatch",
  },
  "log-2026-05-13": {
    title: "Returning Core Cast Officially Reconfirmed",
    body: "Warner Bros. confirmed the returns of Robert Pattinson, Jeffrey Wright, Andy Serkis, and Colin Farrell, re-establishing the foundational ensemble from the 2022 film.",
    source: "Variety",
  },
  "log-2026-05-14": {
    title: "All-Star Additions Announced for Sequel Ensemble",
    body: "DC Studios announced Scarlett Johansson, Sebastian Stan, Charles Dance, Sebastian Koch, and Brian Tyree Henry had joined the sequel cast in strictly confidential roles.",
    source: "Variety / Deadline",
  },
  "log-2026-05-20": {
    title: "Liverpool Location Scouting: St George's Hall & Tunnels",
    body: "Technical scout crews returned to Liverpool, surveying St George's Hall plateaus and tunnel access routes utilized during Gotham City Hall sequences in the first film.",
    source: "Liverpool Film Office Dispatch",
  },
  "log-2026-06-12": {
    title: "Director Shares First Slate Photo: Production Begins",
    body: "Matt Reeves shared a photograph of the custom production clapperboard at Leavesden Studios, formally declaring Day One of principal photography on The Batman: Part II in the UK.",
    source: "Matt Reeves Social Dispatch",
  },
  "log-2026-07-15": {
    title: `Release Date Slated for ${FILM.releaseLabelEn} with Test Footage`,
    videoTitle: `The Batman: Part II - First Teaser Footage · ${FILM.releaseLabelEn}`,
    body: `Warner Bros. set the worldwide theatrical release date for ${FILM.releaseLabelEn}, in IMAX and Dolby formats. Reeves unveiled camera test footage of Pattinson suited up in the updated cowl.`,
    source: "Variety",
  },
  "log-2026-08-18": {
    title: "The Batman Part II Hits Glasgow: City Center Becomes a Snowbound Gotham",
    body: "The Batman Part II moved into central Glasgow as multiple streets were buried under artificial snow and dressed with vintage holiday decor, rapidly turning the city center into wintertime Gotham. The Batmobile, now fitted with winter tires, also arrived on site ahead of the large-scale night chase work.",
    source: "Glasgow City Council Traffic Order / STV News",
  },
  "log-2026-08-19": {
    title: "Batmobile Snow-Drift Tests Begin as Full Batsuit Stunt Double Appears",
    body: "Glasgow's snow-covered streets shifted into full stunt testing as the Batmobile ran repeated drift, braking, and reverse maneuvers with camera hardware mounted close to the car. A stunt performer in the full Batsuit also moved through the same exterior setup, linking the vehicle and character action for the first time in this run of filming.",
    source: "Set Witness / STV News",
  },
  "log-2026-08-20": {
    title: "GCPD and SWAT Box In the Batmobile as Glasgow Chase Scale Expands",
    body: "Glasgow night filming brought GCPD cruisers, SWAT transports, and the Batmobile into the same large-scale setup for the first time. Police vehicles formed a tight encirclement while overhead searchlights swept the street, turning earlier stunt tests into a fully staged pursuit sequence.",
    source: "Set Witness Dispatch",
  },
  "log-2026-08-21": {
    title: "Batmobile Tears Through Pitt Street as GCPD and Fire Units Lock Down the Block",
    body: "The chase moved onto Pitt Street and the western stretch of Bothwell Street, where the Batmobile ran high-speed turns through a fully closed city block. GCPD cruisers and fire vehicles sealed multiple approaches, expanding the sequence from isolated car stunts into a neighborhood-scale pursuit.",
    source: "Set Witness / Glasgow Live",
  },
  "log-2026-08-22": {
    title: "Bothwell Street Goes Into Overnight Production With Cranes and GCPD Convoys",
    body: "Bothwell Street entered a run of overnight shoots stretching from 7:30 p.m. to 5 a.m. Large camera cranes, lighting towers, and rows of GCPD vehicles filled the street as the crew cycled through pursuit blocking and vehicle choreography across the night.",
    source: "Set Witness Dispatch",
  },
  "log-2026-08-23": {
    title: "Full Snow-Chase Footage Shows GCPD and SWAT Closing In on the Batmobile",
    body: "New street footage finally pulled the Glasgow pursuit into one clear sequence: the Batmobile power-sliding through snow-covered corners, GCPD cruisers chasing close behind, and SWAT transports blocking the route ahead. Several days of isolated vehicle sightings now read as one coordinated police hunt.",
    source: "Set Video Dispatches",
  },
  "log-2026-08-24": {
    title: "The Batman Part II Set: SWAT Boxes In the Batmobile as Blonde Passenger Appears",
    body: "Glasgow night filming produced one of the most story-heavy images yet: the Batmobile surrounded by GCPD cruisers and SWAT transports, with a blonde woman visible in the passenger seat. The sighting quickly fueled discussion about whether the figure could be connected to new cast member Scarlett Johansson. Stunt driver Rick English handled the Batmobile for this exterior sequence.",
    source: "Set Leak / PA Wire",
  },
  "log-2026-08-25": {
    title: "New Batsuit and Batmobile Share the Frame in Glasgow Snow Stunts",
    body: "Rick English appeared in the full Batsuit during Glasgow night filming, giving a clearer look at the sequel's armored silhouette under street lighting. Nearby, the Batmobile wore a reinforced front push-bar and performed tight snow drifts as GCPD pursuit choreography was rehearsed.",
    source: "Set Leak / Glasgow Times",
  },
  "log-2026-08-27": {
    title: "Batmobile Smashes Through GCPD Roadblock as Blonde Passenger Reappears",
    body: "The St Vincent Street night shoot escalated into a practical roadblock breakout, with the Batmobile ramming through GCPD cruisers behind a reinforced front beam. Close-range footage caught the Batman cowl silhouette in the driver's seat and a blonde passenger beside him, reigniting speculation around the scene's character lineup.",
    source: "Set Leak Video",
  },
  "log-2026-08-28": {
    title: "Alfred Gives Bruce CPR in the Snow During Glasgow Bridge Shoot",
    body: "Day filming on Glasgow Bridge centered on a striking image: Alfred kneeling in the snow and performing CPR on a fallen Bruce Wayne, while a blonde woman holding a young boy watched nearby. Another camera setup showed Bruce with his hands apparently restrained, and a flag-bearing yacht sat on the River Clyde below.",
    source: "Set Leak / hoeBread36",
  },
  "log-2026-08-29": {
    title: "Batmobile Snow Chase Continues as Drone Footage Captures Glasgow Streets",
    body: "The Glasgow pursuit unit kept rolling as the Batmobile swerved around an oncoming truck and raced alongside GCPD cruisers on snow-covered streets. Drone footage pulled back to reveal the full blocked-off route, complete with artificial snow and holiday decorations.",
    source: "Set Leak / The Batman Saga News",
  },
  "log-2026-08-30": {
    title: "New Batsuit Close-Up Reveals Modular Collar and Layered Armor",
    body: "Rick English removed the cowl between takes, leaving the clearest exterior look yet at the sequel suit. The images reveal the separate armored neck guard, layered chest-and-shoulder construction, visible stitching, and extensive battle-worn finishing.",
    source: "Set Leak / DC Film News",
  },
  "log-2026-08-31": {
    title: "Heavily Damaged Batmobile Appears Beside Rollover Rigs Under Kingston Bridge",
    body: "A battered Batmobile shell turned up beneath Kingston Bridge with its roof crushed, bodywork deformed, and windshield shattered. Nearby rollover frames and skid rigs pointed to a larger vehicle-destruction sequence, while GCPD, SWAT, and civilian stunt cars filled out the transformed Gotham streetscape.",
    source: "Set Leak / Fraser Wilson",
  },
  "log-2026-09-04": {
    title: "New Batsuit Gets Its First Full Reveal: Longer Cowl Ears, Yellow Belt and GCPD Bike",
    videoTitle: "Set Footage: Modified Batsuit Riding GCPD Motorcycle",
    body: "Glasgow's September 4 night shoot delivered the first full exterior look at the revised suit: longer cowl ears, a mustard-yellow utility belt, and heavy stage blood across the torso and jaw. Rick English then rode a GCPD-marked motorcycle through the snowy set for jump, pursuit, and armed-standoff stunt beats.",
    source: "Set Leak / ciaron97 / Jasraj Sidhu",
  },
  "log-2026-09-11": {
    title: "Sebastian Stan on The Batman Part II: Walking Onto Set Felt Like The Godfather Part II",
    videoTitle: "Stan on Joining The Batman Part II with Johansson",
    body: "Sebastian Stan said stepping onto The Batman Part II set gave him a Godfather Part II feeling, while describing Matt Reeves' sequel as grounded and real. He kept his character identity under wraps and, when asked about the schedule, summed up the months ahead as 'a long winter.'",
    source: "Variety TIFF Interview",
  },
  "log-2026-09-13": {
    title: "Robert Pattinson Returns to London Set as Bruce Wayne Is Escorted Through Protesters",
    videoTitle: "Set Footage: Bruce Wayne Escorted Through Protesters",
    locationLabel: "London · St. Paul's Cathedral Exterior",
    body: "St Paul's Cathedral became a Gotham courthouse exterior as Robert Pattinson's Bruce Wayne moved through an angry crowd under GCPD and court-security escort before entering a waiting Bentley. Jeffrey Wright also appeared as Gordon, while protest signs reading 'Court of Fowls', 'Court of Oligarchs', 'Eat the rich' and 'SAVE US' immediately sparked fan discussion.",
    source: "IGN London Set Report",
  },
  "log-2026-09-16": {
    title: "New Glasgow Set Footage Shows GCPD Loading Mystery Detainee Into SWAT Van",
    locationLabel: "Glasgow, Scotland · Bothwell Street SWAT Transport",
    body: "A new high-angle clip from Bothwell Street shows two GCPD officers escorting an unidentified figure into the rear of a SWAT transport before the van pulls away through the snow. The surrounding patrol cars, heavy snow dressing, and holiday decor visually connect the scene to the wider Glasgow police operation.",
    source: "Set Leak / The Batman Saga News",
  },
  "log-2026-09-19": {
    title: "Matt Reeves Marks Batman Day With New Snowbound Image From The Batman Part II",
    locationLabel: "London · Official Production Still",
    body: "Matt Reeves marked Batman Day 2026 with a widescreen image of Batman standing between falling snow and an orange moon. He did not identify the scene, but on the same day confirmed that the sequel is again using the first film's film-out workflow, combining digital capture with a transfer to physical film and a scan back to digital.",
    source: "Matt Reeves Social Dispatch",
  },
  "log-2026-09-20": {
    title: "The Batman Part II London Night Shoot Brings Back GCPD Bike GC-201",
    locationLabel: "London · Night Action Vehicle Unit",
    body: "The GCPD patrol motorcycle GC-201, previously seen in Glasgow's snow chase, resurfaced during a London night shoot. A heavy pursuit camera vehicle fitted with multiple stabilized mounts and onboard monitors was also on site, pointing to another moving action setup.",
    source: "Set Leak / UnBoxPHD",
  },
  "log-2026-09-22": {
    title: "Robert Pattinson on The Batman Part II: It's a 'Real Left Turn' From the First Film",
    body: "Robert Pattinson described The Batman Part II as a 'real left turn' from the first film while still carrying pieces of its familiar atmosphere. He also called Matt Reeves' script 'incredibly dense,' saying the director appears to have the entire movie mapped out in his head as the cast keeps discovering new layers during production.",
    source: "Collider · Steve Weintraub Interview",
  },
  "log-2026-10-02": {
    title: "Queen Alexandra’s House Fitted with Blackout Scaffolding for Closed Set Shoot",
    locationLabel: "Kensington, London · Queen Alexandra’s House",
    body: "Scaffolding covered in full-height blackout tarps was erected against the red-brick facade of Queen Alexandra's House in Kensington to block daylight for closed interior filming. Support trucks, cable cages, and barriers lined the street. Given the building's Victorian Gothic aesthetic, the location is widely speculated to double as a historic Gotham institution or private facility. No cast was spotted on site.",
    source: "Set Leak / Which-Mushroom5490 / The Batman Saga News",
  },
  "log-2026-10-03": {
    title: "London Night Shoot: Bloodied Batman Rides GCPD Motorcycle with Front Camera Rig",
    locationLabel: "London · Night Street Set",
    body: "A new night shoot captured Batman on a white-and-blue GCPD patrol motorcycle flanked by two officers on matching bikes. The updated suit features visibly longer cowl ears and thicker chest plating, with battle-damage blood marks across the jaw and armor. A tubular camera rig is mounted directly in front of the handlebars to catch close-up facial action. Closer frames show the POLICE pannier and an exposed jaw under the cowl, with two civilians in street clothes beside the bike. The snow-dusted street was also dressed with a glowing SUBWAY entrance and Christmas lights, continuing the sequel's winter timeline.",
    source: "Set Leak / UnBoxPHD",
  },
  "log-2026-10-05-stan-hsc": {
    title: "Sebastian Stan Calls Matt Reeves a Genius of Our Time",
    body: "On Josh Horowitz's Happy Sad Confused podcast, Sebastian Stan said he has faith in the sequel because Matt Reeves is a genius of our time: unique, specific, three years into the script, and sure of what he is doing. He also called the film ambitious and said he hopes it lands right. In the same conversation he still would not name his character, joking that he is Batman. The role remains unannounced.",
    source: "Happy Sad Confused · Josh Horowitz",
  },
  "log-2026-10-05-production-pause": {
    title: "The Batman: Part II Temporarily Pauses Production as Matt Reeves Steps Away for a Family Matter",
    body: `Warner Bros. and DC Studios confirmed that production on The Batman: Part II has been temporarily paused while director Matt Reeves focuses on a family matter. The studio said Reeves has its full support and that it looks forward to continuing production soon. No restart date or new release-date change has been announced; sources told Deadline it is too early to determine whether the pause will affect the current ${FILM.releaseLabelEn} date.`,
    source: "Deadline · Warner Bros. / DC Studios statement",
    locationLabel: "Production status · Temporarily paused",
  },
  "log-2026-10-11-pattinson-pause": {
    title: "Robert Pattinson on the Pause: Stop for a Bit, Then Figure It Out",
    body: "At the BFI London Film Festival UK premiere of Primetime, Robert Pattinson told Official Pop Drop that the production is pausing for a little bit and will then figure it all out. He did not discuss why Matt Reeves stepped away, and he gave no restart date.",
    source: "Times Now · Official Pop Drop",
  },
  "log-2026-10-12-stan-winter": {
    title: "Sebastian Stan on the Sequel: A Very Deep Winter",
    body: "In an IndieWire interview, Sebastian Stan noted that production on The Batman: Part II is set in a deep winter; asked whether the film remains on track for 2028, he answered affirmatively. When the profile raised widely circulated rumors linking him to Harvey Dent, Stan declined to comment.",
    source: "IndieWire · Anne Thompson",
  },
  "log-2026-10-16-soderbergh-assist": {
    title: "Steven Soderbergh Steps In to Help Finish The Batman Part II Shoot; Matt Reeves & DC Studios Clarify He Remains Director",
    body: `Warner Bros. and DC Studios confirmed that Oscar-winning director Steven Soderbergh has stepped in with DC Studios' full support to assist writer-director Matt Reeves in completing the final weeks of principal photography on The Batman: Part II. Reeves temporarily stepped away from physical sets to attend to an ongoing family matter, and will work closely with Soderbergh, the cast and crew to fulfill his vision of the film. Soderbergh praised Reeves' first film as stunning and rigorously coherent, emphasizing that his goal is to seamlessly capture the remaining footage so Reeves can properly finish his own film. Reeves also clarified on social media that he is not departing the project. The ${FILM.releaseLabelEn} theatrical release date remains unchanged.`,
    source: "TheWrap · Warner Bros. / DC Studios statement",
    locationLabel: "Production status · Principal photography wrap assist",
  },
  "log-2026-10-16-henry-jhud": {
    title: "Brian Tyree Henry on Set: Seeing Pattinson in the Batsuit",
    body: "On The Jennifer Hudson Show, Brian Tyree Henry said the cast is wonderful and the shoot has been thrilling, but the film is too secret for him to say anything about it. He confirmed he has seen Robert Pattinson in the batsuit on set. He did not name his role.",
    source: "The Jennifer Hudson Show",
  },
  "log-2026-10-26-pattinson-soderbergh": {
    title: "Robert Pattinson Praises Steven Soderbergh's Assist and Teases Return to Set",
    body: "Speaking to GamesRadar+, Robert Pattinson called Steven Soderbergh's decision to step in and help Matt Reeves finish filming completely selfless and generous. He added that production was already back underway and nearing completion, with his own return to set expected within days.",
    source: "TheWrap (quoting GamesRadar+)",
  },
  "log-2026-10-31-pattinson-bafta": {
    title: "Pattinson Tells BAFTA the Sequel Unlocks Bruce's Psychology in an Unseen Way",
    body: "On BAFTA's Roll Play, Robert Pattinson said there was still some way to go on the shoot, but praised the script as an enormous, unusual exploration of Bruce Wayne and Batman's psychology unlike anything seen before. He also said he wants to keep playing Batman for as long as he can.",
    source: "The A.V. Club · BAFTA Roll Play",
  },
  "log-2026-11-04-johansson-et": {
    title: "Scarlett Johansson Calls Her Secret Role Hard to Crack",
    body: "In an Entertainment Tonight interview, Scarlett Johansson said her undisclosed role in The Batman: Part II pushed her outside her comfort zone and triggered unexpected existential angst, describing the character as difficult to figure out without revealing any plot details.",
    source: "The Independent (quoting Entertainment Tonight)",
  },
  "log-2026-11-14-serkis-extended": {
    title: "Andy Serkis Confirms Filming Extended Past Christmas",
    locationLabel: "Production status · Extended past Christmas",
    body: "Appearing on Virgin Radio UK's The Chris Evans Breakfast Show, Andy Serkis revealed that he had yet to film his scenes as Alfred because principal photography had been extended, adding that he would head to set immediately after Christmas.",
    source: "ArcaMax (quoting Virgin Radio UK)",
  },
  "log-2026-11-16-pattinson-bond": {
    title: "Robert Pattinson Cast as James Bond as Part III Contractual Hold Reportedly Lapses",
    body: "Amazon MGM Studios announced Robert Pattinson as the next James Bond in Denis Villeneuve's reboot. The Guardian, citing TheWrap, subsequently reported that delays to The Batman: Part II freed Pattinson from his contractual hold for a third Batman film, meaning Warner Bros. would need a new agreement for Part III.",
    source: "The Guardian (citing TheWrap)",
  },
  "log-2026-11-28-graveyard-set": {
    title: "Winter Cemetery Set Photos Show Clean-Cut Bruce Wayne at Apparent Funeral",
    locationLabel: "UK Exterior · Snowbound Cemetery Shoot",
    body: "Set photos surfaced showing Robert Pattinson as a sharply dressed Bruce Wayne in a dark tailored suit with slicked-back hair at a snow-covered cemetery beside an angelic stone statue. The styling marks a stark shift from his disheveled look in the first film, while the funeral subject remains undisclosed.",
    source: "/Film · Set Photos Report",
  },
  "log-2026-12-02-canary-wharf": {
    title: "Canary Wharf Snow Shoot Reveals Gotham General Hospital Set and DC Creator Easter Eggs",
    locationLabel: "Canary Wharf, London · Winter Financial District & Hospital Shoot",
    body: "From late November into early December, interim director Steven Soderbergh filmed winter Gotham exteriors in London's Canary Wharf financial district, dressing the area as Gotham General Hospital's emergency entrance with FDGC ambulances alongside snowy street scenes and reports of a Batman building-to-building swinging sequence. A snow-covered Gotham Transit Authority sign listed Burnley Harbor, Sprang Junction, and East Robbinsville in tribute to DC creators Jack Burnley, Dick Sprang, and Frank Robbins.",
    source: "The Direct / Evening Standard · Set Reports",
  },
  "log-2026-12-08-reeves-wb-deal": {
    title: "Matt Reeves and 6th & Idaho Sign Three-Year First-Look Deal With Warner Bros.",
    locationLabel: "Studio Deal · Three-Year Warner Bros. First-Look",
    body: "The Hollywood Reporter revealed that Matt Reeves and his production company 6th & Idaho signed a three-year feature first-look deal with Warner Bros. effective January 1, 2027, expanding his studio partnership under new Skydance/WB film leadership following his September television deal renewal.",
    source: "The A.V. Club (citing THR)",
  },
  "log-2026-12-11-stan-chronological": {
    title: "Sebastian Stan Reveals The Batman: Part II Is Being Filmed Chronologically",
    body: "Speaking with Olivia Wilde on Variety & CNN's Actors on Actors, Sebastian Stan confirmed that The Batman: Part II is shooting in chronological order and admitted the approach has proved far harder than expected. Because filming is in its late stages, the revelation prompted speculation that the late-November cemetery funeral falls near the end of the film.",
    source: "ComicBook.com (quoting Actors on Actors)",
  },
  "log-2026-12-11-pattinson-mishima": {
    title: "Robert Pattinson Cites Mishima: A Life in Four Chapters as a Key Inspiration for Part II",
    body: "In an Esquire UK interview, Robert Pattinson revealed that Paul Schrader's Mishima: A Life in Four Chapters shaped how he approached Bruce Wayne and Batman in The Batman: Part II. He kept a still of the film's final sunset shot on the front of his sequel script every day and frequently listened to its score during filming.",
    source: "Esquire UK (via r/TheBatmanFilm)",
  },
  "log-2028-02-18": {
    title: "Theatrical Release Across North America",
    body: "The Batman: Part II opens nationwide in premium formats including IMAX and Dolby Cinema.",
    source: "Warner Bros. Pictures",
  },
};

export const LOG_KIND_EN: Record<LogKind, string> = {
  release: "Theatrical",
  cast: "Casting",
  shoot: "Production",
  slate: "Schedule",
  production: "Production Status",
};

export function getLocalizedFact(
  fact: {
    label: string;
    value: string;
    source?: string;
    sourceUrl?: string;
    sourceTier?: "official" | "press" | "set" | "archive";
  },
  locale: Locale,
) {
  if (locale === "zh") return fact;
  const en = FACTS_EN[fact.label];
  if (!en) return fact;
  return {
    ...fact,
    label: en.label,
    value: en.value,
    source: en.source ?? fact.source,
  };
}

export function getLocalizedPlot(item: PlotItem, locale: Locale): PlotItem {
  if (locale === "zh") return item;
  const en = PLOT_EN[item.id];
  if (!en) return item;
  return {
    ...item,
    text: en.text,
    source: en.source ?? item.source,
    debunkedNote: en.debunkedNote ?? item.debunkedNote,
    debunkedSource: en.debunkedSource ?? item.debunkedSource,
  };
}

export function getLocalizedCast(
  person: {
    role: string;
    roleEn: string;
    name: string;
    nameEn: string;
    note: string;
    status: "confirmed" | "rumor";
    personId?: string;
  },
  locale: Locale,
) {
  if (locale === "zh") return person;
  const en = CAST_EN[person.nameEn];
  return {
    ...person,
    name: person.nameEn,
    role: person.roleEn,
    note: en?.note ?? person.note,
  };
}

export function getLocalizedLog(event: LogEntry, locale: Locale): LogEntry {
  if (locale === "zh") return event;
  const en = LOG_EN[event.id];
  if (!en) return event;
  return {
    ...event,
    title: en.title,
    body: en.body,
    locationLabel: en.locationLabel ?? event.locationLabel,
    source: en.source ?? event.source,
  };
}

/** Home video cards use the same translations as the dossier; only short video labels are optional. */
export function getLocalizedLogVideoTitle(event: LogEntry, locale: Locale): string {
  const originalTitle = event.video?.title ?? event.title;
  if (locale === "zh") return originalTitle;
  const en = LOG_EN[event.id];
  return en?.videoTitle ?? en?.title ?? originalTitle;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatMonthHeading(month: string, locale: Locale): string {
  if (locale === "zh") {
    return `${month.slice(0, 4)} 年 ${Number(month.slice(5))} 月`;
  }
  const year = month.slice(0, 4);
  const mIndex = Number(month.slice(5)) - 1;
  const monthName = MONTH_NAMES[mIndex] ?? month.slice(5);
  return `${monthName} ${year}`;
}
