import type {
  CommandmentNumbering,
  DecalogueTopic,
  EffectiveTraditionProfile,
  ExamenCategory,
  ExamenPresetId,
  ExamenQuestion,
  LiturgicalRiteId,
  SpiritualityId,
  TraditionProfile,
  VocationPackId,
} from "@/traditions/types";

const EASTERN_CATHOLIC_RITES: LiturgicalRiteId[] = [
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

interface DecalogueCommandmentSchema {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  topics: DecalogueTopic[];
}

const DECALOGUE_SCHEMAS: Record<CommandmentNumbering, DecalogueCommandmentSchema[]> = {
  augustinian: [
    {
      id: "cmd-aug-1",
      title: "First Commandment",
      shortTitle: "1st",
      description: "I am the Lord your God: you shall not have strange gods before me.",
      topics: ["worship_of_god", "idolatry_occult"],
    },
    {
      id: "cmd-aug-2",
      title: "Second Commandment",
      shortTitle: "2nd",
      description: "You shall not take the name of the Lord your God in vain.",
      topics: ["gods_name"],
    },
    {
      id: "cmd-aug-3",
      title: "Third Commandment",
      shortTitle: "3rd",
      description: "Remember to keep holy the Lord's Day.",
      topics: ["lords_day"],
    },
    {
      id: "cmd-aug-4",
      title: "Fourth Commandment",
      shortTitle: "4th",
      description: "Honor your father and your mother.",
      topics: ["parents_authority"],
    },
    {
      id: "cmd-aug-5",
      title: "Fifth Commandment",
      shortTitle: "5th",
      description: "You shall not kill.",
      topics: ["human_life"],
    },
    {
      id: "cmd-aug-6",
      title: "Sixth Commandment",
      shortTitle: "6th",
      description: "You shall not commit adultery.",
      topics: ["chastity_marriage"],
    },
    {
      id: "cmd-aug-7",
      title: "Seventh Commandment",
      shortTitle: "7th",
      description: "You shall not steal.",
      topics: ["property_justice"],
    },
    {
      id: "cmd-aug-8",
      title: "Eighth Commandment",
      shortTitle: "8th",
      description: "You shall not bear false witness against your neighbor.",
      topics: ["truth_reputation"],
    },
    {
      id: "cmd-aug-9",
      title: "Ninth Commandment",
      shortTitle: "9th",
      description: "You shall not covet your neighbor's spouse.",
      topics: ["coveting_purity"],
    },
    {
      id: "cmd-aug-10",
      title: "Tenth Commandment",
      shortTitle: "10th",
      description: "You shall not covet your neighbor's goods.",
      topics: ["coveting_goods"],
    },
  ],
  septuagint_philonic: [
    {
      id: "cmd-sep-1",
      title: "First Commandment",
      shortTitle: "1st",
      description: "I am the Lord your God; you shall have no other gods before me.",
      topics: ["worship_of_god"],
    },
    {
      id: "cmd-sep-2",
      title: "Second Commandment",
      shortTitle: "2nd",
      description: "You shall not make for yourself an idol or bow down to false powers.",
      topics: ["idolatry_occult"],
    },
    {
      id: "cmd-sep-3",
      title: "Third Commandment",
      shortTitle: "3rd",
      description: "You shall not take the name of the Lord your God in vain.",
      topics: ["gods_name"],
    },
    {
      id: "cmd-sep-4",
      title: "Fourth Commandment",
      shortTitle: "4th",
      description: "Remember the Sabbath day, to keep it holy.",
      topics: ["lords_day"],
    },
    {
      id: "cmd-sep-5",
      title: "Fifth Commandment",
      shortTitle: "5th",
      description: "Honor your father and your mother.",
      topics: ["parents_authority"],
    },
    {
      id: "cmd-sep-6",
      title: "Sixth Commandment",
      shortTitle: "6th",
      description: "You shall not murder.",
      topics: ["human_life"],
    },
    {
      id: "cmd-sep-7",
      title: "Seventh Commandment",
      shortTitle: "7th",
      description: "You shall not commit adultery.",
      topics: ["chastity_marriage"],
    },
    {
      id: "cmd-sep-8",
      title: "Eighth Commandment",
      shortTitle: "8th",
      description: "You shall not steal.",
      topics: ["property_justice"],
    },
    {
      id: "cmd-sep-9",
      title: "Ninth Commandment",
      shortTitle: "9th",
      description: "You shall not bear false witness against your neighbor.",
      topics: ["truth_reputation"],
    },
    {
      id: "cmd-sep-10",
      title: "Tenth Commandment",
      shortTitle: "10th",
      description: "You shall not covet your neighbor's spouse or anything that belongs to your neighbor.",
      topics: ["coveting_purity", "coveting_goods"],
    },
  ],
};

// ─── Shared Decalogue Question Bank (Dynamically Mapped to Either Numbering) ──

const DECALOGUE_QUESTIONS: ExamenQuestion[] = [
  // Topic: worship_of_god
  {
    id: "1-1",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I voluntarily denied or deliberately rejected God's existence?",
    confessionPhrase: "voluntarily denied or deliberately rejected God",
    matterGravity: "grave",
    phraseStyle: "state",
    cccRef: "CCC 2088–2089",
    pastoralNote:
      "Involuntary doubts, dry seasons, or honest intellectual questions are not mortal sins — faith can wrestle while seeking truth (CCC 2088–2089).",
    isQuick: true,
  },
  {
    id: "1-2",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I deliberately cultivated unbelief or neglected to seek truth when doubts arose?",
    confessionPhrase: "deliberately cultivated unbelief without seeking truth",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2088",
  },
  {
    id: "1-10",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I neglected daily prayer and my relationship with God through indifference or spiritual laziness?",
    confessionPhrase: "neglected daily prayer and the faith through indifference or spiritual laziness",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2094, 2744",
    isQuick: true,
  },
  {
    id: "1-11",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I despaired of God's mercy or presumed upon His forgiveness to keep sinning?",
    confessionPhrase: "despaired of God's mercy or presumed upon it",
    matterGravity: "grave",
    phraseStyle: "state",
    cccRef: "CCC 2091–2092",
    pastoralNote:
      "Discouragement or sadness is not the same as willful despair; God's mercy is always greater than our weakness.",
  },
  {
    id: "1-12",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I denied being Catholic out of shame or fear of others?",
    confessionPhrase: "denied being Catholic out of shame",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 1816, 2089",
    pastoralNote:
      "Deliberately denying Christ or the faith in serious circumstances is grave, though sudden fear or social awkwardness can lessen culpability (CCC 1816, 2089).",
  },
  {
    id: "1-13",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I joined groups or movements actively hostile to Christ or His Church?",
    confessionPhrase: "joined groups hostile to Christ or the Church",
    matterGravity: "grave",
    phraseStyle: "state",
    cccRef: "CCC 2089",
  },
  {
    id: "1-14",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I apostatized or formally repudiated the Christian faith?",
    confessionPhrase: "apostatized or formally rejected the faith",
    matterGravity: "grave",
    phraseStyle: "state",
    cccRef: "CCC 2089",
  },
  {
    id: "1-15",
    categoryId: "decalogue",
    topic: "worship_of_god",
    questionText: "Have I failed to grow in knowledge and love of God through Scripture and sound teaching?",
    confessionPhrase: "failed to grow in knowledge and love of God",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2087",
  },

  // Topic: idolatry_occult
  {
    id: "1-3",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I placed money, career, status, pleasure, or another person above God in my heart?",
    confessionPhrase: "placed money, career, pleasure, or another person above God",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2113",
    isQuick: true,
  },
  {
    id: "1-4",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I practiced superstition such as trusting horoscopes, lucky charms, or omens?",
    confessionPhrase: "practiced superstition such as following horoscopes, lucky charms, or omens",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2111",
  },
  {
    id: "1-5",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I consulted psychics, fortune tellers, tarot cards, or astrology?",
    confessionPhrase: "consulted psychics, fortune tellers, tarot cards, or astrology",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2116",
    pastoralNote:
      "Gravity depends on whether one seriously seeks hidden knowledge or spiritual power apart from God versus light curiosity (CCC 2116).",
  },
  {
    id: "1-6",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I participated in occult practices such as witchcraft, Wicca, or satanism?",
    confessionPhrase: "participated in occult practices",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2117",
  },
  {
    id: "1-7",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I used a Ouija board or engaged in séances or attempts to contact spirits?",
    confessionPhrase: "used a Ouija board or engaged in séances",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2116–2117",
  },
  {
    id: "1-8",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I worshipped false gods or idols?",
    confessionPhrase: "worshipped false gods or idols",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2112–2114",
  },
  {
    id: "1-9",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I treated created things as the ultimate source of my happiness instead of God?",
    confessionPhrase: "treated created things as my ultimate source of happiness instead of God",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2113",
  },
  {
    id: "1-16",
    categoryId: "decalogue",
    topic: "idolatry_occult",
    questionText: "Have I allowed compulsive screen use, scrolling, or entertainment to displace daily prayer, rest, or presence to my family?",
    confessionPhrase: "allowed compulsive screens or entertainment to displace prayer and family",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2113, 2725",
    isQuick: true,
  },

  // Topic: gods_name
  {
    id: "2-1",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I used God's name in vain, carelessly, or in anger?",
    confessionPhrase: "used God's name in vain",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2143–2146",
    isQuick: true,
  },
  {
    id: "2-2",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I used the holy name of Jesus Christ disrespectfully or as an exclamation?",
    confessionPhrase: "used the name of Jesus Christ disrespectfully",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2143",
  },
  {
    id: "2-3",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I spoken irreverently of the Virgin Mary or the saints?",
    confessionPhrase: "spoken irreverently of Mary or the saints",
    matterGravity: "light",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 2148",
  },
  {
    id: "2-4",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I blasphemed God, Christ, the Church, or sacred things?",
    confessionPhrase: "blasphemed God, the Church, or sacred things",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2148",
    isQuick: true,
  },
  {
    id: "2-5",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I taken a false oath invoking God's name?",
    confessionPhrase: "taken a false oath invoking God's name",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2152",
  },
  {
    id: "2-6",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I broken a solemn vow made to God?",
    confessionPhrase: "broken a solemn vow made to God",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2101–2102",
  },
  {
    id: "2-7",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I broken a promise made while invoking God's name?",
    confessionPhrase: "broken a promise made invoking God's name",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2150",
  },
  {
    id: "2-8",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I cursed others or wished evil upon them using God's name?",
    confessionPhrase: "cursed or wished evil upon others using God's name",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2148",
  },
  {
    id: "2-9",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I encouraged or participated in blasphemous speech or irreverent jokes?",
    confessionPhrase: "encouraged or participated in blasphemous speech or jokes",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2148",
  },
  {
    id: "2-10",
    categoryId: "decalogue",
    topic: "gods_name",
    questionText: "Have I mocked Scripture, liturgy, or sacred words?",
    confessionPhrase: "used sacred words mockingly or irreverently",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2148",
  },

  // Topic: lords_day
  {
    id: "3-1",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText:
      "Have I deliberately missed Mass (or the Divine Liturgy / Holy Qurbana) on Sunday or a Holy Day of Obligation without a serious reason?",
    confessionPhrase:
      "missed Mass or the Divine Liturgy on Sunday or a Holy Day of Obligation without serious reason",
    matterGravity: "grave",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 2180–2181; CIC Can. 1247; CCEO Can. 881",
    pastoralNote:
      "Illness, caring for infants or the sick, dangerous weather, or unavoidable duty excuse one from the Sunday obligation (CCC 2181).",
    isQuick: true,
  },
  {
    id: "3-2",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText:
      "Have I willfully missed a substantial part of Sunday or holy day Mass (or the Divine Liturgy) by arriving significantly late without serious reason?",
    confessionPhrase: "willfully missed a substantial part of Mass or the Divine Liturgy by arriving late",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 2180–2181",
    pastoralNote:
      "Unavoidable delays (traffic, caring for children, illness) are not sinful. Gravity applies only to deliberately missing a substantial portion of the liturgy (CCC 2180–2181).",
  },
  {
    id: "3-3",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText:
      "Have I willfully left Sunday or holy day Mass (or the Divine Liturgy) early, missing a substantial part without serious reason?",
    confessionPhrase: "willfully left Mass or the Divine Liturgy early without serious reason",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 2180–2181",
    pastoralNote:
      "Leaving early due to illness, emergency, or infant care is not sinful; deliberately leaving before Communion without serious cause wounds Sunday worship (CCC 2180–2181).",
  },
  {
    id: "3-4",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText:
      "Have I been deliberately inattentive, distracted, or irreverent during Mass or the Divine Liturgy?",
    confessionPhrase: "been deliberately inattentive or irreverent during Mass or the Divine Liturgy",
    matterGravity: "light",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 2180",
    pastoralNote: "Passing involuntary distractions in prayer are human, not sinful.",
  },
  {
    id: "3-5",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText: "Have I treated Sunday as an ordinary workday without necessity?",
    confessionPhrase: "treated Sunday as an ordinary workday without necessity",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2184–2186",
  },
  {
    id: "3-6",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText: "Have I needlessly required others to labor on Sunday when it could have been avoided?",
    confessionPhrase: "caused others to work unnecessarily on Sunday",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2187",
  },
  {
    id: "3-7",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText: "Have I failed to keep Sunday as a day of worship, rest, family, and works of mercy?",
    confessionPhrase: "failed to keep Sunday as a day of rest, prayer, and worship",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2184–2188",
    isQuick: true,
  },
  {
    id: "3-8",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText: "Have I engaged in unnecessary commercial shopping or business on Sunday?",
    confessionPhrase: "engaged in unnecessary commercial activity on Sunday",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2185",
  },
  {
    id: "3-9",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText: "Have I deliberately neglected the one-hour Eucharistic fast before Holy Communion?",
    confessionPhrase: "neglected the Eucharistic fast before Holy Communion",
    matterGravity: "light",
    phraseStyle: "countable",
    traditions: ["catholic"],
    excludeRites: EASTERN_CATHOLIC_RITES,
    cccRef: "CIC Can. 919; CCC 1387",
    pastoralNote:
      "Canon 919 requires fasting from food and drink for one hour before receiving Holy Communion. Water and medicine do not break the fast; the elderly, the infirm, and those who care for them are exempt.",
  },
  {
    id: "3-9e",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText:
      "Have I willfully neglected the Eucharistic fast prescribed by my Eastern Catholic Church before receiving the Holy Mysteries?",
    confessionPhrase: "neglected the Eastern Catholic Eucharistic fast before Holy Communion",
    matterGravity: "light",
    phraseStyle: "countable",
    traditions: ["catholic"],
    rites: EASTERN_CATHOLIC_RITES,
    cccRef: "CCEO Can. 713 §2; CCC 1387",
    pastoralNote:
      "Observe the Eucharistic fast according to the particular law of your Eastern Catholic Church sui iuris (CCEO Can. 713 §2). The sick, the elderly, expectant mothers, and those with medical needs are excused or follow their confessor's pastoral guidance.",
  },
  {
    id: "3-10",
    categoryId: "decalogue",
    topic: "lords_day",
    questionText: "Have I knowingly received Holy Communion while conscious of unconfessed mortal sin?",
    confessionPhrase: "received Holy Communion while conscious of mortal sin",
    matterGravity: "grave",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 1385; CIC Can. 916; CCEO Can. 711",
  },

  // Topic: parents_authority
  {
    id: "4-1",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I seriously disobeyed my parents in important matters while under their care?",
    confessionPhrase: "disobeyed my parents in serious matters",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    vocations: ["teen_student"],
    cccRef: "CCC 2217",
    pastoralNote:
      "Applies to dependents living under their parents' care; adult children owe lifelong honor and support rather than childhood obedience (CCC 2217).",
  },
  {
    id: "4-2",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I spoken to my parents or elders with disrespect, impatience, or contempt?",
    confessionPhrase: "spoken to my parents with disrespect or contempt",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2215",
    isQuick: true,
  },
  {
    id: "4-3",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I neglected my parents in their emotional, practical, or aging needs?",
    confessionPhrase: "neglected my parents in their needs",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2218",
    isQuick: true,
  },
  {
    id: "4-4",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I failed to support my parents materially when they were in need and I was able?",
    confessionPhrase: "failed to support my parents materially when able",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2218",
  },
  {
    id: "4-5",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I harbored hatred, bitterness, or unforgiveness toward my parents or family?",
    confessionPhrase: "harbored bitterness or resentment toward my parents",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2215",
    pastoralNote: "Setting healthy boundaries against abuse is not sinful; ask God to heal bitterness in your heart.",
  },
  {
    id: "4-6",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I failed to pray for my parents, family, and those in authority?",
    confessionPhrase: "failed to pray for my parents or family",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2215",
  },
  {
    id: "4-7",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I caused serious grief, division, or scandal to my family?",
    confessionPhrase: "caused serious grief or scandal to my family",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2216",
  },
  {
    id: "4-8",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I willfully disobeyed just civil laws in serious matters?",
    confessionPhrase: "disobeyed legitimate civil authority in serious matters",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2238–2242",
  },
  {
    id: "4-9",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I seriously neglected my material, emotional, or protective duties as a parent?",
    confessionPhrase: "failed in my duties as a parent",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    vocations: ["parent"],
    cccRef: "CCC 2221–2228",
  },
  {
    id: "4-10",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I seriously neglected to raise my children in the Christian faith and prayer?",
    confessionPhrase: "failed to raise my children in the Christian faith",
    matterGravity: "grave",
    phraseStyle: "state",
    vocations: ["parent"],
    cccRef: "CCC 2221–2226",
    pastoralNote:
      "Parents hold the primary privilege and duty to pass on the faith through word, worship, and patient example (CCC 2221–2226).",
  },
  {
    id: "4-11",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I set a poor example for children, younger people, or those entrusted to my care?",
    confessionPhrase: "set a bad example for those under my care",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2223",
  },
  {
    id: "4-12",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I neglected loving correction of my children, or disciplined them harshly in anger?",
    confessionPhrase: "neglected loving discipline or corrected my children in anger",
    matterGravity: "light",
    phraseStyle: "countable",
    vocations: ["parent"],
    cccRef: "CCC 2223",
  },
  {
    id: "4-13",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I shown contempt toward legitimate spiritual, civic, or workplace authority?",
    confessionPhrase: "refused proper respect to legitimate authority",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2238",
  },
  {
    id: "4-14",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I abused my authority to bully, demean, or exploit those under me?",
    confessionPhrase: "abused authority over others",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2235–2237",
  },
  {
    id: "4-15",
    categoryId: "decalogue",
    topic: "parents_authority",
    questionText: "Have I neglected my civic duties, such as paying just taxes or contributing to the common good?",
    confessionPhrase: "neglected my civic responsibilities",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2240",
  },

  // Topic: human_life
  {
    id: "5-1",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I taken or attempted to take innocent human life?",
    confessionPhrase: "taken or attempted to take innocent human life",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2268–2269",
  },
  {
    id: "5-2",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I procured, encouraged, paid for, or cooperated in an abortion?",
    confessionPhrase: "procured, supported, or cooperated in abortion",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2270–2272",
    pastoralNote:
      "No sin is beyond the mercy of Christ. Priests everywhere stand ready to welcome and heal anyone carrying the pain of abortion.",
  },
  {
    id: "5-3",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I seriously endangered my own life or another's through reckless driving or negligence?",
    confessionPhrase: "endangered life through reckless behavior",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2290",
  },
  {
    id: "5-4",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I physically harmed, struck, or assaulted another person?",
    confessionPhrase: "physically harmed or assaulted another person",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2268, 2297",
  },
  {
    id: "5-5",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I harbored deliberate hatred, vengefulness, or persistent anger toward another person?",
    confessionPhrase: "harbored hatred, resentment, or serious anger toward another",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2302–2303",
    isQuick: true,
  },
  {
    id: "5-6",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I engaged in serious physical violence or fighting?",
    confessionPhrase: "engaged in serious physical violence or fighting",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2268",
  },
  {
    id: "5-7",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I bullied, mocked, or intimidated others in person or online?",
    confessionPhrase: "bullied or intimidated others",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2302",
  },
  {
    id: "5-8",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I failed to help someone in grave danger when I could safely have done so?",
    confessionPhrase: "failed to help someone in grave danger when I was able",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2269",
  },
  {
    id: "5-9",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I become deliberately intoxicated with alcohol or abused substances dangerously?",
    confessionPhrase: "abused alcohol to the point of drunkenness or endangered myself with substances",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2290",
    pastoralNote:
      "Deliberately drinking to complete loss of reason is grave matter; chemical dependency can diminish personal freedom (CCC 1735, 2290).",
    isQuick: true,
  },
  {
    id: "5-10",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I abused non-therapeutic drugs or substances in a way that impairs reason or seriously harms health?",
    confessionPhrase: "abused non-therapeutic drugs impairing reason or health",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2290–2291",
    pastoralNote:
      "The Church distinguishes legitimate medical therapy from non-therapeutic drug use that inflicts grave harm on human health and life (CCC 2291). Addiction can lessen moral freedom (CCC 1735).",
  },
  {
    id: "5-11",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I seriously neglected my physical or mental health through recklessness or excess?",
    confessionPhrase: "seriously neglected my personal health",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2288–2290",
    pastoralNote:
      "Life and health are precious gifts entrusted to us by God, calling for reasonable stewardship without anxious obsession (CCC 2288).",
  },
  {
    id: "5-11b",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I engaged in self-harm or given way to suicidal despair?",
    confessionPhrase: "struggled with self-harm or suicidal despair",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    isCrisisSensitive: true,
    cccRef: "CCC 1735, 2280–2283",
    pastoralNote:
      "If you are hurting or feeling overwhelmed, please know that God loves you deeply and wants you to live. Grave psychological distress, anguish, or fear can greatly diminish personal culpability (CCC 1735, 2282). Please reach out to a trusted friend, priest, doctor, or call/text 988 (US/Canada Suicide & Crisis Lifeline) or your local crisis helpline.",
  },
  {
    id: "5-12",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I led others into physically harmful or dangerous behavior?",
    confessionPhrase: "led others into harmful or dangerous behavior",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2284–2285",
  },
  {
    id: "5-13",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I acted with needless cruelty toward animals or mistreated God's creation?",
    confessionPhrase: "acted with cruelty toward animals",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2418",
  },
  {
    id: "5-14",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I deliberately wished grave harm or death upon another person?",
    confessionPhrase: "deliberately wished grave harm or death upon another",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2303",
    pastoralNote:
      "Deliberately desiring grave harm or death for another person is gravely contrary to charity (CCC 2303). Fleeting flashes of anger that are rejected are not the same as deliberate hatred.",
  },
  {
    id: "5-15",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I incited hatred, retaliation, or violence against others?",
    confessionPhrase: "incited hatred or violence",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2302–2304",
  },
  {
    id: "5-16",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I failed to uphold or defend the dignity of vulnerable human life when called to do so?",
    confessionPhrase: "failed to uphold or protect human life",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2258, 2273",
  },
  {
    id: "5-17",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I caused scandal by deliberately leading another person into sin through my words, example, or pressure?",
    confessionPhrase: "caused scandal by leading another person into sin",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2284–2287",
    pastoralNote:
      "Scandal is an attitude or behavior that leads another to do evil; its gravity depends on the seriousness of the sin induced and one's authority or influence (CCC 2284–2285).",
  },
  {
    id: "5-18",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I supported, encouraged, or cooperated in euthanasia or assisted suicide?",
    confessionPhrase: "supported or cooperated in euthanasia or assisted suicide",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2276–2279",
    pastoralNote:
      "Legitimate palliative care and declining burdensome or extraordinary medical treatments are morally permissible and distinct from euthanasia (CCC 2278–2279).",
  },
  {
    id: "5-19",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I knowingly participated in reproductive technologies that separate conception from the marital act or endanger human embryos (such as IVF)?",
    confessionPhrase: "participated in unethical reproductive procedures endangering human embryos",
    matterGravity: "grave",
    phraseStyle: "countable",
    traditions: ["catholic"],
    cccRef: "CCC 2376–2377",
    pastoralNote:
      "The Church walks with deep compassion beside couples carrying the cross of infertility, while calling us to honor every child and embryonic life as a gift, never a product (CCC 2376–2379).",
  },
  {
    id: "5-20",
    categoryId: "decalogue",
    topic: "human_life",
    questionText: "Have I harbored racial prejudice, contempt for outsiders, or treated anyone as less than made in God's image?",
    confessionPhrase: "harbored racial prejudice or unjust discrimination against others",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 1935",
    isQuick: true,
  },

  // Topic: chastity_marriage
  {
    id: "6-1",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I engaged in sexual activity outside of marriage?",
    confessionPhrase: "engaged in sexual activity outside of marriage",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2353",
    isQuick: true,
  },
  {
    id: "6-2",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I committed adultery or violated marital fidelity?",
    confessionPhrase: "committed adultery",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2380–2381",
  },
  {
    id: "6-3",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I engaged in premarital sexual intercourse (fornication)?",
    confessionPhrase: "committed fornication",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2353",
  },
  {
    id: "6-4",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I engaged in masturbation?",
    confessionPhrase: "engaged in masturbation",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2352, 1735",
    pastoralNote:
      "While the Catechism teaches this is objectively grave matter, to form an equitable judgment about moral responsibility one must take into account affective immaturity, force of acquired habit, conditions of anxiety, or other psychological or social factors that lessen or even reduce culpability to a minimum (CCC 2352, 1735).",
    isQuick: true,
  },
  {
    id: "6-5",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I deliberately viewed pornography?",
    confessionPhrase: "viewed pornography",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2354, 1735",
    pastoralNote:
      "Pornography seriously wounds chastity and human dignity (CCC 2354). Compulsive habit or distress can diminish freedom — seek grace, practical safeguards, and honest pastoral support (CCC 1735).",
    isQuick: true,
  },
  {
    id: "6-6",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I engaged in same-sex sexual acts?",
    confessionPhrase: "engaged in same-sex sexual acts",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2357–2359",
    pastoralNote:
      "Same-sex attraction itself is not a sin; every person is deeply loved by God and must be received with respect, compassion, and sensitivity (CCC 2358).",
  },
  {
    id: "6-7",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I participated in other gravely disordered sexual acts?",
    confessionPhrase: "participated in gravely disordered sexual practices",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2351–2356",
  },
  {
    id: "6-8",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I engaged in or solicited prostitution or paid sexual exploitation?",
    confessionPhrase: "engaged in or solicited prostitution",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2355",
  },
  {
    id: "6-9",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I willfully entertained and consented to lustful fantasies?",
    confessionPhrase: "willfully entertained lustful thoughts",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2351, 2847",
    pastoralNote:
      "Uninvited thoughts or temptations are not sins (CCC 2847); sin enters only when we knowingly welcome and dwell upon them.",
  },
  {
    id: "6-10",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I deliberately consumed explicit images, videos, or media to arouse lust?",
    confessionPhrase: "consumed explicit media to arouse lust",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2354",
    pastoralNote:
      "Pornography and sexually explicit media violate the dignity of the human person regardless of one's state in life (CCC 2354).",
  },
  {
    id: "6-11",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I dressed or behaved immodestly with the intention of provoking lust?",
    confessionPhrase: "dressed or acted immodestly to provoke lust",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2521–2524",
  },
  {
    id: "6-12",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I intentionally used artificial contraception or sterilization to impede procreation?",
    confessionPhrase: "used artificial contraception",
    matterGravity: "grave",
    phraseStyle: "state",
    traditions: ["catholic"],
    cccRef: "CCC 2370",
    pastoralNote:
      "Therapeutic medical treatment necessary to cure disease is distinct from contraceptive intent (Humanae Vitae 15; CCC 2370).",
  },
  {
    id: "6-13",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I violated the dignity, consent, or well-being of my spouse in marital intimacy?",
    confessionPhrase: "violated the dignity of my spouse in sexual matters",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2360–2365",
  },
  {
    id: "6-14",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I failed to guard my senses against occasions of lust?",
    confessionPhrase: "failed to guard my senses against lust",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2520",
  },
  {
    id: "6-15",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I pressured or led another person into sexual sin?",
    confessionPhrase: "led another person into sexual sin",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2284, 2353",
  },
  {
    id: "6-16",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I engaged in sexual harassment, unwanted advances, or degrading sexual remarks?",
    confessionPhrase: "engaged in sexual harassment",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2356",
    pastoralNote:
      "Unwanted sexual advances, coercion, or degrading remarks violate another person's dignity and can constitute grave harm depending on severity and impact (CCC 2356).",
  },
  {
    id: "6-17",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I committed or cooperated in sexual abuse or assault?",
    confessionPhrase: "committed or cooperated in sexual abuse or assault",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2356",
  },
  {
    id: "6-18",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I told crude, degrading, or sexually inappropriate jokes?",
    confessionPhrase: "made crude or sexually inappropriate jokes",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2521",
  },
  {
    id: "6-19",
    categoryId: "decalogue",
    topic: "chastity_marriage",
    questionText: "Have I cohabitated in a marriage-like relationship outside of valid marriage?",
    confessionPhrase: "cohabitated outside of marriage",
    matterGravity: "grave",
    phraseStyle: "state",
    cccRef: "CCC 2390–2391",
  },

  // Topic: property_justice
  {
    id: "7-1",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I stolen money, property, or anything belonging to another?",
    confessionPhrase: "stolen money or property",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2408–2412",
    pastoralNote:
      "The gravity of theft depends on the value taken and the real harm inflicted relative to the victim's means (CCC 2408–2412). Restitution should be made as soon as reasonably possible.",
    isQuick: true,
  },
  {
    id: "7-2",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I shoplifted or taken merchandise without paying?",
    confessionPhrase: "shoplifted",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2408–2412",
    pastoralNote:
      "Gravity depends on the value taken and harm done to the owner or business (CCC 2408–2412). Justice calls for fair restitution.",
  },
  {
    id: "7-3",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I cheated in financial dealings, taxes, insurance, or contracts?",
    confessionPhrase: "cheated in financial matters or contracts",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2409–2410",
  },
  {
    id: "7-4",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I defrauded an employer through time-theft, padded expenses, or deliberate negligence?",
    confessionPhrase: "defrauded an employer or employee",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2409",
  },
  {
    id: "7-5",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I failed to return borrowed goods or repay debts I owed?",
    confessionPhrase: "failed to return borrowed goods or repay debts",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2411",
  },
  {
    id: "7-6",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I failed to make restitution for property damage I unjustly caused?",
    confessionPhrase: "failed to make restitution for damage caused",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2412",
    pastoralNote:
      "Commutative justice requires repairing harm when reasonably possible; gravity tracks the seriousness of the damage caused (CCC 2412).",
  },
  {
    id: "7-7",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I cheated in academics, work, or competitions?",
    confessionPhrase: "cheated in academics, work, or games",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2409",
    isQuick: true,
  },
  {
    id: "7-8",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I pirated software, media, or copyrighted creative work?",
    confessionPhrase: "pirated copyrighted material",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2409",
  },
  {
    id: "7-9",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I wasted money, food, or natural resources irresponsibly?",
    confessionPhrase: "wasted resources irresponsibly",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2415",
  },
  {
    id: "7-10",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I gambled irresponsibly, risking what I or my family needed to live?",
    confessionPhrase: "gambled irresponsibly",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2413",
  },
  {
    id: "7-11",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I hoarded wealth selfishly while others around me were in serious need?",
    confessionPhrase: "hoarded wealth while others were in serious need",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2445–2446",
  },
  {
    id: "7-12",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I failed to practice generosity and almsgiving according to my means?",
    confessionPhrase: "failed to give charity when able",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2447",
  },
  {
    id: "7-13",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I exploited workers, withheld just wages, or financially taken advantage of the vulnerable?",
    confessionPhrase: "exploited workers or withheld just wages",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 1867, 2434",
    pastoralNote:
      "Defrauding laborers of their just wage is counted in Scripture among the sins that cry to heaven for justice (James 5:4; CCC 1867, 2434) and is grave matter whenever serious injustice is inflicted.",
  },
  {
    id: "7-14",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I knowingly received, bought, or kept stolen goods?",
    confessionPhrase: "knowingly received stolen goods",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2409",
  },
  {
    id: "7-15",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I failed to make restitution for past theft when I had the means to do so?",
    confessionPhrase: "failed to make restitution for theft",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2412",
    pastoralNote:
      "Restitution of stolen goods (or equivalent charity if the owner cannot be found) is required in proportion to the injustice done (CCC 2412).",
  },
  {
    id: "7-16",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I neglected faithful stewardship over property or funds entrusted to me?",
    confessionPhrase: "neglected responsibility over entrusted goods",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2409",
  },
  {
    id: "7-17",
    categoryId: "decalogue",
    topic: "property_justice",
    questionText: "Have I remained indifferent to the poor, the hungry, or the vulnerable when I had the means to help?",
    confessionPhrase: "remained indifferent to the poor and vulnerable",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2443–2449",
    isQuick: true,
  },

  // Topic: truth_reputation
  {
    id: "8-1",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I lied deliberately, especially in a way that harmed another person?",
    confessionPhrase: "lied to or harmed another with untruth",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2482–2484",
    pastoralNote:
      "The gravity of a lie is measured against the nature of the truth it deforms, the circumstances, the intentions of the one who lies, and the harm suffered by its victims (CCC 2484).",
    isQuick: true,
  },
  {
    id: "8-2",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I committed perjury or borne false witness under oath?",
    confessionPhrase: "committed perjury",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2476",
  },
  {
    id: "8-3",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I spread gossip, rumors, or unkind talk behind someone's back?",
    confessionPhrase: "spread gossip or rumors",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2477",
    isQuick: true,
  },
  {
    id: "8-4",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I revealed another person's true faults or failings without a valid reason (detraction)?",
    confessionPhrase: "revealed another's faults without just cause (detraction)",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2477–2479",
    pastoralNote:
      "Detraction wounds a neighbor's honor; its gravity depends on the seriousness of the secret exposed and the damage to their good name (CCC 2477–2479).",
  },
  {
    id: "8-5",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I made false accusations or invented lies to ruin someone's reputation (calumny)?",
    confessionPhrase: "made false accusations against another (calumny)",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2477–2479",
  },
  {
    id: "8-6",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I unjustly damaged another person's reputation or failed to repair the harm I caused?",
    confessionPhrase: "damaged another's reputation unjustly",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2477–2487",
    pastoralNote:
      "Every offense against truth and reputation calls for repair in proportion to the injury done (CCC 2487).",
  },
  {
    id: "8-7",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I remained silent when I should have defended someone's good name?",
    confessionPhrase: "failed to defend someone's reputation when I should have",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2479",
  },
  {
    id: "8-8",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I used flattery or insincere praise to manipulate others or encourage their faults?",
    confessionPhrase: "used flattery to manipulate others",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2480",
  },
  {
    id: "8-9",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I acted hypocritically, pretending to a virtue I do not practice?",
    confessionPhrase: "acted hypocritically",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2468",
  },
  {
    id: "8-10",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I boasted or exaggerated to impress others?",
    confessionPhrase: "boasted to impress others",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2481",
  },
  {
    id: "8-11",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I broken confidentiality or betrayed a personal or professional secret?",
    confessionPhrase: "broken confidentiality or revealed secrets",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2491",
  },
  {
    id: "8-12",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I intentionally misled others through half-truths or deceptive omissions?",
    confessionPhrase: "misled others through half-truths or omissions",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2482",
  },
  {
    id: "8-13",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I carelessly shared false information or unverified claims?",
    confessionPhrase: "shared false or unverified information",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2494",
  },
  {
    id: "8-14",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I failed to correct false impressions that my words or silence created?",
    confessionPhrase: "failed to correct false impressions I caused",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2487",
  },
  {
    id: "8-15",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I rashly judged another person's motives or character without sufficient evidence?",
    confessionPhrase: "rashly judged others without sufficient evidence",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2477–2478",
  },
  {
    id: "8-16",
    categoryId: "decalogue",
    topic: "truth_reputation",
    questionText: "Have I engaged in online cruelty, anonymous harassment, outrage-baiting, or sharing unverified slander on social media?",
    confessionPhrase: "engaged in online cruelty, mockery, or unverified slander",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2477–2479",
    isQuick: true,
  },

  // Topic: coveting_purity
  {
    id: "9-1",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I willfully entertained lustful desires for someone who is not my spouse?",
    confessionPhrase: "willfully entertained lustful desires for someone not my spouse",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2528, 2847",
    pastoralNote:
      "Noticing attraction or experiencing an uninvited thought is temptation, not sin (CCC 2847). Sin arises only when we knowingly consent to and indulge lustful desire.",
    isQuick: true,
  },
  {
    id: "9-2",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I deliberately fantasized sexually about someone other than my spouse?",
    confessionPhrase: "deliberately fantasized sexually about someone other than my spouse",
    matterGravity: "grave",
    phraseStyle: "countable",
    cccRef: "CCC 2528, 2847",
    pastoralNote:
      "Intrusive or fleeting images that you push away are not sins; deliberate, consented-to sexual fantasy is what wounds purity of heart (CCC 2847).",
  },
  {
    id: "9-3",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I knowingly placed myself in near occasions of sexual temptation?",
    confessionPhrase: "placed myself in near occasions of sexual temptation",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2520",
  },
  {
    id: "9-4",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I sought inappropriate romantic or sexual attention outside of right boundaries?",
    confessionPhrase: "sought inappropriate romantic or sexual attention",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2528",
  },
  {
    id: "9-5",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I neglected to guard my heart and imagination against impurity?",
    confessionPhrase: "failed to guard my heart and imagination against impurity",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2517–2520",
  },
  {
    id: "9-6",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I deliberately used media, shows, or social feeds to foster lustful desires?",
    confessionPhrase: "used media to foster lustful desires",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2525",
  },
  {
    id: "9-7",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I deliberately consented to impure thoughts or failed to strive for chastity appropriate to my state in life?",
    confessionPhrase: "deliberately consented to impure thoughts or neglected chastity for my state in life",
    matterGravity: "context_dependent",
    phraseStyle: "state",
    cccRef: "CCC 2337–2349, 2847",
    pastoralNote:
      "Uninvited temptations or passing thoughts are not sins — temptation is not consent (CCC 2847). Chastity is a lifelong apprenticeship in self-gift.",
    isQuick: true,
  },
  {
    id: "9-8",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I deliberately sought to become an object of another person's lust?",
    confessionPhrase: "sought to become an object of another's lust",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2522",
  },
  {
    id: "9-9",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I carelessly neglected custody of the eyes, looking at others as objects rather than persons?",
    confessionPhrase: "neglected custody of the eyes",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2520",
  },
  {
    id: "9-10",
    categoryId: "decalogue",
    topic: "coveting_purity",
    questionText: "Have I failed to take reasonable steps to avoid recurring occasions of sin against purity?",
    confessionPhrase: "failed to avoid occasions of sin against purity",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2520",
  },

  // Topic: coveting_goods
  {
    id: "10-1",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I envied another person's possessions, success, appearance, or status?",
    confessionPhrase: "envied another's possessions, success, or status",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2538–2540",
    isQuick: true,
  },
  {
    id: "10-2",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I coveted or desired to take what rightfully belongs to another?",
    confessionPhrase: "desired to take what rightfully belongs to another",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2536",
  },
  {
    id: "10-3",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I acted out of greed or an insatiable desire for wealth and possessions?",
    confessionPhrase: "acted out of greed or excessive desire for wealth",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2536",
  },
  {
    id: "10-4",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I resented others' success, talents, or blessings?",
    confessionPhrase: "resented others' success or blessings",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2539",
  },
  {
    id: "10-5",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I taken secret pleasure in another person's failure or misfortune?",
    confessionPhrase: "taken pleasure in another's misfortune",
    matterGravity: "light",
    phraseStyle: "countable",
    cccRef: "CCC 2539",
  },
  {
    id: "10-6",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I clung anxiously to material goods instead of trusting God's providence?",
    confessionPhrase: "failed to practice detachment from material goods",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2544–2547",
  },
  {
    id: "10-7",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I allowed envy to move me to undermine or harm another person?",
    confessionPhrase: "allowed envy to lead me to harm others",
    matterGravity: "context_dependent",
    phraseStyle: "countable",
    cccRef: "CCC 2539",
  },
  {
    id: "10-8",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I grumbled and complained about my life out of ingratitude toward God?",
    confessionPhrase: "complained about my state in life out of ingratitude",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2544",
    isQuick: true,
  },
  {
    id: "10-9",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I failed to rejoice sincerely in others' good fortune?",
    confessionPhrase: "failed to rejoice in others' good fortune",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2540",
  },
  {
    id: "10-10",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I acted with stinginess or closed-heartedness toward those around me?",
    confessionPhrase: "acted with stinginess or miserliness",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2536",
  },
  {
    id: "10-11",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I allowed materialism or consumerism to overshadow my spiritual life?",
    confessionPhrase: "allowed materialism to overshadow my spiritual life",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2544–2547",
  },
  {
    id: "10-12",
    categoryId: "decalogue",
    topic: "coveting_goods",
    questionText: "Have I envied another's spiritual gifts, peace, or closeness to God?",
    confessionPhrase: "envied another's spiritual goods or blessings",
    matterGravity: "light",
    phraseStyle: "state",
    cccRef: "CCC 2539",
  },
];

// ─── Catholic: Latin Church Five Precepts (Canonical Order 1–5) ──────────────

const PRECEPTS_OF_CHURCH_CATEGORY: ExamenCategory = {
  id: "precepts-of-church",
  title: "Precepts of the Church",
  shortTitle: "Precepts",
  description:
    "The five indispensable minimum duties of Catholic Christian life (CCC 2041–2043).",
  questions: [
    {
      id: "cp-1",
      categoryId: "precepts-of-church",
      questionText:
        "1st Precept: Have I deliberately missed Mass on Sundays or Holy Days of Obligation, or failed to rest from unnecessary servile labor?",
      confessionPhrase:
        "neglected the 1st Precept by missing Mass on Sunday or a Holy Day of Obligation",
      matterGravity: "grave",
      phraseStyle: "countable",
      traditions: ["catholic"],
      excludeRites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCC 2042; CIC Can. 1246–1248",
      pastoralNote:
        "Illness, caring for infants or the sick, or other grave reasons excuse one from this obligation.",
    },
    {
      id: "cp-2",
      categoryId: "precepts-of-church",
      questionText:
        "2nd Precept: Have I failed to confess my grave sins in the Sacrament of Penance at least once a year?",
      confessionPhrase:
        "failed to confess my grave sins at least once a year (2nd Precept)",
      matterGravity: "grave",
      phraseStyle: "state",
      traditions: ["catholic"],
      excludeRites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCC 2042; CIC Can. 989",
      pastoralNote:
        "Canon 989 strictly binds those conscious of grave sin to confess at least once a year, while the Church warmly recommends regular confession of venial sins as well.",
    },
    {
      id: "cp-3",
      categoryId: "precepts-of-church",
      questionText:
        "3rd Precept: Have I failed to receive Holy Communion at least once during the Easter season?",
      confessionPhrase:
        "failed to receive Holy Communion during the Easter season (3rd Precept)",
      matterGravity: "grave",
      phraseStyle: "state",
      traditions: ["catholic"],
      excludeRites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCC 2042; CIC Can. 920",
    },
    {
      id: "cp-4",
      categoryId: "precepts-of-church",
      questionText:
        "4th Precept: Have I willfully failed to observe the prescribed days of fasting and abstinence (Ash Wednesday, Good Friday, and Fridays of Lent)?",
      confessionPhrase:
        "failed to observe the prescribed days of fasting and abstinence (4th Precept)",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      traditions: ["catholic"],
      excludeRites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCC 2043; CIC Can. 1250–1253",
      pastoralNote:
        "Fasting binds ages 18–59 (unless excused for health, pregnancy, or heavy labor); abstinence from meat binds ages 14 and older. On non-Lenten Fridays, some form of penance or abstinence is kept according to local bishops' norms.",
    },
    {
      id: "cp-5",
      categoryId: "precepts-of-church",
      questionText:
        "5th Precept: Have I neglected to help provide for the material needs of the Church according to my ability?",
      confessionPhrase:
        "withheld support for the material needs of the Church when able (5th Precept)",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      excludeRites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCC 2043; CIC Can. 222",
    },
  ],
};

// ─── Eastern Catholic: Five Precepts under CCEO 1990 ─────────────────────────

const EASTERN_PRECEPTS_OF_CHURCH_CATEGORY: ExamenCategory = {
  id: "eastern-precepts-of-church",
  title: "Precepts of the Eastern Catholic Churches",
  shortTitle: "Eastern Precepts",
  description:
    "The five essential duties of Eastern Catholic Christian life under the Code of Canons of the Eastern Churches (CCEO Can. 880–883, 708, 719, 25; CCC 2041–2043).",
  questions: [
    {
      id: "ecp-1",
      categoryId: "eastern-precepts-of-church",
      questionText:
        "1st Precept: Have I deliberately missed the Divine Liturgy (or Holy Qurbana / Qurbono) on Sundays or feast days of obligation, or failed to rest from unnecessary work?",
      confessionPhrase:
        "missed the Divine Liturgy or Holy Qurbana on Sunday or a feast day of obligation",
      matterGravity: "grave",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCEO Can. 880–881; CCC 2042",
      pastoralNote:
        "Illness, caring for infants or the sick, dangerous conditions, or other grave reasons excuse one from this obligation (CCEO Can. 881; CCC 2181).",
    },
    {
      id: "ecp-2",
      categoryId: "eastern-precepts-of-church",
      questionText:
        "2nd Precept: Have I failed to confess my grave sins in the Holy Mystery of Penance as soon as possible and at least once a year?",
      confessionPhrase:
        "failed to confess my grave sins in the Mystery of Penance at least once a year",
      matterGravity: "grave",
      phraseStyle: "state",
      traditions: ["catholic"],
      rites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCEO Can. 719; CCC 2042",
      pastoralNote:
        "CCEO Can. 719 binds anyone conscious of serious sin to receive the Mystery of Penance as soon as possible, and strongly recommends frequent confession for spiritual healing and growth.",
    },
    {
      id: "ecp-3",
      categoryId: "eastern-precepts-of-church",
      questionText:
        "3rd Precept: Have I failed to receive the Divine Eucharist at least during the Paschal season according to the law of my Church sui iuris?",
      confessionPhrase:
        "failed to receive Holy Communion during the Paschal season",
      matterGravity: "grave",
      phraseStyle: "state",
      traditions: ["catholic"],
      rites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCEO Can. 708; CCC 2042",
      pastoralNote:
        "The Eastern Catholic Churches warmly encourage frequent worthy reception of the Holy Mysteries on Sundays, feast days, and throughout the Paschal season (CCEO Can. 708, 713).",
    },
    {
      id: "ecp-4",
      categoryId: "eastern-precepts-of-church",
      questionText:
        "4th Precept: Have I willfully failed to observe the prescribed days of fasting and abstinence of my Eastern Catholic Church sui iuris?",
      confessionPhrase:
        "willfully failed to observe the prescribed fasts and abstinence of my Eastern Catholic Church",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCEO Can. 882; CCC 2043",
      pastoralNote:
        "Observe the fasts (such as the Great Fast, Wednesdays/Fridays, and traditional seasonal fasts) according to the particular law of your Church sui iuris (CCEO Can. 882), with prudent pastoral dispensation for illness, age, pregnancy, or hardship.",
    },
    {
      id: "ecp-5",
      categoryId: "eastern-precepts-of-church",
      questionText:
        "5th Precept: Have I neglected to assist with the material needs of the Church, my parish, and works of charity according to my ability?",
      confessionPhrase:
        "neglected to support the material needs of my parish and the Church when able",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      rites: EASTERN_CATHOLIC_RITES,
      cccRef: "CCEO Can. 25; CCC 2043",
    },
  ],
};

// ─── Catholic: The Seven Capital Sins (Exact 7, CCC 1866) ────────────────────

const CAPITAL_SINS_CATEGORY: ExamenCategory = {
  id: "capital-sins",
  title: "Seven Capital Sins",
  shortTitle: "Capital Sins",
  description:
    "The seven root vices from which many other sins grow (CCC 1866).",
  questions: [
    {
      id: "cap-1",
      categoryId: "capital-sins",
      questionText:
        "Pride: Have I placed my own ego, judgment, or honor above God and looked down on others?",
      confessionPhrase: "given way to pride, placing my own honor and judgment above God",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      cccRef: "CCC 1866",
    },
    {
      id: "cap-2",
      categoryId: "capital-sins",
      questionText:
        "Greed (Avarice): Have I hoarded money or possessions, or let desire for gain harden my heart toward those in need?",
      confessionPhrase: "given way to greed and attachment to wealth",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      cccRef: "CCC 1866",
    },
    {
      id: "cap-3",
      categoryId: "capital-sins",
      questionText:
        "Lust: Have I allowed disordered sexual desire to govern my eyes, thoughts, speech, or actions?",
      confessionPhrase: "given in to lust, allowing disordered desire to govern my heart or actions",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      cccRef: "CCC 1866, 2351",
      pastoralNote:
        "Capital vices describe root tendencies; gravity depends on the specific deliberate thoughts or acts consented to (CCC 1866).",
    },
    {
      id: "cap-4",
      categoryId: "capital-sins",
      questionText:
        "Wrath (Anger): Have I nursed bitter grievances, lost my temper unjustly, or acted with vengeful cruelty?",
      confessionPhrase: "given way to wrath, nursing grievances or acting with cruelty",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      cccRef: "CCC 1866, 2302",
    },
    {
      id: "cap-5",
      categoryId: "capital-sins",
      questionText:
        "Gluttony: Have I indulged in food, drink, or physical comforts beyond right measure and temperance?",
      confessionPhrase: "indulged in gluttony beyond right measure",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      cccRef: "CCC 1866, 2290",
    },
    {
      id: "cap-6",
      categoryId: "capital-sins",
      questionText:
        "Envy: Have I felt sorrow at another's blessings or resented their gifts, relationships, or success?",
      confessionPhrase: "harbored envy, begrudging another's gifts or good fortune",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      cccRef: "CCC 1866, 2539",
    },
    {
      id: "cap-7",
      categoryId: "capital-sins",
      questionText:
        "Sloth (Acedia): Have I yielded to spiritual laziness — avoiding prayer, neglecting my duties, or resisting God's call out of apathy?",
      confessionPhrase: "fallen into sloth, neglecting prayer and the duties God calls me to",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      cccRef: "CCC 1866, 2094",
    },
  ],
};

// ─── Beatitudes & Works of Mercy (Positive Gospel Examination) ───────────────

const BEATITUDES_CATEGORIES: ExamenCategory[] = [
  {
    id: "beatitudes-gospel",
    title: "The Eight Beatitudes",
    shortTitle: "Beatitudes",
    description:
      "A positive Gospel examination in the light of Christ's Sermon on the Mount (Matthew 5:3–10; CCC 1716–1729).",
    questions: [
      {
        id: "beat-1",
        categoryId: "beatitudes-gospel",
        questionText:
          "Poor in Spirit: Have I relied on self-sufficiency, status, or possessions instead of humbly depending on God?",
        confessionPhrase: "failed in poverty of spirit by relying on myself rather than God",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "Matt 5:3; CCC 1716",
      },
      {
        id: "beat-2",
        categoryId: "beatitudes-gospel",
        questionText:
          "Those Who Mourn: Have I grown callous to my own sins or indifferent to the suffering of others?",
        confessionPhrase: "grown indifferent to my own sins or the suffering of others",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "Matt 5:4; CCC 1716",
      },
      {
        id: "beat-3",
        categoryId: "beatitudes-gospel",
        questionText:
          "The Meek: Have I insisted on dominating, winning every argument, or repaying impatience with harshness?",
        confessionPhrase: "failed in meekness and gentleness toward others",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "Matt 5:5; CCC 1716",
      },
      {
        id: "beat-4",
        categoryId: "beatitudes-gospel",
        questionText:
          "Hunger and Thirst for Righteousness: Have I settled for spiritual mediocrity instead of seeking holiness and justice?",
        confessionPhrase: "settled for spiritual mediocrity rather than hungering for holiness",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "Matt 5:6; CCC 1716",
      },
      {
        id: "beat-5",
        categoryId: "beatitudes-gospel",
        questionText:
          "The Merciful: Have I withheld forgiveness, kept a ledger of wrongs, or judged others without compassion?",
        confessionPhrase: "failed to show mercy and withheld forgiveness from others",
        matterGravity: "context_dependent",
        phraseStyle: "state",
        cccRef: "Matt 5:7; CCC 2842–2845",
      },
      {
        id: "beat-6",
        categoryId: "beatitudes-gospel",
        questionText:
          "Pure in Heart: Have I lived with a divided heart, letting selfish motives or impurity cloud my love for God?",
        confessionPhrase: "lived with a divided heart rather than seeking purity of intention",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "Matt 5:8; CCC 2518",
      },
      {
        id: "beat-7",
        categoryId: "beatitudes-gospel",
        questionText:
          "Peacemakers: Have I stirred up division, fueled arguments, or refused to take the first step toward reconciliation?",
        confessionPhrase: "stirred up conflict instead of acting as a peacemaker",
        matterGravity: "light",
        phraseStyle: "countable",
        cccRef: "Matt 5:9; CCC 2305",
      },
      {
        id: "beat-8",
        categoryId: "beatitudes-gospel",
        questionText:
          "Courage for Christ: Have I compromised my integrity or stayed silent about what is right to avoid discomfort or criticism?",
        confessionPhrase: "compromised my integrity out of fear of criticism",
        matterGravity: "light",
        phraseStyle: "countable",
        cccRef: "Matt 5:10; CCC 1816",
      },
    ],
  },
  {
    id: "works-of-mercy",
    title: "Works of Mercy",
    shortTitle: "Mercy",
    description:
      "Loving Christ in our neighbor through corporal and spiritual works of mercy (Matthew 25:35–40; CCC 2447).",
    questions: [
      {
        id: "mercy-1",
        categoryId: "works-of-mercy",
        questionText:
          "Caring for the Needy: Have I passed by the hungry, homeless, or financially struggling without sharing generously when able?",
        confessionPhrase: "neglected to share with those in material need",
        matterGravity: "context_dependent",
        phraseStyle: "state",
        cccRef: "CCC 2447",
      },
      {
        id: "mercy-2",
        categoryId: "works-of-mercy",
        questionText:
          "Visiting the Lonely & Sick: Have I neglected to check on the sick, elderly, grieving, or isolated in my family or community?",
        confessionPhrase: "neglected to visit or comfort the sick, elderly, or lonely",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "CCC 2447",
      },
      {
        id: "mercy-3",
        categoryId: "works-of-mercy",
        questionText:
          "Bearing Wrongs & Forgiving: Have I been impatient with others' weaknesses or slow to forgive those who annoyed or hurt me?",
        confessionPhrase: "failed to bear wrongs patiently or forgive readily",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "CCC 2447",
      },
      {
        id: "mercy-4",
        categoryId: "works-of-mercy",
        questionText:
          "Encouraging & Praying for Others: Have I failed to comfort the sorrowful, gently counsel the struggling, or pray for the living and the dead?",
        confessionPhrase: "neglected to comfort, encourage, or pray for others",
        matterGravity: "light",
        phraseStyle: "state",
        cccRef: "CCC 2447",
      },
    ],
  },
];

// ─── Children / First Confession Pack (Ages ~7–12; ZERO Adult Content) ───────

const CHILDREN_CATEGORIES: ExamenCategory[] = [
  {
    id: "kids-love-god",
    title: "Love of God & Prayer",
    shortTitle: "Prayer",
    description: "Talking to Jesus and showing love and respect for God.",
    questions: [
      {
        id: "kid-1",
        categoryId: "kids-love-god",
        questionText: "Did I forget to pray to God in the morning, at meals, or before bed?",
        confessionPhrase: "forgotten to pray to God",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-2",
        categoryId: "kids-love-god",
        questionText: "Did I rush through my prayers without really talking to Jesus from my heart?",
        confessionPhrase: "rushed through my prayers without paying attention",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-3",
        categoryId: "kids-love-god",
        questionText: "Did I use God's or Jesus's name in an angry, silly, or disrespectful way?",
        confessionPhrase: "used God's name disrespectfully",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
    ],
  },
  {
    id: "kids-church",
    title: "Mass & Church",
    shortTitle: "Church",
    description: "Honoring God on Sundays and being respectful in His house.",
    questions: [
      {
        id: "kid-4",
        categoryId: "kids-church",
        questionText: "Did I complain about going to Mass or ask to skip Sunday Mass without being sick?",
        confessionPhrase: "complained about going to Mass",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        vocations: ["children"],
      },
      {
        id: "kid-5",
        categoryId: "kids-church",
        questionText: "Did I fool around, talk loudly, or distract other people during church?",
        confessionPhrase: "fooled around or distracted others during church",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-6",
        categoryId: "kids-church",
        questionText: "Did I forget to listen to the readings and thank Jesus on Sunday?",
        confessionPhrase: "not tried to listen and pray on Sunday",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
    ],
  },
  {
    id: "kids-parents-teachers",
    title: "Honoring Parents & Teachers",
    shortTitle: "Parents",
    description: "Listening, helping at home, and respecting grown-ups who care for me.",
    questions: [
      {
        id: "kid-7",
        categoryId: "kids-parents-teachers",
        questionText: "Did I disobey my mom or dad, or talk back to them rudely?",
        confessionPhrase: "disobeyed my parents or talked back rudely",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-8",
        categoryId: "kids-parents-teachers",
        questionText: "Did I pretend not to hear when asked to do chores or help at home?",
        confessionPhrase: "ignored my parents when asked to help at home",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-9",
        categoryId: "kids-parents-teachers",
        questionText: "Was I disrespectful to my teachers, coaches, babysitters, or grandparents?",
        confessionPhrase: "been disrespectful to teachers or elders",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-10",
        categoryId: "kids-parents-teachers",
        questionText: "Did I pout, slam doors, or throw a tantrum when I didn't get my way?",
        confessionPhrase: "pouted or thrown a tantrum when I did not get my way",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
    ],
  },
  {
    id: "kids-kindness",
    title: "Kindness to Family & Friends",
    shortTitle: "Kindness",
    description: "Loving my brothers, sisters, classmates, and friends the way Jesus does.",
    questions: [
      {
        id: "kid-11",
        categoryId: "kids-kindness",
        questionText: "Did I hit, push, kick, or hurt my brother, sister, or another kid?",
        confessionPhrase: "hit, pushed, or hurt someone",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-12",
        categoryId: "kids-kindness",
        questionText: "Did I tease someone, call them mean names, or leave someone out on purpose?",
        confessionPhrase: "teased someone, called names, or left someone out",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-13",
        categoryId: "kids-kindness",
        questionText: "Did I stay mad at someone or refuse to forgive them when they said sorry?",
        confessionPhrase: "held a grudge or refused to forgive",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-14",
        categoryId: "kids-kindness",
        questionText: "Did I lose my temper and say mean or hurtful words?",
        confessionPhrase: "lost my temper and said hurtful words",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
    ],
  },
  {
    id: "kids-truth",
    title: "Telling the Truth",
    shortTitle: "Truth",
    description: "Being honest even when it feels scary.",
    questions: [
      {
        id: "kid-15",
        categoryId: "kids-truth",
        questionText: "Did I tell a lie to stay out of trouble or to get something I wanted?",
        confessionPhrase: "told a lie",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-16",
        categoryId: "kids-truth",
        questionText: "Did I blame someone else for a mistake that I made?",
        confessionPhrase: "blamed someone else for something I did",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-17",
        categoryId: "kids-truth",
        questionText: "Did I cheat on schoolwork, tests, or while playing games?",
        confessionPhrase: "cheated in school or games",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
    ],
  },
  {
    id: "kids-sharing",
    title: "Sharing, Honesty & Gratitude",
    shortTitle: "Sharing",
    description: "Respecting others' things and thanking God for His gifts.",
    questions: [
      {
        id: "kid-18",
        categoryId: "kids-sharing",
        questionText: "Did I take something that belonged to someone else without asking?",
        confessionPhrase: "taken something that did not belong to me",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-19",
        categoryId: "kids-sharing",
        questionText: "Was I selfish with my toys, games, or turns instead of sharing kindly?",
        confessionPhrase: "been selfish and refused to share",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["children"],
      },
      {
        id: "kid-20",
        categoryId: "kids-sharing",
        questionText: "Did I complain a lot or feel jealous of what other kids have instead of thanking God?",
        confessionPhrase: "complained or been jealous instead of being thankful",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["children"],
      },
    ],
  },
];

// ─── Vocation / State-of-Life Packs ──────────────────────────────────────────

const VOCATION_CATEGORIES: Record<
  Exclude<VocationPackId, "general" | "children">,
  ExamenCategory
> = {
  single: {
    id: "vocation-single",
    title: "Single Life",
    shortTitle: "Single",
    description:
      "Examining freedom, stewardship, friendship, chastity, and discernment in single life.",
    questions: [
      {
        id: "voc-single-1",
        categoryId: "vocation-single",
        questionText:
          "Have I used the freedom of single life solely for comfort and self-indulgence instead of serving God and others?",
        confessionPhrase: "used my freedom selfishly instead of serving God and neighbor",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["single"],
      },
      {
        id: "voc-single-2",
        categoryId: "vocation-single",
        questionText:
          "Have I allowed loneliness or comparison to breed bitterness, self-pity, or distrust in God's love?",
        confessionPhrase: "allowed loneliness or comparison to breed bitterness or distrust of God",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["single"],
      },
      {
        id: "voc-single-3",
        categoryId: "vocation-single",
        questionText:
          "Have I treated dating or close friendships manipulatively, carelessly leading someone on or failing to guard chastity?",
        confessionPhrase: "acted selfishly or unchastely in dating or friendships",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["single"],
      },
      {
        id: "voc-single-4",
        categoryId: "vocation-single",
        questionText:
          "Have I neglected to pray about and discern how God is calling me to give my life in love?",
        confessionPhrase: "neglected to discern God's call for my life",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["single"],
      },
      {
        id: "voc-single-5",
        categoryId: "vocation-single",
        questionText:
          "Have I isolated myself from Christian community, parish life, and honest friendship?",
        confessionPhrase: "isolated myself from Christian community and fellowship",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["single"],
      },
      {
        id: "voc-single-6",
        categoryId: "vocation-single",
        questionText:
          "Have I been careless with my time, finances, or solitude when no one else was watching?",
        confessionPhrase: "been careless in stewardship of my time, money, or solitude",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["single"],
      },
      {
        id: "voc-single-7",
        categoryId: "vocation-single",
        questionText:
          "Have I envied friends' marriages, families, or careers instead of rejoicing with them?",
        confessionPhrase: "envied others' state in life instead of rejoicing with them",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["single"],
      },
    ],
  },

  married: {
    id: "vocation-married",
    title: "Married Life",
    shortTitle: "Married",
    description:
      "Examining covenant love, fidelity, patience, unity, and mutual self-gift in marriage.",
    questions: [
      {
        id: "voc-married-1",
        categoryId: "vocation-married",
        questionText:
          "Have I failed to love, cherish, and show patience and affection toward my spouse?",
        confessionPhrase: "failed in patience, gentleness, and affection toward my spouse",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["married"],
      },
      {
        id: "voc-married-2",
        categoryId: "vocation-married",
        questionText:
          "Have I spoken harshly, sarcastically, or contemptuously to my spouse, or criticized them in front of others?",
        confessionPhrase: "spoken harshly to my spouse or criticized them before others",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["married"],
      },
      {
        id: "voc-married-3",
        categoryId: "vocation-married",
        questionText:
          "Have I neglected praying with my spouse or supporting their growth in faith and holiness?",
        confessionPhrase: "neglected prayer with my spouse and support for their spiritual life",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["married"],
      },
      {
        id: "voc-married-4",
        categoryId: "vocation-married",
        questionText:
          "Have I nursed silent resentment, given the cold shoulder, or refused to seek reconciliation after conflict?",
        confessionPhrase: "nursed resentment or refused to reconcile promptly with my spouse",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["married"],
      },
      {
        id: "voc-married-5",
        categoryId: "vocation-married",
        questionText:
          "Have I been emotionally unfaithful — flirting, keeping secretive attachments, or confiding intimacy outside marriage?",
        confessionPhrase: "engaged in emotional infidelity or inappropriate intimacy outside marriage",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["married"],
      },
      {
        id: "voc-married-6",
        categoryId: "vocation-married",
        questionText:
          "Have I been selfish in marital intimacy, using my spouse for gratification or withholding love out of spite?",
        confessionPhrase: "acted selfishly or unlovingly in marital intimacy",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["married"],
      },
      {
        id: "voc-married-7",
        categoryId: "vocation-married",
        questionText:
          "Have I hidden financial choices, spending, or major decisions from my spouse?",
        confessionPhrase: "been secretive or dishonest with my spouse about finances or decisions",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["married"],
      },
      {
        id: "voc-married-8",
        categoryId: "vocation-married",
        questionText:
          "Have I allowed work, hobbies, or screens to push my spouse to second place?",
        confessionPhrase: "allowed work, hobbies, or screens to crowd out my spouse",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["married"],
      },
    ],
  },

  parent: {
    id: "vocation-parent",
    title: "Parenthood",
    shortTitle: "Parent",
    description:
      "Examining tender leadership, faith formation, patience, and protection of children.",
    questions: [
      {
        id: "voc-parent-1",
        categoryId: "vocation-parent",
        questionText:
          "Have I neglected regular family prayer, Scripture, or talking naturally with my children about God's love?",
        confessionPhrase: "neglected praying with my children and sharing the faith at home",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["parent"],
        cccRef: "CCC 2225–2226",
      },
      {
        id: "voc-parent-2",
        categoryId: "vocation-parent",
        questionText:
          "Have I lost my temper, yelled harshly, or disciplined my children out of anger instead of patient love?",
        confessionPhrase: "lost my temper or disciplined my children harshly out of anger",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["parent"],
      },
      {
        id: "voc-parent-3",
        categoryId: "vocation-parent",
        questionText:
          "Have I failed to supervise and protect my children's innocence online and in media?",
        confessionPhrase: "failed to guard my children's innocence in media and online",
        matterGravity: "context_dependent",
        phraseStyle: "state",
        vocations: ["parent"],
      },
      {
        id: "voc-parent-4",
        categoryId: "vocation-parent",
        questionText:
          "Have I shown favoritism, compared my children unfairly, or withheld encouragement and affection?",
        confessionPhrase: "shown favoritism or withheld encouragement from my children",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["parent"],
      },
      {
        id: "voc-parent-5",
        categoryId: "vocation-parent",
        questionText:
          "Have I been distracted by screens or work when my children needed my attentive presence?",
        confessionPhrase: "been distracted or emotionally absent when my children needed me",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["parent"],
      },
      {
        id: "voc-parent-6",
        categoryId: "vocation-parent",
        questionText:
          "Have I set a hypocritical example for my children through my speech, gossip, or habits?",
        confessionPhrase: "set an inconsistent or hypocritical example for my children",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["parent"],
      },
      {
        id: "voc-parent-7",
        categoryId: "vocation-parent",
        questionText:
          "Have I been overly controlling or failed to respect my older children's emerging responsibility and God-given vocation?",
        confessionPhrase: "failed to respect my older children's responsibility or vocation",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["parent"],
        cccRef: "CCC 2230",
      },
      {
        id: "voc-parent-8",
        categoryId: "vocation-parent",
        questionText:
          "Have I neglected to pray daily for my children and ask God's blessing upon them?",
        confessionPhrase: "neglected to pray daily for my children",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["parent"],
      },
    ],
  },

  teen_student: {
    id: "vocation-teen_student",
    title: "Teen & Student Life",
    shortTitle: "Teen / Student",
    description:
      "Examining honesty, friendship, digital integrity, family respect, and stewardship of study.",
    questions: [
      {
        id: "voc-teen-1",
        categoryId: "vocation-teen_student",
        questionText:
          "Have I spoken to my parents or teachers with sarcasm, attitude, or disrespect?",
        confessionPhrase: "spoken to parents or teachers with disrespect or sarcasm",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["teen_student"],
      },
      {
        id: "voc-teen-2",
        categoryId: "vocation-teen_student",
        questionText:
          "Have I cheated on tests, plagiarized, or misused AI to pass off work that was not my own?",
        confessionPhrase: "cheated, plagiarized, or misrepresented my schoolwork",
        matterGravity: "light",
        phraseStyle: "countable",
        vocations: ["teen_student"],
      },
      {
        id: "voc-teen-3",
        categoryId: "vocation-teen_student",
        questionText:
          "Have I bullied, mocked, or deliberately excluded classmates in person or in group chats?",
        confessionPhrase: "mocked, bullied, or excluded classmates",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["teen_student"],
      },
      {
        id: "voc-teen-4",
        categoryId: "vocation-teen_student",
        questionText:
          "Have I given in to peer pressure to sin or hidden my Christian values just to fit in?",
        confessionPhrase: "given in to peer pressure or compromised my faith to fit in",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["teen_student"],
      },
      {
        id: "voc-teen-5",
        categoryId: "vocation-teen_student",
        questionText:
          "Have I wasted my gifts through chronic procrastination or refusing to try in my studies?",
        confessionPhrase: "neglected my studies and wasted the gifts entrusted to me",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["teen_student"],
      },
      {
        id: "voc-teen-6",
        categoryId: "vocation-teen_student",
        questionText:
          "Have I consumed or shared cruel, explicit, or degrading content online?",
        confessionPhrase: "consumed or shared harmful or impure content online",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["teen_student"],
      },
      {
        id: "voc-teen-7",
        categoryId: "vocation-teen_student",
        questionText:
          "Have I taken my family's sacrifices for granted and avoided helping cheerfully at home?",
        confessionPhrase: "taken my family for granted and avoided helping at home",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["teen_student"],
      },
    ],
  },

  clergy_religious: {
    id: "vocation-clergy_religious",
    title: "Clergy & Consecrated Life",
    shortTitle: "Clergy / Religious",
    description:
      "Examining fidelity to daily office, liturgical reverence, pastoral charity, and vows.",
    questions: [
      {
        id: "voc-clergy-1",
        categoryId: "vocation-clergy_religious",
        questionText:
          "Have I neglected the Liturgy of the Hours / Daily Office, mental prayer, or faithful preparation for ministry?",
        confessionPhrase: "neglected the Daily Office or personal prayer",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["clergy_religious"],
      },
      {
        id: "voc-clergy-2",
        categoryId: "vocation-clergy_religious",
        questionText:
          "Have I celebrated the liturgy, preached, or administered the sacraments hurriedly, carelessly, or without reverence?",
        confessionPhrase: "celebrated liturgy or ministry hurriedly or without reverence",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["clergy_religious"],
      },
      {
        id: "voc-clergy-3",
        categoryId: "vocation-clergy_religious",
        questionText:
          "Have I failed in patience, gentleness, or availability toward parishioners, penitents, or members of my community?",
        confessionPhrase: "failed in pastoral charity, patience, or availability",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["clergy_religious"],
      },
      {
        id: "voc-clergy-4",
        categoryId: "vocation-clergy_religious",
        questionText:
          "Have I compromised my vows or promises of chastity, obedience, poverty, or simplicity of life?",
        confessionPhrase: "been unfaithful to my vows or promises of consecrated life",
        matterGravity: "context_dependent",
        phraseStyle: "countable",
        vocations: ["clergy_religious"],
      },
      {
        id: "voc-clergy-5",
        categoryId: "vocation-clergy_religious",
        questionText:
          "Have I sought status, applause, or clerical control rather than humble servant leadership?",
        confessionPhrase: "sought status, praise, or control rather than servant leadership",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["clergy_religious"],
      },
      {
        id: "voc-clergy-6",
        categoryId: "vocation-clergy_religious",
        questionText:
          "Have I failed to guard pastoral confidentiality or abused the spiritual trust placed in me?",
        confessionPhrase: "failed to guard pastoral confidentiality or trust",
        matterGravity: "grave",
        phraseStyle: "countable",
        vocations: ["clergy_religious"],
      },
      {
        id: "voc-clergy-7",
        categoryId: "vocation-clergy_religious",
        questionText:
          "Have I harbored cynicism, acedia, or resentment toward superiors, brothers, sisters, or the flock entrusted to me?",
        confessionPhrase: "harbored cynicism, acedia, or resentment in my ministry",
        matterGravity: "light",
        phraseStyle: "state",
        vocations: ["clergy_religious"],
      },
    ],
  },
};

// ─── Rite-Specific Catholic Examination Packs ────────────────────────────────

const EASTERN_EIGHT_PASSIONS_CATEGORY: ExamenCategory = {
  id: "eastern-eight-passions",
  title: "The Eight Principal Passions",
  shortTitle: "Eight Passions",
  description:
    "Eastern Catholic patristic examination of the eight root passions (St. John Cassian, Evagrius, & St. John Climacus; CCC 1866).",
  questions: [
    {
      id: "ep-1",
      categoryId: "eastern-eight-passions",
      questionText:
        "Gluttony (Gastrimargia): Have I been ruled by appetite — overeating, drinking excessively, or willfully disregarding the Church's fasts without need?",
      confessionPhrase: "yielded to the passion of gluttony and excess",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2290; CCEO Can. 882",
      pastoralNote:
        "The Eastern Fathers teach that prudent fasting heals the heart and frees us for charity; illness, age, or medical need are never sinful.",
    },
    {
      id: "ep-2",
      categoryId: "eastern-eight-passions",
      questionText:
        "Lust / Impurity (Porneia): Have I welcomed impure thoughts, images, or unchaste acts that darken the heart?",
      confessionPhrase: "yielded to the passion of lust and impurity",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2351, 2517",
      pastoralNote:
        "Passing temptations (logismoi) are not sin; sin enters only when we knowingly welcome and consent to them (CCC 2847).",
    },
    {
      id: "ep-3",
      categoryId: "eastern-eight-passions",
      questionText:
        "Greed / Avarice (Philargyria): Have I loved money, clung anxiously to possessions, or closed my hand to the poor?",
      confessionPhrase: "yielded to the passion of avarice and love of money",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2536, 2447",
    },
    {
      id: "ep-4",
      categoryId: "eastern-eight-passions",
      questionText:
        "Sadness / Dejection (Lupe): Have I indulged worldly sorrow, self-pity, or bitter resentment when my desires were crossed?",
      confessionPhrase: "given in to worldly sadness and self-pity",
      matterGravity: "light",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2091",
      pastoralNote:
        "Clinical depression, trauma, or natural grief is an affliction calling for tender compassion and care, distinct from willful bitterness (CCC 1735).",
    },
    {
      id: "ep-5",
      categoryId: "eastern-eight-passions",
      questionText:
        "Anger / Wrath (Orge): Have I given way to wrath, sharp words, remembrance of wrongs (mnisikakia), or refusal to forgive?",
      confessionPhrase: "yielded to anger and remembrance of wrongs",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2302, 2842",
    },
    {
      id: "ep-6",
      categoryId: "eastern-eight-passions",
      questionText:
        "Acedia / Sloth: Have I grown weary of prayer, distracted from sober watchfulness (nepsis), or careless with my spiritual rule?",
      confessionPhrase: "fallen into acedia and spiritual listlessness",
      matterGravity: "light",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2094, 2733",
    },
    {
      id: "ep-7",
      categoryId: "eastern-eight-passions",
      questionText:
        "Vainglory (Kenodoxia): Have I fasted, prayed, or done good deeds to be admired, or been overly wounded by criticism?",
      confessionPhrase: "sought human praise through vainglory",
      matterGravity: "light",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2480–2481",
    },
    {
      id: "ep-8",
      categoryId: "eastern-eight-passions",
      questionText:
        "Pride (Hyperephania): Have I judged my brother, relied on my own righteousness, or forgotten that every good gift comes from God?",
      confessionPhrase: "yielded to pride and judging my neighbor",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      cccRef: "CCC 1866, 2094, 2559",
    },
  ],
};

const ROMAN_1962_TRADITIONAL_CATEGORY: ExamenCategory = {
  id: "roman-1962-traditional",
  title: "Traditional Moral Categories (1962)",
  shortTitle: "Traditional (1962)",
  description:
    "Classic Catholic examination of the Nine Ways of Being Accessory to Another's Sin (CCC 1868), Six Sins Against the Holy Spirit (CCC 1864), and Four Sins Crying to Heaven (CCC 1867).",
  questions: [
    // Nine Ways of Being Accessory to Another's Sin (CCC 1868)
    {
      id: "trad-acc-1",
      categoryId: "roman-1962-traditional",
      questionText:
        "Accessory to Sin (Counsel, Command, Consent, Provocation): Have I deliberately advised, ordered, consented to, or provoked another person to commit sin?",
      confessionPhrase:
        "been accessory to another's sin by counsel, command, consent, or provocation",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1868, 1735, 1857",
      pastoralNote:
        "Moral responsibility requires knowing and willing cooperation (CCC 1735, 1857). Do not burden your conscience with scruples over unintended influence or actions you did not foresee.",
    },
    {
      id: "trad-acc-2",
      categoryId: "roman-1962-traditional",
      questionText:
        "Accessory to Sin (Praise, Flattery, Concealment): Have I praised or flattered someone in their sin, or knowingly concealed serious wrongdoing when justice required disclosure?",
      confessionPhrase:
        "been accessory to another's sin by praise, flattery, or unjust concealment",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1868, 1735, 1857",
      pastoralNote:
        "Prudent discretion and charity are not sinful concealment; culpability requires deliberate cooperation where one had a clear duty to act (CCC 1735, 1857, 1868).",
    },
    {
      id: "trad-acc-3",
      categoryId: "roman-1962-traditional",
      questionText:
        "Accessory to Sin (Partaking, Silence, Defense): Have I willingly partaken in another's sin, remained silent out of cowardice when I had a clear duty to intervene, or defended grave evil?",
      confessionPhrase:
        "been accessory to another's sin by partaking, culpable silence, or defending wrongdoing",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1868, 1735, 1857",
      pastoralNote:
        "Silence is only sinful when one has a real duty and prudent ability to prevent serious harm without disproportionate danger (CCC 1735, 1857, 1868).",
    },
    // Six Sins Against the Holy Spirit (CCC 1864, 2091–2092)
    {
      id: "trad-hs-1",
      categoryId: "roman-1962-traditional",
      questionText:
        "Sins Against the Holy Spirit (Presumption & Despair): Have I willfully presumed upon God's mercy so as to persist in sin without conversion, or willfully despaired of His forgiveness?",
      confessionPhrase:
        "sinned against hope through willful presumption or despair of God's mercy",
      matterGravity: "grave",
      phraseStyle: "state",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1864, 2091–2092",
      pastoralNote:
        "There are no limits to the mercy of God (CCC 1864). Anxiety, discouragement, or scrupulosity is not despair; coming to Confession is itself a sign of hope and openness to grace (CCC 1735, 1857).",
    },
    {
      id: "trad-hs-2",
      categoryId: "roman-1962-traditional",
      questionText:
        "Sins Against the Holy Spirit (Impugning Truth, Envy of Grace, Obstinacy, Impenitence): Have I deliberately resisted known Catholic truth, envied another's spiritual good, or hardened my heart in obstinate refusal to repent?",
      confessionPhrase:
        "deliberately resisted known truth, envied another's spiritual grace, or persisted in obstinacy",
      matterGravity: "context_dependent",
      phraseStyle: "state",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1864, 2089, 2539",
      pastoralNote:
        "Honest intellectual questions or human weakness are not sins against the Holy Spirit. Only deliberate, unrepentant refusal of God's mercy closes the heart (CCC 1864, 1735, 1857).",
    },
    // Four Sins Crying to Heaven for Vengeance (CCC 1867)
    {
      id: "trad-cry-1",
      categoryId: "roman-1962-traditional",
      questionText:
        "Sins Crying to Heaven — Willful Murder: Have I taken or willfully cooperated in taking innocent human life?",
      confessionPhrase: "committed or cooperated in willful murder of innocent human life",
      matterGravity: "grave",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1867, 2268",
    },
    {
      id: "trad-cry-2",
      categoryId: "roman-1962-traditional",
      questionText:
        "Sins Crying to Heaven — Grave Sins Against Nature: Have I willfully committed grave sexual sins contrary to the natural law and human dignity?",
      confessionPhrase: "committed grave sins against the natural order of chastity",
      matterGravity: "grave",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1867, 2357–2358",
      pastoralNote:
        "Every person is created in the image of God and must be met with respect, compassion, and sensitivity (CCC 2358); habitual struggle or distress can lessen personal culpability (CCC 1735).",
    },
    {
      id: "trad-cry-3",
      categoryId: "roman-1962-traditional",
      questionText:
        "Sins Crying to Heaven — Oppression of the Poor, Widows, and Orphans: Have I oppressed, exploited, or callously neglected the poor, vulnerable, or defenseless?",
      confessionPhrase: "oppressed or callously neglected the poor and vulnerable",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1867, 2443–2449",
    },
    {
      id: "trad-cry-4",
      categoryId: "roman-1962-traditional",
      questionText:
        "Sins Crying to Heaven — Defrauding Laborers of Just Wages: Have I withheld just wages, cheated workers, or taken unjust advantage of another's labor?",
      confessionPhrase: "defrauded laborers of their just wages",
      matterGravity: "context_dependent",
      phraseStyle: "countable",
      traditions: ["catholic"],
      rites: ["roman_1962"],
      cccRef: "CCC 1867, 2434",
    },
  ],
};

// ─── Catholic Spiritual Charism Examination Packs ────────────────────────────

const CHARISM_CATEGORIES: Record<
  Exclude<SpiritualityId, "none">,
  ExamenCategory
> = {
  ignatian: {
    id: "charism-ignatian",
    title: "Ignatian Discernment Examen",
    shortTitle: "Ignatian",
    description:
      "Examining gratitude, interior freedom, consolation, desolation, and childlike trust (St. Ignatius of Loyola, Spiritual Exercises; CCC 2637, 2728).",
    questions: [
      {
        id: "char-ign-1",
        categoryId: "charism-ignatian",
        questionText:
          "Gratitude: Have I rushed through my days without pausing to thank God for His concrete gifts, mercy, and presence?",
        confessionPhrase: "neglected gratitude for God's daily gifts and presence",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["ignatian"],
        cccRef: "CCC 2637–2638; SpEx 43, 233",
      },
      {
        id: "char-ign-2",
        categoryId: "charism-ignatian",
        questionText:
          "Ignatian Indifference & Freedom: Have I clung to disordered attachments (comfort, status, control, or human approval) instead of choosing what serves God's greater glory?",
        confessionPhrase: "clung to disordered attachments rather than interior freedom for God",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["ignatian"],
        cccRef: "CCC 1731, 2544; SpEx 23",
      },
      {
        id: "char-ign-3",
        categoryId: "charism-ignatian",
        questionText:
          "Response in Desolation: During times of dryness or spiritual desolation, have I hastily changed good resolutions or abandoned prayer instead of persevering with trust?",
        confessionPhrase: "abandoned prayer or good resolutions hastily during spiritual desolation",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["ignatian"],
        cccRef: "CCC 2728–2733; SpEx 318–319",
      },
      {
        id: "char-ign-4",
        categoryId: "charism-ignatian",
        questionText:
          "Stewardship of Consolation: In times of spiritual consolation, have I grown complacent or proud instead of humbling myself and storing up strength for service?",
        confessionPhrase: "failed to steward spiritual consolation with humility and gratitude",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["ignatian"],
        cccRef: "CCC 2742; SpEx 323–324",
      },
      {
        id: "char-ign-5",
        categoryId: "charism-ignatian",
        questionText:
          "Scruples & Childlike Trust: Have I indulged anxious scrupulosity or distrusted God's mercy instead of peacefully obeying sound spiritual counsel?",
        confessionPhrase: "yielded to anxious scruples instead of trusting God's mercy",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["ignatian"],
        cccRef: "CCC 1785, 2090; SpEx 346–351",
        pastoralNote:
          "St. Ignatius teaches that the enemy tries to make a sensitive conscience see sin where there is no sin (SpEx 349). Trust God's peace and your confessor's guidance.",
      },
    ],
  },

  benedictine: {
    id: "charism-benedictine",
    title: "Benedictine Rule Examen",
    shortTitle: "Benedictine",
    description:
      "Examining humility, the instruments of good works, prayer and work, speech, and hospitality (Rule of St. Benedict; CCC 2427, 2559).",
    questions: [
      {
        id: "char-ben-1",
        categoryId: "charism-benedictine",
        questionText:
          "Twelve Degrees of Humility (RB Ch. 7): Have I insisted proudly on my own will, made excuses for my faults, or forgotten that I walk always in the presence of God?",
        confessionPhrase: "failed in Benedictine humility by insisting on my own will",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["benedictine"],
        cccRef: "CCC 2546, 2559; RB Ch. 7",
      },
      {
        id: "char-ben-2",
        categoryId: "charism-benedictine",
        questionText:
          "Instruments of Good Works (RB Ch. 4): Have I neglected the daily tools of Christian love — relieving the poor, comforting the sorrowful, making peace before sunset, and never despairing of God's mercy?",
        confessionPhrase: "neglected the daily instruments of good works and charity",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["benedictine"],
        cccRef: "CCC 2447, 2091; RB Ch. 4",
      },
      {
        id: "char-ben-3",
        categoryId: "charism-benedictine",
        questionText:
          "Ora et Labora (Prayer & Work): Have I let busyness crowd out the Liturgy and prayer, or performed my daily work sloppily instead of offering it to God?",
        confessionPhrase: "failed to unite prayer and work in the spirit of Ora et Labora",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["benedictine"],
        cccRef: "CCC 2427, 2698; RB Ch. 43, 48",
      },
      {
        id: "char-ben-4",
        categoryId: "charism-benedictine",
        questionText:
          "Custody of Speech & Listening (RB Ch. 6): Have I engaged in murmuring, complaining, or idle talk instead of guarding my speech and listening with the ear of the heart?",
        confessionPhrase: "yielded to murmuring or unguarded speech",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["benedictine"],
        cccRef: "CCC 2477, 2717; RB Prol., Ch. 6",
      },
      {
        id: "char-ben-5",
        categoryId: "charism-benedictine",
        questionText:
          "Hospitality (RB Ch. 53): Have I met guests, strangers, family members, or the needy with annoyance or coldness rather than receiving Christ in them?",
        confessionPhrase: "failed to welcome others with Christian hospitality",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["benedictine"],
        cccRef: "CCC 2449; RB Ch. 53",
      },
      {
        id: "char-ben-6",
        categoryId: "charism-benedictine",
        questionText:
          "Stability & Conversion of Life (Conversatio Morum): Have I grown restless and resentful of my ordinary vocation instead of persevering faithfully where God has planted me?",
        confessionPhrase: "resisted stability and daily conversion in my state of life",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["benedictine"],
        cccRef: "CCC 1428, 2015; RB Ch. 58",
      },
    ],
  },

  carmelite: {
    id: "charism-carmelite",
    title: "Carmelite Way of Love Examen",
    shortTitle: "Carmelite",
    description:
      "Examining the Little Way, purity of intention, silent mental prayer, and detachment from perfectionism (St. Teresa of Avila, St. John of the Cross, St. Thérèse; CCC 2011, 2709).",
    questions: [
      {
        id: "char-car-1",
        categoryId: "charism-carmelite",
        questionText:
          "St. Thérèse's Little Way: Have I despised small hidden sacrifices or relied on my own spiritual effort rather than trusting as a little child in Jesus's merciful love?",
        confessionPhrase: "trusted in my own strength rather than childlike surrender to God's mercy",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["carmelite"],
        cccRef: "CCC 2011, 2558; St. Thérèse, Story of a Soul",
      },
      {
        id: "char-car-2",
        categoryId: "charism-carmelite",
        questionText:
          "Purity of Intention: Have I prayed, served, or made sacrifices to be praised by others rather than out of pure love for God alone?",
        confessionPhrase: "acted for human praise rather than purity of intention before God",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["carmelite"],
        cccRef: "CCC 1752, 2518; St. John of the Cross",
      },
      {
        id: "char-car-3",
        categoryId: "charism-carmelite",
        questionText:
          "Silent Mental Prayer: Have I neglected quiet, friendly time alone with Christ in mental prayer, letting noise and distraction crowd out His presence?",
        confessionPhrase: "neglected quiet mental prayer and interior recollection",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["carmelite"],
        cccRef: "CCC 2709–2719; St. Teresa of Avila, Life Ch. 8",
      },
      {
        id: "char-car-4",
        categoryId: "charism-carmelite",
        questionText:
          "Detachment from Perfectionism: Have I grown angry or discouraged over my small faults out of wounded pride instead of offering my weakness peacefully to God?",
        confessionPhrase: "clung to wounded pride and perfectionism instead of humble peace",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["carmelite"],
        cccRef: "CCC 1428, 2090; St. Thérèse of Lisieux",
        pastoralNote:
          "St. Thérèse reminds us that God does not ask for flawless self-reliance, only a humble heart that rises promptly in love.",
      },
      {
        id: "char-car-5",
        categoryId: "charism-carmelite",
        questionText:
          "Charity in Little Things: Have I withheld a gentle word, patient smile, or small act of service from someone who tested my patience?",
        confessionPhrase: "withheld small acts of fraternal charity and patience",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["carmelite"],
        cccRef: "CCC 1822–1829; St. Thérèse, Manuscript C",
      },
    ],
  },

  dominican: {
    id: "charism-dominican",
    title: "Dominican Veritas & Virtue Examen",
    shortTitle: "Dominican",
    description:
      "Examining the Thomistic virtues, love of truth, contemplative study and witness, and Marian Rosary fidelity (St. Thomas Aquinas & St. Dominic; CCC 1805, 2465).",
    questions: [
      {
        id: "char-dom-1",
        categoryId: "charism-dominican",
        questionText:
          "Thomistic Virtues vs. Vices: Have I neglected prudence, justice, fortitude, or temperance, allowing disordered impulses to rule my decisions?",
        confessionPhrase: "neglected the cardinal virtues in my daily decisions",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["dominican"],
        cccRef: "CCC 1805–1809; St. Thomas Aquinas, ST I-II, q. 61",
      },
      {
        id: "char-dom-2",
        categoryId: "charism-dominican",
        questionText:
          "Love of Truth (Veritas): Have I bent the truth to win arguments, spoken carelessly about matters of faith, or neglected faithful study of Catholic teaching?",
        confessionPhrase: "compromised love of truth or neglected sound formation in the faith",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["dominican"],
        cccRef: "CCC 2465–2470; ST II-II, q. 109",
      },
      {
        id: "char-dom-3",
        categoryId: "charism-dominican",
        questionText:
          "Contemplative Study & Witness (Contemplata Aliis Tradere): Have I debated faith without charity, or failed to share the fruits of prayerful study with gentleness and humility?",
        confessionPhrase: "spoken of the faith without charity or neglected contemplative witness",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["dominican"],
        cccRef: "CCC 2044, 2714; ST II-II, q. 188, a. 6",
      },
      {
        id: "char-dom-4",
        categoryId: "charism-dominican",
        questionText:
          "Marian Rosary Fidelity: Have I neglected meditating on the mysteries of Christ through the Holy Rosary or rushed vocal prayer without attention of heart?",
        confessionPhrase: "neglected devotion to the Holy Rosary or prayed without attention of heart",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["dominican"],
        cccRef: "CCC 971, 2678, 2708",
      },
      {
        id: "char-dom-5",
        categoryId: "charism-dominican",
        questionText:
          "Charity as Friendship with God: Have I reduced Christian life to cold legalism instead of living in loving friendship with God and mercy toward neighbor?",
        confessionPhrase: "lived by cold rule-keeping rather than charity and friendship with God",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["dominican"],
        cccRef: "CCC 1822, 1829; ST II-II, q. 23, a. 1",
      },
    ],
  },

  franciscan: {
    id: "charism-franciscan",
    title: "Franciscan Gospel Simplicity Examen",
    shortTitle: "Franciscan",
    description:
      "Examining Gospel simplicity, peacemaking, care for the poor and creation, and joyful penance (St. Francis of Assisi; CCC 2415, 2443, 2544).",
    questions: [
      {
        id: "char-fra-1",
        categoryId: "charism-franciscan",
        questionText:
          "Gospel Simplicity: Have I chased unnecessary luxuries, status, or possessions instead of walking in joyful simplicity and gratitude?",
        confessionPhrase: "strayed from Gospel simplicity into excess or materialism",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["franciscan"],
        cccRef: "CCC 2544–2547; St. Francis, Earlier Rule",
      },
      {
        id: "char-fra-2",
        categoryId: "charism-franciscan",
        questionText:
          "Peacemaking (Pax et Bonum): Have I answered sharpness with sharpness or stoked conflict instead of becoming an instrument of Christ's peace?",
        confessionPhrase: "failed to act as an instrument of Christ's peace and reconciliation",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["franciscan"],
        cccRef: "CCC 2304–2305; St. Francis, Admonitions 13–15",
      },
      {
        id: "char-fra-3",
        categoryId: "charism-franciscan",
        questionText:
          "Care for the Poor & Suffering: Have I avoided or looked down upon the poor, lonely, or suffering instead of recognizing Christ in them?",
        confessionPhrase: "turned away from the poor or suffering out of indifference",
        matterGravity: "context_dependent",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["franciscan"],
        cccRef: "CCC 2443–2449; St. Francis, Testament",
      },
      {
        id: "char-fra-4",
        categoryId: "charism-franciscan",
        questionText:
          "Care for Creation: Have I wasted food, energy, or earthly goods carelessly instead of praising the Creator and stewarding creation with reverence?",
        confessionPhrase: "failed to care reverently for God's creation and earthly gifts",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["franciscan"],
        cccRef: "CCC 2415–2418; Canticle of the Creatures",
      },
      {
        id: "char-fra-5",
        categoryId: "charism-franciscan",
        questionText:
          "Meekness & Joyful Penance: Have I practiced penance with gloom or self-righteousness, or resented small humiliations instead of embracing humble conversion?",
        confessionPhrase: "failed in meekness and joyful, humble penance",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["franciscan"],
        cccRef: "CCC 1430–1435; St. Francis, Admonitions 19",
      },
    ],
  },

  salesian: {
    id: "charism-salesian",
    title: "Salesian Devout Life Examen",
    shortTitle: "Salesian",
    description:
      "Examining holiness in ordinary lay life, gentleness with self and neighbor, direction of intention, and the little virtues (St. Francis de Sales; CCC 1829, 2013).",
    questions: [
      {
        id: "char-sal-1",
        categoryId: "charism-salesian",
        questionText:
          "Duties of State in Lay Life: Have I neglected my concrete responsibilities to family, work, or community while pursuing self-chosen distractions?",
        confessionPhrase: "neglected the ordinary duties of my state in life",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["salesian"],
        cccRef: "CCC 2013, 2427; St. Francis de Sales, Intro. Devout Life I.3",
      },
      {
        id: "char-sal-2",
        categoryId: "charism-salesian",
        questionText:
          "Gentleness with Self & Neighbor: Have I treated others harshly — or scolded myself bitterly after stumbling instead of rising gently in humility?",
        confessionPhrase: "failed in Salesian gentleness toward my neighbor or myself",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["salesian"],
        cccRef: "CCC 1829, 2559; Intro. Devout Life III.8–9",
        pastoralNote:
          "St. Francis de Sales counsels patience with everyone, and above all with yourself: rise gently when you fall and return quietly to God.",
      },
      {
        id: "char-sal-3",
        categoryId: "charism-salesian",
        questionText:
          "Direction of Intention: Have I plunged through my day without offering my ordinary tasks to God or pausing to renew my love for Him?",
        confessionPhrase: "neglected to direct my daily intentions and ordinary tasks to God",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["salesian"],
        cccRef: "CCC 1752, 2697; Intro. Devout Life II.10–13",
      },
      {
        id: "char-sal-4",
        categoryId: "charism-salesian",
        questionText:
          "The Little Virtues: Have I overlooked everyday humility, cheerfulness, courtesy, and bearing with others' quirks while longing for dramatic heroism?",
        confessionPhrase: "neglected the little virtues of patience, courtesy, and humility",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["salesian"],
        cccRef: "CCC 1803, 1829; Intro. Devout Life III.1",
      },
      {
        id: "char-sal-5",
        categoryId: "charism-salesian",
        questionText:
          "Freedom from Anxious Hurry: Have I surrendered to frantic worry and agitation instead of working diligently in calm trust in God's Providence?",
        confessionPhrase: "yielded to anxious hurry instead of peaceful trust in God's Providence",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["salesian"],
        cccRef: "CCC 305, 2547; Intro. Devout Life III.10",
      },
    ],
  },

  hesychast: {
    id: "charism-hesychast",
    title: "Hesychast Watchfulness (Nepsis) Examen",
    shortTitle: "Hesychast",
    description:
      "Examining custody of the heart, the Jesus Prayer, watchfulness over thoughts (logismoi), and fasting united with charity (Eastern Catholic patristic tradition; CCEO & CCC 2667).",
    questions: [
      {
        id: "char-hes-1",
        categoryId: "charism-hesychast",
        questionText:
          "Custody of the Heart (Nepsis): Have I let my mind drift carelessly into vanity, resentment, or noise instead of keeping sober watchfulness before God?",
        confessionPhrase: "neglected sober watchfulness and custody of the heart",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["hesychast"],
        cccRef: "CCC 2517, 2725; CCEO Can. 13",
      },
      {
        id: "char-hes-2",
        categoryId: "charism-hesychast",
        questionText:
          "Fidelity to the Jesus Prayer: Have I neglected calling upon the Holy Name of Jesus with humility and remembrance of God throughout the day?",
        confessionPhrase: "neglected remembrance of God and the Jesus Prayer",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["hesychast"],
        cccRef: "CCC 2667–2668; Philokalia",
      },
      {
        id: "char-hes-3",
        categoryId: "charism-hesychast",
        questionText:
          "Watchfulness over Thoughts (Logismoi): Have I entertained and conversed with tempting, proud, or judgmental thoughts instead of cutting them off promptly with prayer?",
        confessionPhrase: "entertained tempting or judgmental thoughts instead of turning to prayer",
        matterGravity: "light",
        phraseStyle: "countable",
        traditions: ["catholic"],
        spiritualities: ["hesychast"],
        cccRef: "CCC 2847; St. Hesychios of Sinai",
        pastoralNote:
          "An uninvited thought (logismos) knocking at the door of the mind is not a sin; sin begins only when we knowingly welcome and dwell upon it (CCC 2847).",
      },
      {
        id: "char-hes-4",
        categoryId: "charism-hesychast",
        questionText:
          "Fasting with Charity: Have I fasted with irritation, pride, or judgment of others rather than uniting bodily abstinence with almsgiving and mercy?",
        confessionPhrase: "separated fasting from humility, charity, and mercy",
        matterGravity: "light",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["hesychast"],
        cccRef: "CCC 1434, 1438; CCEO Can. 882",
      },
      {
        id: "char-hes-5",
        categoryId: "charism-hesychast",
        questionText:
          "Stillness (Hesychia) & Forgiveness: Have I nursed remembrance of wrongs (mnisikakia) or inner agitation instead of forgiving from the heart so my prayer may be pure?",
        confessionPhrase: "held onto remembrance of wrongs instead of forgiving from the heart",
        matterGravity: "context_dependent",
        phraseStyle: "state",
        traditions: ["catholic"],
        spiritualities: ["hesychast"],
        cccRef: "CCC 2717, 2840–2845",
      },
    ],
  },
};

// ─── Filtering & Construction Helpers ────────────────────────────────────────

type AnyTraditionProfile = TraditionProfile | EffectiveTraditionProfile;

const ADULT_VOCATION_ORDER: Exclude<VocationPackId, "general" | "children">[] = [
  "single",
  "married",
  "parent",
  "teen_student",
  "clergy_religious",
];

const getRiteIdFromProfile = (profile: AnyTraditionProfile): LiturgicalRiteId =>
  "riteId" in profile ? profile.riteId : "roman_ordinary";

const getSpiritualityIdFromProfile = (
  profile: AnyTraditionProfile,
): SpiritualityId =>
  "spirituality" in profile ? (profile.spirituality?.id ?? "none") : "none";

const isEasternCatholicRite = (riteId: LiturgicalRiteId): boolean =>
  EASTERN_CATHOLIC_RITES.includes(riteId);

const matchesProfile = (
  question: ExamenQuestion,
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId,
): boolean => {
  if (question.traditions && !question.traditions.includes("catholic")) {
    return false;
  }
  if (question.rites && !question.rites.includes(riteId)) {
    return false;
  }
  if (question.excludeRites && question.excludeRites.includes(riteId)) {
    return false;
  }
  if (
    question.spiritualities &&
    (spiritualityId === "none" ||
      !question.spiritualities.includes(spiritualityId))
  ) {
    return false;
  }
  return true;
};

const matchesVocations = (
  question: ExamenQuestion,
  enabledVocations: VocationPackId[],
): boolean => {
  if (!question.vocations || question.vocations.length === 0) {
    return true;
  }
  if (question.vocations.includes("general")) {
    return true;
  }
  return question.vocations.some((v) => enabledVocations.includes(v));
};

const filterCategoryQuestions = (
  category: ExamenCategory,
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId,
): ExamenCategory | null => {
  const questions = category.questions.filter((q) =>
    matchesProfile(q, riteId, spiritualityId),
  );
  if (questions.length === 0) {
    return null;
  }
  return {
    ...category,
    questions,
  };
};

const deduplicateCategories = (
  categories: ExamenCategory[],
): ExamenCategory[] => {
  const seenCategoryIds = new Set<string>();
  const seenQuestionIds = new Set<string>();
  const result: ExamenCategory[] = [];

  for (const category of categories) {
    if (seenCategoryIds.has(category.id)) {
      continue;
    }
    const uniqueQuestions = category.questions.filter((question) => {
      if (seenQuestionIds.has(question.id)) {
        return false;
      }
      seenQuestionIds.add(question.id);
      return true;
    });
    if (uniqueQuestions.length === 0) {
      continue;
    }
    seenCategoryIds.add(category.id);
    result.push({
      ...category,
      questions: uniqueQuestions,
    });
  }

  return result;
};

const buildDecalogueCategories = (
  profile: AnyTraditionProfile,
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId,
  enabledVocations: VocationPackId[],
  quickOnly: boolean,
): ExamenCategory[] => {
  const schemas = DECALOGUE_SCHEMAS[profile.commandmentNumbering];

  return schemas
    .map((schema) => {
      const questions = DECALOGUE_QUESTIONS.filter((question) => {
        if (!question.topic || !schema.topics.includes(question.topic)) {
          return false;
        }
        if (!matchesProfile(question, riteId, spiritualityId)) {
          return false;
        }
        if (quickOnly) {
          return (
            question.isQuick === true &&
            matchesVocations(question, enabledVocations)
          );
        }
        return matchesVocations(question, enabledVocations);
      }).map((question) => ({
        ...question,
        categoryId: schema.id,
      }));

      return {
        id: schema.id,
        title: schema.title,
        shortTitle: schema.shortTitle,
        description: schema.description,
        questions,
      };
    })
    .filter((category) => category.questions.length > 0);
};

const buildTraditionSpecialCategories = (
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId,
): ExamenCategory[] => {
  const rawCategories: ExamenCategory[] = [];

  if (isEasternCatholicRite(riteId)) {
    rawCategories.push(
      EASTERN_PRECEPTS_OF_CHURCH_CATEGORY,
      EASTERN_EIGHT_PASSIONS_CATEGORY,
    );
  } else if (riteId === "roman_1962") {
    rawCategories.push(
      PRECEPTS_OF_CHURCH_CATEGORY,
      CAPITAL_SINS_CATEGORY,
      ROMAN_1962_TRADITIONAL_CATEGORY,
    );
  } else {
    rawCategories.push(PRECEPTS_OF_CHURCH_CATEGORY, CAPITAL_SINS_CATEGORY);
  }

  return deduplicateCategories(
    rawCategories
      .map((category) =>
        filterCategoryQuestions(category, riteId, spiritualityId),
      )
      .filter((category): category is ExamenCategory => category !== null),
  );
};

const buildCharismSpecialCategories = (
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId,
): ExamenCategory[] => {
  if (spiritualityId === "none") {
    return [];
  }

  const rawCategories: ExamenCategory[] = [CHARISM_CATEGORIES[spiritualityId]];
  if (spiritualityId === "hesychast") {
    rawCategories.push(EASTERN_EIGHT_PASSIONS_CATEGORY);
  }

  return deduplicateCategories(
    rawCategories
      .map((category) =>
        filterCategoryQuestions(category, riteId, spiritualityId),
      )
      .filter((category): category is ExamenCategory => category !== null),
  );
};

const adaptKidChurchCategoryForRite = (
  category: ExamenCategory,
  riteId: LiturgicalRiteId,
): ExamenCategory => {
  if (category.id !== "kids-church" || !isEasternCatholicRite(riteId)) {
    return category;
  }

  const liturgyLabel =
    riteId === "syro_malabar"
      ? "Holy Qurbana"
      : riteId === "maronite"
        ? "the Divine Liturgy (Qurbono)"
        : "the Divine Liturgy";

  const categoryTitle =
    riteId === "syro_malabar"
      ? "Holy Qurbana & Church"
      : "Divine Liturgy & Church";

  return {
    ...category,
    title: categoryTitle,
    questions: category.questions.map((question) =>
      question.id === "kid-4"
        ? {
            ...question,
            questionText: `Did I complain about going to ${liturgyLabel} or ask to skip church on Sunday without being sick?`,
            confessionPhrase: `complained about going to ${liturgyLabel}`,
          }
        : question,
    ),
  };
};

const buildChildrenCategories = (
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId,
): ExamenCategory[] =>
  CHILDREN_CATEGORIES.map((category) =>
    adaptKidChurchCategoryForRite(category, riteId),
  )
    .map((category) => filterCategoryQuestions(category, riteId, spiritualityId))
    .filter((category): category is ExamenCategory => category !== null);

const buildVocationCategories = (
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId,
  enabledVocations: VocationPackId[],
  fallbackToAllIfNoneSelected: boolean,
): ExamenCategory[] => {
  const selectedAdultVocations = ADULT_VOCATION_ORDER.filter((vocation) =>
    enabledVocations.includes(vocation),
  );

  const vocationsToInclude =
    selectedAdultVocations.length > 0
      ? selectedAdultVocations
      : fallbackToAllIfNoneSelected
        ? ADULT_VOCATION_ORDER
        : [];

  return vocationsToInclude
    .map((vocation) =>
      filterCategoryQuestions(
        VOCATION_CATEGORIES[vocation],
        riteId,
        spiritualityId,
      ),
    )
    .filter((category): category is ExamenCategory => category !== null);
};

// ─── Public Catalog API ──────────────────────────────────────────────────────

export const buildExamenCategories = (
  profile: AnyTraditionProfile,
  preset: ExamenPresetId,
  enabledVocations: VocationPackId[],
  kidMode = false,
): ExamenCategory[] => {
  const riteId = getRiteIdFromProfile(profile);
  const spiritualityId = getSpiritualityIdFromProfile(profile);

  // CRITICAL KID MODE SAFETY INVARIANT:
  // When kidMode is true, EVERY preset strictly returns ONLY safe kid-* questions.
  if (kidMode || preset === "children") {
    return buildChildrenCategories(riteId, spiritualityId);
  }

  switch (preset) {
    case "quick":
      return buildDecalogueCategories(
        profile,
        riteId,
        spiritualityId,
        enabledVocations,
        true,
      );

    case "beatitudes":
      return BEATITUDES_CATEGORIES.map((category) =>
        filterCategoryQuestions(category, riteId, spiritualityId),
      ).filter((category): category is ExamenCategory => category !== null);

    case "vocation":
      return buildVocationCategories(
        riteId,
        spiritualityId,
        enabledVocations,
        true,
      );

    case "tradition_special":
      return buildTraditionSpecialCategories(riteId, spiritualityId);

    case "charism_special":
      return buildCharismSpecialCategories(riteId, spiritualityId);

    case "full":
    default:
      return deduplicateCategories([
        ...buildDecalogueCategories(
          profile,
          riteId,
          spiritualityId,
          enabledVocations,
          false,
        ),
        ...buildTraditionSpecialCategories(riteId, spiritualityId),
        ...buildCharismSpecialCategories(riteId, spiritualityId),
        ...buildVocationCategories(
          riteId,
          spiritualityId,
          enabledVocations,
          false,
        ),
      ]);
  }
};

export const getAllQuestionsForTradition = (
  profile: AnyTraditionProfile,
  kidMode = false,
): ExamenQuestion[] => {
  const riteId = getRiteIdFromProfile(profile);
  const spiritualityId = getSpiritualityIdFromProfile(profile);

  if (kidMode) {
    return buildChildrenCategories(riteId, spiritualityId).flatMap(
      (c) => c.questions,
    );
  }

  const allAdultVocations: VocationPackId[] = [
    "general",
    ...ADULT_VOCATION_ORDER,
  ];

  const categories = deduplicateCategories([
    ...buildDecalogueCategories(
      profile,
      riteId,
      spiritualityId,
      allAdultVocations,
      false,
    ),
    ...buildTraditionSpecialCategories(riteId, spiritualityId),
    ...buildCharismSpecialCategories(riteId, spiritualityId),
    ...BEATITUDES_CATEGORIES.map((category) =>
      filterCategoryQuestions(category, riteId, spiritualityId),
    ).filter((category): category is ExamenCategory => category !== null),
    ...buildVocationCategories(
      riteId,
      spiritualityId,
      allAdultVocations,
      true,
    ),
  ]);

  return categories.flatMap((category) => category.questions);
};

// Precomputed O(1) lookup index across every question in every pack
const ALL_CATALOG_QUESTIONS: ExamenQuestion[] = [
  ...DECALOGUE_QUESTIONS,
  ...PRECEPTS_OF_CHURCH_CATEGORY.questions,
  ...EASTERN_PRECEPTS_OF_CHURCH_CATEGORY.questions,
  ...CAPITAL_SINS_CATEGORY.questions,
  ...EASTERN_EIGHT_PASSIONS_CATEGORY.questions,
  ...ROMAN_1962_TRADITIONAL_CATEGORY.questions,
  ...Object.values(CHARISM_CATEGORIES).flatMap((c) => c.questions),
  ...BEATITUDES_CATEGORIES.flatMap((c) => c.questions),
  ...CHILDREN_CATEGORIES.flatMap((c) => c.questions),
  ...ADULT_VOCATION_ORDER.flatMap((v) => VOCATION_CATEGORIES[v].questions),
];

const QUESTION_BY_ID = new Map<string, ExamenQuestion>(
  ALL_CATALOG_QUESTIONS.map((question) => [question.id, question]),
);

/** Legacy ID aliases preserved for backward compatibility with earlier sin entries. */
const LEGACY_QUESTION_ID_ALIASES: Record<string, string> = {
  "3-11": "cp-4",
  "orth-passion-1": "ep-1",
  "orth-passion-2": "ep-2",
  "orth-passion-3": "ep-3",
  "orth-passion-4": "ep-4",
  "orth-passion-5": "ep-5",
  "orth-passion-6": "ep-6",
  "orth-passion-7": "ep-7",
  "orth-passion-8": "ep-8",
};

export const findExamenQuestionById = (
  id: string,
): ExamenQuestion | undefined => {
  const direct = QUESTION_BY_ID.get(id);
  if (direct) {
    return direct;
  }
  const alias = LEGACY_QUESTION_ID_ALIASES[id];
  return alias ? QUESTION_BY_ID.get(alias) : undefined;
};
