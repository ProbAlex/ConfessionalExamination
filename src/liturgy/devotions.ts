import type { LiturgicalRiteId } from "@/types";
import type { DevotionalPrayerText } from "./hours";

// Re-export exhaustive Catholic Chaplets & Prayer Beads catalog and builders
export * from "./chapletsCatalog";

// Re-export Canonical Hours of the Day, Angelus/Regina Caeli & Compline
export * from "./hours";

// ---------------------------------------------------------------------------
// Shared Devotional Types (Stations, Virtues, Calm Anchor, Novenas)
// ---------------------------------------------------------------------------

export interface StationOfTheCross {
  number: number;
  title: string;
  scriptureCitation: string;
  adorationVerse: string;
  adorationResponse: string;
  meditation: string;
  stabatMaterLatin: string;
  stabatMaterEnglish: string;
  prayer: string;
}

export interface StationsIndulgenceMetadata {
  grantRef: string;
  type: "plenary";
  summary: string;
  conditionsNote: string;
}

export interface VirtuePairing {
  id: string;
  virtue: string;
  vice: string;
  cccRef: string;
  description: string;
  dailyPractice: string;
  aspiration: string;
  easternPassions?: boolean;
}

export interface CalmAnchorContent {
  bannerTitle: string;
  bannerBody: string;
  citation: string;
  breathingCue: string;
  kidModeSteps?: string[];
  prayers: DevotionalPrayerText[];
}

export interface NovenaDayPrompt {
  day: number;
  theme: string;
  reflection: string;
  prayer: string;
}

export interface NovenaPreset {
  id: string;
  title: string;
  patronOrTitle: string;
  subtitle: string;
  feastNote?: string;
  openingNote: string;
  isCustom?: boolean;
  days: NovenaDayPrompt[];
}

// ---------------------------------------------------------------------------
// 1. Fourteen Stations of the Cross (Way of the Cross)
// ---------------------------------------------------------------------------

const ADORATION_VERSE = "We adore You, O Christ, and we praise You.";
const ADORATION_RESPONSE =
  "Because by Your holy Cross You have redeemed the world.";

export const STATIONS_INDULGENCE_METADATA: StationsIndulgenceMetadata = {
  grantRef: "Enchiridion Indulgentiarum, Grant 13 §2",
  type: "plenary",
  summary:
    "A plenary indulgence is granted to the faithful who make the pious exercise of the Way of the Cross before legitimately erected stations, moving from one station to the next while meditating on the Lord's Passion and Death.",
  conditionsNote:
    "Usual conditions apply: sacramental Confession (within ~20 days), Eucharistic Communion, prayer for the Pope's intentions, and complete detachment from all sin (Enchiridion Norm 20). Those legitimately impeded may still gain the indulgence by spending at least 15 minutes in devout reading and meditation on the Passion of our Lord.",
};

