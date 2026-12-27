import type { PrayerCompanionMode, RosaryMysterySetId } from "@/types";

// ---------------------------------------------------------------------------
// Shared Chaplet, Rosary & Prayer Bead Types
// ---------------------------------------------------------------------------

export type ChapletCategory =
  | "marian"
  | "christ_passion"
  | "saints_angels"
  | "spirit_souls"
  | "eastern";

export interface ChapletDefinition {
  id: PrayerCompanionMode;
  title: string;
  shortTitle: string;
  category: ChapletCategory;
  categoryLabel: string;
  beadSummary: string;
  estimatedMinutes: string;
  description: string;
  originNote: string;
  isEastern?: boolean;
  isKidOnly?: boolean;
}

export interface RosaryMystery {
  id: string;
  set: RosaryMysterySetId;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  fruit: string;
  scriptureCitation: string;
  meditation: string;
  kidStory: string;
}

export type PrayerBeadType =
  | "sign_of_cross"
  | "crucifix"
  | "our_father"
  | "hail_mary"
  | "glory_be"
  | "mystery"
  | "closing"
  | "eternal_father"
  | "sorrowful_passion"
  | "holy_god"
  | "salutation"
  | "chotki_knot"
  | "chotki_divider"
  | "trisagion"
  | "opening";

export interface PrayerBeadStep {
  index: number;
  type: PrayerBeadType;
  label: string;
  shortLabel: string;
  prayerText: string;
  parallelText?: string;
  decadeNumber?: number;
  beadInDecade?: number;
  mystery?: RosaryMystery;
  scriptureCitation?: string;
  fruit?: string;
  isDivider?: boolean;
  isLargeBead?: boolean;
  rubric?: string;
}

export interface ChapletSequenceOptions {
  mysterySet?: RosaryMysterySetId;
  chotkiTarget?: 33 | 50 | 100 | 0;
  kidMysteryIndex?: number;
}

// ---------------------------------------------------------------------------
// Core Public Domain Catholic Prayers (Pre-1931 Traditional English & Latin)
// ---------------------------------------------------------------------------

const SIGN_OF_CROSS_EN =
  "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.";
const SIGN_OF_CROSS_LA =
  "In nomine Patris, et Filii, et Spiritus Sancti. Amen.";

const APOSTLES_CREED_EN =
  "I believe in God, the Father Almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Ghost, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried. He descended into hell; the third day He rose again from the dead; He ascended into heaven, sitteth at the right hand of God the Father Almighty; from thence He shall come to judge the living and the dead. I believe in the Holy Ghost, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.";
const APOSTLES_CREED_LA =
  "Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum, qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus, et sepultus; descendit ad inferos; tertia die resurrexit a mortuis; ascendit ad caelos, sedet ad dexteram Dei Patris omnipotentis; inde venturus est iudicare vivos et mortuos. Credo in Spiritum Sanctum, sanctam Ecclesiam catholicam, sanctorum communionem, remissionem peccatorum, carnis resurrectionem, vitam aeternam. Amen.";

const OUR_FATHER_EN =
  "Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.";
const OUR_FATHER_LA =
  "Pater noster, qui es in caelis, sanctificetur nomen tuum; adveniat regnum tuum; fiat voluntas tua, sicut in caelo et in terra. Panem nostrum cotidianum da nobis hodie; et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris; et ne nos inducas in tentationem, sed libera nos a malo. Amen.";

const HAIL_MARY_EN =
  "Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.";
const HAIL_MARY_LA =
  "Ave Maria, gratia plena, Dominus tecum; benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.";

const GLORY_BE_EN =
  "Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.";
const GLORY_BE_LA =
  "Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.";

const ACT_OF_CONTRITION_TRAD_EN =
  "O my God, I am heartily sorry for having offended Thee, and I detest all my sins because of Thy just punishments, but most of all because they offend Thee, my God, who art all-good and deserving of all my love. I firmly resolve, with the help of Thy grace, to sin no more and to avoid the near occasions of sin. Amen.";

const ACT_OF_FAITH_TRAD_EN =
  "O my God, I firmly believe that Thou art one God in three Divine Persons, Father, Son, and Holy Spirit. I believe that Thy Divine Son became man, and died for our sins, and that He will come to judge the living and the dead. I believe these and all the truths which the holy Catholic Church teaches, because Thou hast revealed them, who canst neither deceive nor be deceived. Amen.";

const ANIMA_CHRISTI_EN =
  "Soul of Christ, sanctify me.\n" +
  "Body of Christ, save me.\n" +
  "Blood of Christ, inebriate me.\n" +
  "Water from the side of Christ, wash me.\n" +
  "Passion of Christ, strengthen me.\n" +
  "O good Jesus, hear me.\n" +
  "Within Thy wounds hide me.\n" +
  "Suffer me not to be separated from Thee.\n" +
  "From the malignant enemy defend me.\n" +
  "In the hour of my death call me,\n" +
  "and bid me come unto Thee,\n" +
  "that with Thy Saints I may praise Thee\n" +
  "forever and ever. Amen.";
const ANIMA_CHRISTI_LA =
  "Anima Christi, sanctifica me. Corpus Christi, salva me. Sanguis Christi, inebria me. Aqua lateris Christi, lava me. Passio Christi, conforta me. O bone Iesu, exaudi me. Intra tua vulnera absconde me. Ne permittas me separari a te. Ab hoste maligno defende me. In hora mortis meae voca me. Et iube me venire ad te, ut cum Sanctis tuis laudem te in saecula saeculorum. Amen.";

const ETERNAL_REST_EN =
  "Eternal rest grant unto them, O Lord, and let perpetual light shine upon them. May their souls and the souls of all the faithful departed, through the mercy of God, rest in peace. Amen.";
const ETERNAL_REST_LA =
  "Requiem aeternam dona eis, Domine, et lux perpetua luceat eis. Requiescant in pace. Amen.";

const FATIMA_PRAYER_EN =
  "O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to heaven, especially those in most need of Thy mercy.";

const HAIL_HOLY_QUEEN_EN =
  "Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n\nV. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.\n\nLet us pray. O God, whose only-begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech Thee, that meditating upon these mysteries of the Most Holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.";
const HAIL_HOLY_QUEEN_LA =
  "Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia, ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.";

// ---------------------------------------------------------------------------
// Exhaustive Catalog of Catholic Chaplets & Prayer Beads (18 Adult + Kid Mode)
// ---------------------------------------------------------------------------

export const CHAPLET_CATALOG: ChapletDefinition[] = [
  // Marian
  {
    id: "rosary",
    title: "Holy Rosary",
    shortTitle: "Rosary",
    category: "marian",
    categoryLabel: "Marian",
    beadSummary: "5 decades · 59 beads",
    estimatedMinutes: "15–20 min",
    description:
      "The timeless Gospel prayer contemplating the life of Christ with His Mother across the 20 Mysteries or the traditional 15-Mystery cycle.",
    originNote: "Dominican tradition · St. Dominic & Pope St. Pius V (1569)",
  },
  {
    id: "seven_sorrows",
    title: "Chaplet of the Seven Sorrows of Mary",
    shortTitle: "7 Sorrows",
    category: "marian",
    categoryLabel: "Marian",
    beadSummary: "7×7 Hail Marys + 3",
    estimatedMinutes: "15–20 min",
    description:
      "Also called the Servite Rosary, meditating on the seven pierced sorrows of the Blessed Virgin Mary in union with Christ's Passion.",
    originNote: "Order of Servants of Mary (Servites, 13th c.) · Public Domain",
  },
  {
    id: "franciscan_crown",
    title: "Franciscan Crown (Seven Joys of Mary)",
    shortTitle: "7 Joys",
    category: "marian",
    categoryLabel: "Marian",
    beadSummary: "7 decades + 2 (72 HM)",
    estimatedMinutes: "20–25 min",
    description:
      "Seven joyful decades honoring the seven principal joys of Our Lady, traditionally totaling 72 Hail Marys for the years of her earthly life.",
    originNote: "Franciscan Order (1422) · Traditional Public Domain",
  },

  // Christ & Passion
  {
    id: "divine_mercy",
    title: "Divine Mercy Chaplet",
    shortTitle: "Divine Mercy",
    category: "christ_passion",
    categoryLabel: "Christ & Passion",
    beadSummary: "5 decades · 59 beads",
    estimatedMinutes: "7–10 min",
    description:
      "A Eucharistic offering of the Body, Blood, Soul, and Divinity of Christ to the Eternal Father for mercy on us and on the whole world.",
    originNote: "20th-century Polish devotion · Original PD closing prayer",
  },
  {
    id: "precious_blood",
    title: "Chaplet of the Most Precious Blood",
    shortTitle: "Precious Blood",
    category: "christ_passion",
    categoryLabel: "Christ & Passion",
    beadSummary: "7 mysteries · 33 OF",
    estimatedMinutes: "12–15 min",
    description:
      "Seven mysteries contemplating every shedding of Christ's redeeming Blood, prayed with 33 Our Fathers honoring His 33 years on earth.",
    originNote: "Fr. Francesco Albertini (1815) · Approved by Pope Pius VII",
  },
  {
    id: "five_wounds",
    title: "Chaplet of the Five Wounds of Jesus",
    shortTitle: "Five Wounds",
    category: "christ_passion",
    categoryLabel: "Christ & Passion",
    beadSummary: "5 groups · 25 GB + 5 HM",
    estimatedMinutes: "5–8 min",
    description:
      "Brief contemplative chaplet venerating the five glorious Wounds of our crucified Savior together with the compassion of His sorrowful Mother.",
    originNote: "Passionist tradition (1761) · Raccolta Public Domain",
  },
  {
    id: "sacred_heart",
    title: "Little Chaplet of the Sacred Heart",
    shortTitle: "Sacred Heart",
    category: "christ_passion",
    categoryLabel: "Christ & Passion",
    beadSummary: "3 groups · 15 Glory Bes",
    estimatedMinutes: "5 min",
    description:
      "A tender three-part prayer honoring the Sacred Heart of Jesus across His Infancy, Hidden Life, and Public Ministry.",
    originNote: "Traditional Raccolta · Pre-1931 Public Domain",
  },
  {
    id: "holy_face",
    title: "Chaplet of the Holy Face of Jesus",
    shortTitle: "Holy Face",
    category: "christ_passion",
    categoryLabel: "Christ & Passion",
    beadSummary: "6 groups · 33 invocations",
    estimatedMinutes: "10–12 min",
    description:
      "A prayer of reparation honoring the five senses of Christ's Holy Face and His 33 years of earthly life with Psalm 68:1.",
    originNote: "Sr. Marie of St. Peter, OCD (Tours, 1843) · Public Domain",
  },
  {
    id: "holy_name",
    title: "Chaplet of the Most Holy Name of Jesus",
    shortTitle: "Holy Name",
    category: "christ_passion",
    categoryLabel: "Christ & Passion",
    beadSummary: "33 invocations + Anima Christi",
    estimatedMinutes: "6–8 min",
    description:
      "Thirty-three devout invocations honoring the saving Name above every name (Philippians 2:9–11), concluding with the Anima Christi.",
    originNote: "Franciscan & Dominican Holy Name tradition · Public Domain",
  },
  {
    id: "infant_of_prague",
    title: "Chaplet of the Infant Jesus of Prague",
    shortTitle: "Infant of Prague",
    category: "christ_passion",
    categoryLabel: "Christ & Passion",
    beadSummary: "3 OF + 12 Hail Marys",
    estimatedMinutes: "5 min",
    description:
      "A childlike devotion honoring the Holy Family and the twelve hidden years of the Childhood of Jesus in Nazareth.",
    originNote: "17th-century Discalced Carmelite tradition · Public Domain",
  },

  // Saints & Angels
  {
    id: "st_michael",
    title: "Chaplet of St. Michael the Archangel",
    shortTitle: "St. Michael",
    category: "saints_angels",
    categoryLabel: "Saints & Angels",
    beadSummary: "9 Choirs + 4 OF (40 beads)",
    estimatedMinutes: "10–12 min",
    description:
      "Angelic chaplet offering nine salutations to the Nine Choirs of Angels in union with St. Michael, St. Gabriel, St. Raphael, and our Guardian Angel.",
    originNote: "Approved by Pope Pius IX (1851) · Public Domain",
  },
  {
    id: "st_joseph",
    title: "Chaplet of St. Joseph",
    shortTitle: "St. Joseph",
    category: "saints_angels",
    categoryLabel: "Saints & Angels",
    beadSummary: "15 mysteries · 15 HM",
    estimatedMinutes: "10–12 min",
    description:
      "Fifteen meditations on the mysteries of Christ's life and the quiet virtues of St. Joseph, Patron of the Universal Church.",
    originNote: "Traditional 1850 devotion · Pope Leo XIII (1889) closing",
  },
  {
    id: "st_jude",
    title: "Chaplet of St. Jude Thaddeus",
    shortTitle: "St. Jude",
    category: "saints_angels",
    categoryLabel: "Saints & Angels",
    beadSummary: "9 groups · OF, HM, GB",
    estimatedMinutes: "8–10 min",
    description:
      "Nine brief prayers uniting our urgent needs with the Nine Choirs of Angels and the steadfast hope of St. Jude the Apostle.",
    originNote: "Traditional Catholic devotion · Public Domain",
  },
  {
    id: "st_anthony",
    title: "Chaplet of St. Anthony of Padua",
    shortTitle: "St. Anthony",
    category: "saints_angels",
    categoryLabel: "Saints & Angels",
    beadSummary: "13 groups · OF, HM, GB",
    estimatedMinutes: "10–12 min",
    description:
      "Thirteen meditations echoing the traditional Thirteen Tuesdays of St. Anthony, Franciscan Doctor of the Church.",
    originNote: "Franciscan tradition · Pre-1931 Public Domain",
  },
  {
    id: "st_therese",
    title: "Chaplet of St. Thérèse of the Child Jesus",
    shortTitle: "St. Thérèse",
    category: "saints_angels",
    categoryLabel: "Saints & Angels",
    beadSummary: "24 Glory Be beads",
    estimatedMinutes: "5–6 min",
    description:
      "Twenty-four Glory Bes in thanksgiving to the Holy Trinity for the 24 years St. Thérèse of Lisieux lived her Little Way of trust and love.",
    originNote: "Carmelite Little Way devotion · Public Domain",
  },

  // Holy Spirit & Holy Souls
  {
    id: "holy_spirit",
    title: "Chaplet of the Holy Spirit",
    shortTitle: "Holy Spirit",
    category: "spirit_souls",
    categoryLabel: "Holy Spirit & Souls",
    beadSummary: "7 Gifts · 49 invocations",
    estimatedMinutes: "10–12 min",
    description:
      "Seven groups invoking each of the Seven Gifts of the Holy Spirit taught by the Catechism (CCC 1831) and Isaiah 11:2–3.",
    originNote: "Traditional Catholic Pentecost devotion · Public Domain",
  },
  {
    id: "holy_souls",
    title: "Chaplet of the Holy Souls (St. Gertrude)",
    shortTitle: "Holy Souls",
    category: "spirit_souls",
    categoryLabel: "Holy Spirit & Souls",
    beadSummary: "5 decades · Rosary beads",
    estimatedMinutes: "10–15 min",
    description:
      "Charitable suffrage offered on Rosary beads for the faithful departed undergoing purification (CCC 1030–1032; 2 Maccabees 12:43–45).",
    originNote: "Benedictine/Cistercian tradition of St. Gertrude · PD",
  },

  // Eastern Catholic
  {
    id: "chotki",
    title: "Chotki / Komboskini (Prayer Rope)",
    shortTitle: "Chotki",
    category: "eastern",
    categoryLabel: "Eastern Catholic",
    beadSummary: "33 / 50 / 100 / Open knots",
    estimatedMinutes: "Flexible",
    description:
      "The ancient Byzantine Catholic prayer rope for praying the Jesus Prayer calmly with steady breath and watchfulness of heart.",
    originNote: "Eastern Christian desert tradition · Hapgood 1922 PD",
    isEastern: true,
  },

  // Kid Mode
  {
    id: "kid_decade",
    title: "One-Decade Story Rosary (Kid Mode)",
    shortTitle: "1 Decade",
    category: "marian",
    categoryLabel: "Marian",
    beadSummary: "1 decade · 10 Hail Marys",
    estimatedMinutes: "3–5 min",
    description:
      "A warm, short one-decade Rosary with a simple Gospel story crafted especially for children learning to pray.",
    originNote: "Confessitron Kid Mode · Traditional Catholic prayers",
    isKidOnly: true,
  },
];

