import type {
  IndulgenceWorkOption,
  TraditionId,
  TraditionProfile,
} from "@/traditions/types";

export const TRADITION_PROFILES: Record<TraditionId, TraditionProfile> = {
  catholic: {
    id: "catholic",
    name: "Roman Catholic",
    shortName: "Catholic",
    subtitle: "Order of Penance (2023) · Augustinian Decalogue",
    description:
      "Sacrament of Penance and Reconciliation rooted in the Catechism of the Catholic Church, the 2023 Order of Penance, the Five Precepts, and optional Plenary Indulgence tracking.",
    commandmentNumbering: "augustinian",
    defaultRiteVariantId: "order_of_penance_2023",
    defaultActOfContritionId: "catholic_contrition_traditional",
    features: {
      showIndulgences: true,
      showPreceptsOfChurch: true,
      showMortalVenialDiscernment: true,
      showEucharisticAbstentionNotice: true,
      showSinCountPicker: true,
      showAssignedPenanceTracker: true,
      showPerfectContritionGuide: true,
      showIgnatianDiscernment: true,
      showEnumerationFreedomBanner: false,
    },
    terminology: {
      sacramentName: "Sacrament of Penance & Reconciliation",
      shortSacramentName: "Confession",
      confessorTitle: "Priest",
      confessorAddress: "Father",
      boothLabel: "Confessional",
      penanceLabel: "Assigned Penance",
      penanceEmptyHint:
        "Record the prayers, almsgiving, or work of mercy assigned by the priest so you can complete it faithfully.",
      graveSinTerm: "Mortal Sin",
      lightSinTerm: "Venial Sin",
      eucharisticNoticeTitle: "Before Receiving Holy Communion",
      eucharisticNoticeBody:
        "Anyone conscious of a grave (mortal) sin must receive sacramental absolution before receiving Holy Communion (CCC 1385; CIC Can. 916). While awaiting Confession, you may unite yourself to Christ through an Act of Spiritual Communion and an Act of Perfect Contrition.",
      eucharisticNoticeRef: "CCC 1385, 1452; CIC Can. 916",
      specialExamenPackTitle: "Precepts & Capital Sins",
      specialExamenPackDescription:
        "The Five Precepts of the Church (CCC 2041–2043) and the Seven Capital Sins (CCC 1866).",
      journalExamenTitle: "Daily Ignatian Examen",
    },
    sinClassifications: [
      {
        key: "mortal",
        label: "Mortal Sin",
        shortLabel: "Mortal",
        description:
          "Grave matter committed with full knowledge and deliberate consent (CCC 1857). Confess by kind and approximate number.",
        isGrave: true,
        tone: "danger",
        requiresCount: true,
      },
      {
        key: "venial",
        label: "Venial Sin",
        shortLabel: "Venial",
        description:
          "Wounds charity without destroying sanctifying grace. Helpful and healing to confess regularly (CCC 1458).",
        isGrave: false,
        tone: "warning",
        requiresCount: false,
      },
      {
        key: "unsure",
        label: "Unsure / Discern with Priest",
        shortLabel: "Unsure",
        description:
          "When uncertain about gravity or full consent, bring it humbly to the priest without scrupulosity.",
        isGrave: false,
        tone: "info",
        requiresCount: false,
      },
    ],
    defaultGraveSeverity: "mortal",
    defaultLightSeverity: "venial",
    defaultUncertainSeverity: "unsure",
    graveSeverityKeys: ["mortal"],
    authoritativeSources: [
      "Catechism of the Catholic Church (CCC §§1422–1498, 1735, 1854–1876, 2041–2557)",
      "Order of Penance (Revised English Edition, ICEL / USCCB, 2023)",
      "Code of Canon Law (1983, Canons 916, 919, 959–997, 1246–1253)",
      "Enchiridion Indulgentiarum (Manual of Indulgences, 4th ed., 1999, Norms 18–20)",
      "St. Ignatius of Loyola, Spiritual Exercises (Daily Examen & Discernment)",
    ],
    pastoralSummary:
      "Confession is Christ's tribunal of mercy, not a courtroom of fear. For a sin to be mortal, three conditions must be met simultaneously: grave matter, full knowledge, and deliberate consent (CCC 1857). When in doubt, trust God's mercy and speak honestly with your confessor.",
    recommendedCadenceDays: 30,
    mortalConditionsNote:
      "All three conditions are required simultaneously for mortal sin: (1) grave matter, (2) full knowledge of its sinfulness, and (3) deliberate consent of the will (CCC 1857). Habit, anxiety, fear, or psychological distress can lessen culpability (CCC 1735).",
  },

  orthodox: {
    id: "orthodox",
    name: "Eastern Orthodox",
    shortName: "Orthodox",
    subtitle: "Holy Mystery of Confession · Septuagint Decalogue",
    description:
      "Therapeutic healing of the soul standing before Christ in the Cross and Holy Gospel, incorporating the Eight Principal Passions and Slavic or Greek rites.",
    commandmentNumbering: "septuagint_philonic",
    defaultRiteVariantId: "orthodox_slavic",
    defaultActOfContritionId: "orthodox_jesus_prayer",
    features: {
      showIndulgences: false,
      showPreceptsOfChurch: false,
      showMortalVenialDiscernment: false,
      showEucharisticAbstentionNotice: true,
      showSinCountPicker: false,
      showAssignedPenanceTracker: true,
      showPerfectContritionGuide: false,
      showIgnatianDiscernment: false,
      showEnumerationFreedomBanner: false,
    },
    terminology: {
      sacramentName: "Holy Mystery of Confession",
      shortSacramentName: "Confession",
      confessorTitle: "Spiritual Father / Priest",
      confessorAddress: "Father",
      boothLabel: "Before the Cross & Gospel",
      penanceLabel: "Spiritual Rule / Epitimia",
      penanceEmptyHint:
        "Note any prayer rule, fasting guidance, or spiritual medicine (epitimia) recommended by your spiritual father.",
      graveSinTerm: "Weighty Burden",
      lightSinTerm: "Ongoing Passion",
      eucharisticNoticeTitle: "Preparation for the Holy Mysteries",
      eucharisticNoticeBody:
        "In Orthodox pastoral practice, sins weighing heavily on the conscience are brought to your spiritual father in Confession before approaching the Holy Chalice (1 Cor. 11:27–29). Seek your priest's blessing regarding your preparation and communion discipline.",
      eucharisticNoticeRef: "1 Cor. 11:27–29; Orthodox Pastoral Tradition",
      specialExamenPackTitle: "The Eight Principal Passions",
      specialExamenPackDescription:
        "Classic patristic examination of the root passions (Evagrius Ponticus & St. John Climacus).",
      journalExamenTitle: "Evening Watchfulness (Nepsis)",
    },
    sinClassifications: [
      {
        key: "weighty_burden",
        label: "Weighty Sin / Burden",
        shortLabel: "Weighty",
        description:
          "A serious wound to the soul or neighbor that should be brought promptly to your spiritual father for healing.",
        isGrave: true,
        tone: "danger",
      },
      {
        key: "ongoing_passion",
        label: "Ongoing Passion",
        shortLabel: "Passion",
        description:
          "A recurring habit or disordered inclination of the heart needing watchful prayer and spiritual counsel.",
        isGrave: false,
        tone: "warning",
      },
      {
        key: "general_failing",
        label: "Everyday Falling Short",
        shortLabel: "Failing",
        description:
          "Daily stumbles in speech, patience, or attentiveness offered honestly to Christ the Physician.",
        isGrave: false,
        tone: "neutral",
      },
    ],
    defaultGraveSeverity: "weighty_burden",
    defaultLightSeverity: "ongoing_passion",
    defaultUncertainSeverity: "general_failing",
    graveSeverityKeys: ["weighty_burden"],
    authoritativeSources: [
      "The Holy Scriptures (Septuagint Psalter, Gospel of Luke, 1 Corinthians 11)",
      "Great Book of Needs (Trebnik) & Mega Euchologion — Mystery of Repentance",
      "St. John Climacus, The Ladder of Divine Ascent & Evagrius Ponticus (Eight Principal Passions)",
      "St. Ephrem the Syrian, Prayer of Repentance & The Philokalia (Nepsis)",
      "Orthodox Pastoral Theology of Confession and Spiritual Fatherhood",
    ],
    pastoralSummary:
      "The Church is a spiritual hospital, and Confession is not a legal courtroom but an encounter with Christ the Physician. Rather than dividing sins into rigid legal tiers, bring every wound and passion openly before the Cross and Gospel to be healed.",
    recommendedCadenceDays: 30,
  },

  anglican: {
    id: "anglican",
    name: "Anglican / Episcopal",
    shortName: "Anglican",
    subtitle: "Reconciliation of a Penitent · Book of Common Prayer",
    description:
      "Grounded in the Book of Common Prayer (Forms One & Two), the Baptismal Covenant, sins of commission and omission, and classical Anglican pastoral freedom.",
    commandmentNumbering: "septuagint_philonic",
    defaultRiteVariantId: "anglican_bcp_form_1",
    defaultActOfContritionId: "anglican_contrition",
    features: {
      showIndulgences: false,
      showPreceptsOfChurch: false,
      showMortalVenialDiscernment: false,
      showEucharisticAbstentionNotice: false,
      showSinCountPicker: false,
      showAssignedPenanceTracker: true,
      showPerfectContritionGuide: false,
      showIgnatianDiscernment: true,
      showEnumerationFreedomBanner: true,
    },
    terminology: {
      sacramentName: "Reconciliation of a Penitent",
      shortSacramentName: "Reconciliation",
      confessorTitle: "Priest",
      confessorAddress: "Father / Mother",
      boothLabel: "Reconciliation Room",
      penanceLabel: "Counsel & Acts of Amendment",
      penanceEmptyHint:
        "Record any godly counsel, prayers, or acts of restitution and amendment discussed with your priest.",
      graveSinTerm: "Weighty Sin",
      lightSinTerm: "General Failing",
      enumerationBannerText: "All may, some should, none must.",
      enumerationBannerRef: "Classical Anglican Pastoral Maxim · BCP Reconciliation of a Penitent",
      specialExamenPackTitle: "Baptismal Covenant & Commission/Omission",
      specialExamenPackDescription:
        "Examining life by the promises of Holy Baptism and things done and left undone (BCP).",
      journalExamenTitle: "Daily Self-Examination",
    },
    sinClassifications: [
      {
        key: "weighty_burden",
        label: "Weighty Sin",
        shortLabel: "Weighty",
        description:
          "A serious offense against God or neighbor weighing heavily on your conscience.",
        isGrave: true,
        tone: "danger",
      },
      {
        key: "general_failing",
        label: "Sin of Commission",
        shortLabel: "Commission",
        description:
          "Things done contrary to God's law in thought, word, or deed.",
        isGrave: false,
        tone: "warning",
      },
      {
        key: "omission",
        label: "Sin of Omission",
        shortLabel: "Omission",
        description:
          "Good things left undone through neglect, fear, or indifference.",
        isGrave: false,
        tone: "info",
      },
    ],
    defaultGraveSeverity: "weighty_burden",
    defaultLightSeverity: "general_failing",
    defaultUncertainSeverity: "general_failing",
    graveSeverityKeys: ["weighty_burden"],
    authoritativeSources: [
      "The Book of Common Prayer (1979 ECUSA & 2019 ACNA) — Reconciliation of a Penitent",
      "The Baptismal Covenant & Summary of the Law (Matthew 22:37–40)",
      "Classical Anglican Moral & Ascetical Theology (Jeremy Taylor, Holy Living)",
      "Anglican Pastoral Maxim: 'All may, some should, none must.'",
    ],
    pastoralSummary:
      "In the Anglican way, sacramental Reconciliation is offered freely as a ministry of grace, counsel, and assurance ('All may, some should, none must'). Honest self-examination looks at both what we have done and what we have left undone, leading us back to joyful amendment of life.",
    recommendedCadenceDays: 60,
  },

  lutheran: {
    id: "lutheran",
    name: "Lutheran",
    shortName: "Lutheran",
    subtitle: "Individual Confession & Absolution · Small Catechism",
    description:
      "Centered on Christ's Gospel promise in the Office of the Keys, Luther's Small Catechism Chief Part V, the Augustinian Decalogue, and the Table of Duties (Haustafel).",
    commandmentNumbering: "augustinian",
    defaultRiteVariantId: "lutheran_small_catechism",
    defaultActOfContritionId: "lutheran_psalm51_contrition",
    features: {
      showIndulgences: false,
      showPreceptsOfChurch: false,
      showMortalVenialDiscernment: false,
      showEucharisticAbstentionNotice: false,
      showSinCountPicker: false,
      showAssignedPenanceTracker: false,
      showPerfectContritionGuide: false,
      showIgnatianDiscernment: false,
      showEnumerationFreedomBanner: true,
    },
    terminology: {
      sacramentName: "Individual Confession & Absolution",
      shortSacramentName: "Confession",
      confessorTitle: "Pastor / Confessor",
      confessorAddress: "Pastor",
      boothLabel: "Private Confession",
      penanceLabel: "Pastoral Counsel Note",
      penanceEmptyHint:
        "Absolution is completely free in Christ — optionally jot down any Scripture or encouragement your pastor shared.",
      graveSinTerm: "Troubling Burden",
      lightSinTerm: "Daily Failing",
      enumerationBannerText:
        "Enumeration of every sin is not required — Augsburg Confession Art. XI.",
      enumerationBannerRef: "Augsburg Confession Art. XI & XXV; Small Catechism Part V",
      specialExamenPackTitle: "Table of Duties (Haustafel) & Office of the Keys",
      specialExamenPackDescription:
        "Examining your daily calling and trust in Christ's absolution (Luther's Small Catechism).",
      journalExamenTitle: "Evening Confession & Thanksgiving",
    },
    sinClassifications: [
      {
        key: "weighty_burden",
        label: "Troubling Burden",
        shortLabel: "Burden",
        description:
          "A specific sin you know and feel in your heart that troubles your conscience (Small Catechism Part V).",
        isGrave: true,
        tone: "danger",
      },
      {
        key: "general_failing",
        label: "Daily Failing",
        shortLabel: "Failing",
        description:
          "Everyday sins in thought, word, and deed within your calling and relationships.",
        isGrave: false,
        tone: "warning",
      },
      {
        key: "omission",
        label: "Neglect of Vocation",
        shortLabel: "Omission",
        description:
          "Failing to serve neighbor faithfully in your station of life.",
        isGrave: false,
        tone: "info",
      },
    ],
    defaultGraveSeverity: "weighty_burden",
    defaultLightSeverity: "general_failing",
    defaultUncertainSeverity: "general_failing",
    graveSeverityKeys: ["weighty_burden"],
    authoritativeSources: [
      "The Book of Concord (1580): Augsburg Confession Articles XI, XII, & XXV",
      "Martin Luther, Small Catechism (Ten Commandments, Confession, Table of Duties / Haustafel)",
      "Martin Luther, Large Catechism (A Brief Exhortation to Confession)",
      "Lutheran Service Book (2006) — Individual Confession and Absolution",
    ],
    pastoralSummary:
      "Confession has two parts: first, that we confess our sins; and second, that we receive absolution — forgiveness from the pastor as from God Himself, not doubting, but firmly believing that by it our sins are forgiven before God in heaven (Small Catechism Part V). No penance pays for sin; Christ has paid it all.",
    recommendedCadenceDays: 60,
  },
};

