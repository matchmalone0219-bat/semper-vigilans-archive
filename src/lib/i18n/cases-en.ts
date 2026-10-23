export const CASES_INTRO_EN =
  "A forensic review of the five landmark homicides and terror strikes from the inaugural case, cataloging crime scene evidence, murder weapons, cryptographic recordings, and the seawall breach. Includes the two authenticated Bruce Wayne journal voiceovers heard at the film's opening and conclusion, plus an in-depth breakdown of the 5-minute deleted Arkham interrogation.";

export interface CaseFileEn {
  title: string;
  victim: string;
  victimRole: string;
  date: string;
  location: string;
  summary: string;
  method: string;
  revelation: string;
  evidences: Record<string, { name: string; type: string; desc: string }>;
}

export const CASE_FILES_EN: Record<string, CaseFileEn> = {
  "case-01-mitchell": {
    title: "Homicide of Mayor Don Mitchell Jr.",
    victim: "Don Mitchell Jr.",
    victimRole: "Mayor of Gotham City (Three-Term Incumbent)",
    date: "October 31st · Halloween",
    location: "Mayor's Private Residence, 2nd Floor Study",
    summary:
      "On Halloween night, while watching election coverage in his study, Mayor Mitchell was ambushed by the Riddler lurking within the residence. The assailant repeatedly struck his head with a blunt instrument and bound his face in industrial duct tape bearing 'NO MORE LIES'.",
    method: "Residential ambush · Blunt head trauma · Duct-taped face · Written message",
    revelation:
      "Directly exposed the collusion network between top municipal officials and Carmine Falcone's crime syndicate, pointing investigators toward the Iceberg Lounge laundering hub.",
    evidences: {
      "ev-01-card": {
        name: "First Riddle Card for the Batman",
        type: "Encrypted Document",
        desc: "Dark green envelope recovered from the scene, handwritten 'To the Batman'. Inside was a folded greeting card with an owl illustration reading 'From your secret friend. Who? Haven't a clue? Let's play a game, just me and you.' alongside cipher text revealed under UV light.",
      },
      "ev-01-knife": {
        name: "Carpet Tucker & Duct Tape",
        type: "Breach & Bludgeon Tool",
        desc: "Silver duct tape wrapped the victim's head. The chrome carpet tucker used in the attack was later recovered from the Riddler's apartment; Martinez recognized its flooring purpose, helping Batman discover the plan beneath the carpet.",
      },
      "ev-01-shears": {
        name: "Blood-Stained Poultry Shears (Embedded in Tire)",
        type: "Mutilation & Breach Tool",
        desc: "Heavy-duty stainless steel poultry shears used to sever Mayor Mitchell's right thumb while alive. Left embedded in the flat tire of the mayor's Aston Martin in the underground garage, coated in dried blood to guide investigators toward the USB drive inside the vehicle.",
      },
      "ev-01-thumb": {
        name: "Severed Right Thumb with Encrypted USB Flash Drive",
        type: "Digital Evidence",
        desc: "Recovered inside the mayor's garage vehicle. The victim's right thumb was surgically severed and attached to a USB flash drive via a metal ring (a literal 'thumb drive'). Decrypted files exposed surveillance photos of Mitchell leaving the Iceberg Lounge with Annika.",
      },
    },
  },
  "case-02-savage": {
    title: "Execution of Commissioner Pete Savage",
    victim: "Pete Savage",
    victimRole: "Gotham City Police Commissioner",
    date: "November 1st · Day After Halloween",
    location: "Abandoned Water Treatment Facility Sublevel",
    summary:
      "Commissioner Savage was tased and abducted outside GCPD headquarters. The perpetrator bound him in an execution rig inside a decommissioned water treatment facility, enclosing his head in a custom wire rat maze to inflict lethal trauma from starved rats. Accusatory placards were hung from the corpse.",
    method: "Taser ambush · Custom mechanical rodent rig · Blunt and gnawing trauma · Broadcast video confession",
    revelation:
      "Confirmed that GCPD's top command was compromised by Carmine Falcone, with high-ranking officers receiving illicit narcotic kickbacks for decades.",
    evidences: {
      "ev-02-cage": {
        name: "Dual-Chamber Rat Maze Headgear Mechanism",
        type: "Lethal Trap Instrument",
        desc: "Hand-welded wire mesh head cage equipped with clear plexiglass viewing panels and twin side conduits. One-way baffles and bait funnels forced starved rats toward the victim's face.",
      },
      "ev-02-card": {
        name: "Second Riddle Card: Mad Scientist",
        type: "Encrypted Document",
        desc: "Illustrated card recovered at the scene depicting a cartoon mad scientist captioned 'I'm MAD about you!'. Inside text reads: 'What does a commissioner do when he is caught? He squeals.', accompanied by cipher characters.",
      },
      "ev-02-rataalada": {
        name: "Spanish Pun Cipher Manuscript",
        type: "Cryptographic Analysis",
        desc: "Decrypted card manuscript solved by Batman and Gordon, exploiting the Spanish pun 'You are el' (URL) and 'Rata Alada' (winged rat), leading investigators to the dark-web portal rataalada.com and the identity of the informant.",
      },
      "ev-02-envelope": {
        name: "Morgue Forensic Purple \"To the Batman\" Envelope",
        type: "Evidence Packaging",
        desc: "Handcrafted purple envelope recovered beside the rat maze apparatus on the morgue examination table. Under ultraviolet illumination, the handwritten inscription 'To the Batman' is visible in bold black marker, containing the second riddle card and cipher puzzle.",
      },
    },
  },
  "case-03-colson": {
    title: "Bombing of District Attorney Gil Colson",
    victim: "Gil Colson",
    victimRole: "Gotham City District Attorney",
    date: "November 2nd · Mayor's Memorial Service",
    location: "Gotham City Hall Cathedral Memorial Hall",
    summary:
      "DA Gil Colson was incapacitated with sedatives in an underground parking garage. Fitted with an anti-tamper C4 collar bomb and his mouth taped shut, he was forced to drive an SUV into Mayor Mitchell's memorial service. The Riddler conducted a livestreamed interrogation via a phone on Colson's chest. When Colson refused the third answer out of fear for his family, the collar detonated.",
    method: "Chemical sedation · Vehicular breach into public congregation · C4 collar lock · Livestreamed remote execution",
    revelation:
      "Colson confessed before detonating that the District Attorney's office systematically suppressed grand jury indictments and money laundering investigations against the Gotham Renewal Fund.",
    evidences: {
      "ev-03-collar": {
        name: "C4 Explosive Collar Mechanism",
        type: "Explosive Device",
        desc: "Industrial steel locking collar rigged with military-grade C4 plastic explosives, a three-digit keypad, an active digital countdown LED, and an anti-tamper mercury tilt sensor.",
      },
      "ev-03-envelope": {
        name: "Chest-Taped 'To the Batman' Envelope",
        type: "Evidence Packaging",
        desc: "Yellow envelope taped horizontally across the victim's chest with industrial duct tape, handwritten 'TO THE BATMAN', enclosing an encrypted greeting card directing the live interrogation (Exhibit D).",
      },
      "ev-03-phone": {
        name: "Livestream iPhone & Two-Way Audio Feed",
        type: "Communications Evidence",
        desc: "Smartphone taped to the victim's chest with an active encrypted FaceTime feed broadcasting modulated audio of the Riddler demanding answers over speakerphone.",
      },
      "ev-03-matrix": {
        name: "\"Just a Phone Call Away\" Encrypted Greeting Card",
        type: "Encrypted Document",
        desc: "Handwritten folding greeting card recovered from the yellow envelope taped to Colson's chest. The cover bears a vintage illustration reading 'IN THESE TRYING TIMES... NEVER FORGET...', while the interior features a substitution cipher alongside underlined scrawl: '...I'm just a Phone Call Away / ANSWER.' Serving as an operational directive, the card instructed investigators to answer the chest-mounted phone, through which the Riddler delivered his three interrogation riddles verbally over live FaceTime.",
      },
    },
  },
  "case-04-annika": {
    title: "Abduction & Murder of Annika Kosolov",
    victim: "Annika Kosolov",
    victimRole: "Iceberg Lounge Hostess · Roommate to Selina Kyle",
    date: "November 4th",
    location: "Trunk of Abandoned Vehicle, Pier 40",
    summary:
      "Annika Kosolov was abducted from her shared apartment. Her body was later discovered concealed in the trunk of an abandoned vehicle at Pier 40. Autopsy confirmed death by manual strangulation. While accompanying Mayor Mitchell, Annika had learned that Carmine Falcone was the GCPD's secret informant ('the rat'), prompting Falcone to murder her personally.",
    method: "Residential breach & abduction · Manual strangulation · Vehicle trunk disposal",
    revelation:
      "Shattered Carmine Falcone's public veneer as a legitimate entrepreneur, proving he was the underworld informant behind the Maroni bust and provoking Selina Kyle's armed confrontation.",
    evidences: {
      "ev-04-portrait": {
        name: "Victim Identification File: Annika Kosolov",
        type: "Identification Record",
        desc: "Immigration and employment profile of Annika Kosolov, hostess in the 44 Below VIP lounge at the Iceberg Lounge and flatmate of Selina Kyle.",
      },
      "ev-04-lounge": {
        name: "44 Below VIP Lounge Covert Optical Footage",
        type: "Audiovisual Evidence",
        desc: "Undercover footage recorded via Selina's contact lens camera inside the basement 44 Below lounge, capturing corrupt civic officials and narcotics transactions.",
      },
      "ev-04-safe": {
        name: "Mayor's Drilled Safe & Seized Passport",
        type: "Physical Evidence",
        desc: "Photographic record of Mayor Mitchell's home safe breached by Selina with diamond drill tools, recovering Annika's illegally confiscated passport and escape funds.",
      },
      "ev-04-trunk": {
        name: "Pier 40 Vehicle Trunk Forensic Examination",
        type: "Disposal Scene",
        desc: "Forensic recovery of the victim's body from the trunk of a sedan at Pier 40. Bruising patterns across the larynx confirmed fatal manual asphyxiation.",
      },
    },
  },
  "case-05-flood": {
    title: "Gotham Seawall Bombing & Arena Siege",
    victim: "The Citizens of Gotham · Mayor-Elect Bella Reál (Wounded Survivor)",
    victimRole: "Public Safety & Municipal Infrastructure",
    date: "November 5th · Election Night",
    location: "Gotham Perimeter Seawalls / Gotham Square Garden Arena",
    summary:
      "Though confined in Arkham State Hospital, the Riddler orchestrated online acolytes via rataalada.com to detonate seven explosive-laden vans at critical structural stress points along the seawalls, inundating the metropolitan center. Snipers positioned on catwalks above Gotham Square Garden fired down into fleeing civilians and Mayor-Elect Bella Reál.",
    method: "Seven synchronized vehicular detonations · Seawall structural demolition · Citywide inundation · Catwalk sniper ambush",
    revelation:
      "Subjected Gotham to unprecedented metropolitan flooding and administrative collapse, dismantling the old mob-backed political order and shifting vigilante focus from retribution to mass civilian rescue.",
    evidences: {
      "ev-05-blueprint": {
        name: "Seawall Demolition Engineering Blueprint",
        type: "Engineering Document",
        desc: "Structural municipal seawall plan discovered beneath the floorboards in the Riddler's apartment, marking seven stress nodes and timed detonation coordinates.",
      },
      "ev-05-journal": {
        name: "The Riddler's Handwritten Journal · July 16th",
        type: "Handwritten Journal",
        desc: "The page for July 16th in the handwritten journal recovered from the Riddler's apartment: “Friday, July 16th -- My life has been a cruel riddle I could not solve, suffocating my mind, no escape. But then today, I saw it, a single word sitting on this ledger sitting on the desk beside me -- 'Renewal.' The empty promise they sold to me as a child in that orphanage. One look inside, and finally I understood. My whole life has been preparing me for this. The moment when I would learn the truth. When I could finally strike back and expose their lies... If you want people to understand, really understand, you can't just give them the answers. You have to confront them. Torture them with the horrifying questions, just like they tortured me. I know now what I must become.”",
      },
      "ev-05-hellcard": {
        name: "Letter-Bomb Card: \"See you in hell\"",
        type: "Encrypted Document",
        desc: "A black greeting card found with the C4 mail bomb addressed to Bruce Wayne, in an aluminium-coloured fire-resistant fabric envelope lettered 'For the Batman' in red. The cover shows only a pair of yellow eyes; inside, in scratchy white, 'See you in hell'. Alfred was badly hurt opening the package; at the hospital a detective hands it to Bruce: 'We found this, too.' Locked up in Arkham, the Riddler's first words to the Batman are 'I told you I'd see you in hell.'",
      },
      "ev-05-confession": {
        name: "Final Confession Folded Riddle Card",
        type: "Encrypted Document",
        desc: "Card discovered beside a sugar dispenser at the diner scene, inscribed with 'My Confession.' on the cover, detailing the mobilization manifesto for the seawall attack.",
      },
      "ev-05-mask": {
        name: "Cultist Combat Respirator & Sniper Rifle",
        type: "Paramilitary Ordnance",
        desc: "Tactical gear seized from acolytes atop the arena catwalks, including US winter combat gas masks, protective goggles, and scoped hunting rifles.",
      },
      "ev-05-flare": {
        name: "Severed High-Voltage Cable & Emergency Flare Remnants",
        type: "Rescue Forensic Evidence",
        desc: "Severed terminal of the downed 10,000-volt power cable cut by Batman to prevent mass electrocution, alongside spent red road flares used to lead survivors through the floodwaters.",
      },
    },
  },
};

