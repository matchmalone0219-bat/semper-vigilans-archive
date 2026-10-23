import type { Locale } from "./types";

export type LocalizedPersonData = {
  name: string;
  sub: string;
  actor?: string;
  sections: { heading: string; body: string }[];
  appearances: { work: string; note: string }[];
};

export const FACTIONS_EN: Record<string, { label: string; note: string }> = {
  wayne: {
    label: "Wayne Family",
    note: "Gotham's oldest philanthropic dynasty. The ancestral estate was donated as an orphanage; Bruce resides atop Wayne Tower and maintains a secret workshop below.",
  },
  city: {
    label: "City Administration & GCPD",
    note: "Gotham's municipal and law enforcement framework, including Mayor-Elect Bella Reál, Lieutenant Gordon, and honest patrolmen striving for institutional reform.",
  },
  falcone: {
    label: "Falcone Crime Family",
    note: "The criminal syndicate that ruled Gotham for three decades. Following Carmine's death, internal power struggles fractured the dynasty.",
  },
  under: {
    label: "The Underworld",
    note: "The reshuffled post-flood criminal landscape. Oz Cobb eliminated all rivals in Crown Point to crown himself the new kingpin of Gotham.",
  },
  arkham: {
    label: "Arkham State Hospital",
    note: "High-security psychiatric institution holding Gotham's most volatile criminal minds, including the Riddler, Sofia (formerly), and the unnamed inmate.",
  },
};

