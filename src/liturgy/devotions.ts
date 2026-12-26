import type { LiturgicalRiteId, RosaryMysterySetId } from "@/types";
import type { LiturgicalDayInfo, MarianAntiphonId } from "./types";

// ---------------------------------------------------------------------------
// Shared Devotional Types
// ---------------------------------------------------------------------------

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

export interface DevotionalPrayerText {
  id: string;
  title: string;
  subtitle?: string;
  seasonNote?: string;
  text: string;
  parallelText?: string;
  parallelLabel?: string;
  source: string;
}

export interface ComplineStep {
  id: string;
  title: string;
  rubric?: string;
  text: string;
  parallelText?: string;
  scriptureCitation?: string;
  actionHint?: "open_examen" | "open_quick_log";
}

export interface ComplineOrder {
  id: string;
  riteId: LiturgicalRiteId;
  title: string;
  subtitle: string;
  isEasternTradition: boolean;
  pastoralNote: string;
  marianAntiphon: DevotionalPrayerText;
  steps: ComplineStep[];
}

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
// Core Public Domain Catholic Prayers (Pre-1931 Traditional English & Latin)
// ---------------------------------------------------------------------------

const SIGN_OF_CROSS_EN =
  "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.";
const SIGN_OF_CROSS_LA =
  "In nomine Patris, et Filii, et Spiritus Sancti. Amen.";

const APOSTLES_CREED_EN =
  "I believe in God, the Father Almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Ghost, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried. He descended into hell; the third day He rose again from the dead; He ascended into heaven, sitteth at the right hand of God the Father Almighty; from thence He shall come to judge the living and the dead. I believe in the Holy Ghost, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.";
const APOSTLES_CREED_LA =
  "Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum...";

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

const FATIMA_PRAYER_EN =
  "O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to heaven, especially those in most need of Thy mercy.";

const HAIL_HOLY_QUEEN_EN =
  "Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n\nV. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.\n\nLet us pray. O God, whose only-begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech Thee, that meditating upon these mysteries of the Most Holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.";
const HAIL_HOLY_QUEEN_LA =
  "Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia, ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.";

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

/**
 * Recommends the Catholic Rosary Mystery set for a given date & liturgical season.
 * - Standard 20-mystery cycle (Rosarium Virginis Mariae):
 *   Mon/Sat = Joyful; Tue/Fri = Sorrowful; Wed = Glorious; Thu = Luminous;
 *   Sundays: Advent/Christmas = Joyful, Lent = Sorrowful, Easter/Ordinary = Glorious.
 * - Traditional 15-mystery cycle (`useTraditional15Cycle === true`):
 *   Mon/Thu = Joyful; Tue/Fri = Sorrowful; Wed/Sat = Glorious;
 *   Sundays: Advent/Christmas = Joyful, Lent = Sorrowful, Easter/Ordinary = Glorious.
 */