// ---------------------------------------------------------------------------
// 1. All 20 Mysteries of the Holy Rosary (WEB-CE Citations + Kid Stories)
// ---------------------------------------------------------------------------

export const ROSARY_MYSTERY_SET_LABELS: Record<RosaryMysterySetId, string> = {
  joyful: "Joyful Mysteries",
  luminous: "Luminous Mysteries",
  sorrowful: "Sorrowful Mysteries",
  glorious: "Glorious Mysteries",
};

export const ROSARY_MYSTERIES: Record<RosaryMysterySetId, RosaryMystery[]> = {
  joyful: [
    {
      id: "joyful-1",
      set: "joyful",
      number: 1,
      title: "The Annunciation",
      fruit: "Humility",
      scriptureCitation: "Luke 1:26-38",
      meditation:
        "The Archangel Gabriel announces to the Virgin Mary that she is chosen to be the Mother of the Son of God, and she replies with humble surrender: 'Let it be done to me according to your word.'",
      kidStory:
        "The angel Gabriel told Mary that God chose her to be Jesus' mother, and Mary bravely said yes to God!",
    },
    {
      id: "joyful-2",
      set: "joyful",
      number: 2,
      title: "The Visitation",
      fruit: "Love of Neighbor",
      scriptureCitation: "Luke 1:39-56",
      meditation:
        "Carrying Jesus within her womb, Mary travels in haste to serve her cousin Elizabeth, whose unborn child John leaps for joy at the sound of Mary's greeting.",
      kidStory:
        "Mary hurried over the hills to help her cousin Elizabeth, bringing baby Jesus and joy into her home.",
    },
    {
      id: "joyful-3",
      set: "joyful",
      number: 3,
      title: "The Nativity",
      fruit: "Poverty of Spirit",
      scriptureCitation: "Luke 2:1-20",
      meditation:
        "The Eternal Word is born in a humble stable in Bethlehem and laid in a manger while angels sing peace to people of good will.",
      kidStory:
        "Jesus was born in a quiet stable in Bethlehem, wrapped snugly in swaddling clothes while angels sang in the night sky.",
    },
    {
      id: "joyful-4",
      set: "joyful",
      number: 4,
      title: "The Presentation in the Temple",
      fruit: "Obedience",
      scriptureCitation: "Luke 2:22-38",
      meditation:
        "Mary and Joseph bring the Child Jesus to the Temple in obedience to the Law, where holy Simeon recognizes Him as a Light for all nations.",
      kidStory:
        "Mary and Joseph brought baby Jesus to God's Temple, and kind old Simeon smiled with joy because he got to hold Jesus.",
    },
    {
      id: "joyful-5",
      set: "joyful",
      number: 5,
      title: "The Finding of Jesus in the Temple",
      fruit: "Joy in Finding Jesus",
      scriptureCitation: "Luke 2:41-52",
      meditation:
        "After three days of anxious searching, Mary and Joseph find the twelve-year-old Jesus teaching in His Father's house, then returning with them in loving obedience to Nazareth.",
      kidStory:
        "After searching for three days, Mary and Joseph found twelve-year-old Jesus safely in His Father's Temple, and He went home with them happily.",
    },
  ],
  luminous: [
    {
      id: "luminous-1",
      set: "luminous",
      number: 1,
      title: "The Baptism of Jesus in the Jordan",
      fruit: "Openness to the Holy Spirit",
      scriptureCitation: "Matthew 3:13-17",
      meditation:
        "As Jesus steps into the waters of the Jordan to sanctify them, the heavens open, the Holy Spirit descends like a dove, and the Father proclaims Him His beloved Son.",
      kidStory:
        "When Jesus was baptized in the river, the Holy Spirit came down like a dove and God the Father said how much He loved His Son.",
    },
    {
      id: "luminous-2",
      set: "luminous",
      number: 2,
      title: "The Wedding Feast at Cana",
      fruit: "To Jesus through Mary",
      scriptureCitation: "John 2:1-11",
      meditation:
        "At Mary's attentive intercession, Jesus works His first public sign, turning water into choice wine and teaching us to 'do whatever He tells you.'",
      kidStory:
        "At a happy wedding party, Mary noticed the hosts needed help, and Jesus turned plain water into the very best gift.",
    },
    {
      id: "luminous-3",
      set: "luminous",
      number: 3,
      title: "The Proclamation of the Kingdom of God",
      fruit: "Repentance and Trust in God",
      scriptureCitation: "Mark 1:14-15",
      meditation:
        "Jesus proclaims the Good News of God's Kingdom, calling every heart to conversion, forgiving sinners, and healing the brokenhearted.",
      kidStory:
        "Jesus walked from town to town sharing God's love, healing sick people, and inviting everyone to be His friend.",
    },
    {
      id: "luminous-4",
      set: "luminous",
      number: 4,
      title: "The Transfiguration",
      fruit: "Desire for Holiness",
      scriptureCitation: "Luke 9:28-36",
      meditation:
        "On Mount Tabor, Christ's face shines like the sun before Peter, James, and John, revealing the glory that strengthens disciples to carry their cross.",
      kidStory:
        "On top of a high mountain, Jesus shone brighter than the sun so His friends could see His heavenly glory.",
    },
    {
      id: "luminous-5",
      set: "luminous",
      number: 5,
      title: "The Institution of the Eucharist",
      fruit: "Adoration of the Eucharist",
      scriptureCitation: "Matthew 26:26-28",
      meditation:
        "At the Last Supper, Christ gives His own Body and Blood under the appearances of bread and wine so He may remain with His Church until the end of time.",
      kidStory:
        "At a special supper with His friends, Jesus gave us the greatest gift of all—Himself in Holy Communion!",
    },
  ],
  sorrowful: [
    {
      id: "sorrowful-1",
      set: "sorrowful",
      number: 1,
      title: "The Agony in the Garden",
      fruit: "Sorrow for Sin",
      scriptureCitation: "Luke 22:39-46",
      meditation:
        "In the stillness of Gethsemane, Jesus prays in anguish yet surrenders wholly to the Father's saving will: 'Not my will, but Yours, be done.'",
      kidStory:
        "In a quiet garden at night, Jesus prayed to His Father and trusted Him even when things felt very hard.",
    },
    {
      id: "sorrowful-2",
      set: "sorrowful",
      number: 2,
      title: "The Scourging at the Pillar",
      fruit: "Purity and Mortification",
      scriptureCitation: "John 19:1",
      meditation:
        "Our innocent Savior endures unjust suffering in silence out of love for us, uniting our bodily struggles to His healing grace.",
      kidStory:
        "Jesus stayed gentle and patient when unkind people hurt Him, because He loved every single person so deeply.",
    },
    {
      id: "sorrowful-3",
      set: "sorrowful",
      number: 3,
      title: "The Crowning with Thorns",
      fruit: "Moral Courage",
      scriptureCitation: "Matthew 27:27-31",
      meditation:
        "Mocked as a king with a crown of thorns, Christ reigns with meekness and humility, healing human pride with His patient love.",
      kidStory:
        "Even when soldiers teased Him, Jesus stayed calm and kind because He is the true King of Love.",
    },
    {
      id: "sorrowful-4",
      set: "sorrowful",
      number: 4,
      title: "The Carrying of the Cross",
      fruit: "Patience",
      scriptureCitation: "Luke 23:26-32",
      meditation:
        "Jesus embraces the heavy wood of the Cross along the road to Calvary, accepting the help of Simon of Cyrene and consoling the weeping women.",
      kidStory:
        "Jesus carried His heavy wooden cross up the hill, and a kind man named Simon stepped in to help Him carry it.",
    },
    {
      id: "sorrowful-5",
      set: "sorrowful",
      number: 5,
      title: "The Crucifixion and Death of Jesus",
      fruit: "Perseverance and Forgiveness",
      scriptureCitation: "Luke 23:33-46",
      meditation:
        "Forgiving His executioners, entrusting Mary to the beloved disciple, and commending His spirit to the Father, Jesus gives His life to open the gates of heaven.",
      kidStory:
        "Jesus gave His life on the Cross, forgave everyone, and gave His Mother Mary to watch over us forever.",
    },
  ],
  glorious: [
    {
      id: "glorious-1",
      set: "glorious",
      number: 1,
      title: "The Resurrection",
      fruit: "Faith",
      scriptureCitation: "Luke 24:1-12",
      meditation:
        "On the third day, Christ rises victorious from the tomb, conquering sin and death and filling His disciples with unshakable Easter peace.",
      kidStory:
        "On Easter morning the stone rolled away—Jesus is alive forever and brings us joy that never ends!",
    },
    {
      id: "glorious-2",
      set: "glorious",
      number: 2,
      title: "The Ascension",
      fruit: "Hope and Desire for Heaven",
      scriptureCitation: "Acts 1:6-11",
      meditation:
        "Blessing His Apostles on the Mount of Olives, the Risen Lord ascends in glory to prepare a place for us in His Father's house.",
      kidStory:
        "Jesus blessed His friends and rose up into heaven to get a wonderful home ready for all of us.",
    },
    {
      id: "glorious-3",
      set: "glorious",
      number: 3,
      title: "The Descent of the Holy Spirit",
      fruit: "Wisdom and Love of God",
      scriptureCitation: "Acts 2:1-4",
      meditation:
        "On Pentecost, the Holy Spirit descends upon Mary and the Apostles gathered in prayer, filling the Church with courage to proclaim the Gospel.",
      kidStory:
        "God sent the Holy Spirit like a gentle wind and bright light to make Mary and the Apostles brave and joyful.",
    },
    {
      id: "glorious-4",
      set: "glorious",
      number: 4,
      title: "The Assumption of Mary",
      fruit: "Grace of a Happy Death",
      scriptureCitation: "Luke 1:46-55",
      meditation:
        "At the completion of her earthly course, the Immaculate Mother of God is assumed body and soul into heavenly glory as a sign of our resurrection hope.",
      kidStory:
        "Jesus brought His Mother Mary right into heaven so she could be with Him forever and pray for us.",
    },
    {
      id: "glorious-5",
      set: "glorious",
      number: 5,
      title: "The Coronation of Mary as Queen of Heaven",
      fruit: "Trust in Mary's Intercession",
      scriptureCitation: "Revelation 12:1-6",
      meditation:
        "Crowned by her Divine Son as Queen of Heaven and Earth, Mary intercedes with motherly tenderness for all her children on earth.",
      kidStory:
        "Jesus crowned Mary Queen of Heaven, and like the best mother ever, she listens whenever we ask her to pray with us.",
    },
  ],
};