export const PEOPLE_EN: Record<string, LocalizedPersonData> = {
  thomas: {
    name: "Thomas Wayne",
    sub: "Surgeon / Mayoral Candidate",
    actor: "Luke Roberts",
    sections: [
      {
        heading: "Surgeon & Philanthropic Leader",
        body: "Thomas Wayne was a renowned thoracic surgeon and respected civic leader in Gotham. He converted his ancestral Wayne Manor into the Gotham Orphanage and pledged a billion-dollar fund into the Gotham Renewal Trust as part of his mayoral campaign.",
      },
      {
        heading: "Family Secrets & Park Row Murders",
        body: "During the mayoral race, investigative reporter Edward Elliot uncovered Martha's concealed psychiatric hospitalizations. Seeking to shield his wife and protect his campaign, Thomas enlisted Carmine Falcone to intimidate the reporter. Falcone murdered Elliot instead, entangling Thomas with the mob. In roughly 2002, Thomas and Martha were gunned down outside the Monarch Theater, and the Renewal Fund was subsequently captured by Falcone to bribe officials.",
      },
    ],
    appearances: [
      { work: "Prequel Novel", note: "Campaigns for mayor, dedicates Gotham Orphanage, and institutes the Gotham Renewal Trust." },
      { work: "Riddler: Year One", note: "Enlists Carmine Falcone to silence investigative journalist Edward Elliot." },
      { work: "The Batman (2022)", note: "Campaign recordings, financial ledgers, and the fatal alley shooting expose the Renewal shadow." },
    ],
  },
  martha: {
    name: "Martha Wayne",
    sub: "The Arkham Bloodline",
    actor: "Stella Stocker",
    sections: [
      {
        heading: "Ancient Dynasty & Arkham Legacy",
        body: "Departing from the mainstream Kane family lineage, Matt Reeves establishes Martha as the scion of Gotham's other founding family: the Arkhams (inspired by Batman: Earth One). The Arkhams established the State Hospital for psychiatric care in the early 18th century, meaning Bruce carries the intertwined bloodlines of Gotham's most influential and troubled dynasties.",
      },
      {
        heading: "Generational Trauma & Suppressed Records",
        body: "The Riddler's exposé revealed that Martha witnessed her mother shoot her father before taking her own life. The Arkham family wielded vast influence to seal the records, while Martha endured severe depression and repeated hospitalizations at Arkham State Hospital. This deep trauma became a fatal vulnerability exploited by political adversaries.",
      },
      {
        heading: "Tragedy in the Alley & The Shattered Myth",
        body: "In roughly 2002, Martha and Thomas were ambushed and shot dead in Park Row behind the Monarch Theater, leaving young Bruce orphaned. The murders sparked the genesis of Batman while dismantling the pristine myth of Wayne benevolence. Her Arkham heritage remains an enduring psychological shadow Bruce must confront.",
      },
    ],
    appearances: [
      { work: "Prequel Novel", note: "Visits the soon-to-be-repurposed Wayne Manor alongside Thomas." },
      { work: "Riddler: Year One", note: "Journalist investigates the Arkham family history of severe mental illness." },
      { work: "The Batman (2022)", note: "Murdered in Park Row; her maternal ancestry forces Bruce to confront family shadows." },
    ],
  },
  bruce: {
    name: "Bruce Wayne",
    sub: "The Batman",
    actor: "Robert Pattinson",
    sections: [
      {
        heading: "Year Two as the Vigilante",
        body: "In his second year operating as the Batman, Bruce lives as a recluse by day and patrols the shadows by night, enacting brutal vigilante justice. Aided by Alfred's combat training and intelligence feeds, he initially defines himself strictly as 'Vengeance'.",
      },
      {
        heading: "'A Batman Kurt Cobain'",
        body: "Director Matt Reeves told Esquire: 'He's kind of a drug addict. His drug is his addiction to revenge. He's like a Batman Kurt Cobain.' Rejecting the billionaire playboy facade, Bruce is envisioned as a reclusive, grief-stricken figure dwelling inside a decaying Wayne Tower, listening to Nirvana's 'Something in the Way'. His grunge rock star edge reflects his struggle with unwanted public legacy.",
      },
      {
        heading: "From Vengeance to Hope",
        body: "Clashing with the Riddler forces Bruce to confront the corruption baked into his parents' legacy. When explosive sea wall charges flood Gotham Square Garden, Bruce severs a live high-voltage cable and ignites a flare in the dark waters, guiding stranded citizens to safety and shifting from pure vengeance toward active rescue and protection.",
      },
      {
        heading: "Sequel Trajectory: Facing Systemic Retaliation",
        body: "In The Batman: Part II, Pattinson returns as Bruce Wayne faces escalating threats. Winter set footage reveals the Batmobile hunted through snowdrifts by GCPD and tactical SWAT units, hinting at public corruption hearings and deep psychological trials beneath the cowl.",
      },
    ],
    appearances: [
      { work: "Prequel Novel", note: "Undergoes tactical conditioning, endurance martial arts, and builds prototype muscle cars." },
      { work: "The Batman (2022)", note: "Year Two vigilante solves Halloween serial murders and leads stadium flood rescues." },
      { work: "The Penguin (2024)", note: "Does not appear in person; the Bat-Signal illuminates the skyline in the finale." },
      { work: "The Batman: Part II", note: "Robert Pattinson returns as the sequel explores deeper psychological fractures." },
    ],
  },
  alfred: {
    name: "Alfred Pennyworth",
    sub: "Loyal Butler & Mentor",
    actor: "Andy Serkis",
    sections: [
      {
        heading: "Guardian & Technical Architect",
        body: "A former British intelligence operative, Alfred raised Bruce following the murders of Thomas and Martha Wayne. He trains Bruce in hand-to-hand combat and manages encrypted comms from the subterranean Batcave beneath the abandoned private railway station.",
      },
      {
        heading: "Surviving the Letter Bomb & Deep Bond",
        body: "Alfred decoded the Riddler's cyphers and narrowly survived a targeted letter-bomb intended for Bruce. While hospital-bound, he confessed the painful truth regarding Thomas Wayne, Carmine Falcone, and the dead reporter, reinforcing their profound father-son bond.",
      },
      {
        heading: "Field Support in the Cold",
        body: "Andy Serkis returns for Part II. Winter set leaks capture Alfred rushing across snow-covered bridge roadways to administer emergency chest compressions on an incapacitated Bruce, maintaining his vital role as Bruce's moral compass.",
      },
    ],
    appearances: [
      { work: "Prequel Novel", note: "Supervises Bruce's studies and oversees early vehicle testing." },
      { work: "The Batman (2022)", note: "Decodes Riddler ciphers and survives the explosive letter bomb at Wayne Tower." },
      { work: "The Batman: Part II", note: "Andy Serkis returns; seen on set performing emergency CPR in Glasgow snow." },
    ],
  },
  dory: {
    name: "Dory",
    sub: "Wayne Tower Housekeeper",
    actor: "Sandra Dickinson",
    sections: [
      {
        heading: "Loyal Guardian of Wayne Tower",
        body: "Portrayed by Sandra Dickinson, Dory is one of the rare trusted staff members with direct access to Bruce Wayne in his penthouse retreat at Wayne Tower. Working quietly alongside Alfred Pennyworth, she attends to Bruce's solitary domestic life, representing the final vestige of familial warmth within the reclusive Wayne household.",
      },
      {
        heading: "The Exploding Package & Classic Homage",
        body: "When the Riddler mails an explosive parcel addressed to Bruce Wayne, Dory signs for it and hands it to Alfred. As Bruce frantically telephones to warn the tower, Dory answers in tears to reveal the explosion has already occurred. The character is widely celebrated as director Matt Reeves's modern homage to Aunt Harriet from the 1966 Batman television series.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Wayne Tower housekeeper; handles mail deliveries and answers Bruce's frantic warning call after the bombing." },
    ],
  },
  bella: {
    name: "Bella Reál",
    sub: "Mayor-Elect of Gotham",
    actor: "Jayme Lawson",
    sections: [
      {
        heading: "The Reform Mandate",
        body: "A young, idealistic grassroots leader who challenged Mayor Don Mitchell Jr. on anti-corruption and social inequality. She survived targeted gunfire during the Gotham Square Garden flood rally, earning widespread public respect.",
      },
      {
        heading: "Governing a Submerged City",
        body: "Following the seawall disaster, Mayor Reál leads emergency reclamation and relief efforts. In Part II, she must navigate rising gang warfare and police militarization.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Runs on an anti-corruption reform platform, survives rally assassination attempt." },
      { work: "The Penguin (2024)", note: "Appears in televised press conferences directing FEMA disaster relief." },
      { work: "The Batman: Part II", note: "Jayme Lawson confirmed returning as Gotham's chief executive during reconstruction." },
    ],
  },
  gordon: {
    name: "Jim Gordon",
    sub: "GCPD Lieutenant",
    actor: "Jeffrey Wright",
    sections: [
      {
        heading: "The Honest Cop in a Rotting Force",
        body: "One of the few incorruptible detectives in the department, Gordon maintains a clandestine alliance with Batman, using the rooftop Bat-Signal to summon the vigilante to crime scenes.",
      },
      {
        heading: "Breaking the Falcone Machine",
        body: "Gordon arrested dirty cops, unmasked District Attorney Gil Colson's blackmail, and helped detain Carmine Falcone. In the aftermath of the seawall bombing, he spearheads GCPD triage operations.",
      },
      {
        heading: "Facing Winter Unrest",
        body: "Jeffrey Wright confirmed returning in Part II. On set outside London's St Paul's Cathedral, Gordon stands between raging demonstrators and City Hall figures amid escalating public fury.",
      },
    ],
    appearances: [
      { work: "Prequel Novel", note: "Investigates low-level precinct graft and notices shadows on the streets." },
      { work: "The Batman (2022)", note: "Partners with Batman on the Riddler murders and arrests Carmine Falcone." },
      { work: "The Batman: Part II", note: "Jeffrey Wright returns; spotted escorting Bruce Wayne through protest crowds." },
    ],
  },
  martinez: {
    name: "Officer Martinez",
    sub: "GCPD Patrol Officer",
    actor: "Gil Perez-Abraham",
    sections: [
      {
        heading: "Precinct Loyalty & Vigilante Skepticism",
        body: "Initially hostile toward Batman's presence in GCPD headquarters, Martinez embodies the grounded street-level rank-and-file officers caught in Gotham's moral crossfire.",
      },
      {
        heading: "Crucial Clue & Stadium Defense",
        body: "Martinez helped Batman identify the carpet tucker used in Mayor Mitchell's murder and fought alongside Gordon during the arena flood, becoming a trusted precinct ally.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Identifies murder weapon; assists Gordon during the flood evacuation." },
      { work: "The Batman: Part II", note: "Gil Perez-Abraham confirmed returning to Gordon's precinct ranks." },
    ],
  },
  savage: {
    name: "Pete Savage",
    sub: "Former GCPD Police Commissioner",
    actor: "Alex Ferns",
    sections: [
      {
        heading: "Corrupt GCPD Top Commander",
        body: "Portrayed by Alex Ferns, Pete Savage served as Commissioner of the Gotham City Police Department. While presenting a tough public stance on law enforcement before news cameras and furiously reprimanding Lieutenant Gordon for bringing a masked vigilante to the Mayor's crime scene, Savage was secretly on Carmine Falcone's dirty payroll.",
      },
      {
        heading: "Rat Cage Execution & Exposed Corruption",
        body: "Targeted as the second corrupt official in the Riddler's 'No More Lies' purge, Savage was abducted outside a gym. The Riddler strapped a cage containing starving sewer rats onto his head, brutally executing him and broadcasting the torture alongside confidential records proving Savage received substantial payouts from Falcone's illicit drops-drug ring.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Police Commissioner killed by the Riddler with a rat cage trap after his mob payoffs are exposed." },
    ],
  },
  bock: {
    name: "Chief Mackenzie Bock",
    sub: "GCPD Major Crimes Unit Chief",
    actor: "Con O'Neill",
    sections: [
      {
        heading: "MCU Commander & Strict Disciplinarian",
        body: "Portrayed by Con O'Neill, Mackenzie Bock is the Chief of the GCPD Major Crimes Unit (MCU). A seasoned bureaucratic commander committed to strict police regulations, Bock strongly distrusts vigilantes and clashes with Gordon over his unsanctioned partnership with the Batman.",
      },
      {
        heading: "Precinct Stand-Off & Succession",
        body: "Following Commissioner Savage's execution, Bock stepped forward to lead major homicide investigations and citywide tactical cordons. When Batman was brought unconscious to GCPD headquarters after Colson's explosion, Bock led armed detectives and SWAT officers in demanding his unmasking, forcing Gordon to stage a punch-up allowing Batman to escape across the rooftops. He reprised his role in The Penguin.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "MCU Chief who confronts Gordon and Batman at crime scenes and commands the GCPD manhunt." },
      { work: "The Penguin (2024)", note: "GCPD Chief managing precinct emergency responses and gang crackdowns during the post-flood aftermath." },
    ],
  },
  mitchell: {
    name: "Don Mitchell Jr.",
    sub: "Former Mayor of Gotham",
    actor: "Rupert Penry-Jones",
    sections: [
      {
        heading: "The First Victim",
        body: "Three-term mayor of Gotham whose public law-and-order rhetoric concealed deep ties to Carmine Falcone's illicit underworld syndicate.",
      },
      {
        heading: "Grisly Halloween Execution",
        body: "Bludgeoned to death by the Riddler in his private study on Halloween night, kicking off the serial killings that exposed citywide municipal kickbacks.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Murdered on Halloween; his funeral becomes the site of the car-bomb attack." },
    ],
  },
  "mitchell-son": {
    name: "Don Mitchell Jr.'s Son",
    sub: "Traumatized Mayoral Orphan",
    actor: "Archie Barnes",
    sections: [
      {
        heading: "The Orphan of Halloween",
        body: "Portrayed by Archie Barnes, he is the young son of murdered Mayor Don Mitchell Jr. Returning home in a red costume on Halloween night, he discovers his father's gruesome murder, becoming the first civilian victim of the Riddler's political purge. At the crime scene, his silent eye contact with Bruce Wayne powerfully stirs Bruce's own childhood trauma in Crime Alley.",
      },
      {
        heading: "Funeral Rescue & Beacon of Hope",
        body: "During the Mayor's memorial service at Gotham City Hall, District Attorney Colson's collar-bombed SUV violently crashes through the chapel doors. Bruce leaps across pews to shield the boy with his own body, narrowly saving his life. Later at the flooded Gotham Square Garden, the boy is among those trapped beneath fallen scaffolding; when Batman extends a hand, the young boy grasps it, symbolizing the hero's transformative pivot from Vengeance to Hope.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Discovers father's murder on Halloween; saved by Bruce at the memorial service and flood evacuation." },
    ],
  },
  colson: {
    name: "Gil Colson",
    sub: "Former District Attorney",
    actor: "Peter Sarsgaard",
    sections: [
      {
        heading: "The Complicit Prosecutor",
        body: "Gotham's top law enforcement official who suppressed indictments and looked the other way while Falcone laundered drug money through the Renewal Trust.",
      },
      {
        heading: "Execution at the Funeral",
        body: "Kidnapped and fitted with a collar bomb, Colson crashed Mayor Mitchell's memorial service. Refusing to name Falcone's police informant on camera to protect his family, he was killed when the explosive collar detonated.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Abducted by the Riddler and detonated at the City Hall funeral service." },
    ],
  },
  kenzie: {
    name: "Detective William Kenzie",
    sub: "Corrupt GCPD Detective",
    actor: "Peter McDonald",
    sections: [
      {
        heading: "Falcone's Inside Operative",
        body: "A veteran GCPD detective operating as Carmine Falcone's high-level precinct mole, Kenzie fed crime syndicate bosses confidential investigation logs while drawing dirty payout kickbacks from the drops-drug pipeline.",
      },
      {
        heading: "Abduction of Annika & Trunk Interrogation",
        body: "Tasked with tracking down Annika after she overheard Falcone's rat informant secret, Kenzie was later captured by Selina and brought to the Bat-Signal. When Batman and Gordon arrived, the message on the phone he had taken revealed Annika's murder and Falcone's involvement.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Mob mole in GCPD; participates in Annika's capture and gets locked in a car trunk." },
    ],
  },
  alberto: {
    name: "Alberto Falcone",
    sub: "Falcone Family Heir",
    actor: "Michael Zegen",
    sections: [
      {
        heading: "The Heir Apparent & Brief Succession",
        body: "Alberto Falcone was the only son and chosen successor of crime lord Carmine Falcone, having studied at Oxford. Following his father's assassination by the Riddler, Alberto stepped in to head the Falcone syndicate, planning to introduce the new designer drug 'Bliss' to solidify his reign.",
      },
      {
        heading: "Gunfire in the Vault & Underworld Shockwaves",
        body: "In the premiere of The Penguin, an erratic, drug-fueled Alberto met with Oz Cobb inside the Iceberg Lounge vault. When Alberto mocked Oz's aspirations of becoming a beloved street boss, Oz impulsively shot him dead. Alberto's murder triggered an immediate power vacuum within the Falcone family, igniting Sofia's relentless investigation and plunging Gotham's underworld into all-out war.",
      },
    ],
    appearances: [
      { work: "The Penguin (HBO)", note: "Briefly assumes control of the family before being impulsively shot by Oz in the Iceberg Lounge vault." },
    ],
  },
  carmine: {
    name: "Carmine Falcone",
    sub: "Former Crime Patriarch ('The Roman')",
    actor: "John Turturro / Mark Strong",
    sections: [
      {
        heading: "The Puppet Master of Gotham",
        body: "Reigning supreme over Gotham for three decades, Falcone wielded the billion-dollar Renewal fund to control judges, commissioners, and politicians, ruling from his luxury penthouse.",
      },
      {
        heading: "Assassination by the Riddler",
        body: "Exposed by Batman and Gordon as the confidential informant who betrayed Sal Maroni, Falcone was gunned down by Edward Nashton through a sniper rifle outside the Iceberg Lounge.",
      },
    ],
    appearances: [
      { work: "Prequel Novel", note: "Brokers backdoor pacts with Thomas Wayne." },
      { work: "Riddler: Year One", note: "Employs forensic accountants to manipulate Renewal slush funds." },
      { work: "The Batman (2022)", note: "Unmasked as Gotham's real ruler; shot dead outside 44 Below." },
      { work: "The Penguin (2024)", note: "Appears in flashback sequences portrayed by Mark Strong." },
    ],
  },
  selina: {
    name: "Selina Kyle",
    sub: "Catwoman",
    actor: "Zoë Kravitz",
    sections: [
      {
        heading: "Feline Burglar with a Personal Vendetta",
        body: "A cat burglar operating inside 44 Below, Selina infiltrates mob circles to rescue her roommate Annika and uncover the truth of her estranged biological father, Carmine Falcone.",
      },
      {
        heading: "Alliance with the Bat",
        body: "Forming a passionate yet wary partnership with Batman, Selina saved his life during the arena shootouts and avenged Annika before departing Gotham on her motorcycle.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Waitress and cat burglar at 44 Below; partners with Batman before departing for Blüdhaven." },
      { work: "The Penguin", note: "Does not appear on screen; sends a letter to Sofia in Arkham at series end." },
      { work: "The Batman: Part II", note: "Key partner from the first film; departed for Blüdhaven at the conclusion of Part I." },
    ],
  },
  annika: {
    name: "Annika Kosolov",
    sub: "Selina's Close Confidante",
    actor: "Hana Hrzic",
    sections: [
      {
        heading: "The Innocent Witness at 44 Below",
        body: "An Estonian immigrant and waitress at the subterranean club 44 Below, Annika was Selina Kyle's intimate roommate and confidante. While accompanying Mayor Don Mitchell Jr., she inadvertently learned that Carmine Falcone was the GCPD's secret informant ('the rat') who betrayed Salvatore Maroni.",
      },
      {
        heading: "Trunk Discovery & Catalyst for Vengeance",
        body: "Silenced and strangled by Falcone, her body was hidden in the trunk of a car at the docks. Discovered by Batman and Selina during the drug bust investigation, Annika's brutal murder shattered Selina's remaining ties to Gotham, pushing her to draw a gun on her biological father.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Waitress at 44 Below; abducted and murdered by Falcone after discovering the informant's identity." },
    ],
  },
  sofia: {
    name: "Sofia Falcone",
    sub: "Falcone Heiress ('The Hangman')",
    actor: "Cristin Milioti",
    sections: [
      {
        heading: "The Scapegoat of Arkham",
        body: "Falsely framed by her father Carmine for the murders of young women, Sofia was locked in Arkham State Hospital for a decade, subjected to horrific electroshock torture.",
      },
      {
        heading: "The Rise of the Gigante Syndicate",
        body: "Released after Carmine's death, Sofia wiped out her treacherous male relatives with gas, rebranded the family under her mother's name Gigante, and engaged Oz Cobb in a bloody war for Crown Point.",
      },
      {
        heading: "Return to the Asylum",
        body: "Betrayed by Oz, Sofia is remanded back to Arkham State Hospital, where she receives an intriguing letter from her half-sister, Selina Kyle.",
      },
    ],
    appearances: [
      { work: "The Penguin (2024)", note: "Primary protagonist-antagonist battling Oz Cobb across eight episodes." },
    ],
  },
  twins: {
    name: "The Twins (Iceberg Bouncers)",
    sub: "Lounge Door Enforcers",
    actor: "Charlie & Max Carver",
    sections: [
      {
        heading: "Gatekeepers of the Underworld",
        body: "Portrayed by real-life twin brothers Charlie and Max Carver, the imposing duo guard both the main entrance of the Iceberg Lounge and the inner VIP sanctuary '44 Below', filtering out unauthorized intruders on behalf of Falcone and the Penguin.",
      },
      {
        heading: "Checkpoints & Close-Quarters Brawls",
        body: "The Twins serve as physical gatekeepers during Batman's direct incursions into the Iceberg Lounge: first when the Dark Knight punches through the rainy front door to interrogate Oz, and later when Gordon and Batman storm the building to drag Falcone out into the light.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Stand guard at the Iceberg Lounge and 44 Below; engage Batman in multiple hallway brawls." },
    ],
  },
  oz: {
    name: "Oz Cobb",
    sub: "The Penguin / Crime Boss",
    actor: "Colin Farrell",
    sections: [
      {
        heading: "Ambitious Capo",
        body: "Under Carmine Falcone, Oz ran the Iceberg Lounge and the 44 Below VIP club while harboring grand designs to seize total control of Gotham's underworld.",
      },
      {
        heading: "The Bloody Ascent",
        body: "Following the seawall disaster, Oz outmaneuvered the Maronis and defeated Sofia Falcone, ruthlessly eliminating anyone who showed weakness.",
      },
      {
        heading: "Gotham's New Kingpin",
        body: "Now operating from a luxury Midtown penthouse with City Hall connections, Oz looks out over the Gotham skyline as the Bat-Signal lights the winter clouds.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Interrogated about 'el rata alada' and chased along the freeway." },
      { work: "The Penguin (2024)", note: "Stars in eight-episode saga ascending to the pinnacle of Gotham crime." },
      { work: "The Batman: Part II", note: "Colin Farrell confirmed returning; story picks up weeks after his triumph." },
    ],
  },
  victor: {
    name: "Victor Aguilar",
    sub: "Former Henchman & Confidant",
    actor: "Rhenzy Feliz",
    sections: [
      {
        heading: "From Flood Survivor to Mob Enforcer",
        body: "Orphaned when the seawall exploded in Crown Point, teenage Victor was caught trying to steal the rims off Oz's plum-colored Maserati and recruited as Oz's loyal driver.",
      },
      {
        heading: "Tragic Devotion",
        body: "Victor proved his loyalty in the drug labs and gunfights of the gang war, becoming like a son to Oz. However, fearing that love would leave him vulnerable, Oz brutally strangled Victor in the series finale.",
      },
    ],
    appearances: [
      { work: "The Penguin (2024)", note: "Oz Cobb's close companion and protégé across the eight-episode run." },
    ],
  },
  maroni: {
    name: "Salvatore Maroni",
    sub: "Maroni Family Boss",
    actor: "Clancy Brown",
    sections: [
      {
        heading: "Former Kingpin & The Historic Drug Bust",
        body: "Salvatore Maroni was once Carmine Falcone's primary rival atop Gotham's criminal hierarchy. Decades prior, Carmine secretly acted as an informant ('the Rat') to orchestrate the biggest narcotics bust in Gotham history, landing Maroni in Blackgate Penitentiary while the Falcone family absorbed his empire.",
      },
      {
        heading: "Prison Alliance & The Final Duel",
        body: "In The Penguin, an incarcerated Maroni orchestrates surviving syndicate loyalists from Blackgate. He forms an alliance with Sofia Falcone to crush Oz Cobb. After Oz brutally murders Maroni's wife Nadia and son Taj, Maroni escapes custody to hunt Oz down, suffering a fatal heart attack during their brutal hand-to-hand brawl.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Referenced as the rival boss brought down in Gotham's landmark drug bust orchestrated by the Rat." },
      { work: "The Penguin (HBO)", note: "Directs his syndicate from Blackgate and wages war against Oz following the murder of his family." },
    ],
  },
  edward: {
    name: "Edward Nashton",
    sub: "The Riddler",
    actor: "Paul Dano",
    sections: [
      {
        heading: "The Vengeful Forensic Accountant",
        body: "Raised in squalor at the forgotten Gotham Orphanage while the Wayne billions were stolen by Falcone, Nashton weaponized forensic accounting to map the city's corruption.",
      },
      {
        heading: "The Terror Campaign",
        body: "Assassinated Mayor Mitchell, DA Colson, and Commissioner Savage before detonating seven bomb-laden vans along the seawall, submerging the city.",
      },
      {
        heading: "Cellmate in Arkham",
        body: "Incarcerated at Arkham State Hospital, he broke down upon realizing Batman did not share his vision, before finding companionship with the mysterious inmate in the adjoining cell.",
      },
    ],
    appearances: [
      { work: "Prequel Novel", note: "Childhood trauma and origins of resentment at the orphanage." },
      { work: "Riddler: Year One", note: "Comic miniseries written by Paul Dano chronicling his forensic audits and descent into violence." },
      { work: "The Batman (2022)", note: "Primary antagonist orchestrating the puzzle murders and harbor bombings." },
      { work: "The Batman: Part II", note: "Primary antagonist of the first film; currently incarcerated at Arkham." },
    ],
  },
  joker: {
    name: "The Joker",
    sub: "Mysterious Arkham Inmate",
    actor: "Barry Keoghan",
    sections: [
      {
        heading: "The Inmate Next Door",
        body: "An unidentified psychopath suffering from a congenital facial deformity that locks his visage in a permanent grotesque grin, locked deep inside Arkham's high-security wing.",
      },
      {
        heading: "Deleted Interrogation & Riddler Alliance",
        body: "In a released deleted scene, Batman consulted him in Year One to profile the Riddler. In the theatrical cut, he befriends a weeping Nashton, declaring that Gotham loves a comeback story.",
      },
    ],
    appearances: [
      { work: "The Batman (2022)", note: "Appears in cellblock 44 whispering to Edward Nashton; extended Arkham scene released online." },
      { work: "The Batman: Part II", note: "Arkham inmate; appeared in a cameo at the conclusion of Part I." },
    ],
  },
};

export const RELATION_LABELS_EN: Record<string, string> = {
  "韦恩家族": "Wayne Family",
  "市政与警方 (GCPD)": "City Administration & GCPD",
  "法尔科内家族": "Falcone Crime Family",
  "地下黑道": "The Underworld",
  "阿卡姆疯人院": "Arkham State Hospital",
  "父子": "Father & Son",
  "母子": "Mother & Son",
  "夫妻": "Husband & Wife",
  "封口交易": "Silencing Deal",
  "抚养与导师": "Guardian & Mentor",
  "正义盟友": "Justice Allies",
  "警局同僚": "Precinct Colleagues",
  "线索互信": "Crucial Clue & Mutual Trust",
  "警队内鬼": "Precinct Mole",
  "黑金买通": "Bribed & Controlled",
  "制服后备箱": "Subdued in Car Boot",
  "市政合作": "Municipal Cooperation",
  "洪灾救援": "Flood Evacuation & Rescue",
  "复杂情感 / 前搭档": "Complex Ties & Former Partners",
  "密友与室友": "Close Friends & Roommates",
  "杀人灭口": "Silenced & Murdered",
  "贴身守卫": "Personal Enforcers",
  "入口肉搏": "Vestibule Brawl",
  "门禁控制": "Club Gatekeeping",
  "首桩暗杀": "First Assassination",
  "项圈炸弹处决": "Collar-Bomb Execution",
  "黑金贿赂控制": "Dirty Payouts & Control",
  "父女血缘": "Father & Daughter",
  "同父异母姐妹": "Half-Sisters",
  "狱中信件联络": "Prison Correspondence",
  "旧部反噬": "Former Enforcer Rebellion",
  "夺权死敌": "Mortal Turf Rivals",
  "灭口清除": "Ruthless Sacrificial Murder",
  "潜在冲突对立": "Simmering Cold Conflict",
  "互为宿敌": "Archnemeses",
  "狙击暗杀": "Sniper Assassination",
  "邻格囚徒": "Neighboring Cellmates",
  "照料起居": "Household Care",
  "协同主管": "Household Colleagues",
  "市长父子": "Mayoral Lineage",
  "创伤投射 / 舍身相救": "Trauma Mirror & Rescue",
  "葬礼惊魂": "Funeral Terror",
  "斥责义警": "Reprimand & Institutional Rift",
  "毒品分红": "Drops Drug Payoffs",
  "老鼠笼处决": "Rat Cage Execution",
  "警监同僚": "MCU Precinct Commander",
  "总部围捕": "Precinct Ambush & Hunt",
  "直接下属": "Direct Superior & Succession",
  "教父与继承人": "Godfather & Heir",
  "法尔科内兄妹": "Falcone Siblings",
  "冲动枪杀": "Impulsive Murder",
  "出卖告密": "Secret Informant Betrayal",
  "生死宿敌": "Mortal Blood Feud",
  "反企鹅同盟": "Anti-Oz Alliance",
  // Legacy aliases
  "委托杀人": "Commissioned Mob Hit",
  "隐瞒精神病史": "Covered Up Psychiatric History",
  "收留与监护": "Guardian & Confidant",
  "战术与后勤": "Tactical & Logistics",
  "政治同盟": "Political Reform Allies",
  "暗号传唤": "Summoned via Bat-Signal",
  "互信盟友": "Trusted Precinct Allies",
  "嫌隙与怀疑": "Initial Friction & Suspicion",
  "刺杀目标": "First Assassination Target",
  "恐吓黑金": "Blackmailed Slush Funds",
  "洗钱与勒索": "Money Laundering & Control",
  "秘密父女": "Secret Estranged Father",
  "暗室眼线": "Club Infiltrator & Informant",
  "挚友密谋": "Roommates & Confidantes",
  "下令灭口": "Ordered Strangled & Trunked",
  "兄妹对立": "Rival Siblings",
  "冷酷清算": "Ruthless Purge of the Family",
  "黑道洗牌": "Underworld Turf War",
  "生死博弈": "Betrayal & Asylum Return",
  "收留与利用": "Mentored & Exploited",
  "冷血灭口": "Ruthless Sacrificial Murder",
  "知音挑衅": "Ciphered Provocation",
  "破案与抓捕": "Hunted Down & Apprehended",
  "牢房共鸣": "Asylum Cellblock Kinship",
};

export const RELATION_DESCS_EN: Record<string, string> = {
  "夫妻": "High-society alliance between Gotham's Wayne and Arkham dynasties, tragically murdered in the alley outside the Monarch Theater circa 2002.",
  "父子": "Inheriting the Wayne family legacy and subterranean workshop, Bruce bears the unresolved shadow of Thomas's past moral compromise.",
  "母子": "Haunted by Martha's tragic family trauma and hidden Arkham lineage, driving Bruce's solitary psychological crusade.",
  "封口交易": "Thomas Wayne turned to Falcone to intimidate investigative journalist Edward Elliot, unwittingly triggering Elliot's murder.",
  "抚养与导师": "Bruce's sole guardian, mentor, and intelligence anchor who survived the parcel bombing and disclosed the truth about the Waynes.",
  "正义盟友": "The only incorruptible GCPD officer who summons Batman via the Bat-Signal to crack serial homicides and challenge systemic graft.",
  "警局同僚": "Principled frontline patrol officer who assists Gordon and Batman in evidence recovery and perimeter containment.",
  "线索互信": "From initial precinct friction to identifying the carpet tucker weapon and defending flood victims together, forging battlefield trust.",
  "警队内鬼": "A veteran detective secretly reporting to Falcone, embodying the deep institutional corruption rotting the GCPD.",
  "黑金买通": "Falcone's paid informant and enforcer inside the precinct, bribed with drops-drug money to suppress warrants and bury evidence.",
  "制服后备箱": "Involved in Annika's abduction, Kenzie was captured by Selina and brought to the Bat-Signal, where the message on his phone exposed Falcone's involvement in her murder.",
  "市政合作": "Newly elected Mayor Bella Reál relies on Jim Gordon to spearhead police reform and rebuild municipal order after the seawall breach.",
  "洪灾救援": "When Riddler loyalists sniped at the Gotham Square Garden rally, Batman severed the high-voltage cable and carried stranded citizens to safety.",
  "复杂情感 / 前搭档": "Allies brought together during the 44 Below and Falcone probes who developed an intimate bond before Selina departed for Blüdhaven.",
  "密友与室友": "Selina's beloved roommate and confidante whose murder after learning Falcone's informant secret drove Selina to exact lethal vengeance.",
  "杀人灭口": "Learning that Annika overheard his secret betrayal of Maroni, Carmine Falcone personally strangled her and dumped her in a trunk.",
  "贴身守卫": "Personal enforcers stationed at the entrance of 44 Below and Carmine's loft, enforcing strict access and armed pat-downs.",
  "入口肉搏": "Batman twice forced his way through Iceberg Lounge checkpoints, engaging the Twins in bone-crunching close-quarters brawls.",
  "门禁控制": "Guarding the ground vestibule and screening VIP patrons for Oz Cobb, forming the core security perimeter of the Iceberg Lounge.",
  "首桩暗杀": "Mayor Mitchell was bludgeoned to death in his study on Halloween night, exposing municipal kickbacks and inaugurating Riddler's crusade.",
  "项圈炸弹处决": "Kidnapped and fitted with a collar bomb, District Attorney Colson was detonated live when he refused to name Falcone on camera.",
  "黑金贿赂控制": "Falcone controlled municipal funds, judges, and prosecutors for decades through the corrupt billion dollar Renewal Trust.",
  "父女血缘": "Selina Kyle is Falcone's estranged illegitimate daughter, driven by vengeance for her mother Maria's abandonment and murder.",
  "同父异母姐妹": "Half-sisters through Carmine Falcone, their brief encounter at the cemetery marked by intense psychological tension.",
  "狱中信件联络": "While locked away in Arkham, Sofia received letters from Selina; upon release, their shared bloodline remains an explosive wildcard.",
  "旧部反噬": "Serving as Falcone's longtime lieutenant and club manager, Oz seized the power vacuum immediately following Falcone's death.",
  "夺权死敌": "After Carmine's death, Sofia and Oz waged a bloody war across Gotham's underworld for ultimate control of the drug trade.",
  "灭口清除": "After defeating Sofia and consolidating power, Oz ruthlessly strangled his young protégé Victor to eliminate any emotional vulnerability.",
  "潜在冲突对立": "Reigning from the diamond district penthouse, Oz's subterranean empire is on a direct collision course with Batman in the sequel.",
  "互为宿敌": "The Riddler used Batman as a tool for his anti-corruption crusade, only for Batman to reject vengeance and embrace hope.",
  "狙击暗杀": "Edward Nashton sniper-assassinated Carmine Falcone from an apartment across from the Iceberg Lounge as he stepped into the light.",
  "邻格囚徒": "Locked in neighboring cells in Arkham's high-security ward, whispering cryptic words about Gotham's love for a comeback story.",
  "照料起居": "Managing Bruce's domestic needs and correspondence at Wayne Tower, she witnessed the reclusive master's trauma while sorting incoming riddle missives.",
  "协同主管": "Partnered with Alfred to maintain Wayne Manor's lineage and tower logistics; narrowly avoided death alongside him during the parcel bombing.",
  "市长父子": "Mayor Don Mitchell Jr.'s only son, left orphaned on Halloween night following the Riddler's initial assassination.",
  "创伤投射 / 舍身相救": "Bruce recognized his own childhood loss in the boy's eyes, diving across chapel pews to shield him from a speeding car and later pulling him from stadium floodwaters.",
  "葬礼惊魂": "Colson was coerced into driving a collar-bombed SUV straight through the memorial service chapel, nearly crushing the widowed mother and son beneath its tires.",
  "斥责义警": "Commissioner Savage furiously berated Gordon for permitting a masked vigilante to contaminate the Mayor's active crime scene, exposing their stark philosophical rift.",
  "毒品分红": "As GCPD Commissioner, Savage collected regular payoffs from Falcone's drops-narcotics syndicate in exchange for institutional protection.",
  "老鼠笼处决": "The Riddler's second high-profile victim, abducted outside the precinct and executed with a cage of starving rats, his mob corruption broadcast publicly.",
  "警监同僚": "Major Crimes Unit Chief Bock took over tactical command after Savage's death, questioning Gordon's vigilante ties while maintaining procedural discipline.",
  "总部围捕": "Cornered Batman inside GCPD headquarters following the church explosion, demanding his mask be removed before Gordon staged a punch to facilitate his rooftop escape.",
  "直接下属": "Reported directly to Commissioner Savage as MCU detective lead before assuming control of the high-profile homicide investigation upon Savage's murder.",
  "教父与继承人": "Carmine Falcone's only son and chosen successor, briefly assuming control of the family empire after his father's assassination.",
  "法尔科内兄妹": "Sofia's brother who frequently visited her during her decade in Arkham, serving as her sole emotional anchor within the family.",
  "冲动枪杀": "In The Penguin premiere, Alberto mocked Oz's ambitions in the lounge vault; Oz snapped and shot him dead, igniting an underworld power vacuum.",
  "出卖告密": "Carmine operated as GCPD's secret informant to take down Maroni, leading to his syndicate's collapse and his imprisonment at Blackgate.",
  "生死宿敌": "In The Penguin, the Maronis waged war against Oz; after Oz incinerated his wife and son, Maroni engaged him in a fatal fistfight.",
  "反企鹅同盟": "Upon release, Sofia visited Maroni at Blackgate to forge a vengeful coalition to stop Oz Cobb from seizing Gotham's underworld.",
};

export function getLocalizedPerson<
  T extends {
    id: string;
    name: string;
    sub: string;
    actor?: string;
    sections: { heading: string; body: string }[];
    appearances: { work: string; note: string; [key: string]: any }[];
  },
>(person: T, locale: Locale): T {
  if (locale === "zh") return person;
  const en = PEOPLE_EN[person.id];
  if (!en) return person;
  return {
    ...person,
    name: en.name,
    sub: en.sub,
    actor: en.actor ?? person.actor,
    sections: en.sections,
    appearances: person.appearances.map((a, i) => {
      const enApp = en.appearances[i];
      if (!enApp) return a;
      return {
        ...a,
        work: enApp.work,
        note: enApp.note,
      };
    }),
  };
}