export function getRecommendedRosaryMysterySet(
  date: Date,
  seasonId: string,
  useTraditional15Cycle = false,
): RosaryMysterySetId {
  const dow = date.getDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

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

/**
 * Builds the complete 59-bead Holy Rosary step sequence (67 guided steps):
 * - Crucifix: Sign of the Cross + Apostles' Creed (1)
 * - Intro: Our Father (1) + 3 Hail Marys (Faith, Hope, Charity) (3) + Glory Be (1)
 * - 5 Decades × 12 steps = 60 steps:
 *   - Mystery Announcement + Fruit + Scripture + Our Father (1 large bead)
 *   - 10 Hail Marys (10 beads)
 *   - Glory Be + Fatima Prayer (1)
 * - Closing: Hail, Holy Queen (Salve Regina) + Concluding Rosary Prayer (1)
 * Physical bead count: 6 Our Fathers + 53 Hail Marys = 59 beads (+ Crucifix).
 */
export function buildRosaryBeadSequence(
  mysterySet: RosaryMysterySetId,
): PrayerBeadStep[] {
  const mysteries = ROSARY_MYSTERIES[mysterySet];
  const steps: PrayerBeadStep[] = [];
  let idx = 0;

  // 0: Crucifix (Sign of the Cross + Apostles' Creed)
  steps.push({
    index: idx++,
    type: "crucifix",
    label: "Sign of the Cross & Apostles' Creed",
    shortLabel: "Crucifix",
    prayerText: `${SIGN_OF_CROSS_EN}\n\n${APOSTLES_CREED_EN}`,
    parallelText: `${SIGN_OF_CROSS_LA}\n\n${APOSTLES_CREED_LA}`,
    isLargeBead: true,
    rubric: "Hold the Crucifix, make the Sign of the Cross, and profess the Apostles' Creed.",
  });

  // 1: Introductory Our Father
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

  // 2–4: 3 Introductory Hail Marys (Faith, Hope, Charity)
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

  // 5: Introductory Glory Be
  steps.push({
    index: idx++,
    type: "glory_be",
    label: "Introductory Glory Be",
    shortLabel: "Glory Be",
    prayerText: GLORY_BE_EN,
    parallelText: GLORY_BE_LA,
    isDivider: true,
  });

  // 5 Decades
  for (const mystery of mysteries) {
    // Mystery Announcement + Our Father (Large Bead)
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

    // 10 Hail Marys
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

    // Glory Be & Fatima Prayer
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

  // Closing: Hail, Holy Queen & Concluding Rosary Prayer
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
// 2. Divine Mercy Chaplet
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
    rubric: "Prayed on ordinary Rosary beads, especially at the 3:00 PM Hour of Mercy.",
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
// 3. Chaplet of St. Michael the Archangel (Public Domain — Approved 1851)
// ---------------------------------------------------------------------------

const NINE_CHOIRS_SALUTATIONS: Array<{ choir: string; petition: string }> = [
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
    isLargeBead: true,
    rubric: "Traditional devotion to the Nine Choirs of Angels approved by Pope Pius IX (1851).",
  });

  NINE_CHOIRS_SALUTATIONS.forEach((entry, i) => {
    const choirNum = i + 1;
    steps.push({
      index: idx++,
      type: "salutation",
      label: `Salutation ${choirNum} of 9 · Choir of ${entry.choir} (Our Father)`,
      shortLabel: `Choir ${choirNum} · OF`,
      prayerText: `${entry.petition}\n\n${OUR_FATHER_EN}`,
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
// 4. Byzantine Catholic Chotki / Prayer Rope (Jesus Prayer)
// ---------------------------------------------------------------------------

const JESUS_PRAYER_EN =
  "Lord Jesus Christ, Son of God, have mercy on me, a sinner.";
const JESUS_PRAYER_SLAVONIC =
  "Gospodi Iisuse Christe, Syne Bozhii, pomilui mia greshnago.";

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
    prayerText:
      "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\nO Heavenly King, the Comforter, the Spirit of Truth, who art everywhere present and fillest all things, Treasury of blessings and Giver of life: come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.\n\nHoly God, Holy Mighty, Holy Immortal, have mercy on us. (3×)\nGlory to the Father, and to the Son, and to the Holy Spirit, now and ever, and unto ages of ages. Amen.",
    parallelText:
      "Tsariu Nebesnyi... Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas. (3×)",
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
      shortLabel: `${knot}/${effectiveKnots}`,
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
        parallelText: "Presviataia Bogoroditse, spasi nas!",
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
    prayerText:
      "It is truly meet to bless thee, O Theotokos, ever-blessed and most pure, and the Mother of our God. More honorable than the Cherubim, and more glorious beyond compare than the Seraphim: without defilement thou gavest birth to God the Word: true Theotokos, we magnify thee.\n\nThrough the prayers of our holy Fathers, Lord Jesus Christ our God, have mercy on us and save us. Amen.",
    parallelText: "Dostoyno yest yako voistinu blazhiti tia, Bogoroditsu...",
    isLargeBead: true,
  });

  return steps;
}

// ---------------------------------------------------------------------------
// 5. Kid Mode 1-Decade Rosary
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
    rubric: "Let's take a quiet breath and pray one special decade with Jesus and Mary!",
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
// 6. Angelus / Regina Caeli, Morning Offering & Seasonal Marian Antiphons
// ---------------------------------------------------------------------------

export function getAngelusOrReginaCaeli(
  isEastertide: boolean,
): DevotionalPrayerText {
  if (isEastertide) {
    return {
      id: "regina_caeli",
      title: "The Regina Caeli (Queen of Heaven)",
      subtitle: "Prayed at morning, noon, and evening from Easter Sunday through Pentecost",
      seasonNote: "Replaces the Angelus throughout Eastertide",
      source: "Traditional Catholic Public Domain (Latin & Pre-1931 English)",
      parallelLabel: "Latin",
      text:
        "V. Queen of Heaven, rejoice, alleluia.\n" +
        "R. For He whom you did merit to bear, alleluia.\n" +
        "V. Has risen, as He said, alleluia.\n" +
        "R. Pray for us to God, alleluia.\n\n" +
        "V. Rejoice and be glad, O Virgin Mary, alleluia.\n" +
        "R. For the Lord has truly risen, alleluia.\n\n" +
        "Let us pray. O God, who gave joy to the world through the resurrection of Thy Son, our Lord Jesus Christ, grant, we beseech Thee, that through the intercession of the Virgin Mary, His Mother, we may obtain the joys of everlasting life. Through the same Christ our Lord. Amen.",
      parallelText:
        "V. Regina caeli, laetare, alleluia.\n" +
        "R. Quia quem meruisti portare, alleluia.\n" +
        "V. Resurrexit, sicut dixit, alleluia.\n" +
        "R. Ora pro nobis Deum, alleluia.\n\n" +
        "V. Gaude et laetare, Virgo Maria, alleluia.\n" +
        "R. Quia surrexit Dominus vere, alleluia.\n\n" +
        "Oremus. Deus, qui per resurrectionem Filii tui Domini nostri Iesu Christi mundum laetificare dignatus es: praesta, quaesumus, ut per eius Genetricem Virginem Mariam perpetuae capiamus gaudia vitae. Per eundem Christum Dominum nostrum. Amen.",
    };
  }

  return {
    id: "angelus",
    title: "The Angelus",
    subtitle: "Prayed at 6:00 AM, 12:00 PM, and 6:00 PM outside Eastertide",
    seasonNote: "Honors the mystery of the Incarnation",
    source: "Traditional Catholic Public Domain (Latin & Pre-1931 English)",
    parallelLabel: "Latin",
    text:
      "V. The Angel of the Lord declared unto Mary.\n" +
      "R. And she conceived of the Holy Spirit.\n" +
      "[Hail Mary...]\n\n" +
      "V. Behold the handmaid of the Lord.\n" +
      "R. Be it done unto me according to thy word.\n" +
      "[Hail Mary...]\n\n" +
      "V. And the Word was made flesh.\n" +
      "R. And dwelt among us.\n" +
      "[Hail Mary...]\n\n" +
      "V. Pray for us, O holy Mother of God.\n" +
      "R. That we may be made worthy of the promises of Christ.\n\n" +
      "Let us pray. Pour forth, we beseech Thee, O Lord, Thy grace into our hearts, that we, to whom the Incarnation of Christ, Thy Son, was made known by the message of an angel, may by His Passion and Cross be brought to the glory of His Resurrection. Through the same Christ our Lord. Amen.",
    parallelText:
      "V. Angelus Domini nuntiavit Mariae.\n" +
      "R. Et concepit de Spiritu Sancto. [Ave Maria...]\n\n" +
      "V. Ecce ancilla Domini.\n" +
      "R. Fiat mihi secundum verbum tuum. [Ave Maria...]\n\n" +
      "V. Et Verbum caro factum est.\n" +
      "R. Et habitavit in nobis. [Ave Maria...]\n\n" +
      "V. Ora pro nobis, sancta Dei Genetrix.\n" +
      "R. Ut digni efficiamur promissionibus Christi.\n\n" +
      "Oremus. Gratiam tuam, quaesumus, Domine, mentibus nostris infunde; ut qui, Angelo nuntiante, Christi Filii tui Incarnationem cognovimus, per Passionem eius et Crucem ad Resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum. Amen.",
  };
}

export function getMorningOffering(
  riteId: LiturgicalRiteId,
): DevotionalPrayerText {
  const isEastern =
    riteId === "byzantine_catholic" ||
    riteId === "maronite" ||
    riteId === "syro_malabar";

  if (isEastern) {
    return {
      id: "morning_offering_eastern",
      title: "Eastern Catholic Morning Trisagion Offering",
      subtitle: "Consecrating the day to the Holy Trinity",
      source: "Isabel Hapgood (1922) Service Book & Eastern Catholic Tradition (Public Domain)",
      parallelLabel: "Slavonic / Greek Cue",
      text:
        "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\n" +
        "O Heavenly King, the Comforter, the Spirit of Truth, who art everywhere present and fillest all things, Treasury of blessings and Giver of life: come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.\n\n" +
        "Holy God, Holy Mighty, Holy Immortal, have mercy on us. (3×)\n\n" +
        "Having risen from sleep, I thank Thee, O Holy Trinity, for in the greatness of Thy goodness and long-suffering Thou hast not been angered with me, an idler and a sinner, nor hast Thou destroyed me in my iniquities, but hast shown Thy usual love for mankind. Enlighten the eyes of my mind, open my mouth to meditate upon Thy words, to understand Thy commandments, to do Thy will, to sing to Thee in heartfelt confession, and to praise Thine all-holy Name: of the Father, and of the Son, and of the Holy Spirit, now and ever, and unto ages of ages. Amen.",
      parallelText:
        "Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas. (3×)",
    };
  }

  return {
    id: "morning_offering_sacred_heart",
    title: "Morning Offering to the Sacred Heart of Jesus",
    subtitle: "Traditional Apostleship of Prayer Morning Offering",
    source: "Fr. Francois-Xavier Gautrelet, SJ (1844) — Public Domain",
    text:
      "O Jesus, through the Immaculate Heart of Mary, I offer You my prayers, works, joys, and sufferings of this day for all the intentions of Your Sacred Heart, in union with the Holy Sacrifice of the Mass throughout the world, in reparation for my sins, for the intentions of all my relatives and friends, and in particular for the intentions of the Holy Father. Amen.",
  };
}

const MARIAN_ANTIPHONS: Record<MarianAntiphonId, DevotionalPrayerText> = {
  alma_redemptoris: {
    id: "alma_redemptoris",
    title: "Alma Redemptoris Mater",
    subtitle: "Loving Mother of the Redeemer",
    seasonNote: "First Vespers of Advent through February 2 (Presentation of the Lord)",
    source: "Hermannus Contractus (11th c.) — Public Domain Latin & Pre-1931 English",
    parallelLabel: "Latin",
    text:
      "Loving Mother of the Redeemer, who remainest the accessible portal of heaven, and star of the sea, oh! aid thy falling people who strive to rise: thou who, a wonder to nature, didst give birth to thy holy Creator, yet remainedst a Virgin before and after, receiving that 'Ave' from the mouth of Gabriel, have mercy on us sinners.",
    parallelText:
      "Alma Redemptoris Mater, quae pervia caeli porta manes, et stella maris, succurre cadenti, surgere qui curat, populo: tu quae genuisti, natura mirante, tuum sanctum Genitorem, Virgo prius ac posterius, Gabrielis ab ore sumens illud Ave, peccatorum miserere.",
  },
  ave_regina: {
    id: "ave_regina",
    title: "Ave Regina Caelorum",
    subtitle: "Hail, O Queen of Heaven",
    seasonNote: "February 3 through Wednesday of Holy Week",
    source: "12th-Century Roman Antiphon — Public Domain Latin & Pre-1931 English",
    parallelLabel: "Latin",
    text:
      "Hail, O Queen of Heaven enthroned! Hail, by angels Mistress owned! Root of Jesse, Gate of Morn, whence the world's true Light was born: glorious Virgin, joy to thee, loveliest whom in heaven they see; fairest thou, where all are fair, plead with Christ our sins to spare.",
    parallelText:
      "Ave, Regina caelorum, ave, Domina Angelorum: salve, radix, salve, porta, ex qua mundo lux est orta: gaude, Virgo gloriosa, super omnes speciosa, vale, o valde decora, et pro nobis Christum exora.",
  },
  regina_caeli: {
    id: "regina_caeli",
    title: "Regina Caeli",
    subtitle: "Queen of Heaven, Rejoice",
    seasonNote: "Easter Sunday through Pentecost",
    source: "12th-Century Paschal Antiphon — Public Domain Latin & Pre-1931 English",
    parallelLabel: "Latin",
    text:
      "Queen of Heaven, rejoice, alleluia! For He whom you did merit to bear, alleluia, has risen as He said, alleluia! Pray for us to God, alleluia!",
    parallelText:
      "Regina caeli, laetare, alleluia: quia quem meruisti portare, alleluia, resurrexit, sicut dixit, alleluia: ora pro nobis Deum, alleluia.",
  },
  salve_regina: {
    id: "salve_regina",
    title: "Salve Regina",
    subtitle: "Hail, Holy Queen",
    seasonNote: "Ordinary Time (Monday after Pentecost through Saturday before Advent)",
    source: "11th-Century Roman Antiphon — Public Domain Latin & Pre-1931 English",
    parallelLabel: "Latin",
    text:
      "Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.",
    parallelText:
      "Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia, ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.",
  },
};

export function getMarianAntiphon(id: MarianAntiphonId): DevotionalPrayerText {
  return MARIAN_ANTIPHONS[id] ?? MARIAN_ANTIPHONS.salve_regina;
}

// ---------------------------------------------------------------------------
// 7. Night Prayer (Compline / Eastern Small Compline)
// ---------------------------------------------------------------------------

const COMPLINE_PASTORAL_NOTE =
  "For lay faithful, praying the Hours is a beloved devotion, never an obligation under sin.";

export function buildComplineOrder(
  day: LiturgicalDayInfo,
  riteId: LiturgicalRiteId,
): ComplineOrder {
  const isEastern =
    riteId === "byzantine_catholic" ||
    riteId === "maronite" ||
    riteId === "syro_malabar";
  const marianAntiphon = getMarianAntiphon(day.marianAntiphonId);

  if (isEastern) {
    return {
      id: `compline-eastern-${day.dateKey}`,
      riteId,
      title:
        riteId === "byzantine_catholic"
          ? "Small Compline (Apodeipnon)"
          : "Night Prayer (Soutoro / Eastern Compline)",
      subtitle: `${day.title} · Eastern Catholic Evening Devotion`,
      isEasternTradition: true,
      pastoralNote: COMPLINE_PASTORAL_NOTE,
      marianAntiphon,
      steps: [
        {
          id: "ec-trisagion",
          title: "Opening Trisagion Prayers",
          rubric: "Stand quietly facing your icon corner or crucifix.",
          text:
            "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.\n" +
            "O Heavenly King, the Comforter, the Spirit of Truth... come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.\n" +
            "Holy God, Holy Mighty, Holy Immortal, have mercy on us. (3×)\n" +
            "Glory to the Father, and to the Son, and to the Holy Spirit, now and ever, and unto ages of ages. Amen.\n" +
            "Lord, have mercy. (12×) — Come, let us worship God our King.",
          parallelText: "Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas.",
        },
        {
          id: "ec-examen",
          title: "Brief Evening Examination & Repentance",
          rubric:
            "Pause to thank God for today's mercies and entrust any failings to Christ the Physician.",
          text:
            "O Lord our God, forgive me whatsoever I have sinned this day in word, deed, or thought; for Thou art good and lovest mankind. Grant me peaceful and undisturbed sleep, and send Thy guardian angel to shield me from all evil.",
          actionHint: "open_examen",
        },
        {
          id: "ec-psalm-51",
          title: "Psalm 51 (Psalm 50 LXX — Miserere)",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Have mercy on me, God, according to your loving kindness...",
          scriptureCitation: "Psalm 51:1-19",
        },
        {
          id: "ec-psalm-70",
          title: "Psalm 70 (Psalm 69 LXX)",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Hurry, God, to deliver me. Come quickly to help me, Lord.",
          scriptureCitation: "Psalm 70:1-5",
        },
        {
          id: "ec-psalm-143",
          title: "Psalm 143 (Psalm 142 LXX)",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Hear my prayer, Lord. Listen to my petitions.",
          scriptureCitation: "Psalm 143:1-12",
        },
        {
          id: "ec-creed",
          title: "Symbol of Faith (Nicene Creed)",
          text:
            "I believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible; and in one Lord Jesus Christ, the Son of God, the Only-begotten... and in the Holy Spirit, the Lord, the Giver of life... I look for the resurrection of the dead, and the life of the age to come. Amen.",
        },
        {
          id: "ec-st-macarius",
          title: "Evening Prayer to Christ & Guardian Angel (Hapgood 1922 PD)",
          text:
            "O Lord, our God, in whom we believe, and whose Name we invoke above every name, grant unto us as we go to sleep rest of soul and body, and preserve us from all illusions and dark pleasures. Calm the impulses of our passions, extinguish the fiery darts of the evil one, and grant us to rise in peace to glorify Thy holy Name.\n\n" +
            "O holy Angel, attendant on my wretched soul and afflicted life, forsake me not, a sinner, neither depart from me for my intemperance; guard me through this night and lead me in the path of salvation. Amen.",
        },
        {
          id: "ec-theotokos",
          title: `Hymn to the Theotokos (${marianAntiphon.title})`,
          text:
            "It is truly meet to bless thee, O Theotokos, ever-blessed and most pure, and the Mother of our God.\n\n" +
            marianAntiphon.text,
          parallelText: marianAntiphon.parallelText,
        },
      ],
    };
  }

  const shortReadingCitation =
    day.isSunday || day.rank === "solemnity"
      ? "Revelation 22:4-5"
      : "1 Peter 5:8-9";

  return {
    id: `compline-latin-${day.dateKey}`,
    riteId,
    title: "Night Prayer (Compline)",
    subtitle: `${day.title} · Traditional Roman Evening Office`,
    isEasternTradition: false,
    pastoralNote: COMPLINE_PASTORAL_NOTE,
    marianAntiphon,
    steps: [
      {
        id: "comp-opening",
        title: "Opening Verse",
        rubric: "Make the Sign of the Cross.",
        text:
          "V. O God, come to my assistance.\n" +
          "R. O Lord, make haste to help me.\n" +
          "Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen." +
          (day.seasonId === "lent" || day.isPassiontide
            ? " Praise to You, O Lord, King of eternal glory."
            : " Alleluia."),
        parallelText:
          "V. Deus, in adiutorium meum intende. R. Domine, ad adiuvandum me festina. Gloria Patri...",
      },
      {
        id: "comp-examen-confiteor",
        title: "Brief Examination of Conscience & Confiteor",
        rubric:
          "Review your day in God's merciful presence. You may open the Journal Examen or Quick Log to record anything for Confession.",
        text:
          "I confess to almighty God, to blessed Mary ever Virgin, to blessed Michael the Archangel, to blessed John the Baptist, to the holy Apostles Peter and Paul, and to all the Saints, that I have sinned exceedingly in thought, word, and deed: through my fault, through my fault, through my most grievous fault. Therefore I beseech blessed Mary ever Virgin, blessed Michael the Archangel, blessed John the Baptist, the holy Apostles Peter and Paul, and all the Saints to pray to the Lord our God for me.\n\nMay almighty God have mercy on us, forgive us our sins, and bring us to everlasting life. Amen.",
        parallelText:
          "Confiteor Deo omnipotenti... mea culpa, mea culpa, mea maxima culpa... Misereatur nostri omnipotens Deus...",
        actionHint: "open_examen",
      },
      {
        id: "comp-hymn",
        title: "Hymn: Te Lucis Ante Terminum",
        rubric: "Pre-1931 Public Domain translation (John Mason Neale, 1851).",
        text:
          "Before the ending of the day,\n" +
          "Creator of the world, we pray\n" +
          "That with Thy wonted favor Thou\n" +
          "Wouldst be our guard and keeper now.\n\n" +
          "From all ill dreams defend our eyes,\n" +
          "From nightly fears and fantasies;\n" +
          "Tread under foot our ghostly foe,\n" +
          "That no pollution we may know.\n\n" +
          "O Father, that we ask be done,\n" +
          "Through Jesus Christ, Thine only Son;\n" +
          "Who, with the Holy Ghost and Thee,\n" +
          "Doth live and reign eternally. Amen.",
        parallelText:
          "Te lucis ante terminum, rerum Creator, poscimus, ut solita clementia sis praesul ad custodiam. Procul recedant somnia, et noctium phantasmata: hostemque nostrum comprime, ne polluantur corpora. Praesta, Pater omnipotens, per Iesum Christum Dominum, qui tecum in perpetuum regnat cum Sancto Spiritu. Amen.",
      },
      {
        id: "comp-psalm-4",
        title: "Psalm 4 — Trust in God at Nightfall",
        rubric: "Tap to read full WEB-CE Scripture.",
        text: "Answer me when I call, God of my righteousness... In peace I will both lay myself down and sleep, for you, Lord, alone make me live in safety.",
        scriptureCitation: "Psalm 4:1-8",
      },
      {
        id: "comp-psalm-91",
        title: "Psalm 91 — Under the Shadow of the Almighty",
        rubric: "Tap to read full WEB-CE Scripture.",
        text: "He who dwells in the secret place of the Most High will rest in the shadow of the Almighty.",
        scriptureCitation: "Psalm 91:1-16",
      },
      {
        id: "comp-psalm-134",
        title: "Psalm 134 — Blessing the Lord by Night",
        rubric: "Tap to read full WEB-CE Scripture.",
        text: "Look! Praise the Lord, all you servants of the Lord, who stand by night in the Lord's house!",
        scriptureCitation: "Psalm 134:1-3",
      },
      {
        id: "comp-reading",
        title: `Short Reading (${shortReadingCitation})`,
        rubric:
          day.isSunday || day.rank === "solemnity"
            ? "Sunday & Solemnity Night Prayer reading (WEB-CE)."
            : "Traditional Compline watchful reading (WEB-CE; also recall Jeremiah 14:9, 'You, O Lord, are in the midst of us').",
        text:
          day.isSunday || day.rank === "solemnity"
            ? "They will see his face, and his name will be on their foreheads. There will be no night, and they need no lamp light or sun light; for the Lord God will illuminate them. They will reign forever and ever."
            : "Be sober and self-controlled. Be watchful. Your adversary, the devil, walks around like a roaring lion, seeking whom he may devour. Withstand him steadfast in your faith.",
        scriptureCitation: shortReadingCitation,
      },
      {
        id: "comp-responsory",
        title: "Short Responsory",
        text:
          "V. Into Thy hands, O Lord, I commend my spirit.\n" +
          "R. Into Thy hands, O Lord, I commend my spirit.\n" +
          "V. Thou hast redeemed us, O Lord, God of truth.\n" +
          "R. I commend my spirit.\n" +
          "V. Glory be to the Father, and to the Son, and to the Holy Spirit.\n" +
          "R. Into Thy hands, O Lord, I commend my spirit.",
        parallelText:
          "In manus tuas, Domine, commendo spiritum meum. Redemisti nos, Domine, Deus veritatis.",
      },
      {
        id: "comp-nunc-dimittis",
        title: "Canticle of Simeon (Nunc Dimittis — Luke 2:29–32)",
        rubric: "Make the Sign of the Cross at the beginning of the Canticle.",
        text:
          "Antiphon: Save us, O Lord, waking, guard us sleeping, that awake we may watch with Christ, and asleep we may rest in peace.\n\n" +
          "Now Thou dost dismiss Thy servant, O Lord, according to Thy word in peace; because my eyes have seen Thy salvation, which Thou hast prepared before the face of all peoples: a light to the revelation of the Gentiles, and the glory of Thy people Israel.\n" +
          "Glory be to the Father, and to the Son, and to the Holy Spirit...",
        parallelText:
          "Nunc dimittis servum tuum, Domine, secundum verbum tuum in pace: quia viderunt oculi mei salutare tuum...",
        scriptureCitation: "Luke 2:29-32",
      },
      {
        id: "comp-concluding-prayer",
        title: "Concluding Prayer & Night Blessing",
        text:
          "Let us pray. Visit, we beseech Thee, O Lord, this habitation, and drive far from it all snares of the enemy; let Thy holy angels dwell herein, to preserve us in peace; and may Thy blessing be always upon us. Through Christ our Lord. Amen.\n\n" +
          "May the Almighty and merciful Lord grant us a quiet night and a perfect end. Amen.",
        parallelText:
          "Visita, quaesumus, Domine, habitationem istam... Noctem quietam et finem perfectum concedat nobis Dominus omnipotens. Amen.",
      },
      {
        id: "comp-marian-antiphon",
        title: `Seasonal Marian Antiphon: ${marianAntiphon.title}`,
        rubric: marianAntiphon.seasonNote,
        text: marianAntiphon.text,
        parallelText: marianAntiphon.parallelText,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// 8. Fourteen Stations of the Cross (Way of the Cross)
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
// 9. Particular Examen — Heavenly Virtues vs. Capital Sins & Eastern Passions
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
// 10. Calm Anchor — Temptation Rescue (Adult & Kid Mode)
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
      "Sancte Michael Archangele, defende nos in proelio; contra nequitiam et insidias diaboli esto praesidium...",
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
// 11. Nine-Day Novena Presets (Gentle, Non-Punitive Catholic Devotions)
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