export const STATIONS_OF_THE_CROSS: StationOfTheCross[] = [
  {
    number: 1,
    title: "Jesus Is Condemned to Death",
    scriptureCitation: "Matthew 27:22-26",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Pilate washes his hands out of human fear and hands over the Innocent One to the clamor of the crowd. Jesus accepts an unjust sentence in silence so that we might be set free from condemnation.",
    stabatMaterLatin:
      "Stabat Mater dolorosa, iuxta Crucem lacrimosa, dum pendebat Filius.",
    stabatMaterEnglish:
      "At the Cross her station keeping, stood the mournful Mother weeping, close to Jesus to the last.",
    prayer:
      "Lord Jesus, grant me courage to stand for truth and mercy even when it costs me approval, and keep me from judging others harshly. Amen.",
  },
  {
    number: 2,
    title: "Jesus Takes Up His Cross",
    scriptureCitation: "John 19:16-17",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Jesus willingly receives the rough wooden beam onto His bruised shoulders. He transforms the wood of suffering into the throne of redeeming love.",
    stabatMaterLatin:
      "Cuius animam gementem, contristatam et dolentem, pertransivit gladius.",
    stabatMaterEnglish:
      "Through her heart, His sorrow sharing, all His bitter anguish bearing, now at length the sword had passed.",
    prayer:
      "Lord Jesus, teach me to accept the daily crosses of my vocation without resentment, uniting them to Your saving sacrifice. Amen.",
  },
  {
    number: 3,
    title: "Jesus Falls the First Time",
    scriptureCitation: "Isaiah 53:4-6",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Weakened by scourging and the weight of our sins, the Creator of heaven and earth stumbles into the dust. Yet He does not despair—He rises to keep walking for us.",
    stabatMaterLatin:
      "O quam tristis et afflicta fuit illa benedicta Mater Unigeniti!",
    stabatMaterEnglish:
      "Oh, how sad and sore distressed was that Mother highly blessed of the sole-begotten One!",
    prayer:
      "Lord Jesus, when I fall into weakness or discouragement, lift me up with Your grace so I never give up returning to You. Amen.",
  },
  {
    number: 4,
    title: "Jesus Meets His Afflicted Mother",
    scriptureCitation: "Luke 2:34-35",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Along the narrow road, the eyes of Mother and Son meet in wordless sorrow and faithful love. Simeon's prophecy is fulfilled, yet Mary's fidelity strengthens Christ's heart.",
    stabatMaterLatin:
      "Quae maerebat et dolebat, pia Mater, dum videbat Nati poenas inclyti.",
    stabatMaterEnglish:
      "Christ above in torment hangs; she beneath beholds the pangs of her dying glorious Son.",
    prayer:
      "Blessed Mother, stand beside me and all who suffer today, teaching us to remain faithful to Jesus in every trial. Amen.",
  },
  {
    number: 5,
    title: "Simon of Cyrene Helps Jesus Carry the Cross",
    scriptureCitation: "Mark 15:21",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Pressed into service while returning from the fields, Simon shares the heavy timber beside the Savior. What begins as an unexpected interruption becomes an eternal grace.",
    stabatMaterLatin:
      "Quis est homo qui non fleret, Matrem Christi si videret in tanto supplicio?",
    stabatMaterEnglish:
      "Is there one who would not weep, whelmed in miseries so deep, Christ's dear Mother to behold?",
    prayer:
      "Lord Jesus, open my eyes to those carrying heavy burdens near me today, and make me willing to serve You in them. Amen.",
  },
  {
    number: 6,
    title: "Veronica Wipes the Face of Jesus",
    scriptureCitation: "Isaiah 53:2-3",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Moved by tender compassion, Veronica steps bravely through the crowd to wipe the dust and sweat from Christ's face, and He leaves His sacred image upon her veil.",
    stabatMaterLatin:
      "Quis non posset contristari, Christi Matrem contemplari dolentem cum Filio?",
    stabatMaterEnglish:
      "Can the human heart refrain from partaking in her pain, in that Mother's pain untold?",
    prayer:
      "Lord Jesus, imprint Your likeness of mercy and humility upon my heart, that every act of kindness may reflect Your face. Amen.",
  },
  {
    number: 7,
    title: "Jesus Falls the Second Time",
    scriptureCitation: "Psalm 22:6-8",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Under the crushing weight of repeated human sin and stubborn habits, Jesus falls a second time. Still His love proves stronger than exhaustion.",
    stabatMaterLatin:
      "Pro peccatis suae gentis vidit Iesum in tormentis, et flagellis subditum.",
    stabatMaterEnglish:
      "Bruised, derided, cursed, defiled, she beheld her tender Child all with bloody scourges rent.",
    prayer:
      "Lord Jesus, forgive my repeated falls into the same faults, and renew my trust in Your patient, unfailing mercy. Amen.",
  },
  {
    number: 8,
    title: "Jesus Meets the Women of Jerusalem",
    scriptureCitation: "Luke 23:27-31",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Forgetting His own pain, Jesus pauses to console the weeping daughters of Jerusalem and calls them to genuine conversion of heart.",
    stabatMaterLatin:
      "Vidit suum dulcem Natum moriendo desolatum, dum emisit spiritum.",
    stabatMaterEnglish:
      "For the sins of His own nation, saw Him hang in desolation, till His spirit forth He sent.",
    prayer:
      "Lord Jesus, move my heart beyond shallow sentiment into real repentance and compassionate love for my family and neighbor. Amen.",
  },
  {
    number: 9,
    title: "Jesus Falls the Third Time",
    scriptureCitation: "Psalm 38:17-22",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Near the summit of Calvary, spent to the very limit of human strength, Jesus falls a third time—yet rises one final time to finish the Father's saving mission.",
    stabatMaterLatin:
      "Eia, Mater, fons amoris, me sentire vim doloris fac, ut tecum lugeam.",
    stabatMaterEnglish:
      "O thou Mother, fount of love, touch my spirit from above, make my heart with thine accord.",
    prayer:
      "Lord Jesus, strengthen all who feel overwhelmed or near despair, and grant us the grace of final perseverance. Amen.",
  },
  {
    number: 10,
    title: "Jesus Is Stripped of His Garments",
    scriptureCitation: "John 19:23-24",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Stripped of His seamless tunic before the watching crowd, Christ bears shame in silence so that we might be clothed anew in baptismal grace and purity.",
    stabatMaterLatin:
      "Fac, ut ardeat cor meum in amando Christum Deum, ut sibi complaceam.",
    stabatMaterEnglish:
      "Make me feel as thou hast felt; make my soul to glow and melt with the love of Christ my Lord.",
    prayer:
      "Lord Jesus, detach me from vanity, greed, and impurity, and clothe my soul in Your meekness and holiness. Amen.",
  },
  {
    number: 11,
    title: "Jesus Is Nailed to the Cross",
    scriptureCitation: "Luke 23:33-34",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Stretching out His hands willingly upon the wood, Jesus answers cruelty with forgiveness: 'Father, forgive them, for they do not know what they are doing.'",
    stabatMaterLatin:
      "Sancta Mater, istud agas, Crucifixi fige plagas cordi meo valide.",
    stabatMaterEnglish:
      "Holy Mother, pierce me through; in my heart each wound renew of my Savior crucified.",
    prayer:
      "Lord Jesus, help me forgive from the heart everyone who has wronged me, as You freely forgive me. Amen.",
  },
  {
    number: 12,
    title: "Jesus Dies on the Cross",
    scriptureCitation: "John 19:28-30",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Entrusting His Mother to us and commending His spirit to the Father, Jesus bows His head and offers His life in supreme love. All kneel in silent adoration.",
    stabatMaterLatin:
      "Tui Nati vulnerati, tam dignati pro me pati, poenas mecum divide.",
    stabatMaterEnglish:
      "Let me share with thee His pain, who for all my sins was slain, who for me in torments died.",
    prayer:
      "Lord Jesus, by Your saving death on the Cross, have mercy on me, on the whole world, and on all who are dying this day. Amen.",
  },
  {
    number: 13,
    title: "Jesus Is Taken Down from the Cross",
    scriptureCitation: "John 19:38-40",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Joseph of Arimathea and Nicodemus reverently lower the sacred Body of Jesus into the arms of His sorrowful Mother. Love stays faithful even in stillness and grief.",
    stabatMaterLatin:
      "Fac me tecum pie flere, Crucifixo condolere, donec ego vixero.",
    stabatMaterEnglish:
      "Let me mingle tears with thee, mourning Him who mourned for me, all the days that I may live.",
    prayer:
      "Mother of Sorrows, teach me to receive the Body of Christ in Holy Communion with reverence, purity, and tender gratitude. Amen.",
  },
  {
    number: 14,
    title: "Jesus Is Laid in the Tomb",
    scriptureCitation: "Matthew 27:57-60",
    adorationVerse: ADORATION_VERSE,
    adorationResponse: ADORATION_RESPONSE,
    meditation:
      "Wrapped in clean linen and placed in a new garden tomb, the grain of wheat rests in the earth to bring forth eternal life on Easter morning.",
    stabatMaterLatin:
      "Quando corpus morietur, fac, ut animae donetur paradisi gloria. Amen.",
    stabatMaterEnglish:
      "While my body here decays, may my soul Thy goodness praise, safe in Paradise with Thee. Amen.",
    prayer:
      "Lord Jesus, deepen my faith during seasons of silence and waiting, until I rise with You in the joy of Your Resurrection. Amen.",
  },
];