export function getRecommendedRosaryMysterySet(
  date: Date,
  seasonId: string,
  useTraditional15Cycle = false,
): RosaryMysterySetId {
  const dow = date.getDay();

  if (dow === 0) {
    if (
      seasonId === "advent" ||
      seasonId === "christmas" ||
      seasonId === "nativity" ||
      seasonId === "nativity_fast" ||
      seasonId === "glorious_birth" ||
      seasonId === "suboro" ||
      seasonId === "subara" ||
      seasonId === "annunciation"
    ) {
      return "joyful";
    }
    if (
      seasonId === "lent" ||
      seasonId === "pre_lent" ||
      seasonId === "great_lent" ||
      seasonId === "great_fast" ||
      seasonId === "passiontide" ||
      seasonId === "triduum" ||
      seasonId === "holy_week" ||
      seasonId === "septuagesima"
    ) {
      return "sorrowful";
    }
    return "glorious";
  }

  if (useTraditional15Cycle) {
    switch (dow) {
      case 1:
      case 4:
        return "joyful";
      case 2:
      case 5:
        return "sorrowful";
      case 3:
      case 6:
      default:
        return "glorious";
    }
  }

  switch (dow) {
    case 1:
    case 6:
      return "joyful";
    case 2:
    case 5:
      return "sorrowful";
    case 4:
      return "luminous";
    case 3:
    default:
      return "glorious";
  }
}

// ---------------------------------------------------------------------------
// 1. Holy Rosary (59 physical beads / 67 guided steps)
// ---------------------------------------------------------------------------

export function buildRosaryBeadSequence(
  mysterySet: RosaryMysterySetId,
): PrayerBeadStep[] {
  const mysteries = ROSARY_MYSTERIES[mysterySet];
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "crucifix",
    label: "Sign of the Cross & Apostles' Creed",
    shortLabel: "Crucifix",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${APOSTLES_CREED_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${APOSTLES_CREED_LA}`,
    isLargeBead: true,
    rubric:
      "Hold the Crucifix, make the Sign of the Cross, and profess the Apostles' Creed.",
  });

  steps.push({
    index: idx++,
    type: "our_father",
    label: "Introductory Our Father",
    shortLabel: "Our Father",
    prayerText: OUR_FATHER_EN,
    parallelText: OUR_FATHER_LA,
    isLargeBead: true,
    rubric: "For the intentions of our Holy Father, the Pope.",
  });

  const introVirtues = ["Faith", "Hope", "Charity"];
  for (let i = 0; i < 3; i++) {
    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Introductory Hail Mary ${i + 1} of 3 (For ${introVirtues[i]})`,
      shortLabel: `HM ${i + 1}/3`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      beadInDecade: i + 1,
      rubric: `For an increase in the theological virtue of ${introVirtues[i]}.`,
    });
  }

  steps.push({
    index: idx++,
    type: "glory_be",
    label: "Introductory Glory Be",
    shortLabel: "Glory Be",
    prayerText: GLORY_BE_EN,
    parallelText: GLORY_BE_LA,
    isDivider: true,
  });

  for (const mystery of mysteries) {
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Decade ${mystery.number}: ${mystery.title} — Our Father`,
      shortLabel: `D${mystery.number} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: mystery.number,
      mystery,
      scriptureCitation: mystery.scriptureCitation,
      fruit: mystery.fruit,
      isLargeBead: true,
      rubric: `Fruit of the Mystery: ${mystery.fruit}. ${mystery.meditation}`,
    });

    for (let bead = 1; bead <= 10; bead++) {
      steps.push({
        index: idx++,
        type: "hail_mary",
        label: `Decade ${mystery.number} · Hail Mary ${bead} of 10`,
        shortLabel: `D${mystery.number} · ${bead}/10`,
        prayerText: HAIL_MARY_EN,
        parallelText: HAIL_MARY_LA,
        decadeNumber: mystery.number,
        beadInDecade: bead,
        mystery,
        scriptureCitation: mystery.scriptureCitation,
        fruit: mystery.fruit,
      });
    }

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Decade ${mystery.number}: Glory Be & Fatima Prayer`,
      shortLabel: `D${mystery.number} · Glory`,
      prayerText: `${GLORY_BE_EN}\n\n${FATIMA_PRAYER_EN}`,
      parallelText: GLORY_BE_LA,
      decadeNumber: mystery.number,
      mystery,
      isDivider: true,
    });
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Hail, Holy Queen (Salve Regina) & Closing Prayer",
    shortLabel: "Salve Regina",
    prayerText: `${HAIL_HOLY_QUEEN_EN}\n\n${SIGN_OF_CROSS_EN}`,
    parallelText: HAIL_HOLY_QUEEN_LA,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 2. Chaplet of the Seven Sorrows of Mary (Servite Rosary)
// ---------------------------------------------------------------------------

const SEVEN_SORROWS: ReadonlyArray<{
  title: string;
  scriptureCitation: string;
  meditation: string;
  fruit: string;
}> = [
  {
    title: "The Prophecy of Simeon",
    scriptureCitation: "Luke 2:34-35",
    fruit: "Sorrow for Sin & Docility",
    meditation:
      "At the Presentation in the Temple, holy Simeon foretells that a sword of sorrow will pierce Mary's own soul so that the thoughts of many hearts may be revealed.",
  },
  {
    title: "The Flight into Egypt",
    scriptureCitation: "Matthew 2:13-15",
    fruit: "Trust in Divine Providence",
    meditation:
      "Warned in the night by an angel, Mary and Joseph flee with the Child Jesus into a foreign land to escape Herod's cruelty.",
  },
  {
    title: "The Loss of the Child Jesus in the Temple",
    scriptureCitation: "Luke 2:43-48",
    fruit: "Perseverance in Seeking Christ",
    meditation:
      "For three anguished days Mary and Joseph search Jerusalem until finding the twelve-year-old Jesus teaching in His Father's house.",
  },
  {
    title: "Mary Meets Jesus on the Way to Calvary",
    scriptureCitation: "Luke 23:27-31",
    fruit: "Courage & Compassion",
    meditation:
      "On the road to Golgotha, the Mother's eyes meet her Son's bruised face as He carries the heavy Cross for the salvation of the world.",
  },
  {
    title: "The Crucifixion and Death of Jesus",
    scriptureCitation: "John 19:25-27",
    fruit: "Fidelity at the Foot of the Cross",
    meditation:
      "Mary stands steadfast beneath the Cross, uniting her maternal sacrifice with her dying Son as He entrusts us to her as our Mother.",
  },
  {
    title: "Jesus Is Taken Down from the Cross",
    scriptureCitation: "John 19:38-40",
    fruit: "Tender Reverence for Christ",
    meditation:
      "The lifeless Body of our Savior is placed into the arms of His grieving Mother, pierced through by love and sorrow.",
  },
  {
    title: "The Burial of Jesus",
    scriptureCitation: "John 19:41-42",
    fruit: "Steadfast Hope in the Resurrection",
    meditation:
      "With quiet faith awaiting Easter dawn, Mary lays her Son to rest in the garden tomb as the stone is rolled across the entrance.",
  },
];

export function buildSevenSorrowsSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Sign of the Cross & Opening Act of Contrition",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${ACT_OF_CONTRITION_TRAD_EN}\n\nO God, come to my assistance. O Lord, make haste to help me.\n${GLORY_BE_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${GLORY_BE_LA}`,
    isLargeBead: true,
    rubric:
      "Servite Rosary of the Seven Sorrows of Mary. Enter with sorrow for sin and tender love for Our Lady.",
  });

  SEVEN_SORROWS.forEach((dolor, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Sorrow ${n} of 7: ${dolor.title} — Our Father`,
      shortLabel: `S${n} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: n,
      scriptureCitation: dolor.scriptureCitation,
      fruit: dolor.fruit,
      isLargeBead: true,
      rubric: `${dolor.meditation}`,
    });

    for (let hm = 1; hm <= 7; hm++) {
      steps.push({
        index: idx++,
        type: "hail_mary",
        label: `Sorrow ${n} · Hail Mary ${hm} of 7`,
        shortLabel: `S${n} · ${hm}/7`,
        prayerText: HAIL_MARY_EN,
        parallelText: HAIL_MARY_LA,
        decadeNumber: n,
        beadInDecade: hm,
        scriptureCitation: dolor.scriptureCitation,
        fruit: dolor.fruit,
      });
    }

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Sorrow ${n} · Closing Aspiration & Glory Be`,
      shortLabel: `S${n} · Glory`,
      prayerText: `Most Merciful Mother, remind us always about the sorrows of your Son, Jesus.\n\n${GLORY_BE_EN}`,
      parallelText: GLORY_BE_LA,
      decadeNumber: n,
      isDivider: true,
    });
  });

  for (let t = 1; t <= 3; t++) {
    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Tears of Our Lady · Hail Mary ${t} of 3`,
      shortLabel: `Tear ${t}/3`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      beadInDecade: t,
      rubric:
        "In honor of the tears our Sorrowful Mother shed because of the sufferings of her Divine Son.",
    });
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Collect of Our Lady of Sorrows",
    shortLabel: "Closing",
    prayerText:
      "V. Pray for us, O most sorrowful Virgin.\n" +
      "R. That we may be made worthy of the promises of Christ.\n\n" +
      "Let us pray. Lord Jesus, we now implore, both for the present and for the hour of our death, the intercession of the most Blessed Virgin Mary, Thy Mother, whose holy soul was pierced at the time of Thy Passion by a sword of grief. Grant us this favor, O Savior of the world, who livest and reignest with the Father and the Holy Spirit forever and ever. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    parallelText:
      "V. Ora pro nobis, Virgo dolorosissima. R. Ut digni efficiamur promissionibus Christi.",
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 3. Franciscan Crown (Seven Joys of Mary — 72 Hail Marys)
// ---------------------------------------------------------------------------