export const TRADITION_LIST: TraditionProfile[] = [
  TRADITION_PROFILES.catholic,
  TRADITION_PROFILES.orthodox,
  TRADITION_PROFILES.anglican,
  TRADITION_PROFILES.lutheran,
];

export const getTraditionProfile = (id: TraditionId): TraditionProfile =>
  TRADITION_PROFILES[id] ?? TRADITION_PROFILES.catholic;

/**
 * Standard plenary-indulgenced daily works from the Enchiridion Indulgentiarum (4th ed., 1999).
 * Usual conditions (Norm 20): sacramental confession (~20 days before/after), Eucharistic Communion,
 * prayer for the Pope's intentions, and complete detachment from all sin (otherwise partial).
 */
export const DAILY_INDULGENCE_WORKS: IndulgenceWorkOption[] = [
  {
    id: "eucharistic_adoration",
    title: "Eucharistic Adoration (30 Minutes)",
    description:
      "Devout adoration of the Most Blessed Sacrament for at least half an hour.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 7 §1, 1°",
    typicalDuration: "30 min",
  },
  {
    id: "sacred_scripture",
    title: "Sacred Scripture Reading (30 Minutes)",
    description:
      "Reading or listening to Sacred Scripture as spiritual reading with the veneration due to the Word of God for at least half an hour.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 30",
    typicalDuration: "30 min",
  },
  {
    id: "stations_of_cross",
    title: "Stations of the Cross",
    description:
      "Piously making the Way of the Cross before lawfully erected stations while meditating on the Passion and Death of the Lord.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 13 §2",
    typicalDuration: "20–30 min",
  },
  {
    id: "group_rosary",
    title: "Family, Group, or Church Rosary",
    description:
      "Reciting five decades of the Marian Rosary continuously in a church or oratory, or together in a family, religious community, or pious group, with meditation on the mysteries.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 17 §1, 1°",
    typicalDuration: "20 min",
  },
  {
    id: "first_friday_sacred_heart",
    title: "Sacred Heart / First Friday Devotion",
    description:
      "Devout reparation to the Most Sacred Heart of Jesus (plenary for public recitation of the Act of Reparation 'Iesu dulcissime' on the Solemnity of the Sacred Heart; partial on other days).",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 3",
    typicalDuration: "15–30 min",
  },
  {
    id: "custom_work",
    title: "Custom Indulgenced Work",
    description:
      "Another plenary-indulgenced work (e.g., cemetery visit Nov 1–8, Veni Creator on Jan 1 / Pentecost, Te Deum on Dec 31, Tantum Ergo on Holy Thursday, Urbi et Orbi blessing).",
    enchiridionRef: "Enchiridion Indulgentiarum (1999)",
    isCustom: true,
  },
];