// ---------------------------------------------------------------------------
// 2. Particular Examen — Heavenly Virtues vs. Capital Sins & Eastern Passions
// ---------------------------------------------------------------------------

export const VIRTUE_PAIRINGS: VirtuePairing[] = [
  // Seven Heavenly Virtues vs. Seven Capital Sins (CCC 1803–1845, 1866)
  {
    id: "humility_pride",
    virtue: "Humility",
    vice: "Pride",
    cccRef: "CCC 1866, 2559",
    description:
      "Truthfulness before God—recognizing that every good gift comes from Him and joyfully letting others be honored.",
    dailyPractice:
      "Accept one small correction, delay, or hidden chore today without defending your ego or seeking praise.",
    aspiration: "Jesus, meek and humble of heart, make my heart like unto Thine.",
  },
  {
    id: "generosity_greed",
    virtue: "Generosity",
    vice: "Greed (Avarice)",
    cccRef: "CCC 1866, 2447",
    description:
      "Detachment from material possessions and a cheerful readiness to share time, resources, and mercy with those in need.",
    dailyPractice:
      "Give something freely today—almsgiving, attention, or patient listening—without expecting anything in return.",
    aspiration: "Lord, teach me to be generous and to trust in Your providence.",
  },
  {
    id: "chastity_lust",
    virtue: "Chastity",
    vice: "Disordered Desire (Impurity)",
    cccRef: "CCC 1866, 2337–2350",
    description:
      "The joyful integration of body and soul in self-mastery, honoring every person as made in the image of God.",
    dailyPractice:
      "Practice custody of the eyes and mind today; step away promptly from media or habits that cloud purity of heart.",
    aspiration: "Create in me a clean heart, O God, and renew a right spirit within me.",
  },
  {
    id: "meekness_wrath",
    virtue: "Meekness & Patience",
    vice: "Wrath (Anger)",
    cccRef: "CCC 1866, 2302",
    description:
      "Strength under gentle control—responding to frustration or injury with calm charity rather than sharp words or resentment.",
    dailyPractice:
      "Pause for three slow breaths before answering when irritated, choosing a gentle tone and praying for the other person.",
    aspiration: "Lord Jesus, guard my tongue and fill my heart with Your peace.",
  },
  {
    id: "temperance_gluttony",
    virtue: "Temperance",
    vice: "Gluttony (Excess)",
    cccRef: "CCC 1809, 1866",
    description:
      "Balanced moderation in food, drink, comfort, and screen time so created goods serve love of God rather than master us.",
    dailyPractice:
      "Make one small, joyful act of moderation at a meal or with screens today and offer it with gratitude.",
    aspiration: "Lord, You alone satisfy the hunger of my heart.",
  },
  {
    id: "charity_envy",
    virtue: "Brotherly Charity",
    vice: "Envy",
    cccRef: "CCC 1822, 1866, 2539",
    description:
      "Willing the true good of others and sincerely rejoicing in their blessings, talents, and success.",
    dailyPractice:
      "Thank God specifically for a blessing someone else received today, and speak a kind word encouraging them.",
    aspiration: "Lord, bless my neighbor abundantly and expand my heart in love.",
  },
  {
    id: "diligence_sloth",
    virtue: "Diligence (Zeal)",
    vice: "Sloth (Acedia)",
    cccRef: "CCC 1866, 2094, 2733",
    description:
      "Faithful, steady perseverance in prayer and daily duties—resisting spiritual listlessness and procrastination.",
    dailyPractice:
      "Begin your most important duty or prayer promptly today, offering the first five minutes with full attention to God.",
    aspiration: "Come, Holy Spirit, kindle in me the fire of Your love.",
  },

  // Eastern Catholic Eight Passions ↔ Virtues (Desert Fathers / St. John Cassian / St. John Climacus)
  {
    id: "east_abstinence_gluttony",
    virtue: "Self-Mastery (Enkrateia)",
    vice: "Gluttony (Gastrimargia)",
    cccRef: "CCC 1809, 2015",
    description:
      "Sober stewardship of bodily appetites so the heart stays light and attentive to prayer.",
    dailyPractice:
      "Eat with thanksgiving and leave a small margin of restraint in honor of Christ's fast.",
    aspiration: "Lord Jesus Christ, Son of God, have mercy on me, a sinner.",
    easternPassions: true,
  },
  {
    id: "east_purity_impurity",
    virtue: "Purity of Heart (Sophrosyne)",
    vice: "Unchastity (Porneia)",
    cccRef: "CCC 2339, 2518",
    description:
      "Guarding the senses and imagination so the whole person shines with the modesty and grace of Baptism.",
    dailyPractice:
      "Turn away at the very first intrusive thought with a quiet Jesus Prayer and a change of posture or activity.",
    aspiration: "Blessed are the pure in heart, for they shall see God.",
    easternPassions: true,
  },
  {
    id: "east_nonpossessiveness_avarice",
    virtue: "Non-Possessiveness (Aktemosyne)",
    vice: "Avarice (Philargyria)",
    cccRef: "CCC 2544–2547",
    description:
      "Freedom from anxious clinging to money and status, trusting Christ who provides for the birds of the air.",
    dailyPractice:
      "Practice quiet almsgiving or simplify one unnecessary purchase today.",
    aspiration: "In Thee, O Lord, have I hoped; let me never be put to shame.",
    easternPassions: true,
  },
  {
    id: "east_forbearance_anger",
    virtue: "Forbearance & Meekness (Praotes)",
    vice: "Anger (Orge)",
    cccRef: "CCC 2302, 2844",
    description:
      "Refusing to nurse grievances or harbor bitterness, keeping the altar of the heart at peace with every brother and sister.",
    dailyPractice:
      "Pray by name for anyone who tried your patience today before going to sleep.",
    aspiration: "O Lord and Master of my life, give me a spirit of patience and love.",
    easternPassions: true,
  },
  {
    id: "east_joy_dejection",
    virtue: "Paschal Joy & Hope (Chara)",
    vice: "Dejection / Sadness (Lype)",
    cccRef: "CCC 1817, 1832",
    description:
      "Anchoring the soul in Christ's Resurrection rather than sinking into brooding self-pity or hopeless gloom.",
    dailyPractice:
      "Name three concrete mercies from God aloud today and sing or pray a short verse of thanksgiving.",
    aspiration: "The joy of the Lord is my strength.",
    easternPassions: true,
  },
  {
    id: "east_watchfulness_acedia",
    virtue: "Watchfulness & Perseverance (Nepsis)",
    vice: "Listlessness (Acedia)",
    cccRef: "CCC 2733, 2742",
    description:
      "Quiet endurance at your post of prayer and daily work when restlessness urges you to flee into distraction.",
    dailyPractice:
      "Stay peacefully with one task or five minutes of silent prayer without checking notifications.",
    aspiration: "Lord, keep watch over the door of my heart.",
    easternPassions: true,
  },
  {
    id: "east_simplicity_vainglory",
    virtue: "Hiddenness & Simplicity",
    vice: "Vainglory (Kenodoxia)",
    cccRef: "CCC 1969, 2559",
    description:
      "Doing good quietly for the eyes of the Heavenly Father alone rather than performing for human applause.",
    dailyPractice:
      "Perform one hidden act of kindness today and tell no one about it.",
    aspiration: "Not to us, O Lord, not to us, but to Thy Name give glory.",
    easternPassions: true,
  },
  {
    id: "east_humility_pride",
    virtue: "Humility (Tapeinophrosyne)",
    vice: "Pride (Hyperephania)",
    cccRef: "CCC 2559, 2631",
    description:
      "Depending entirely upon God's mercy rather than self-sufficiency, seeing oneself truthfully as a beloved child in need of grace.",
    dailyPractice:
      "Begin and end your work today by asking God for help and thanking Him for every good outcome.",
    aspiration: "God, be merciful to me, a sinner.",
    easternPassions: true,
  },
];