const SEVEN_JOYS: ReadonlyArray<{
  title: string;
  scriptureCitation: string;
  meditation: string;
  fruit: string;
}> = [
  {
    title: "The Annunciation",
    scriptureCitation: "Luke 1:26-38",
    fruit: "Joyful Humility",
    meditation:
      "Mary rejoices at the message of the Archangel Gabriel announcing the Incarnation of the Eternal Word.",
  },
  {
    title: "The Visitation",
    scriptureCitation: "Luke 1:39-56",
    fruit: "Eager Charity",
    meditation:
      "Elizabeth greets Mary as the Mother of her Lord, and Mary sings the Magnificat praising God's mercy.",
  },
  {
    title: "The Nativity of Jesus",
    scriptureCitation: "Luke 2:1-20",
    fruit: "Simplicity of Heart",
    meditation:
      "Mary beholds the newborn Savior wrapped in swaddling clothes in Bethlehem while angels rejoice.",
  },
  {
    title: "The Adoration of the Magi",
    scriptureCitation: "Matthew 2:1-12",
    fruit: "Adoration & Missionary Zeal",
    meditation:
      "Wise men from the East kneel before the Child Jesus held in His Mother's arms, offering gold, frankincense, and myrrh.",
  },
  {
    title: "The Finding of Jesus in the Temple",
    scriptureCitation: "Luke 2:41-52",
    fruit: "Joy in God's Presence",
    meditation:
      "After three days of sorrowful search, Mary's heart overflows with relief upon finding Jesus in His Father's house.",
  },
  {
    title: "The Resurrection of Jesus",
    scriptureCitation: "Luke 24:1-12",
    fruit: "Paschal Gladness",
    meditation:
      "Christ rises victorious from the tomb, bringing unquenchable Easter joy to His Mother and the entire Church.",
  },
  {
    title: "The Assumption & Coronation of Mary",
    scriptureCitation: "Revelation 12:1-6",
    fruit: "Perseverance & Hope of Heaven",
    meditation:
      "Assumed body and soul into heavenly glory, Mary is crowned Queen of Heaven and Earth by her Divine Son.",
  },
];

export function buildFranciscanCrownSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Sign of the Cross & Opening Invocation",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${APOSTLES_CREED_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${APOSTLES_CREED_LA}`,
    isLargeBead: true,
    rubric:
      "Franciscan Crown (Seven Joys of Mary): 7 decades plus 2 Hail Marys honoring the 72 traditional years of Our Lady's life.",
  });

  SEVEN_JOYS.forEach((joy, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Joy ${n} of 7: ${joy.title} — Our Father`,
      shortLabel: `J${n} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: n,
      scriptureCitation: joy.scriptureCitation,
      fruit: joy.fruit,
      isLargeBead: true,
      rubric: joy.meditation,
    });

    for (let hm = 1; hm <= 10; hm++) {
      steps.push({
        index: idx++,
        type: "hail_mary",
        label: `Joy ${n} · Hail Mary ${hm} of 10`,
        shortLabel: `J${n} · ${hm}/10`,
        prayerText: HAIL_MARY_EN,
        parallelText: HAIL_MARY_LA,
        decadeNumber: n,
        beadInDecade: hm,
        scriptureCitation: joy.scriptureCitation,
        fruit: joy.fruit,
      });
    }

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Joy ${n} · Glory Be`,
      shortLabel: `J${n} · Glory`,
      prayerText: GLORY_BE_EN,
      parallelText: GLORY_BE_LA,
      decadeNumber: n,
      isDivider: true,
    });
  });

  // 2 additional Hail Marys completing the traditional 72 Hail Marys
  for (let extra = 1; extra <= 2; extra++) {
    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Completing 72 Hail Marys (${extra} of 2)`,
      shortLabel: `HM ${70 + extra}/72`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      beadInDecade: extra,
      rubric:
        "Added in honor of the traditional 72 years of the Blessed Virgin Mary's life on earth.",
    });
  }

  // Our Father & Hail Mary for the Pope's intentions
  steps.push({
    index: idx++,
    type: "our_father",
    label: "Our Father for the Holy Father's Intentions",
    shortLabel: "Pope · OF",
    prayerText: OUR_FATHER_EN,
    parallelText: OUR_FATHER_LA,
    isLargeBead: true,
    rubric: "For the intentions of our Holy Father, the Pope.",
  });

  steps.push({
    index: idx++,
    type: "hail_mary",
    label: "Hail Mary for the Holy Father's Intentions",
    shortLabel: "Pope · HM",
    prayerText: HAIL_MARY_EN,
    parallelText: HAIL_MARY_LA,
    rubric: "For the intentions of our Holy Father, the Pope.",
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Concluding Glory Be & Seraphic Closing",
    shortLabel: "Closing",
    prayerText: `${GLORY_BE_EN}\n\nLet us pray. O God, who by the Seven Joys of the Blessed Virgin Mary hast gladdened Thy Church, grant us, we beseech Thee, that honoring her maternal joy with filial love, we may share forever in the gladness of her Divine Son, Jesus Christ our Lord. Amen.\n\n${SIGN_OF_CROSS_EN}`,
    parallelText: GLORY_BE_LA,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 4. Divine Mercy Chaplet (Original PD Closing — Zero 1987 Diary #950 overlap)
// ---------------------------------------------------------------------------

const ETERNAL_FATHER_EN =
  "Eternal Father, I offer You the Body and Blood, Soul and Divinity of Your dearly beloved Son, our Lord Jesus Christ, in atonement for our sins and those of the whole world.";

const SORROWFUL_PASSION_EN =
  "For the sake of His sorrowful Passion, have mercy on us and on the whole world.";

const HOLY_GOD_EN =
  "Holy God, Holy Mighty One, Holy Immortal One, have mercy on us and on the whole world.";

export function buildDivineMercySequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "sign_of_cross",
    label: "Sign of the Cross & Opening Invocation",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nLord Jesus Christ, Fountain of Mercy who poured forth Blood and Water from Your pierced Heart for the salvation of souls, we place all our trust in You. Jesus, I trust in You.`,
    isLargeBead: true,
    rubric:
      "Prayed on ordinary Rosary beads, especially at the 3:00 PM Hour of Mercy.",
  });

  steps.push({
    index: idx++,
    type: "our_father",
    label: "Our Father",
    shortLabel: "Our Father",
    prayerText: OUR_FATHER_EN,
    isLargeBead: true,
  });

  steps.push({
    index: idx++,
    type: "hail_mary",
    label: "Hail Mary",
    shortLabel: "Hail Mary",
    prayerText: HAIL_MARY_EN,
  });

  steps.push({
    index: idx++,
    type: "crucifix",
    label: "The Apostles' Creed",
    shortLabel: "Creed",
    prayerText: APOSTLES_CREED_EN,
    parallelText: APOSTLES_CREED_LA,
    isLargeBead: true,
  });

  for (let decade = 1; decade <= 5; decade++) {
    steps.push({
      index: idx++,
      type: "eternal_father",
      label: `Decade ${decade} of 5 · Eternal Father`,
      shortLabel: `D${decade} · Eternal`,
      prayerText: ETERNAL_FATHER_EN,
      decadeNumber: decade,
      isLargeBead: true,
      rubric: "On the large Our Father bead.",
    });

    for (let bead = 1; bead <= 10; bead++) {
      steps.push({
        index: idx++,
        type: "sorrowful_passion",
        label: `Decade ${decade} · Bead ${bead} of 10`,
        shortLabel: `D${decade} · ${bead}/10`,
        prayerText: SORROWFUL_PASSION_EN,
        decadeNumber: decade,
        beadInDecade: bead,
      });
    }
  }

  for (let i = 1; i <= 3; i++) {
    steps.push({
      index: idx++,
      type: "holy_god",
      label: `Holy God (${i} of 3)`,
      shortLabel: `Holy God ${i}/3`,
      prayerText: HOLY_GOD_EN,
      isDivider: true,
    });
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer of Trust",
    shortLabel: "Closing",
    prayerText: `O Eternal and Merciful Father, whose compassion knows no measure and whose goodness never fails, look upon us with tenderness and deepen our trust in Your Son. In every hour of trial, guard us from fear and discouragement, and grant us peaceful courage to place our lives entirely in Your loving will. Amen.\n\nJesus, I trust in You. (3×)\n\n${SIGN_OF_CROSS_EN}`,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 5. Chaplet of the Most Precious Blood (Fr. Albertini 1815 / Pius VII PD)
// ---------------------------------------------------------------------------

const PRECIOUS_BLOOD_MYSTERIES: ReadonlyArray<{
  title: string;
  count: number;
  scriptureCitation: string;
  meditation: string;
}> = [
  {
    title: "The Circumcision of Jesus",
    count: 5,
    scriptureCitation: "Luke 2:21",
    meditation:
      "At eight days old, the Infant Savior sheds the first drops of His Precious Blood in humble obedience to the Law.",
  },
  {
    title: "The Agony in the Garden",
    count: 5,
    scriptureCitation: "Luke 22:39-46",
    meditation:
      "In Gethsemane, Jesus sweats drops of Blood upon the earth as He embraces the Father's saving cup.",
  },
  {
    title: "The Scourging at the Pillar",
    count: 5,
    scriptureCitation: "John 19:1",
    meditation:
      "Bound in silence at the pillar, Christ sheds His Blood beneath the scourges for the healing of our wounds.",
  },
  {
    title: "The Crowning with Thorns",
    count: 5,
    scriptureCitation: "Matthew 27:27-31",
    meditation:
      "Crowned with sharp thorns as a mocked King, Jesus pours forth Blood from His sacred head to heal our pride.",
  },
  {
    title: "The Carrying of the Cross",
    count: 5,
    scriptureCitation: "John 19:16-17",
    meditation:
      "Along the road to Calvary, the footsteps of our Redeemer are marked with His Precious Blood.",
  },
  {
    title: "The Crucifixion of Jesus",
    count: 5,
    scriptureCitation: "Luke 23:33-46",
    meditation:
      "Nailed to the Cross, Christ freely sheds His Blood in supreme charity for the forgiveness of sins.",
  },
  {
    title: "The Piercing of Christ's Sacred Side",
    count: 3,
    scriptureCitation: "John 19:33-34",
    meditation:
      "From the lance-opened Heart of Jesus flow Blood and Water, source of the Church's saving Sacraments.",
  },
];

const PRECIOUS_BLOOD_VERSICLE =
  "We therefore pray Thee, help Thy servants, whom Thou hast redeemed with Thy Precious Blood.";

export function buildPreciousBloodSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Opening Invocation",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nO God, come to my assistance. O Lord, make haste to help me.\n\n${GLORY_BE_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${GLORY_BE_LA}`,
    isLargeBead: true,
    rubric:
      "Chaplet of the Most Precious Blood (Fr. Francesco Albertini, 1815): 6×5 + 1×3 = 33 Our Fathers honoring the 33 years of Christ's earthly life.",
  });

  PRECIOUS_BLOOD_MYSTERIES.forEach((m, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "mystery",
      label: `Mystery ${n} of 7: ${m.title}`,
      shortLabel: `M${n}`,
      prayerText: `${m.title}\n\n${m.meditation}`,
      decadeNumber: n,
      scriptureCitation: m.scriptureCitation,
      isLargeBead: true,
      rubric: `Pray ${m.count} Our Fathers in honor of this shedding of the Precious Blood.`,
    });

    for (let ofNum = 1; ofNum <= m.count; ofNum++) {
      steps.push({
        index: idx++,
        type: "our_father",
        label: `Mystery ${n} · Our Father ${ofNum} of ${m.count}`,
        shortLabel: `M${n} · ${ofNum}/${m.count}`,
        prayerText: OUR_FATHER_EN,
        parallelText: OUR_FATHER_LA,
        decadeNumber: n,
        beadInDecade: ofNum,
        scriptureCitation: m.scriptureCitation,
      });
    }

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Mystery ${n} · Glory Be & Redemption Versicle`,
      shortLabel: `M${n} · Glory`,
      prayerText: `${GLORY_BE_EN}\n\n${PRECIOUS_BLOOD_VERSICLE}`,
      parallelText:
        "Te ergo quaesumus, tuis famulis subveni, quos pretioso Sanguine redemisti.",
      decadeNumber: n,
      isDivider: true,
    });
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Concluding Prayer to the Most Precious Blood",
    shortLabel: "Closing",
    prayerText:
      "O Most Precious Blood of Jesus Christ, infinite price of our redemption, cleanse our souls from every stain of sin, defend the Church in every trial, and bring all the faithful departed into eternal peace. Eternal Father, we offer Thee the Precious Blood of Jesus in satisfaction for our sins and for the needs of Holy Church. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 6. Chaplet of the Five Wounds of Jesus (Passionist 1761 PD)
// ---------------------------------------------------------------------------

const FIVE_WOUNDS: ReadonlyArray<{
  title: string;
  scriptureCitation: string;
  meditation: string;
}> = [
  {
    title: "The Wound of the Left Foot",
    scriptureCitation: "Psalm 22:16-18",
    meditation:
      "We adore the wound of Your left foot, Lord Jesus, asking pardon for every step we have taken away from Your path.",
  },
  {
    title: "The Wound of the Right Foot",
    scriptureCitation: "Psalm 22:16-18",
    meditation:
      "We adore the wound of Your right foot, Lord Jesus, asking perseverance to walk faithfully in Your commandments.",
  },
  {
    title: "The Wound of the Left Hand",
    scriptureCitation: "John 20:24-29",
    meditation:
      "We adore the wound of Your left hand, Lord Jesus, asking deliverance from every attachment that hinders true love.",
  },
  {
    title: "The Wound of the Right Hand",
    scriptureCitation: "John 20:24-29",
    meditation:
      "We adore the wound of Your right hand, Lord Jesus, asking Your blessing upon our works and charity toward our neighbor.",
  },
  {
    title: "The Wound of the Sacred Side",
    scriptureCitation: "John 19:34",
    meditation:
      "We adore the wound of Your pierced Heart and Side, Lord Jesus, asking to abide forever in Your mercy and grace.",
  },
];

export function buildFiveWoundsSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Sign of the Cross & Passionist Opening",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nMay the Passion of our Lord Jesus Christ be always in our hearts. Amen.`,
    parallelText: SIGN_OF_CROSS_LA,
    isLargeBead: true,
    rubric:
      "Passionist Chaplet of the Five Wounds (1761): 5 Glory Bes + 1 Hail Mary for each Sacred Wound.",
  });

  FIVE_WOUNDS.forEach((wound, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "mystery",
      label: `Wound ${n} of 5: ${wound.title}`,
      shortLabel: `W${n}`,
      prayerText: `${wound.title}\n\n${wound.meditation}`,
      decadeNumber: n,
      scriptureCitation: wound.scriptureCitation,
      isLargeBead: true,
    });

    for (let gb = 1; gb <= 5; gb++) {
      steps.push({
        index: idx++,
        type: "glory_be",
        label: `Wound ${n} · Glory Be ${gb} of 5`,
        shortLabel: `W${n} · GB ${gb}/5`,
        prayerText: GLORY_BE_EN,
        parallelText: GLORY_BE_LA,
        decadeNumber: n,
        beadInDecade: gb,
      });
    }

    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Wound ${n} · Hail Mary for Our Lady's Sorrow`,
      shortLabel: `W${n} · HM`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      decadeNumber: n,
      isDivider: true,
      rubric: "In honor of the sorrow of the Blessed Virgin Mary at Calvary.",
    });
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Concluding Prayer of the Five Wounds",
    shortLabel: "Closing",
    prayerText:
      "O Lord Jesus Christ, by those five most precious Wounds which Thou didst endure for our salvation, hide us within Thy mercy, heal our souls, and grant us the grace of a holy life and a peaceful death. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 7. Little Chaplet of the Sacred Heart (Traditional Raccolta PD)