/**
 * 31 thoughtful, rotating daily examination prompts (one for each calendar day of the month).
 */
export const DAILY_EXAMEN_PROMPTS: string[] = [
  "Where did I notice God's quiet goodness today, and did I pause to thank Him?",
  "Whose burden could I have lightened today with a patient word or small kindness?",
  "Was my speech today truthful, gentle, and building others up — or sharp and hasty?",
  "What moment today drew me closest to peace, and what moment pulled me into restlessness?",
  "Did I guard my attention for prayer and the people in front of me, or lose it to distraction?",
  "How did I respond today when plans changed, traffic slowed, or someone tested my patience?",
  "Is there anyone I am silently resenting or avoiding whom God is inviting me to forgive?",
  "Did I act today to please God in secret, or mainly to be noticed and praised by others?",
  "Where did I resist a quiet prompting of grace today out of comfort or fear?",
  "Did I treat the people closest to me — family, spouse, housemates, friends — with the courtesy I show strangers?",
  "What did I worry about most today, and can I place it into God's hands tonight?",
  "Did I speak about anyone behind their back today in a way I would regret if they stood beside me?",
  "How generously did I use my time, energy, and resources for those in need?",
  "When temptation knocked today, did I step away quickly or linger near the edge?",
  "What small duty of my daily calling did I neglect or rush through carelessly today?",
  "Did I listen with real presence when someone spoke to me today?",
  "Where did pride make it hard for me to admit I was wrong or ask for help?",
  "Did I envy someone else's gifts, success, or ease instead of rejoicing for them?",
  "How did my choices around food, drink, rest, and screens serve my love of God and neighbor?",
  "Did I remember the poor, the lonely, or the suffering in my prayers or actions today?",
  "If someone watched my actions today without hearing my words, what would they learn about Christ?",
  "Where did I judge another person's motives hastily without knowing their struggles?",
  "Did I keep my promises today — even the small ones that seemed easy to forget?",
  "What consolation or quiet joy lingered in my heart today?",
  "Was there a moment of fear or shame when I held back from doing what I knew was right?",
  "Did I honor the dignity of every person I encountered today — online and in person?",
  "What habit is slowly shaping my heart right now, and is it leading me toward freedom or captivity?",
  "Have I been grateful for the ordinary blessings of my life, or quick to complain?",
  "Who needs my forgiveness, my apology, or my prayer before tomorrow begins?",
  "Did I seek God's will in my decisions today, or only ask Him to bless my own plans?",
  "As this month closes, what single grace do I most want to ask of the Lord for the days ahead?",
];