// ---------------------------------------------------------------------------
// 3. Calm Anchor — Temptation Rescue (Adult & Kid Mode)
// ---------------------------------------------------------------------------

const CALM_PRAYERS: Record<string, DevotionalPrayerText> = {
  st_michael: {
    id: "calm_st_michael",
    title: "Prayer to St. Michael the Archangel",
    subtitle: "Traditional Catholic prayer of protection",
    source: "Pope Leo XIII (1886) — Public Domain",
    parallelLabel: "Latin",
    text:
      "Saint Michael the Archangel, defend us in battle; be our protection against the wickedness and snares of the adversary. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, guard and deliver us from all evil spirits who prowl about the world seeking the ruin of souls. Amen.",
    parallelText:
      "Sancte Michael Archangele, defende nos in proelio; contra nequitiam et insidias diaboli esto praesidium. Imperet illi Deus, supplices deprecamur: tuque, Princeps militiae caelestis, Satanam aliosque spiritus malignos, qui ad perditionem animarum pervagantur in mundo, divina virtute, in infernum detrude. Amen.",
  },
  memorare: {
    id: "calm_memorare",
    title: "The Memorare",
    subtitle: "Turning immediately to Our Lady's maternal intercession",
    source: "Traditional Catholic Public Domain (Pre-1931)",
    text:
      "Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to thy protection, implored thy help, or sought thy intercession was left unaided. Inspired with this confidence, I fly unto thee, O Virgin of virgins, my Mother; to thee do I come, before thee I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in thy mercy hear and answer me. Amen.",
  },
  sub_tuum: {
    id: "calm_sub_tuum",
    title: "Sub Tuum Praesidium (Beneath Thy Protection)",
    subtitle: "Oldest known Marian prayer (c. 250 AD)",
    source: "3rd-Century Alexandrian Papyrus — Public Domain",
    parallelLabel: "Latin",
    text:
      "We fly to thy patronage, O holy Mother of God; despise not our petitions in our necessities, but deliver us always from all dangers, O glorious and blessed Virgin. Amen.",
    parallelText:
      "Sub tuum praesidium confugimus, sancta Dei Genetrix; nostras deprecationes ne despicias in necessitatibus, sed a periculis cunctis libera nos semper, Virgo gloriosa et benedicta.",
  },
  jesus_prayer: {
    id: "calm_jesus_prayer",
    title: "The Jesus Prayer",
    subtitle: "Repeat slowly with steady, calm breathing",
    source: "Ancient Christian Desert Tradition — Public Domain",
    parallelLabel: "Slavonic",
    text:
      "Lord Jesus Christ, Son of God, have mercy on me, a sinner.\n\n(Breathe in gently: 'Lord Jesus Christ, Son of God.' Breathe out slowly: 'Have mercy on me, a sinner.')",
    parallelText: "Gospodi Iisuse Christe, Syne Bozhii, pomilui mia greshnago.",
  },
  psalm_51: {
    id: "calm_psalm_51",
    title: "Psalm 51:10–12 (Create in Me a Clean Heart)",
    subtitle: "Scriptural cry for inner renewal (WEB-CE)",
    source: "World English Bible Catholic Edition (Public Domain)",
    text:
      "Create in me a clean heart, O God. Renew a right spirit within me. Do not throw me from your presence, and do not take your Holy Spirit from me. Restore to me the joy of your salvation. Uphold me with a willing spirit.",
  },
  st_ephrem: {
    id: "calm_st_ephrem",
    title: "Lenten Prayer of St. Ephrem the Syrian",
    subtitle: "Beloved Eastern Catholic prayer of sober self-mastery",
    source: "St. Ephrem the Syrian (4th c.) — Hapgood 1922 Public Domain",
    text:
      "O Lord and Master of my life, take from me the spirit of sloth, faint-heartedness, lust of power, and idle talk. But give rather the spirit of chastity, humility, patience, and love to Thy servant. Yea, O Lord and King, grant me to see my own faults and not to judge my brother; for blessed art Thou unto ages of ages. Amen.",
  },
};