// ---------------------------------------------------------------------------

const SACRED_HEART_PARTS: ReadonlyArray<{
  title: string;
  scriptureCitation: string;
  meditation: string;
}> = [
  {
    title: "The Sacred Heart in Christ's Infancy",
    scriptureCitation: "Luke 2:1-20",
    meditation:
      "We adore the Heart of the newborn Savior beating with humble love in Bethlehem and cradled in Mary's arms.",
  },
  {
    title: "The Sacred Heart in Christ's Hidden Life",
    scriptureCitation: "Luke 2:41-52",
    meditation:
      "We adore the Heart of Jesus working silently at Nazareth in obedience, patience, and daily fidelity.",
  },
  {
    title: "The Sacred Heart in Christ's Public Life & Passion",
    scriptureCitation: "Matthew 11:28-30",
    meditation:
      "We adore the Heart of Jesus, meek and humble of heart, who invites every weary soul to find rest in Him.",
  },
];

const SACRED_HEART_ASPIRATION =
  "Sweet Heart of my Jesus, grant that I may ever love Thee more and more.";

export function buildSacredHeartSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Opening Invocation",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nO God, come to my assistance. O Lord, make haste to help me.\n\n${GLORY_BE_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${GLORY_BE_LA}`,
    isLargeBead: true,
    rubric:
      "Little Chaplet of the Sacred Heart of Jesus (Traditional Raccolta, Public Domain).",
  });

  SACRED_HEART_PARTS.forEach((part, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Part ${n} of 3: ${part.title} — Our Father`,
      shortLabel: `P${n} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: n,
      scriptureCitation: part.scriptureCitation,
      isLargeBead: true,
      rubric: part.meditation,
    });

    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Part ${n} · Hail Mary`,
      shortLabel: `P${n} · HM`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      decadeNumber: n,
    });

    for (let gb = 1; gb <= 5; gb++) {
      steps.push({
        index: idx++,
        type: "glory_be",
        label: `Part ${n} · Glory Be ${gb} of 5`,
        shortLabel: `P${n} · GB ${gb}/5`,
        prayerText: GLORY_BE_EN,
        parallelText: GLORY_BE_LA,
        decadeNumber: n,
        beadInDecade: gb,
      });
    }

    steps.push({
      index: idx++,
      type: "salutation",
      label: `Part ${n} · Sacred Heart Aspiration`,
      shortLabel: `P${n} · Love`,
      prayerText: SACRED_HEART_ASPIRATION,
      decadeNumber: n,
      isDivider: true,
    });
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer to the Sacred Heart",
    shortLabel: "Closing",
    prayerText:
      "May the Heart of Jesus, in the Most Blessed Sacrament, be praised, adored, and loved with grateful affection, at every moment, in all the tabernacles of the world, even to the end of time. Amen.\n\n" +
      "Sweet Heart of Mary, be my salvation.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 8. Chaplet of the Holy Face of Jesus (Sr. Marie de St. Pierre, 1843 PD)
// ---------------------------------------------------------------------------

const HOLY_FACE_GROUPS: ReadonlyArray<{ title: string; count: number; focus: string }> = [
  {
    title: "Eyes of Jesus",
    count: 6,
    focus: "In reparation for irreverence and willful blindness to God's truth.",
  },
  {
    title: "Ears of Jesus",
    count: 6,
    focus: "In reparation for blasphemy, profane speech, and deafness to the Gospel.",
  },
  {
    title: "Sense of Smell of Jesus",
    count: 6,
    focus: "In reparation for coldness toward the beauty of God's house and Sacraments.",
  },
  {
    title: "Mouth of Jesus",
    count: 6,
    focus: "In reparation for uncharitable words, lies, and rash judgments.",
  },
  {
    title: "Touch & Crowned Brow of Jesus",
    count: 6,
    focus: "In reparation for sins against chastity, dignity, and mercy toward the poor.",
  },
  {
    title: "The Hidden 33 Years of Jesus",
    count: 3,
    focus: "Completing 33 invocations in honor of the 33 years of Christ's earthly life.",
  },
];

const HOLY_FACE_INVOCATION =
  "Arise, O Lord, and let Thine enemies be scattered, and let them that hate Thee flee from before Thy Face.";

export function buildHolyFaceSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;
  let runningCount = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Opening Invocation & Psalm 68:1",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nO God, come to my assistance. O Lord, make haste to help me.\n\n${GLORY_BE_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${GLORY_BE_LA}`,
    scriptureCitation: "Psalm 68:1",
    isLargeBead: true,
    rubric:
      "Chaplet of the Holy Face (Sr. Marie de St. Pierre, 1843): 6 groups honoring the 5 senses of Christ plus 3 invocations = 33 total.",
  });

  HOLY_FACE_GROUPS.forEach((group, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Group ${n} of 6: ${group.title} — Our Father`,
      shortLabel: `G${n} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: n,
      scriptureCitation: "Psalm 68:1",
      isLargeBead: true,
      rubric: group.focus,
    });

    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Group ${n} · Hail Mary`,
      shortLabel: `G${n} · HM`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      decadeNumber: n,
    });

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Group ${n} · Glory Be`,
      shortLabel: `G${n} · GB`,
      prayerText: GLORY_BE_EN,
      parallelText: GLORY_BE_LA,
      decadeNumber: n,
    });

    for (let k = 1; k <= group.count; k++) {
      runningCount++;
      steps.push({
        index: idx++,
        type: "salutation",
        label: `Holy Face Invocation ${runningCount} of 33`,
        shortLabel: `${runningCount}/33`,
        prayerText: HOLY_FACE_INVOCATION,
        parallelText:
          "Exsurgat Deus, et dissipentur inimici eius, et fugiant qui oderunt eum a facie eius.",
        decadeNumber: n,
        beadInDecade: k,
        scriptureCitation: "Psalm 68:1",
      });
    }
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer to the Holy Face",
    shortLabel: "Closing",
    prayerText:
      "O Lord, shine Thy Face upon us, and we shall be saved. Eternal Father, we offer Thee the adorable Face of Thy beloved Son for the honor and glory of Thy Name, for the conversion of sinners, and for the salvation of the dying. Amen.\n\n" +
      "My Jesus, mercy!\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 9. Chaplet of the Most Holy Name of Jesus (33 Beads + Anima Christi)
