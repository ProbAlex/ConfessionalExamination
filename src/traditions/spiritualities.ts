import type { SpiritualityId, SpiritualityOverlay } from "@/traditions/types";

export const SPIRITUALITY_OVERLAYS: Record<SpiritualityId, SpiritualityOverlay> = {
  none: {
    id: "none",
    name: "Standard Catholic",
    shortName: "Standard",
    founderOrSource: "Universal Catholic Tradition & Catechism",
    subtitle: "Balanced parish spirituality without a specific charism overlay",
    description:
      "Classic Catholic examination, prayer, and spiritual journaling grounded directly in the Catechism of the Catholic Church and your chosen liturgical rite.",
    journalModesAdded: [
      "examen",
      "ignatian_discernment",
      "spiritual_direction",
      "lectio_divina",
    ],
    examenPackTitle: "Universal Catholic Examination",
    examenPackDescription:
      "Ten Commandments, Precepts of the Church, and the Beatitudes.",
    dailyPrompts: [
      "Where did I experience God's grace today, and how did I respond?",
      "Did I love God above all things and treat my neighbor with patience and truth?",
      "What single habit or duty is Christ inviting me to offer Him tomorrow?",
    ],
    antiScrupulosityMaxim:
      "God's mercy is always greater than our weakness; confess honestly what you clearly know, trust His absolution, and walk forward in peace.",
    antiScrupulositySource: "Catechism of the Catholic Church §§1456, 1735, 1857",
    signaturePrayerId: "catholic_before_examen",
  },

  ignatian: {
    id: "ignatian",
    name: "Ignatian",
    shortName: "Ignatian",
    founderOrSource: "St. Ignatius of Loyola (Spiritual Exercises)",
    subtitle: "Finding God in all things · Daily & Particular Examen · Discernment",
    description:
      "Rooted in the Spiritual Exercises of St. Ignatius of Loyola: noticing spiritual consolation and desolation, practicing the Particular Examen on one fault at a time, and choosing the greater glory of God (AMDG).",
    journalModesAdded: [
      "examen",
      "ignatian_discernment",
      "particular_examen",
      "spiritual_direction",
      "lectio_divina",
    ],
    examenPackTitle: "Ignatian Discernment & Particular Examen",
    examenPackDescription:
      "Discerning consolation and desolation, disordered attachments, and focused amendment (Spiritual Exercises).",
    dailyPrompts: [
      "Where did I sense spiritual consolation — peace, faith, hope, or love — drawing me toward God today?",
      "Where did desolation, agitation, or attachment pull me away from generous love?",
      "In my Particular Examen today, how faithfully did I guard against the one habit I am working to uproot?",
      "Did I act today for the greater glory of God (Ad Majorem Dei Gloriam) rather than human applause?",
    ],
    antiScrupulosityMaxim:
      "Do not call sin what is not sin. The enemy uses false scruples to exhaust a soul that truly desires to please God; trust your confessor's judgment and move forward with magnanimity.",
    antiScrupulositySource:
      "St. Ignatius of Loyola, Spiritual Exercises — Rules for Scruples (nn. 346–351)",
    signaturePrayerId: "charism_ignatian_suscipe",
  },

  benedictine: {
    id: "benedictine",
    name: "Benedictine",
    shortName: "Benedictine",
    founderOrSource: "St. Benedict of Nursia (Rule of St. Benedict)",
    subtitle: "Ora et Labora · Lectio Divina · Stability, Humility & Discretion",
    description:
      "Shaped by the Rule of St. Benedict: listening with the ear of the heart, welcoming Christ in every guest, walking the ladder of humility, and keeping a peaceful rhythm of prayer and honest work.",
    journalModesAdded: ["lectio_divina", "examen", "spiritual_direction"],
    examenPackTitle: "Benedictine Humility & Ora et Labora",
    examenPackDescription:
      "Stability of heart, custody of speech, hospitality, and peaceful fidelity to prayer and work (Rule of St. Benedict).",
    dailyPrompts: [
      "Did I listen today with the ear of my heart to God's Word in Scripture and in the people around me?",
      "Did I guard my tongue from murmuring, complaining, or idle criticism today?",
      "Did I welcome every interruption and person as if receiving Christ Himself?",
      "Was my balance of prayer, work, and rest marked by peace and moderation (discretio)?",
    ],
    antiScrupulosityMaxim:
      "Nothing harsh, nothing burdensome: discretion is the mother of virtues, so that the strong may have something to strive for and the weak may not run away in discouragement.",
    antiScrupulositySource:
      "St. Benedict of Nursia, Rule of St. Benedict (Prologue 46; Ch. 64)",
    signaturePrayerId: "charism_benedictine_prayer",
  },

  carmelite: {
    id: "carmelite",
    name: "Carmelite",
    shortName: "Carmelite",
    founderOrSource: "Sts. Teresa of Ávila, John of the Cross & Thérèse of Lisieux",
    subtitle: "Friendship with Christ · Mental Prayer · The Little Way of Trust",
    description:
      "Inspired by the great Carmelite Doctors of the Church: silent friendship with Jesus in mental prayer, detachment from vanity, and St. Thérèse's Little Way of childlike confidence in Merciful Love.",
    journalModesAdded: [
      "mental_prayer",
      "examen",
      "lectio_divina",
      "spiritual_direction",
    ],
    examenPackTitle: "Carmelite Interior Prayer & The Little Way",
    examenPackDescription:
      "Fidelity to silent prayer, gentle detachment, and small hidden acts of love (Sts. Teresa, John & Thérèse).",
    dailyPrompts: [
      "Did I spend quiet time today simply remaining in friendship with the One who I know loves me?",
      "When I noticed my weakness today, did I fall into discouragement or lift my arms like a small child to God's mercy?",
      "What small, unnoticed sacrifice or kindness did I offer Jesus with great love today?",
      "What interior attachment or noise kept my heart from resting in God alone?",
    ],
    antiScrupulosityMaxim:
      "Jesus does not demand great actions from us, but simply surrender and gratitude. Even after we stumble, He loves to lift us up in His arms when we run to Him without self-absorbed perfectionism.",
    antiScrupulositySource:
      "St. Thérèse of Lisieux, Story of a Soul (The Little Way of Confidence)",
    signaturePrayerId: "charism_carmelite_nada_te_turbe",
  },

  dominican: {
    id: "dominican",
    name: "Dominican",
    shortName: "Dominican",
    founderOrSource: "St. Dominic de Guzmán & St. Thomas Aquinas",
    subtitle: "Veritas · Contemplata Aliis Tradere · Cardinal & Theological Virtues",
    description:
      "Guided by Dominican clarity and charity: loving truth (Veritas), contemplating God's wisdom and sharing its fruits with others, and growing steadily in the theological and cardinal virtues.",
    journalModesAdded: [
      "examen",
      "lectio_divina",
      "particular_examen",
      "spiritual_direction",
    ],
    examenPackTitle: "Thomistic Virtues & Love of Truth",
    examenPackDescription:
      "Examining prudence, justice, fortitude, temperance, and fidelity to truth in charity (St. Thomas Aquinas).",
    dailyPrompts: [
      "Did I speak and defend the truth today with both clarity and genuine charity?",
      "Did my prayer and study overflow into compassionate service to others?",
      "Which cardinal virtue — prudence, justice, fortitude, or temperance — most needs God's grace in me right now?",
      "Did I seek God as my true final end, or settle for lesser goods that cannot satisfy the heart?",
    ],
    antiScrupulosityMaxim:
      "Grace does not destroy nature, but perfects it; and in God, mercy is the root of all His works. Examine your conscience with sound reason and calm honesty, never with anxious distortion.",
    antiScrupulositySource:
      "St. Thomas Aquinas, Summa Theologiae (I, q. 1, a. 8; I, q. 21, a. 4)",
    signaturePrayerId: "charism_dominican_aquinas",
  },

  franciscan: {
    id: "franciscan",
    name: "Franciscan",
    shortName: "Franciscan",
    founderOrSource: "St. Francis of Assisi & St. Clare",
    subtitle: "Gospel Simplicity · Humility · Peace & Joyful Gratitude",
    description:
      "Rooted in the Gospel poverty and joy of St. Francis and St. Clare: letting go of possessiveness, serving the poor and forgotten, praising God in creation, and becoming an instrument of Christ's peace.",
    journalModesAdded: ["examen", "lectio_divina", "spiritual_direction"],
    examenPackTitle: "Franciscan Gospel Simplicity & Peace",
    examenPackDescription:
      "Detachment from possessions, humility, care for the poor, and peacemaking (St. Francis of Assisi).",
    dailyPrompts: [
      "Where did I cling anxiously to possessions, comfort, or control instead of trusting our Heavenly Father?",
      "Did I notice and serve the poor, the overlooked, or the lonely around me today?",
      "Where did I bring Christ's peace and gentleness into a tense situation today?",
      "Did I pause to praise God with gratitude for the gift of life and His creation?",
    ],
    antiScrupulosityMaxim:
      "What a person is before God, that they are and nothing more. Keep a joyful heart in the Lord; sadness and restless anxiety belong to the enemy, never to the children of Gospel peace.",
    antiScrupulositySource:
      "St. Francis of Assisi, Admonitions (Ch. 19) & Earlier Rule",
    signaturePrayerId: "charism_franciscan_san_damiano",
  },

  salesian: {
    id: "salesian",
    name: "Salesian",
    shortName: "Salesian",
    founderOrSource: "St. Francis de Sales (Introduction to the Devout Life)",
    subtitle: "Gentle Devotion in Everyday Life · Spiritual Bouquet · Peace of Heart",
    description:
      "The premier Catholic spirituality for laypeople and for overcoming scrupulosity: St. Francis de Sales teaches that holiness blossoms right where God has planted you — with gentleness, cheerfulness, and calm perseverance.",
    journalModesAdded: [
      "salesian_bouquet",
      "examen",
      "particular_examen",
      "spiritual_direction",
    ],
    examenPackTitle: "Salesian Gentleness & Devout Life",
    examenPackDescription:
      "Gentleness toward neighbor and self, sanctifying ordinary duties, and resisting anxiety (Introduction to the Devout Life).",
    dailyPrompts: [
      "What single grace or Scripture verse ('spiritual bouquet') did I carry in my heart through today's duties?",
      "When I failed or felt impatient today, did I correct myself gently rather than with angry self-condemnation?",
      "Did I practice the 'little virtues' — kindness, cheerfulness, humility, and patience — in my ordinary state of life?",
      "Did I refuse anxiety today and leave tomorrow calmly in God's providence?",
    ],
    antiScrupulosityMaxim:
      "Have patience with all things, but first of all with yourself. Never be upset by your own imperfections; rise gently each time you fall, and remember that anxiety is the greatest obstacle to true devotion.",
    antiScrupulositySource:
      "St. Francis de Sales, Introduction to the Devout Life (Part III, Ch. 9; Part IV, Ch. 11)",
    signaturePrayerId: "charism_salesian_direction",
  },

  hesychast: {
    id: "hesychast",
    name: "Eastern Catholic Hesychast",
    shortName: "Hesychast",
    founderOrSource: "Eastern Catholic Patristic & Philokalic Tradition",
    subtitle: "Prayer of the Heart · Watchfulness (Nepsis) · Healing of Passions",
    description:
      "Living in full communion with the Catholic Church, the Hesychast tradition cultivates sober watchfulness of heart (nepsis), the unceasing Jesus Prayer, and humble surrender of the Eight Passions to Christ the Physician.",
    journalModesAdded: [
      "nepsis_watchfulness",
      "examen",
      "lectio_divina",
      "spiritual_direction",
    ],
    examenPackTitle: "Hesychast Watchfulness (Nepsis) & Passions",
    examenPackDescription:
      "Guarding thoughts (logismoi), praying the Jesus Prayer, and offering the Eight Passions to Christ the Physician.",
    dailyPrompts: [
      "When intrusive thoughts (logismoi) knocked at my heart today, did I turn quickly to the Name of Jesus?",
      "Which of the principal passions — pride, anger, acedia, greed, envy, gluttony, or vanity — tested my watchfulness today?",
      "Did I judge my neighbor today, or ask the Lord to let me see my own sins instead?",
      "Did I keep stillness of heart and gratitude before Christ our Physician?",
    ],
    antiScrupulosityMaxim:
      "Do not despair when you see your wounds: Confession is the hospital of Christ the Physician. Fall down before Him with the Jesus Prayer, trust His mercy in the Church, and let Him heal you step by step.",
    antiScrupulositySource:
      "Eastern Catholic Patristic Tradition (St. John Climacus & St. Ephrem the Syrian)",
    signaturePrayerId: "byzantine_catholic_jesus_prayer",
  },
};

export const SPIRITUALITY_LIST: SpiritualityOverlay[] = [
  SPIRITUALITY_OVERLAYS.none,
  SPIRITUALITY_OVERLAYS.ignatian,
  SPIRITUALITY_OVERLAYS.benedictine,
  SPIRITUALITY_OVERLAYS.carmelite,
  SPIRITUALITY_OVERLAYS.dominican,
  SPIRITUALITY_OVERLAYS.franciscan,
  SPIRITUALITY_OVERLAYS.salesian,
  SPIRITUALITY_OVERLAYS.hesychast,
];

export const getSpiritualityOverlay = (
  id: SpiritualityId,
): SpiritualityOverlay | null => {
  if (id === "none") {
    return null;
  }
  return SPIRITUALITY_OVERLAYS[id] ?? null;
};