export function getCalmAnchorContent(
  riteId: LiturgicalRiteId,
  kidMode = false,
): CalmAnchorContent {
  if (kidMode) {
    return {
      bannerTitle: "Calm Down & Talk to Jesus",
      bannerBody:
        "Feeling upset, worried, or tempted does NOT mean you did something bad. God loves you right now, and Jesus is right beside you!",
      citation: "CCC 2847 · Hebrews 4:15",
      breathingCue: "Take 3 slow, gentle breaths while you hold your hands together.",
      kidModeSteps: [
        "1. Breathe in slowly like smelling a flower (1... 2... 3... 4).",
        "2. Breathe out gently like blowing out a birthday candle (1... 2... 3... 4).",
        "3. Whisper to Jesus: 'Jesus, help my heart feel calm and choose what is good!'",
      ],
      prayers: [
        {
          id: "kid_calm_jesus",
          title: "Short Prayer to Jesus",
          source: "Confessitron Kid Mode",
          text: "Jesus, my best Friend, please stay close to me right now. Help my heart be peaceful, kind, and brave. Amen.",
        },
        {
          id: "kid_calm_guardian_angel",
          title: "Guardian Angel Prayer",
          source: "Traditional Catholic Public Domain",
          text: "Angel of God, my guardian dear, to whom God's love commits me here, ever this day be at my side, to light and guard, to rule and guide. Amen.",
        },
        {
          id: "kid_calm_mary",
          title: "Quick Hello to Mother Mary",
          source: "Traditional Catholic Public Domain",
          text: "Mother Mary, hold my hand and pray for me right now. Amen.",
        },
      ],
    };
  }

  let prayers: DevotionalPrayerText[];
  if (riteId === "byzantine_catholic") {
    prayers = [
      CALM_PRAYERS.jesus_prayer,
      CALM_PRAYERS.sub_tuum,
      CALM_PRAYERS.st_ephrem,
      CALM_PRAYERS.psalm_51,
      CALM_PRAYERS.st_michael,
    ];
  } else if (riteId === "maronite" || riteId === "syro_malabar") {
    prayers = [
      CALM_PRAYERS.st_ephrem,
      CALM_PRAYERS.jesus_prayer,
      CALM_PRAYERS.sub_tuum,
      CALM_PRAYERS.psalm_51,
      CALM_PRAYERS.memorare,
    ];
  } else {
    prayers = [
      CALM_PRAYERS.st_michael,
      CALM_PRAYERS.memorare,
      CALM_PRAYERS.sub_tuum,
      CALM_PRAYERS.psalm_51,
      CALM_PRAYERS.jesus_prayer,
    ];
  }

  return {
    bannerTitle: "Take a slow breath. Temptation is not sin.",
    bannerBody:
      "An unwanted thought, feeling, or pull is not a sin—sin only enters with deliberate consent of the will. Step back, change your surroundings if helpful, and entrust this moment to Christ, who was tempted in every way yet remained without sin.",
    citation: "CCC 2847 · Hebrews 4:15",
    breathingCue:
      "Inhale calmly for 4 seconds · Hold 4 seconds · Exhale slowly for 6 seconds.",
    prayers,
  };
}

// ---------------------------------------------------------------------------
// 4. Nine-Day Novena Presets (Gentle, Non-Punitive Catholic Devotions)
// ---------------------------------------------------------------------------

function buildNovenaDays(
  entries: Array<[string, string, string]>,
): NovenaDayPrompt[] {
  return entries.map(([theme, reflection, prayer], idx) => ({
    day: idx + 1,
    theme,
    reflection,
    prayer,
  }));
}