// ---------------------------------------------------------------------------

export function buildHolyNameSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Sign of the Cross & Act of Faith",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${ACT_OF_FAITH_TRAD_EN}`,
    parallelText: SIGN_OF_CROSS_LA,
    scriptureCitation: "Philippians 2:9-11",
    isLargeBead: true,
    rubric:
      "33 invocations honoring the 33 years of Christ's earthly life and the Name above every name (Phil 2:9–11).",
  });

  for (let b = 1; b <= 33; b++) {
    steps.push({
      index: idx++,
      type: "salutation",
      label: `Holy Name Invocation ${b} of 33`,
      shortLabel: `${b}/33`,
      prayerText:
        "O Jesus, Son of the Living God, have mercy on me.\n\nPraised be the Most Holy Name of Jesus, now and forever. Amen.",
      parallelText:
        "Iesu, Fili Dei vivi, miserere mei. Sit nomen Domini benedictum.",
      beadInDecade: b,
      scriptureCitation: "Philippians 2:9-11",
    });

    if (b === 11 || b === 22) {
      steps.push({
        index: idx++,
        type: "glory_be",
        label: `Glory Be (After Invocation ${b})`,
        shortLabel: `GB ${b}`,
        prayerText: GLORY_BE_EN,
        parallelText: GLORY_BE_LA,
        isDivider: true,
      });
    }
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Anima Christi & Concluding Sign of the Cross",
    shortLabel: "Anima Christi",
    prayerText: `${ANIMA_CHRISTI_EN}\n\n${SIGN_OF_CROSS_EN}`,
    parallelText: ANIMA_CHRISTI_LA,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 10. Chaplet of the Infant Jesus of Prague (17th c. Carmelite PD)
// ---------------------------------------------------------------------------

export function buildInfantOfPragueSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Sign of the Cross & Opening Verse",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nAnd the Word was made flesh, and dwelt among us. (John 1:14)`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\nEt Verbum caro factum est, et habitavit in nobis.`,
    scriptureCitation: "John 1:14",
    isLargeBead: true,
    rubric:
      "3 Our Fathers in honor of the Holy Family + 12 Hail Marys honoring the 12 years of the Childhood of Jesus.",
  });

  const holyFamilyHonors = ["Jesus", "Mary", "Joseph"];
  holyFamilyHonors.forEach((person, i) => {
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Holy Family · Our Father ${i + 1} of 3 (In honor of ${person})`,
      shortLabel: `OF ${i + 1}/3`,
      prayerText: `And the Word was made flesh, and dwelt among us.\n\n${OUR_FATHER_EN}`,
      parallelText: OUR_FATHER_LA,
      beadInDecade: i + 1,
      isLargeBead: true,
    });
  });

  for (let hm = 1; hm <= 12; hm++) {
    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Childhood of Jesus · Hail Mary ${hm} of 12`,
      shortLabel: `${hm}/12`,
      prayerText: `And the Word was made flesh, and dwelt among us.\n\n${HAIL_MARY_EN}`,
      parallelText: HAIL_MARY_LA,
      beadInDecade: hm,
      scriptureCitation: "John 1:14",
    });
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer to the Infant Jesus of Prague",
    shortLabel: "Closing",
    prayerText:
      "O Miraculous Infant Jesus, look graciously upon our humble prayers. Remember Your word of kindness: 'Ask, and you shall receive; seek, and you shall find; knock, and it shall be opened to you.' By Your holy Childhood, grant us purity of heart, childlike trust, peace in our families, and grace to fulfill the Father's will all the days of our lives. Amen.\n\n" +
      "Holy Infant Jesus, bless and protect us.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 11. Chaplet of St. Michael the Archangel (Approved 1851 PD)
// ---------------------------------------------------------------------------

const NINE_CHOIRS_SALUTATIONS: ReadonlyArray<{
  choir: string;
  petition: string;
}> = [
  {
    choir: "Seraphim",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Seraphim, may the Lord make us worthy to burn with the fire of perfect charity. Amen.",
  },
  {
    choir: "Cherubim",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Cherubim, may the Lord vouchsafe to grant us grace to leave the ways of wickedness to run in the paths of Christian perfection. Amen.",
  },
  {
    choir: "Thrones",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Thrones, may the Lord infuse into our hearts a true and sincere spirit of humility. Amen.",
  },
  {
    choir: "Dominations",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Dominations, may the Lord give us grace to govern our senses and subdue our unruly passions. Amen.",
  },
  {
    choir: "Powers",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Powers, may the Lord vouchsafe to protect our souls against the snares and temptations of the devil. Amen.",
  },
  {
    choir: "Virtues",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Virtues, may the Lord preserve us from evil, and suffer us not to fall into temptation. Amen.",
  },
  {
    choir: "Principalities",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Principalities, may God fill our souls with a true spirit of obedience. Amen.",
  },
  {
    choir: "Archangels",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Archangels, may the Lord give us perseverance in faith and in all good works, in order that we may gain the glory of Paradise. Amen.",
  },
  {
    choir: "Angels",
    petition:
      "By the intercession of St. Michael and the celestial Choir of Angels, may the Lord grant us to be protected by them in this mortal life and conducted hereafter to eternal glory. Amen.",
  },
];

export function buildStMichaelChapletSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Opening Invocation",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nO God, come to my assistance. O Lord, make haste to help me.\n\n${GLORY_BE_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${GLORY_BE_LA}`,
    isLargeBead: true,
    rubric:
      "Traditional devotion to the Nine Choirs of Angels approved by Pope Pius IX (1851).",
  });

  NINE_CHOIRS_SALUTATIONS.forEach((entry, i) => {
    const choirNum = i + 1;
    steps.push({
      index: idx++,
      type: "salutation",
      label: `Salutation ${choirNum} of 9 · Choir of ${entry.choir} (Our Father)`,
      shortLabel: `Choir ${choirNum} · OF`,
      prayerText: `${entry.petition}\n\n${OUR_FATHER_EN}`,
      parallelText: OUR_FATHER_LA,
      decadeNumber: choirNum,
      isLargeBead: true,
    });

    for (let hm = 1; hm <= 3; hm++) {
      steps.push({
        index: idx++,
        type: "hail_mary",
        label: `Choir of ${entry.choir} · Hail Mary ${hm} of 3`,
        shortLabel: `C${choirNum} · ${hm}/3`,
        prayerText: HAIL_MARY_EN,
        parallelText: HAIL_MARY_LA,
        decadeNumber: choirNum,
        beadInDecade: hm,
      });
    }
  });

  const fourHonorees = [
    "St. Michael the Archangel",
    "St. Gabriel the Archangel",
    "St. Raphael the Archangel",
    "Our Guardian Angel",
  ];
  fourHonorees.forEach((angel, i) => {
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Honor of ${angel} · Our Father (${i + 1} of 4)`,
      shortLabel: `Honor ${i + 1}/4`,
      prayerText: `In honor of ${angel}:\n\n${OUR_FATHER_EN}`,
      parallelText: OUR_FATHER_LA,
      isLargeBead: true,
    });
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Antiphon & Concluding Prayer to St. Michael",
    shortLabel: "Closing",
    prayerText: `O glorious prince St. Michael, chief and commander of the heavenly hosts, guardian of souls, vanquisher of rebel spirits, servant in the house of the Divine King, and our admirable conductor, who shinest with excellence and superhuman virtue, vouchsafe to deliver us from all evil, who turn to thee with confidence, and enable us by thy gracious protection to serve God more and more faithfully every day.\n\nV. Pray for us, O glorious St. Michael, Prince of the Church of Jesus Christ.\nR. That we may be made worthy of His promises.\n\nLet us pray. Almighty and everlasting God, who by a prodigy of goodness and a merciful desire for the salvation of all men, hast appointed the most glorious Archangel St. Michael Prince of Thy Church, make us worthy, we beseech Thee, to be delivered from all our enemies, that none of them may harass us at the hour of death, but that we may be conducted by him into the august presence of Thy Divine Majesty. This we beg through the merits of Jesus Christ our Lord. Amen.\n\n${SIGN_OF_CROSS_EN}`,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 12. Chaplet of St. Joseph (1850 PD + Pope Leo XIII 1889 Closing)
// ---------------------------------------------------------------------------

const ST_JOSEPH_MYSTERIES: ReadonlyArray<{
  title: string;
  virtue: string;
  scriptureCitation: string;
}> = [
  { title: "The Annunciation", virtue: "Humility", scriptureCitation: "Luke 1:26-38" },
  { title: "The Visitation", virtue: "Charity", scriptureCitation: "Luke 1:39-56" },
  { title: "The Nativity of Jesus", virtue: "Poverty of Spirit", scriptureCitation: "Luke 2:1-20" },
  { title: "The Presentation in the Temple", virtue: "Obedience", scriptureCitation: "Luke 2:22-38" },
  { title: "The Finding in the Temple", virtue: "Fidelity", scriptureCitation: "Luke 2:41-52" },
  { title: "The Agony in the Garden", virtue: "Resignation to God's Will", scriptureCitation: "Luke 22:39-46" },
  { title: "The Scourging at the Pillar", virtue: "Purity", scriptureCitation: "John 19:1" },
  { title: "The Crowning with Thorns", virtue: "Meekness", scriptureCitation: "Matthew 27:27-31" },
  { title: "The Carrying of the Cross", virtue: "Patience", scriptureCitation: "Luke 23:26-32" },
  { title: "The Crucifixion of Jesus", virtue: "Self-Sacrifice", scriptureCitation: "Luke 23:33-46" },
  { title: "The Resurrection", virtue: "Living Faith", scriptureCitation: "Luke 24:1-12" },
  { title: "The Ascension", virtue: "Hope of Heaven", scriptureCitation: "Acts 1:6-11" },
  { title: "The Descent of the Holy Spirit", virtue: "Zeal & Wisdom", scriptureCitation: "Acts 2:1-4" },
  { title: "The Assumption of Mary", virtue: "Holy Death", scriptureCitation: "Luke 1:46-55" },
  { title: "The Coronation of Mary", virtue: "Trust in Intercession", scriptureCitation: "Revelation 12:1-6" },
];

const JMJ_INVOCATION = "Praised and blessed be Jesus, Mary, and Joseph.";

export function buildStJosephSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Sign of the Cross & Opening Invocation",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nSt. Joseph, just and faithful guardian of the Redeemer, intercede for us as we meditate on the mysteries of your foster Son, Jesus Christ.`,
    parallelText: SIGN_OF_CROSS_LA,
    scriptureCitation: "Matthew 1:18-25",
    isLargeBead: true,
    rubric:
      "Traditional 1850 Chaplet of St. Joseph: 15 groups of 1 Hail Mary + 3 invocations honoring the Holy Family.",
  });

  ST_JOSEPH_MYSTERIES.forEach((m, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Mystery ${n} of 15: ${m.title} — Hail Mary`,
      shortLabel: `M${n} · HM`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      decadeNumber: n,
      scriptureCitation: m.scriptureCitation,
      fruit: m.virtue,
      isLargeBead: true,
      rubric: `Honor St. Joseph's virtue of ${m.virtue} while contemplating ${m.title}.`,
    });

    for (let k = 1; k <= 3; k++) {
      steps.push({
        index: idx++,
        type: "salutation",
        label: `Mystery ${n} · Invocation ${k} of 3`,
        shortLabel: `M${n} · ${k}/3`,
        prayerText: JMJ_INVOCATION,
        decadeNumber: n,
        beadInDecade: k,
      });
    }
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer to St. Joseph (Pope Leo XIII, 1889 PD)",
    shortLabel: "Closing",
    prayerText:
      "To thee, O blessed Joseph, we have recourse in our affliction, and having implored the help of thy thrice-holy Spouse, we now, with hearts filled with confidence, earnestly beg thee also to take us under thy protection. By that charity wherewith thou wert united to the Immaculate Virgin Mother of God, and by that fatherly love with which thou didst cherish the Child Jesus, we beseech thee and we humbly pray that thou wouldst look down with gracious eyes upon that inheritance which Jesus Christ purchased by His Blood, and will help us in our need by thy power and strength. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 13. Chaplet of St. Jude Thaddeus (9 Groups)