export interface BruceJournalEn {
  title: string;
  day: string;
  context: string;
}

export const BRUCE_JOURNALS_EN: Record<string, BruceJournalEn> = {
  "journal-oct-31": {
    title: "Halloween Patrol · Shadows of Fear",
    day: "Thursday, October 31st",
    context:
      "The film's opening voiceover on the streets. Bruce observes Gotham's underworld on a rainy Halloween night, establishing the Bat-Signal as a warning and framing fear as his primary weapon.",
  },
  "journal-nov-01": {
    title: "Return to Tower · Pushing Myself",
    day: "Friday, November 1st · Dawn",
    context:
      "After investigating Mayor Mitchell's murder, Bruce returns to Wayne Tower and writes in 'The Gotham Project' notebook, confronting two years of rising crime rates and forcing himself to push forward.",
  },
  "journal-nov-06": {
    title: "Spark of Hope · Moving Beyond Vengeance",
    day: "Wednesday, November 6th (Post-Flood)",
    context:
      "The film's closing voiceover. After leading flood victims through the darkness, Bruce recognizes that vengeance won't change the past and resolves to become a symbol of hope and endurance.",
  },
}

export const ARKHAM_SCENE_EN = {
  title: "Arkham Hospital 5-Minute Deleted Interrogation Breakdown",
  titleEn: "The Deleted Arkham Interrogation Scene Breakdown",
  actors: "Robert Pattinson (Batman) × Barry Keoghan (Unseen Inmate / The Joker)",
  setting: "Arkham State Hospital High-Security Psychiatric Cell",
  overview:
    "Weeks after the theatrical premiere, Warner Bros. officially unlocked a 5-minute unreleased scene on the viral website rataalada.com. Taking place midway through the second act when the Riddler investigation stalled, Bruce visits Arkham State Hospital with forensic case files to solicit a psychological profile from an incarcerated inmate (Barry Keoghan).",
  points: [
    {
      heading: "I. Psychological Warfare & Character Mirroring",
      body: "The inmate offers no easy clues; instead, he dissects Batman's subconscious, suggesting that Bruce's anxiety stems from secretly agreeing with the Riddler's moral crusade against hypocritical leaders. This psychological probing cuts directly to Bruce's fear that vigilantism breeds escalation.",
    },
    {
      heading: "II. Hyper-Realistic Pathological Prosthetics",
      body: "Director Matt Reeves revealed that this universe's Joker did not fall into a chemical vat; rather, he suffers from a congenital skin and facial muscular condition. The prosthetic team crafted patchy scalp hair loss, extensive skin ulcerations, and a perpetual deformed grin from permanent nerve trauma.",
    },
    {
      heading: "III. Reeves' Editorial Decision",
      body: "Reeves explained that while Pattinson and Keoghan's chemistry was electric, placing the scene in Act Two disrupted the detective momentum focused on the Riddler and risked prematurely shifting audience attention away from the seawall conspiracy.",
    },
  ],
};