export const NOVENA_PRESETS: NovenaPreset[] = [
  {
    id: "divine_mercy",
    title: "Divine Mercy Novena",
    patronOrTitle: "Jesus, King of Mercy",
    subtitle: "Nine days praying for the whole world in the ocean of Christ's mercy",
    feastNote: "Traditionally prayed from Good Friday through the Saturday before Divine Mercy Sunday, or any time of year.",
    openingNote:
      "Prayed with confidence and peace—if you miss a day, simply pick up calmly where you left off. God's mercy is never bound by perfectionism.",
    days: buildNovenaDays([
      [
        "All Mankind, Especially Sinners",
        "Entrust every soul across the earth—especially those far from God—to the compassionate Heart of Jesus.",
        "Most Merciful Jesus, whose very nature is to forgive and show compassion, receive all humanity into Your Sacred Heart and draw every sinner home to Your peace. Amen.",
      ],
      [
        "Priests and Religious",
        "Pray for the Pope, bishops, priests, deacons, and consecrated men and women who serve the Church.",
        "Most Merciful Jesus, strengthen Your priests and religious with fidelity, joy, and zeal so their lives shine with Your grace. Amen.",
      ],
      [
        "Devout and Faithful Souls",
        "Give thanks for faithful disciples whose quiet prayers and sacrifices sustain the Body of Christ.",
        "Most Merciful Jesus, grant perseverance and deeper charity to all faithful souls who strive to follow Your Gospel each day. Amen.",
      ],
      [
        "Those Who Do Not Yet Believe in God",
        "Intercede with gentle love for those who do not yet know Christ or who struggle with doubt.",
        "Most Compassionate Jesus, shine the light of Your truth and kindness into the hearts of all who seek meaning, that they may discover Your love. Amen.",
      ],
      [
        "Separated Christian Brothers and Sisters",
        "Pray for the visible unity of all who are baptized in the Name of Christ.",
        "Most Merciful Jesus, Goodness itself, heal every wound of division among Christians and draw us into the full unity You prayed for at the Last Supper. Amen.",
      ],
      [
        "The Meek, Humble, and Little Children",
        "Lift up children and all humble, gentle hearts who reflect the innocence of the Kingdom.",
        "Most Merciful Jesus, bless all children and humble souls, guarding their innocence and teaching us to trust the Father as they do. Amen.",
      ],
      [
        "Souls Who Venerate Divine Mercy",
        "Pray for all who witness to God's forgiveness and practice the corporal and spiritual works of mercy.",
        "Most Merciful Jesus, keep ever-burning in our hearts a living witness to Your mercy toward the poor, the lonely, and the repentant. Amen.",
      ],
      [
        "The Holy Souls in Purgatory",
        "Offer prayers and sacrifices for the faithful departed being purified for the vision of God.",
        "Most Merciful Jesus, pour streams of cooling grace and eternal light upon the souls in Purgatory, and welcome them into heavenly rest. Amen.",
      ],
      [
        "Lukewarm and Weary Hearts",
        "Bring before the Lord everyone who feels spiritually dry, tired, or discouraged.",
        "Most Compassionate Jesus, rekindle the flame of hope and love in every weary or lukewarm heart, beginning with my own. Jesus, I trust in You. Amen.",
      ],
    ]),
  },
  {
    id: "sacred_heart",
    title: "Novena to the Most Sacred Heart of Jesus",
    patronOrTitle: "Most Sacred Heart of Jesus",
    subtitle: "Resting in the burning love and fidelity of Christ's Heart",
    feastNote: "Especially cherished before the Solemnity of the Sacred Heart (June) and First Fridays.",
    openingNote:
      "Bring one heartfelt intention before the pierced Heart of Christ each day with quiet trust.",
    days: buildNovenaDays([
      [
        "Heart of Jesus, Furnace of Charity",
        "Contemplate how personally and steadfastly Christ loves you today.",
        "O Sacred Heart of Jesus, I place all my trust in You. Pour Your burning charity into my intention and teach me to love without measure. Amen.",
      ],
      [
        "Heart of Jesus, Meek and Humble",
        "Ask Christ to soften pride, anxiety, and harshness within your heart.",
        "Jesus, meek and humble of heart, make my heart like unto Thine, patient in trials and gentle toward everyone I meet. Amen.",
      ],
      [
        "Heart of Jesus, Patient and Most Merciful",
        "Rest in the truth that Christ never tires of forgiving a contrite heart.",
        "Sacred Heart of Jesus, rich in mercy, heal my past wounds and grant the grace I humbly ask in this novena according to Your holy will. Amen.",
      ],
      [
        "Heart of Jesus, Source of All Consolation",
        "Bring every grief, worry, or hidden burden to the Savior who wept for His friends.",
        "O Sacred Heart, comfort all who sorrow today and anchor my soul in Your unshakable peace. Amen.",
      ],
      [
        "Heart of Jesus, Obedient Unto Death",
        "Unite your daily responsibilities and crosses with Jesus' loving obedience to the Father.",
        "Lord Jesus, help me embrace the Father's will with quiet courage and trust Your timing in all things. Amen.",
      ],
      [
        "Heart of Jesus, Pierced with a Lance",
        "Give thanks for Baptism and the Eucharist flowing from Christ's open side.",
        "O Sacred Heart, deepen my hunger for the Sacraments and renew my baptismal grace. Amen.",
      ],
      [
        "Heart of Jesus, Propitiation for Our Sins",
        "Offer a small act of charity or penance today in loving reparation.",
        "Sacred Heart of Jesus, accept my humble love in reparation for my own coldness and for the indifference of the world. Amen.",
      ],
      [
        "Heart of Jesus, Peace and Reconciliation",
        "Pray for healing in families, friendships, and parishes.",
        "Prince of Peace, heal every strained relationship in my life and make our homes sanctuaries of forgiveness. Amen.",
      ],
      [
        "Heart of Jesus, Salvation of Those Who Trust in Thee",
        "Place your entire intention into Christ's hands with gratitude and peace.",
        "Most Sacred Heart of Jesus, I surrender this intention and my whole life to You, confident that Your love provides what is truly best. Amen.",
      ],
    ]),
  },
  {
    id: "st_joseph",
    title: "Novena to St. Joseph",
    patronOrTitle: "St. Joseph, Guardian of the Redeemer",
    subtitle: "Seeking the quiet strength, purity, and protection of St. Joseph",
    feastNote: "Traditionally prayed before March 19 (Solemnity of St. Joseph) or May 1 (St. Joseph the Worker).",
    openingNote:
      "St. Teresa of Avila testified that she never asked a grace of St. Joseph that he failed to obtain according to God's will.",
    days: buildNovenaDays([
      [
        "Just and Faithful Man",
        "Honor St. Joseph's upright conscience and quiet listening to God.",
        "Glorious St. Joseph, foster father of Jesus, obtain for me a faithful and upright heart attentive to God's voice. Amen.",
      ],
      [
        "Most Chaste Spouse of Mary",
        "Ask St. Joseph to guard purity of heart, speech, and family love.",
        "St. Joseph, model of pure and selfless love, protect my heart and my loved ones in holiness and respect. Amen.",
      ],
      [
        "Watchful Defender of Christ",
        "Remember how St. Joseph protected the Holy Family through danger in the night.",
        "St. Joseph, vigilant guardian of Jesus and Mary, shield my household and intercede for my intention with fatherly care. Amen.",
      ],
      [
        "Model of Workers",
        "Offer your daily labor, study, and chores alongside the carpenter of Nazareth.",
        "St. Joseph the Worker, bless the work of my hands and teach me diligence, honesty, and gratitude. Amen.",
      ],
      [
        "Lover of Poverty and Simplicity",
        "Seek contentment and freedom from anxious striving.",
        "St. Joseph, teach me to treasure the presence of Jesus above all earthly possessions. Amen.",
      ],
      [
        "Mirror of Patience",
        "Entrust delays, uncertainties, and unanswered questions to God's providence.",
        "St. Joseph, steady in exile and quiet years of waiting, obtain for me calm perseverance and trust. Amen.",
      ],
      [
        "Pillar of Families",
        "Pray for parents, children, marriages, and those longing for a loving home.",
        "St. Joseph, head of the Holy Family, strengthen every family in patience, fidelity, and daily prayer. Amen.",
      ],
      [
        "Patron of a Happy Death",
        "Remember that St. Joseph passed into eternity in the arms of Jesus and Mary.",
        "St. Joseph, pray that I may live each day in the state of grace and walk peacefully toward eternal life. Amen.",
      ],
      [
        "Patron of the Universal Church",
        "Entrust the entire Catholic Church and your personal intention to St. Joseph's intercession.",
        "O St. Joseph, patron of the Universal Church, present my intention before your foster Son, Jesus Christ, and guide me always closer to Him. Amen.",
      ],
    ]),
  },
  {
    id: "perpetual_help",
    title: "Novena to Our Lady of Perpetual Help",
    patronOrTitle: "Our Lady of Perpetual Help",
    subtitle: "Turning with childlike confidence to Mary, who points always to Jesus",
    feastNote: "Feast Day: June 27 · Popularly prayed on Wednesdays.",
    openingNote:
      "In the beloved Byzantine icon, the Child Jesus clings to His Mother's hand while Mary looks tenderly at us and gestures toward her Son.",
    days: buildNovenaDays([
      [
        "Mother Who Points to Christ",
        "Notice how Mary's gaze welcomes you and her hand directs your heart to Jesus.",
        "O Mother of Perpetual Help, lead me ever closer to your Son, Jesus, and lay my intention before His throne of mercy. Amen.",
      ],
      [
        "Refuge in Anxiety and Fear",
        "Like the Child Jesus clutching Mary's thumb, hold fast to her intercession when worried.",
        "Mary, Mother of Perpetual Help, calm my anxious thoughts and teach me quiet trust in God's care. Amen.",
      ],
      [
        "Health of the Sick",
        "Pray for physical, emotional, and spiritual healing for yourself and loved ones.",
        "Tender Mother, intercede for all who suffer in body or mind, and obtain for them comfort, strength, and peace. Amen.",
      ],
      [
        "Refuge of Sinners",
        "Approach Confession and conversion without fear, knowing Mary stands beside you.",
        "Mother of Mercy, obtain for me true contrition and joyful perseverance in God's friendship. Amen.",
      ],
      [
        "Comforter of the Afflicted",
        "Lift up everyone experiencing grief, loneliness, or financial hardship.",
        "Our Lady of Perpetual Help, console every heavy heart today and inspire me to be an instrument of compassion. Amen.",
      ],
      [
        "Help of Christians",
        "Ask Mary's protection for the Church, families, and persecuted believers.",
        "Holy Mother of God, cover the Church with your mantle of protection and renew our courage in the Faith. Amen.",
      ],
      [
        "Model of Daily Fidelity",
        "Imitate Mary's quiet yes in the ordinary moments of home and work.",
        "Blessed Virgin Mary, help me serve God faithfully in small hidden duties with joy. Amen.",
      ],
      [
        "Star of Hope",
        "Fix your eyes on heaven when the path ahead feels unclear.",
        "O Star of the Sea, guide my decisions with wisdom and keep my hope anchored in Christ. Amen.",
      ],
      [
        "Perpetual Gratitude",
        "Thank Mary in advance for her unfailing motherly intercession.",
        "O Mother of Perpetual Help, with grateful confidence I entrust my intention to your prayers, trusting always in the loving will of Jesus, your Son. Amen.",
      ],
    ]),
  },
  {
    id: "holy_spirit",
    title: "Novena to the Holy Spirit (Pentecost Novena)",
    patronOrTitle: "God the Holy Spirit",
    subtitle: "The original nine-day prayer of Mary and the Apostles in the Upper Room",
    feastNote: "Traditionally prayed between Ascension and Pentecost, or before important decisions.",
    openingNote:
      "Prayed for the sevenfold gifts and twelve fruits of the Holy Spirit (CCC 1831–1832).",
    days: buildNovenaDays([
      [
        "Come, Creator Spirit",
        "Open the doors of your heart to the indwelling Presence of God.",
        "Come, Holy Spirit, fill the hearts of Your faithful and kindle in them the fire of Your love. Amen.",
      ],
      [
        "Gift of Wisdom",
        "Ask to see people, choices, and trials through God's loving eyes.",
        "Holy Spirit, grant me the gift of Wisdom, that I may relish the things of heaven and judge all things in Your light. Amen.",
      ],
      [
        "Gift of Understanding",
        "Pray for deeper insight into Sacred Scripture and the mysteries of the Faith.",
        "Holy Spirit, illuminate my mind with Understanding so the Gospel may take living root in my soul. Amen.",
      ],
      [
        "Gift of Counsel (Right Judgment)",
        "Seek clarity and prudence for the choices and responsibilities before you.",
        "Holy Spirit, Counselor and Guide, direct my steps in truth and protect me from rash or fearful choices. Amen.",
      ],
      [
        "Gift of Fortitude (Courage)",
        "Ask for steady endurance to do what is right even when it feels difficult.",
        "Holy Spirit, strengthen me with Fortitude to persevere in goodness, honesty, and Christian witness. Amen.",
      ],
      [
        "Gift of Knowledge",
        "Learn to recognize God's fingerprints in creation and the limits of earthly things.",
        "Holy Spirit, grant me true Knowledge to use created gifts wisely and seek God above all else. Amen.",
      ],
      [
        "Gift of Piety (Reverence)",
        "Deepen childlike affection for God as Father and warm brotherhood toward every neighbor.",
        "Holy Spirit, fill my heart with joyful Piety, making prayer a delight and service a privilege. Amen.",
      ],
      [
        "Gift of Fear of the Lord (Wonder & Awe)",
        "Cultivate loving awe that dreads offending God out of deep gratitude and love.",
        "Holy Spirit, grant me loving reverence before Your majesty, keeping my conscience tender and free from sin. Amen.",
      ],
      [
        "Fruits of the Spirit",
        "Pray for charity, joy, peace, patience, kindness, goodness, generosity, gentleness, faithfulness, modesty, self-control, and chastity.",
        "Come, Holy Spirit, renew the face of the earth and bear abundant fruit in my life and in my intention. Amen.",
      ],
    ]),
  },
  {
    id: "st_jude",
    title: "Novena to St. Jude Thaddeus",
    patronOrTitle: "St. Jude, Apostle & Patron of Hopeless Causes",
    subtitle: "Steadfast Christian hope when situations feel overwhelming or impossible",
    feastNote: "Feast Day: October 28 (with St. Simon the Apostle).",
    openingNote:
      "Nothing is impossible for God (Luke 1:37). Pray each day with peaceful trust rather than superstition.",
    days: buildNovenaDays([
      [
        "Courageous Apostle of Hope",
        "Bring before God the exact burden that feels too heavy to carry alone.",
        "St. Jude, faithful Apostle and servant of Jesus Christ, intercede for me in this urgent need and strengthen my hope in God's mercy. Amen.",
      ],
      [
        "Perseverance in Faith",
        "Remember St. Jude's letter urging believers to keep themselves in the love of God (Jude 1:20–21).",
        "Glorious St. Jude, obtain for me steadfast faith when answers seem delayed or unclear. Amen.",
      ],
      [
        "Peace in Distress",
        "Hand over worry and spiraling thoughts to the Lord who calms the storm.",
        "St. Jude, friend of the troubled, pray that the peace of Christ may guard my heart and mind today. Amen.",
      ],
      [
        "Strength for the Weary",
        "Ask for fresh endurance for yourself and everyone affected by this struggle.",
        "St. Jude, sustain my spirit with quiet courage and remind me that God never abandons His children. Amen.",
      ],
      [
        "Mercy and Forgiveness",
        "Seek healing of conscience and freedom from any bitterness or regret.",
        "St. Jude, help me walk humbly in God's grace and forgive freely as Christ forgives me. Amen.",
      ],
      [
        "Light in Dark Places",
        "Trust that God is working quietly even before you see the outcome.",
        "St. Jude, ask the Lord to open a way where I see no way, according to His wise and loving providence. Amen.",
      ],
      [
        "Solidarity with Others in Need",
        "Offer today's prayer not only for yourself but for someone else carrying a hidden cross.",
        "St. Jude, bless all who feel forgotten or hopeless today, and send them concrete help and comfort. Amen.",
      ],
      [
        "Gratitude in Advance",
        "Thank God for His faithfulness across every chapter of your life so far.",
        "Lord Jesus, through the intercession of St. Jude, I thank You for hearing every cry of the poor and walking beside me. Amen.",
      ],
      [
        "Trusting Surrender",
        "Place the final outcome peacefully in the Father's hands.",
        "Most holy Apostle St. Jude, thank you for praying with me these nine days. I entrust my intention entirely to the merciful Heart of Jesus. Amen.",
      ],
    ]),
  },
  {
    id: "custom",
    title: "Custom 9-Day Novena",
    patronOrTitle: "Personal Intention",
    subtitle: "Create your own nine-day prayer journey for any saint, loved one, or grace",
    openingNote:
      "A gentle nine-day rhythm of daily prayer modeled on the Apostles waiting in prayer for Pentecost.",
    isCustom: true,
    days: buildNovenaDays([
      [
        "Day 1 · Placing Your Intention Before God",
        "Name your intention clearly before our Heavenly Father with honesty and trust.",
        "Lord Jesus, I place this intention into Your loving hands today. Hear my prayer according to Your merciful will. Amen.",
      ],
      [
        "Day 2 · Gratitude for Past Mercies",
        "Recall one way God has cared for you in the past to anchor today's prayer.",
        "Father of mercies, I thank You for every grace You have already given me, and I trust You with today. Amen.",
      ],
      [
        "Day 3 · Quiet Trust",
        "Release anxious control and rest for a silent minute in God's presence.",
        "Jesus, I trust in You. Guard my heart in peace as I wait upon Your providence. Amen.",
      ],
      [
        "Day 4 · Interceding for Others",
        "Unite your intention with everyone else who carries a similar burden today.",
        "Lord, pour Your grace not only upon my need but upon every soul facing this same struggle. Amen.",
      ],
      [
        "Day 5 · Perseverance at the Halfway Mark",
        "Stay steady in faith even if nothing has visibly changed yet.",
        "Holy Spirit, renew my strength and keep my prayer faithful, humble, and hopeful. Amen.",
      ],
      [
        "Day 6 · Humility and Conversion",
        "Ask God how He wishes to grow charity, patience, or holiness in you through this season.",
        "Lord, purify my motives and draw me closer to Your Sacred Heart through this time of prayer. Amen.",
      ],
      [
        "Day 7 · Communion of Saints",
        "Ask the Blessed Virgin Mary and your patron saints to join their prayers to yours.",
        "Holy Mary, Mother of God, and all holy angels and saints, pray for us and lift our intention to Christ. Amen.",
      ],
      [
        "Day 8 · Courage and Charity",
        "Perform one concrete act of kindness today as a living offering alongside your prayer.",
        "Lord Jesus, let my life today reflect the mercy and generosity I ask from You. Amen.",
      ],
      [
        "Day 9 · Thanksgiving and Surrender",
        "Conclude your nine days in peaceful gratitude, trusting God's wise love.",
        "Heavenly Father, I thank You for walking with me through these nine days. Your will be done in my life and in this intention, through Christ our Lord. Amen.",
      ],
    ]),
  },
];