// ---------------------------------------------------------------------------

const ST_JUDE_PETITIONS: ReadonlyArray<{ choir: string; petition: string }> = [
  { choir: "Seraphim", petition: "Obtain for us ardent charity for God and neighbor." },
  { choir: "Cherubim", petition: "Obtain for us clear faith and love of Sacred Scripture." },
  { choir: "Thrones", petition: "Obtain for us humble acceptance of God's wise providence." },
  { choir: "Dominations", petition: "Obtain for us peaceful self-mastery in every trial." },
  { choir: "Powers", petition: "Obtain for us protection from despair and spiritual attack." },
  { choir: "Virtues", petition: "Obtain for us steady courage to persevere in doing good." },
  { choir: "Principalities", petition: "Obtain for us fidelity to the teachings of the Church." },
  { choir: "Archangels", petition: "Obtain for us unshakable Christian hope when paths seem dark." },
  { choir: "Angels", petition: "Obtain for us grateful joy and eternal fellowship with Christ." },
];

export function buildStJudeSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Opening Invocation to St. Jude",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nSt. Jude, faithful Apostle and kinsman of Jesus, stand beside us in our need and pray with us to the Father of mercies.`,
    parallelText: SIGN_OF_CROSS_LA,
    scriptureCitation: "Jude 1:20-21",
    isLargeBead: true,
    rubric:
      "9 groups uniting our prayers with the Nine Choirs of Angels and St. Jude Thaddeus, Apostle.",
  });

  ST_JUDE_PETITIONS.forEach((p, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Group ${n} of 9 (${p.choir}) · Our Father`,
      shortLabel: `G${n} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: n,
      isLargeBead: true,
    });

    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Group ${n} · Hail Mary`,
      shortLabel: `G${n} · HM`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      decadeNumber: n,
    });

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Group ${n} · Glory Be & Invocation`,
      shortLabel: `G${n} · Invoc`,
      prayerText: `${GLORY_BE_EN}\n\nSt. Jude, Apostle of Christ, pray for us! ${p.petition}`,
      parallelText: GLORY_BE_LA,
      decadeNumber: n,
      isDivider: true,
    });
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer to St. Jude Thaddeus",
    shortLabel: "Closing",
    prayerText:
      "Most holy Apostle St. Jude, faithful servant and friend of Jesus, pray for us in our necessity, that God may strengthen our faith, console our sorrow, and bring swift and merciful help according to His holy will. Through Christ our Lord. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 14. Chaplet of St. Anthony of Padua (13 Groups — 13 Tuesdays Tradition)
// ---------------------------------------------------------------------------

const ST_ANTHONY_TITLES: ReadonlyArray<string> = [
  "Herald of the Gospel and Doctor of the Church",
  "Lover of the Child Jesus",
  "Model of Franciscan Poverty and Humility",
  "Teacher of Pure Catholic Doctrine",
  "Comforter of the Poor and Afflicted",
  "Helper of Travelers and Seekers",
  "Peacemaker among Divided Hearts",
  "Defender of the Weak and Forgotten",
  "Intercessor for Healing of Mind and Body",
  "Guardian of Christian Families",
  "Guide to Repentance and Good Confessions",
  "Friend of Those Who Have Lost Hope",
  "Faithful Witness unto Eternal Glory",
];

export function buildStAnthonySequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Opening Invocation to St. Anthony",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\nGlorious St. Anthony of Padua, Evangelical Doctor and friend of the poor, intercede for us as we honor your thirteen graces.`,
    parallelText: SIGN_OF_CROSS_LA,
    isLargeBead: true,
    rubric:
      "13 groups echoing the traditional Thirteen Tuesdays devotion to St. Anthony of Padua.",
  });

  ST_ANTHONY_TITLES.forEach((title, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Group ${n} of 13 · Our Father`,
      shortLabel: `G${n} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: n,
      isLargeBead: true,
      rubric: `St. Anthony, ${title}.`,
    });

    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Group ${n} · Hail Mary`,
      shortLabel: `G${n} · HM`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      decadeNumber: n,
    });

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Group ${n} · Glory Be & Invocation`,
      shortLabel: `G${n} · Invoc`,
      prayerText: `${GLORY_BE_EN}\n\nSt. Anthony, ${title}, pray for us!`,
      parallelText: GLORY_BE_LA,
      decadeNumber: n,
      isDivider: true,
    });
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer to St. Anthony of Padua",
    shortLabel: "Closing",
    prayerText:
      "O Almighty and Eternal God, who didst glorify Thy blessed Confessor Anthony with wondrous learning and charity for the poor, grant that we may follow his example of humility and devotion to the Child Jesus, and experience his loving intercession in every need. Through Christ our Lord. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 15. Chaplet of St. Thérèse of the Child Jesus (24 Glory Be Beads)
// ---------------------------------------------------------------------------

const ST_THERESE_OPENING_EN =
  "St. Thérèse of the Child Jesus, please pick for me a rose from the heavenly gardens and send it to me as a message of love. O little Flower of Jesus, ask God to grant the favors I now place with confidence in your hands. St. Thérèse, help me to always believe, as you did, in God's great love for me, so that I might imitate your 'Little Way' each day. Amen.";

export function buildStThereseSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Opening Rose Prayer to St. Thérèse",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${ST_THERESE_OPENING_EN}`,
    parallelText: SIGN_OF_CROSS_LA,
    scriptureCitation: "Luke 18:16-17",
    isLargeBead: true,
    rubric:
      "24 Glory Bes in thanksgiving to the Most Holy Trinity for the 24 years St. Thérèse spent on earth.",
  });

  for (let b = 1; b <= 24; b++) {
    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Year ${b} of 24 · Glory Be`,
      shortLabel: `${b}/24`,
      prayerText: `${GLORY_BE_EN}\n\nSt. Thérèse of the Child Jesus, pray for us!`,
      parallelText: GLORY_BE_LA,
      beadInDecade: b,
    });
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer of the Little Way",
    shortLabel: "Closing",
    prayerText:
      "O Lord, who hast said: 'Unless you become as little children, you shall not enter into the kingdom of heaven,' grant us, we beseech Thee, so to follow the footsteps of the blessed Virgin Thérèse in humility and simplicity of heart, that we may attain to everlasting rewards. Who livest and reignest forever and ever. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 16. Chaplet of the Holy Spirit (7 Gifts — CCC 1831)
// ---------------------------------------------------------------------------

const SEVEN_GIFTS: ReadonlyArray<{ gift: string; description: string }> = [
  {
    gift: "Wisdom",
    description:
      "To relish the things of God and judge earthly matters in the light of eternity.",
  },
  {
    gift: "Understanding",
    description:
      "To penetrate more deeply into the truths of Sacred Scripture and the Catholic Faith.",
  },
  {
    gift: "Counsel",
    description:
      "To discern rightly what pleases God and choose the path of holiness in daily decisions.",
  },
  {
    gift: "Fortitude",
    description:
      "To endure trials with quiet courage and persevere steadfastly in Christian virtue.",
  },
  {
    gift: "Knowledge",
    description:
      "To recognize God's loving hand in creation and use created goods with detachment.",
  },
  {
    gift: "Piety",
    description:
      "To love God with childlike reverence as Father and embrace every neighbor as brother or sister.",
  },
  {
    gift: "Fear of the Lord",
    description:
      "To stand in loving awe before God's majesty and dread ever wounding His heart by sin.",
  },
];

const COME_HOLY_SPIRIT_EN =
  "Come, Holy Spirit, fill the hearts of Thy faithful, and kindle in them the fire of Thy love.";
const COME_HOLY_SPIRIT_LA =
  "Veni, Sancte Spiritus, reple tuorum corda fidelium, et tui amoris in eis ignem accende.";

export function buildHolySpiritSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "opening",
    label: "Sign of the Cross & Opening Invocation",
    shortLabel: "Opening",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${COME_HOLY_SPIRIT_EN}\nV. Send forth Thy Spirit, and they shall be created.\nR. And Thou shalt renew the face of the earth.`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${COME_HOLY_SPIRIT_LA}`,
    scriptureCitation: "Isaiah 11:2-3",
    isLargeBead: true,
    rubric:
      "7 groups honoring the Seven Gifts of the Holy Spirit (CCC 1831; Isaiah 11:2–3).",
  });

  SEVEN_GIFTS.forEach((entry, i) => {
    const n = i + 1;
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Gift ${n} of 7: ${entry.gift} — Our Father`,
      shortLabel: `G${n} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: n,
      scriptureCitation: "Isaiah 11:2-3",
      fruit: entry.gift,
      isLargeBead: true,
      rubric: `${entry.gift}: ${entry.description}`,
    });

    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Gift ${n} (${entry.gift}) · Hail Mary`,
      shortLabel: `G${n} · HM`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      decadeNumber: n,
    });

    for (let k = 1; k <= 7; k++) {
      steps.push({
        index: idx++,
        type: "salutation",
        label: `Gift of ${entry.gift} · Invocation ${k} of 7`,
        shortLabel: `G${n} · ${k}/7`,
        prayerText: COME_HOLY_SPIRIT_EN,
        parallelText: COME_HOLY_SPIRIT_LA,
        decadeNumber: n,
        beadInDecade: k,
        fruit: entry.gift,
      });
    }

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Gift ${n} · Glory Be`,
      shortLabel: `G${n} · Glory`,
      prayerText: GLORY_BE_EN,
      parallelText: GLORY_BE_LA,
      decadeNumber: n,
      isDivider: true,
    });
  });

  steps.push({
    index: idx++,
    type: "closing",
    label: "Concluding Pentecost Collect",
    shortLabel: "Closing",
    prayerText:
      "Let us pray. O God, who by the light of the Holy Spirit didst instruct the hearts of the faithful, grant that in the same Spirit we may be truly wise and ever rejoice in His consolation. Through Christ our Lord. Amen.\n\n" +
      SIGN_OF_CROSS_EN,
    parallelText:
      "Oremus. Deus, qui corda fidelium Sancti Spiritus illustratione docuisti: da nobis in eodem Spiritu recta sapere, et de eius semper consolatione gaudere. Per Christum Dominum nostrum. Amen.",
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 17. Chaplet of the Holy Souls in Purgatory (St. Gertrude Tradition)
//     Accurate CCC 1030–1032 suffrage theology — no superstitious numbers!
// ---------------------------------------------------------------------------

const ST_GERTRUDE_PRAYER_EN =
  "Eternal Father, I offer Thee the Most Precious Blood of Thy Divine Son, Jesus, in union with the Masses said throughout the world today, for all the holy souls in purgatory, for sinners everywhere, for sinners in the universal Church, those in my own home and within my family. Amen.";

export function buildHolySoulsSequence(): PrayerBeadStep[] {
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "crucifix",
    label: "Sign of the Cross & Apostles' Creed",
    shortLabel: "Crucifix",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${APOSTLES_CREED_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${APOSTLES_CREED_LA}`,
    scriptureCitation: "2 Maccabees 12:43-45",
    isLargeBead: true,
    rubric:
      "A charitable act of intercession (CCC 1030–1032) entrusted freely to God's mercy for the faithful departed.",
  });

  steps.push({
    index: idx++,
    type: "our_father",
    label: "Introductory Our Father",
    shortLabel: "Our Father",
    prayerText: OUR_FATHER_EN,
    parallelText: OUR_FATHER_LA,
    isLargeBead: true,
  });

  for (let i = 1; i <= 3; i++) {
    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Introductory Hail Mary ${i} of 3`,
      shortLabel: `HM ${i}/3`,
      prayerText: HAIL_MARY_EN,
      parallelText: HAIL_MARY_LA,
      beadInDecade: i,
      rubric: "For the relief and eternal rest of all the faithful departed.",
    });
  }

  for (let decade = 1; decade <= 5; decade++) {
    steps.push({
      index: idx++,
      type: "our_father",
      label: `Decade ${decade} of 5 · Our Father`,
      shortLabel: `D${decade} · OF`,
      prayerText: OUR_FATHER_EN,
      parallelText: OUR_FATHER_LA,
      decadeNumber: decade,
      scriptureCitation: "2 Maccabees 12:43-45",
      isLargeBead: true,
      rubric:
        decade === 1
          ? "For deceased parents, spouses, siblings, and family members."
          : decade === 2
            ? "For deceased friends, neighbors, and benefactors."
            : decade === 3
              ? "For deceased bishops, priests, deacons, and religious."
              : decade === 4
                ? "For souls who have no one left on earth to pray for them."
                : "For all who have died today and are awaiting the Beatific Vision.",
    });

    for (let bead = 1; bead <= 10; bead++) {
      steps.push({
        index: idx++,
        type: "eternal_father",
        label: `Decade ${decade} · Suffrage Bead ${bead} of 10`,
        shortLabel: `D${decade} · ${bead}/10`,
        prayerText: ST_GERTRUDE_PRAYER_EN,
        decadeNumber: decade,
        beadInDecade: bead,
      });
    }

    steps.push({
      index: idx++,
      type: "glory_be",
      label: `Decade ${decade} · Eternal Rest`,
      shortLabel: `D${decade} · Rest`,
      prayerText: ETERNAL_REST_EN,
      parallelText: ETERNAL_REST_LA,
      decadeNumber: decade,
      isDivider: true,
    });
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Prayer for the Faithful Departed",
    shortLabel: "Closing",
    prayerText: `${ETERNAL_REST_EN}\n\nLet us pray. O God, Creator and Redeemer of all the faithful, grant to the souls of Thy servants departed the remission of all their sins, that through our humble supplications they may obtain the pardon they have always desired. Who livest and reignest world without end. Amen.\n\n${SIGN_OF_CROSS_EN}`,
    parallelText: ETERNAL_REST_LA,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 18. Byzantine Catholic Chotki / Komboskini (Full Un-truncated Slavonic!)
// ---------------------------------------------------------------------------

const JESUS_PRAYER_EN =
  "Lord Jesus Christ, Son of God, have mercy on me, a sinner.";
const JESUS_PRAYER_SLAVONIC =
  "Gospodi Iisuse Christe, Syne Bozhii, pomilui mia greshnago.";

const TRISAGION_OPENING_EN =
  "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\n" +
  "O Heavenly King, the Comforter, the Spirit of Truth, who art everywhere present and fillest all things, Treasury of blessings and Giver of life: come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.\n\n" +
  "Holy God, Holy Mighty, Holy Immortal, have mercy on us. (3×)\n" +
  "Glory to the Father, and to the Son, and to the Holy Spirit, now and ever, and unto ages of ages. Amen.\n\n" +
  "O most holy Trinity, have mercy on us. Lord, cleanse us from our sins. Master, pardon our transgressions. Holy One, visit and heal our infirmities, for Thy name's sake.\n" +
  "Lord, have mercy. (3×)\n" +
  "Glory to the Father, and to the Son, and to the Holy Spirit, now and ever, and unto ages of ages. Amen.\n\n" +
  OUR_FATHER_EN;

const TRISAGION_OPENING_SLAVONIC =
  "Vo imia Otsa, i Syna, i Sviatago Dukha. Amin.\n" +
  "Tsariu Nebesnyi, Uteshiteliu, Dushe istiny, izhe vezde syi i vsia ispolniaiai, sokrovishche blagikh i zhizni Podateliu, priidi i vselisia v ny, i ochisti ny ot vsiakiia skverny, i spasi, Blazhe, dushi nasha.\n" +
  "Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas. (3×)\n" +
  "Slava Otsu, i Synu, i Sviatomu Dukhu, i nyne, i prisno, i vo veki vekov. Amin.";

const AXION_ESTIN_EN =
  "It is truly meet to bless thee, O Theotokos, ever-blessed and most pure, and the Mother of our God. More honorable than the Cherubim, and more glorious beyond compare than the Seraphim: without defilement thou gavest birth to God the Word: true Theotokos, we magnify thee.";

const AXION_ESTIN_SLAVONIC =
  "Dostoyno yest yako voistinu blazhiti tia, Bogoroditsu, prisnoblazhennuiu i preneporochnuiu, i Mater Boga nashego. Chestneishuiu Cheruvim i slavneishuiu bez sravneniia Serafim, bez istleniia Boga Slova rozhdshuiu, sushchuiu Bogoroditsu tia velichaem.";

export function buildChotkiSequence(
  targetKnots: 33 | 50 | 100 | 0,
): PrayerBeadStep[] {
  const effectiveKnots = targetKnots === 0 ? 100 : targetKnots;
  const dividerInterval = targetKnots === 100 || targetKnots === 0 ? 25 : 10;
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "trisagion",
    label: "Opening Trisagion Prayers",
    shortLabel: "Trisagion",
    prayerText: TRISAGION_OPENING_EN,
    parallelText: TRISAGION_OPENING_SLAVONIC,
    isLargeBead: true,
    rubric:
      targetKnots === 0
        ? "Open-count prayer rope: pray steadily with calm breathing and repeat as long as you wish."
        : `${targetKnots}-knot Byzantine Catholic prayer rope (Chotki / Komboskini).`,
  });

  for (let knot = 1; knot <= effectiveKnots; knot++) {
    steps.push({
      index: idx++,
      type: "chotki_knot",
      label:
        targetKnots === 0
          ? `Jesus Prayer · Knot ${knot}`
          : `Jesus Prayer · Knot ${knot} of ${effectiveKnots}`,
      shortLabel: targetKnots === 0 ? `Knot ${knot}` : `${knot}/${effectiveKnots}`,
      prayerText: JESUS_PRAYER_EN,
      parallelText: JESUS_PRAYER_SLAVONIC,
      beadInDecade: knot,
      rubric: "Breathe gently and keep your attention peacefully in the words.",
    });

    if (knot < effectiveKnots && knot % dividerInterval === 0) {
      steps.push({
        index: idx++,
        type: "chotki_divider",
        label: `Divider Bead (After Knot ${knot})`,
        shortLabel: `Bead ${knot}`,
        prayerText:
          "Most Holy Theotokos, save us!\n\nGlory to the Father, and to the Son, and to the Holy Spirit, now and ever, and unto ages of ages. Amen.",
        parallelText:
          "Presviataia Bogoroditse, spasi nas! Slava Otsu, i Synu, i Sviatomu Dukhu, i nyne, i prisno, i vo veki vekov. Amin.",
        isDivider: true,
        isLargeBead: true,
      });
    }
  }

  steps.push({
    index: idx++,
    type: "closing",
    label: "Closing Hymn to the Theotokos & Dismissal",
    shortLabel: "Closing",
    prayerText: `${AXION_ESTIN_EN}\n\nThrough the prayers of our holy Fathers, Lord Jesus Christ our God, have mercy on us and save us. Amen.`,
    parallelText: `${AXION_ESTIN_SLAVONIC}\n\nMolitvami sviatykh otets nashikh, Gospodi Iisuse Christe, Bozhe nash, pomilui nas. Amin.`,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 19. Kid Mode 1-Decade Story Rosary
// ---------------------------------------------------------------------------

export function buildKidDecadeSequence(
  mysterySet: RosaryMysterySetId,
  mysteryIndex = 0,
): PrayerBeadStep[] {
  const mysteries = ROSARY_MYSTERIES[mysterySet];
  const safeIndex =
    ((mysteryIndex % mysteries.length) + mysteries.length) % mysteries.length;
  const mystery = mysteries[safeIndex];
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    type: "sign_of_cross",
    label: "Sign of the Cross",
    shortLabel: "Start",
    prayerText: SIGN_OF_CROSS_EN,
    isLargeBead: true,
    rubric:
      "Let's take a quiet breath and pray one special decade with Jesus and Mary!",
  });

  steps.push({
    index: idx++,
    type: "mystery",
    label: `Mystery Story: ${mystery.title}`,
    shortLabel: "Story",
    prayerText: mystery.kidStory,
    mystery,
    scriptureCitation: mystery.scriptureCitation,
    fruit: mystery.fruit,
    isLargeBead: true,
    rubric: `Today's Virtue: ${mystery.fruit}`,
  });

  steps.push({
    index: idx++,
    type: "our_father",
    label: "Our Father",
    shortLabel: "Our Father",
    prayerText: OUR_FATHER_EN,
    mystery,
    isLargeBead: true,
  });

  for (let bead = 1; bead <= 10; bead++) {
    steps.push({
      index: idx++,
      type: "hail_mary",
      label: `Hail Mary ${bead} of 10`,
      shortLabel: `${bead} / 10`,
      prayerText: HAIL_MARY_EN,
      decadeNumber: 1,
      beadInDecade: bead,
      mystery,
    });
  }

  steps.push({
    index: idx++,
    type: "glory_be",
    label: "Glory Be & Blessing",
    shortLabel: "Finish!",
    prayerText: `${GLORY_BE_EN}\n\nThank You, Jesus and Mary, for praying with me today!\n\n${SIGN_OF_CROSS_EN}`,
    mystery,
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// Unified Chaplet Sequence Dispatcher (All 19 PrayerCompanionMode values)
// ---------------------------------------------------------------------------

export function buildChapletSequence(
  mode: PrayerCompanionMode,
  options?: ChapletSequenceOptions,
): PrayerBeadStep[] {
  const mysterySet = options?.mysterySet ?? "joyful";
  const chotkiTarget = options?.chotkiTarget ?? 33;
  const kidMysteryIndex = options?.kidMysteryIndex ?? 0;

  switch (mode) {
    case "rosary":
      return buildRosaryBeadSequence(mysterySet);
    case "seven_sorrows":
      return buildSevenSorrowsSequence();
    case "franciscan_crown":
      return buildFranciscanCrownSequence();
    case "divine_mercy":
      return buildDivineMercySequence();
    case "precious_blood":
      return buildPreciousBloodSequence();
    case "five_wounds":
      return buildFiveWoundsSequence();
    case "sacred_heart":
      return buildSacredHeartSequence();
    case "holy_face":
      return buildHolyFaceSequence();
    case "holy_name":
      return buildHolyNameSequence();
    case "infant_of_prague":
      return buildInfantOfPragueSequence();
    case "st_michael":
      return buildStMichaelChapletSequence();
    case "st_joseph":
      return buildStJosephSequence();
    case "st_jude":
      return buildStJudeSequence();
    case "st_anthony":
      return buildStAnthonySequence();
    case "st_therese":
      return buildStThereseSequence();
    case "holy_spirit":
      return buildHolySpiritSequence();
    case "holy_souls":
      return buildHolySoulsSequence();
    case "chotki":
      return buildChotkiSequence(chotkiTarget);
    case "kid_decade":
      return buildKidDecadeSequence(mysterySet, kidMysteryIndex);
  }
}
