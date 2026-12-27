import type { CanonicalHourId, LiturgicalRiteId } from "@/types";
import type { LiturgicalDayInfo, MarianAntiphonId } from "./types";

// ---------------------------------------------------------------------------
// Shared Canonical Hours & Devotional Prayer Types
// ---------------------------------------------------------------------------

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

export type OfficeStep = ComplineStep;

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

export interface CanonicalHourOrder {
  id: CanonicalHourId;
  riteId: LiturgicalRiteId;
  title: string;
  traditionalName: string;
  timeLabel: string;
  isMarianDevotion?: boolean;
  isEasternTradition: boolean;
  subtitle: string;
  pastoralNote: string;
  sourceAttribution: string;
  marianAntiphon?: DevotionalPrayerText;
  steps: ComplineStep[];
}

export interface CanonicalHourMeta {
  id: CanonicalHourId;
  shortLabel: string;
  title: string;
  timeLabel: string;
  isMarianDevotion?: boolean;
}

export const CANONICAL_HOUR_META: ReadonlyArray<CanonicalHourMeta> = [
  { id: "lauds", shortLabel: "Lauds", title: "Morning Prayer (Lauds)", timeLabel: "Dawn / 6 AM" },
  { id: "terce", shortLabel: "Terce", title: "Midmorning Prayer (Terce)", timeLabel: "9 AM" },
  { id: "sext", shortLabel: "Sext", title: "Midday Prayer (Sext)", timeLabel: "12 PM" },
  { id: "none", shortLabel: "None", title: "Midafternoon Prayer (None)", timeLabel: "3 PM" },
  { id: "vespers", shortLabel: "Vespers", title: "Evening Prayer (Vespers)", timeLabel: "Sunset / 6 PM" },
  { id: "compline", shortLabel: "Compline", title: "Night Prayer (Compline)", timeLabel: "Bedtime" },
  {
    id: "angelus",
    shortLabel: "Angelus",
    title: "The Angelus / Regina Caeli",
    timeLabel: "6 AM · 12 PM · 6 PM",
    isMarianDevotion: true,
  },
];

// ---------------------------------------------------------------------------
// Core Public Domain Texts (Pre-1931 English, Full Latin & Full Slavonic)
// ---------------------------------------------------------------------------

const HOURS_PASTORAL_NOTE =
  "For lay faithful, praying the Hours is a beloved devotion, never an obligation under sin.";

const MARIAN_DEVOTION_PASTORAL_NOTE =
  "The Angelus (and Regina Caeli in Eastertide) is a cherished three-times-daily Marian devotion—distinct from the Canonical Hours of the Liturgy of the Hours.";

const SIGN_OF_CROSS_EN =
  "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.";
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

const TRISAGION_FULL_EN =
  "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\n" +
  "O Heavenly King, the Comforter, the Spirit of Truth, who art everywhere present and fillest all things, Treasury of blessings and Giver of life: come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.\n\n" +
  "Holy God, Holy Mighty, Holy Immortal, have mercy on us. (3×)\n" +
  "Glory to the Father, and to the Son, and to the Holy Spirit, now and ever, and unto ages of ages. Amen.\n\n" +
  "O most holy Trinity, have mercy on us. Lord, cleanse us from our sins. Master, pardon our transgressions. Holy One, visit and heal our infirmities, for Thy name's sake.\n" +
  "Lord, have mercy. (3×)\n" +
  "Glory to the Father, and to the Son, and to the Holy Spirit, now and ever, and unto ages of ages. Amen.\n\n" +
  OUR_FATHER_EN;

const TRISAGION_FULL_SLAVONIC =
  "Vo imia Otsa, i Syna, i Sviatago Dukha. Amin.\n" +
  "Tsariu Nebesnyi, Uteshiteliu, Dushe istiny, izhe vezde syi i vsia ispolniaiai, sokrovishche blagikh i zhizni Podateliu, priidi i vselisia v ny, i ochisti ny ot vsiakiia skverny, i spasi, Blazhe, dushi nasha.\n" +
  "Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas. (3×)\n" +
  "Slava Otsu, i Synu, i Sviatomu Dukhu, i nyne, i prisno, i vo veki vekov. Amin.";

const NICENE_CREED_FULL_EN =
  "I believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible.\n" +
  "And in one Lord Jesus Christ, the Son of God, the Only-begotten, begotten of the Father before all ages; Light of Light, true God of true God, begotten, not made, of one essence with the Father, by whom all things were made; who for us men and for our salvation came down from heaven, and was incarnate of the Holy Spirit and the Virgin Mary, and became man; and was crucified also for us under Pontius Pilate, and suffered and was buried; and rose again on the third day according to the Scriptures; and ascended into heaven, and sitteth at the right hand of the Father; and shall come again with glory to judge the living and the dead, whose kingdom shall have no end.\n" +
  "And in the Holy Spirit, the Lord, the Giver of life, who proceedeth from the Father, who with the Father and the Son together is worshipped and glorified, who spake by the prophets.\n" +
  "In one holy, catholic, and apostolic Church.\n" +
  "I acknowledge one Baptism for the remission of sins.\n" +
  "I look for the resurrection of the dead,\n" +
  "and the life of the age to come. Amen.";

const COME_LET_US_WORSHIP_3X =
  "O come, let us worship God our King.\n" +
  "O come, let us worship and fall down before Christ, our King and our God.\n" +
  "O come, let us worship and fall down before Christ Himself, our King and our God.";

const ST_EPHREM_PRAYER_EN =
  "O Lord and Master of my life, take from me the spirit of sloth, faint-heartedness, lust of power, and idle talk. (Prostration)\n\n" +
  "But give rather the spirit of chastity, humility, patience, and love to Thy servant. (Prostration)\n\n" +
  "Yea, O Lord and King, grant me to see my own faults and not to judge my brother; for blessed art Thou unto ages of ages. Amen. (Prostration)";

const AXION_ESTIN_EN =
  "It is truly meet to bless thee, O Theotokos, ever-blessed and most pure, and the Mother of our God. More honorable than the Cherubim, and more glorious beyond compare than the Seraphim: without defilement thou gavest birth to God the Word: true Theotokos, we magnify thee.";

const AXION_ESTIN_SLAVONIC =
  "Dostoyno yest yako voistinu blazhiti tia, Bogoroditsu, prisnoblazhennuiu i preneporochnuiu, i Mater Boga nashego. Chestneishuiu Cheruvim i slavneishuiu bez sravneniia Serafim, bez istleniia Boga Slova rozhdshuiu, sushchuiu Bogoroditsu tia velichaem.";

const SPOTLESS_THEOTOKOS_EN =
  "O spotless, undefiled, incorrupt, most pure Lady, Bride of God, who through thy glorious childbearing hast united God the Word with mankind, and linked our fallen nature to heavenly things: thou art the sole hope of the hopeless and the help of the beleaguered, the ready defender of those who hasten unto thee, and the refuge of all Christians. Despise not me, a wretched sinner, but in thy compassion show mercy unto me, preserve my soul and body through this night, and guide me safely to the heavenly kingdom of thy Son, Christ our God, to whom be glory and honor, with the Father and the Holy Spirit, now and ever, and unto ages of ages. Amen.";

const LORD_OF_HOSTS_EN =
  "O Lord of hosts, be with us, for we have no other helper in times of sorrow save Thee; O Lord of hosts, have mercy on us.\n\n" +
  "Through the prayers of our holy Fathers, Lord Jesus Christ our God, have mercy on us and save us. Amen.";

const PHOS_HILARON_EN =
  "O gladsome Light, of the holy glory of the Immortal Father, heavenly, holy, blessed Jesus Christ! Now that we have come to the setting of the sun and behold the light of evening, we praise God: Father, Son, and Holy Spirit. For meet it is at all times to worship Thee with voices of praise, O Son of God and Giver of life; therefore all the world doth glorify Thee.";
const PHOS_HILARON_GR =
  "Phos hilaron hagias doxes athanatou Patros, ouraniou, hagiou, makaros, Iesou Christe, elthontes epi ten tou heliou dysin, idontes phos hesperinon, hymnoumen Patera, Hyion, kai hagion Pneuma, Theon.";

const CONFITEOR_EN =
  "I confess to almighty God, to blessed Mary ever Virgin, to blessed Michael the Archangel, to blessed John the Baptist, to the holy Apostles Peter and Paul, and to all the Saints, that I have sinned exceedingly in thought, word, and deed: through my fault, through my fault, through my most grievous fault. Therefore I beseech blessed Mary ever Virgin, blessed Michael the Archangel, blessed John the Baptist, the holy Apostles Peter and Paul, and all the Saints to pray to the Lord our God for me.\n\nMay almighty God have mercy on us, forgive us our sins, and bring us to everlasting life. Amen.";
const CONFITEOR_LA =
  "Confiteor Deo omnipotenti, beatae Mariae semper Virgini, beato Michaeli Archangelo, beato Ioanni Baptistae, sanctis Apostolis Petro et Paulo, et omnibus Sanctis, quia peccavi nimis cogitatione, verbo et opere: mea culpa, mea culpa, mea maxima culpa. Ideo precor beatam Mariam semper Virginem, beatum Michaelem Archangelum, beatum Ioannem Baptistam, sanctos Apostolos Petrum et Paulum, et omnes Sanctos, orare pro me ad Dominum Deum nostrum. Misereatur nostri omnipotens Deus, et dimissis peccatis nostris, perducat nos ad vitam aeternam. Amen.";

const BENEDICTUS_EN =
  "Blessed be the Lord God of Israel; for He hath visited and wrought the redemption of His people.\n" +
  "And hath raised up a horn of salvation to us, in the house of David His servant:\n" +
  "As He spoke by the mouth of His holy prophets, who are from the beginning:\n" +
  "Salvation from our enemies, and from the hand of all that hate us:\n" +
  "To perform mercy to our fathers, and to remember His holy testament:\n" +
  "The oath, which He swore to Abraham our father, that He would grant to us,\n" +
  "That being delivered from the hand of our enemies, we may serve Him without fear,\n" +
  "In holiness and justice before Him, all our days.\n" +
  "And thou, child, shalt be called the prophet of the Highest: for thou shalt go before the face of the Lord to prepare His ways:\n" +
  "To give knowledge of salvation to His people, unto the remission of their sins:\n" +
  "Through the bowels of the mercy of our God, in which the Orient from on high hath visited us:\n" +
  "To enlighten them that sit in darkness, and in the shadow of death: to direct our feet into the way of peace.\n\n" +
  GLORY_BE_EN;
const BENEDICTUS_LA =
  "Benedictus Dominus Deus Israel, quia visitavit et fecit redemptionem plebis suae; et erexit cornu salutis nobis in domo David pueri sui, sicut locutus est per os sanctorum, qui a saeculo sunt, prophetarum eius: salutem ex inimicis nostris et de manu omnium, qui oderunt nos; ad faciendam misericordiam cum patribus nostris et memorari testamenti sui sancti; iusiurandum, quod iuravit ad Abraham patrem nostrum, daturum se nobis, ut sine timore, de manu inimicorum nostrorum liberati, serviamus illi in sanctitate et iustitia coram ipso omnibus diebus nostris. Et tu, puer, propheta Altissimi vocaberis: praeibis enim ante faciem Domini parare vias eius, ad dandam scientiam salutis plebi eius in remissionem peccatorum eorum, per viscera misericordiae Dei nostri, in quibus visitavit nos Oriens ex alto, illuminare his, qui in tenebris et in umbra mortis sedent, ad dirigendos pedes nostros in viam pacis. Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.";

const MAGNIFICAT_EN =
  "My soul doth magnify the Lord.\n" +
  "And my spirit hath rejoiced in God my Savior.\n" +
  "Because He hath regarded the humility of His handmaid; for behold from henceforth all generations shall call me blessed.\n" +
  "Because He that is mighty hath done great things to me; and holy is His name.\n" +
  "And His mercy is from generation unto generations, to them that fear Him.\n" +
  "He hath showed might in His arm; He hath scattered the proud in the conceit of their heart.\n" +
  "He hath put down the mighty from their seat, and hath exalted the humble.\n" +
  "He hath filled the hungry with good things; and the rich He hath sent empty away.\n" +
  "He hath received Israel His servant, being mindful of His mercy:\n" +
  "As He spoke to our fathers, to Abraham and to his seed forever.\n\n" +
  GLORY_BE_EN;
const MAGNIFICAT_LA =
  "Magnificat anima mea Dominum, et exsultavit spiritus meus in Deo salvatore meo, quia respexit humilitatem ancillae suae. Ecce enim ex hoc beatam me dicent omnes generationes, quia fecit mihi magna, qui potens est, et sanctum nomen eius, et misericordia eius in progenies et progenies timentibus eum. Fecit potentiam in brachio suo, dispersit superbos mente cordis sui; deposuit potentes de sede et exaltavit humiles; esurientes implevit bonis et divites dimisit inanes. Suscepit Israel puerum suum, recordatus misericordiae, sicut locutus est ad patres nostros, Abraham et semini eius in saecula. Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.";

const NUNC_DIMITTIS_EN =
  "Now Thou dost dismiss Thy servant, O Lord, according to Thy word in peace;\n" +
  "Because my eyes have seen Thy salvation,\n" +
  "Which Thou hast prepared before the face of all peoples:\n" +
  "A light to the revelation of the Gentiles, and the glory of Thy people Israel.\n\n" +
  GLORY_BE_EN;
const NUNC_DIMITTIS_LA =
  "Nunc dimittis servum tuum, Domine, secundum verbum tuum in pace: quia viderunt oculi mei salutare tuum, quod parasti ante faciem omnium populorum, lumen ad revelationem gentium et gloriam plebis tuae Israel. Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.";

const SALVA_NOS_EN =
  "Save us, O Lord, waking, guard us sleeping, that awake we may watch with Christ, and asleep we may rest in peace.";
const SALVA_NOS_LA =
  "Salva nos, Domine, vigilantes, custodi nos dormientes, ut vigilemus cum Christo, et requiescamus in pace.";

// ---------------------------------------------------------------------------
// Utility: Rite & Date Helpers
// ---------------------------------------------------------------------------

function isEasternRite(riteId: LiturgicalRiteId): boolean {
  return (
    riteId === "byzantine_catholic" ||
    riteId === "maronite" ||
    riteId === "syro_malabar"
  );
}

function getDayOfWeekFromKey(dateKey: string): number {
  const parts = dateKey.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return new Date().getDay();
  }
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0).getDay();
}

function isLentenOrFastSeason(day: LiturgicalDayInfo): boolean {
  return (
    day.seasonId === "lent" ||
    day.seasonId === "great_lent" ||
    day.seasonId === "great_fast" ||
    day.seasonId === "passiontide" ||
    day.seasonId === "holy_week" ||
    day.isPassiontide === true
  );
}

function buildOpeningStep(
  id: string,
  day: LiturgicalDayInfo,
  riteId: LiturgicalRiteId,
  easternTitle: string,
): ComplineStep {
  if (isEasternRite(riteId)) {
    return {
      id,
      title: easternTitle,
      rubric: "Stand quietly facing your icon corner or crucifix.",
      text: `${TRISAGION_FULL_EN}\n\n${COME_LET_US_WORSHIP_3X}`,
      parallelText: TRISAGION_FULL_SLAVONIC,
    };
  }
  const acclamation = isLentenOrFastSeason(day)
    ? "Praise to Thee, O Lord, King of eternal glory."
    : "Alleluia.";
  const acclamationLa = isLentenOrFastSeason(day)
    ? "Laus tibi, Domine, Rex aeternae gloriae."
    : "Alleluia.";

  return {
    id,
    title: "Opening Verse",
    rubric: "Make the Sign of the Cross.",
    text:
      "V. O God, come to my assistance.\n" +
      "R. O Lord, make haste to help me.\n\n" +
      `${GLORY_BE_EN} ${acclamation}`,
    parallelText:
      `V. Deus, in adiutorium meum intende. R. Domine, ad adiuvandum me festina. ${GLORY_BE_LA} ${acclamationLa}`,
  };
}

// ---------------------------------------------------------------------------
// 1. Angelus / Regina Caeli, Morning Offering & Seasonal Marian Antiphons
// ---------------------------------------------------------------------------

export function getAngelusOrReginaCaeli(
  isEastertide: boolean,
): DevotionalPrayerText {
  if (isEastertide) {
    return {
      id: "regina_caeli",
      title: "The Regina Caeli (Queen of Heaven)",
      subtitle: "Beloved Marian devotion prayed at 6 AM, 12 PM, and 6 PM from Easter Sunday through Pentecost",
      seasonNote: "Replaces the Angelus throughout Eastertide",
      source: "Traditional Catholic Public Domain (Latin & Pre-1931 English)",
      parallelLabel: "Latin",
      text:
        "V. Queen of Heaven, rejoice, alleluia.\n" +
        "R. For He whom thou didst merit to bear, alleluia.\n" +
        "V. Hath risen, as He said, alleluia.\n" +
        "R. Pray for us to God, alleluia.\n\n" +
        "V. Rejoice and be glad, O Virgin Mary, alleluia.\n" +
        "R. For the Lord hath truly risen, alleluia.\n\n" +
        "Let us pray. O God, who didst vouchsafe to give joy to the world through the resurrection of Thy Son, our Lord Jesus Christ, grant, we beseech Thee, that through His Mother, the Virgin Mary, we may obtain the joys of everlasting life. Through the same Christ our Lord. Amen.\n\n" +
        `${GLORY_BE_EN} (3×)`,
      parallelText:
        "V. Regina caeli, laetare, alleluia.\n" +
        "R. Quia quem meruisti portare, alleluia.\n" +
        "V. Resurrexit, sicut dixit, alleluia.\n" +
        "R. Ora pro nobis Deum, alleluia.\n\n" +
        "V. Gaude et laetare, Virgo Maria, alleluia.\n" +
        "R. Quia surrexit Dominus vere, alleluia.\n\n" +
        "Oremus. Deus, qui per resurrectionem Filii tui Domini nostri Iesu Christi mundum laetificare dignatus es: praesta, quaesumus, ut per eius Genetricem Virginem Mariam perpetuae capiamus gaudia vitae. Per eundem Christum Dominum nostrum. Amen.\n\n" +
        `${GLORY_BE_LA} (3×)`,
    };
  }

  return {
    id: "angelus",
    title: "The Angelus",
    subtitle: "Beloved Marian devotion prayed at 6 AM, 12 PM, and 6 PM outside Eastertide",
    seasonNote: "Honors the mystery of the Incarnation",
    source: "Traditional Catholic Public Domain (Latin & Pre-1931 English)",
    parallelLabel: "Latin",
    text:
      "V. The Angel of the Lord declared unto Mary.\n" +
      "R. And she conceived of the Holy Spirit.\n" +
      `${HAIL_MARY_EN}\n\n` +
      "V. Behold the handmaid of the Lord.\n" +
      "R. Be it done unto me according to thy word.\n" +
      `${HAIL_MARY_EN}\n\n` +
      "V. And the Word was made flesh.\n" +
      "R. And dwelt among us.\n" +
      `${HAIL_MARY_EN}\n\n` +
      "V. Pray for us, O holy Mother of God.\n" +
      "R. That we may be made worthy of the promises of Christ.\n\n" +
      "Let us pray. Pour forth, we beseech Thee, O Lord, Thy grace into our hearts, that we, to whom the Incarnation of Christ, Thy Son, was made known by the message of an angel, may by His Passion and Cross be brought to the glory of His Resurrection. Through the same Christ our Lord. Amen.\n\n" +
      `${GLORY_BE_EN} (3×)`,
    parallelText:
      "V. Angelus Domini nuntiavit Mariae.\n" +
      "R. Et concepit de Spiritu Sancto.\n" +
      `${HAIL_MARY_LA}\n\n` +
      "V. Ecce ancilla Domini.\n" +
      "R. Fiat mihi secundum verbum tuum.\n" +
      `${HAIL_MARY_LA}\n\n` +
      "V. Et Verbum caro factum est.\n" +
      "R. Et habitavit in nobis.\n" +
      `${HAIL_MARY_LA}\n\n` +
      "V. Ora pro nobis, sancta Dei Genetrix.\n" +
      "R. Ut digni efficiamur promissionibus Christi.\n\n" +
      "Oremus. Gratiam tuam, quaesumus, Domine, mentibus nostris infunde; ut qui, Angelo nuntiante, Christi Filii tui Incarnationem cognovimus, per Passionem eius et Crucem ad Resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum. Amen.\n\n" +
      `${GLORY_BE_LA} (3×)`,
  };
}

export function getMorningOffering(
  riteId: LiturgicalRiteId,
): DevotionalPrayerText {
  if (isEasternRite(riteId)) {
    return {
      id: "morning_offering_eastern",
      title: "Eastern Catholic Morning Trisagion Offering",
      subtitle: "Consecrating the day to the Holy Trinity",
      source:
        "Isabel Hapgood (1922) Service Book & Eastern Catholic Tradition (Public Domain)",
      parallelLabel: "Slavonic Cue",
      text:
        `${TRISAGION_FULL_EN}\n\n` +
        "Having risen from sleep, I thank Thee, O Holy Trinity, for in the greatness of Thy goodness and long-suffering Thou hast not been angered with me, an idler and a sinner, nor hast Thou destroyed me in my iniquities, but hast shown Thy usual love for mankind. Enlighten the eyes of my mind, open my mouth to meditate upon Thy words, to understand Thy commandments, to do Thy will, to sing to Thee in heartfelt confession, and to praise Thine all-holy Name: of the Father, and of the Son, and of the Holy Spirit, now and ever, and unto ages of ages. Amen.",
      parallelText: TRISAGION_FULL_SLAVONIC,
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
    seasonNote:
      "First Vespers of Advent through February 2 (Presentation of the Lord)",
    source:
      "Hermannus Contractus (11th c.) — Public Domain Latin & Pre-1931 English",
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
    source:
      "12th-Century Roman Antiphon — Public Domain Latin & Pre-1931 English",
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
    source:
      "12th-Century Paschal Antiphon — Public Domain Latin & Pre-1931 English",
    parallelLabel: "Latin",
    text:
      "Queen of Heaven, rejoice, alleluia! For He whom thou didst merit to bear, alleluia, hath risen as He said, alleluia! Pray for us to God, alleluia!",
    parallelText:
      "Regina caeli, laetare, alleluia: quia quem meruisti portare, alleluia, resurrexit, sicut dixit, alleluia: ora pro nobis Deum, alleluia.",
  },
  salve_regina: {
    id: "salve_regina",
    title: "Salve Regina",
    subtitle: "Hail, Holy Queen",
    seasonNote:
      "Ordinary Time (Monday after Pentecost through Saturday before Advent)",
    source:
      "11th-Century Roman Antiphon — Public Domain Latin & Pre-1931 English",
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
// 2. Seven-Day Roman / Ordinariate Compline Psalter & Readings (All WEB-CE)
// ---------------------------------------------------------------------------

interface DailyComplineProper {
  psalms: ReadonlyArray<{ title: string; preview: string; citation: string }>;
  readingTitle: string;
  readingText: string;
  readingCitation: string;
}

const SEVEN_DAY_COMPLINE: Record<number, DailyComplineProper> = {
  0: {
    psalms: [
      {
        title: "Psalm 91 — Under the Shadow of the Almighty",
        preview:
          "He who dwells in the secret place of the Most High will rest in the shadow of the Almighty.",
        citation: "Psalm 91:1-16",
      },
    ],
    readingTitle: "Revelation 22:4-5 (Sunday)",
    readingText:
      "They will see his face, and his name will be on their foreheads. There will be no night, and they need no lamp light or sun light; for the Lord God will illuminate them. They will reign forever and ever.",
    readingCitation: "Revelation 22:4-5",
  },
  1: {
    psalms: [
      {
        title: "Psalm 86 — Prayer of the Poor and Needy",
        preview:
          "Hear, Lord, and answer me, for I am poor and needy.",
        citation: "Psalm 86:1-17",
      },
    ],
    readingTitle: "1 Thessalonians 5:9-10 (Monday)",
    readingText:
      "For God didn't appoint us to wrath, but to the obtaining of salvation through our Lord Jesus Christ, who died for us, that, whether we wake or sleep, we should live together with him.",
    readingCitation: "1 Thessalonians 5:9-10",
  },
  2: {
    psalms: [
      {
        title: "Psalm 143 — A Cry for Mercy and Guidance",
        preview:
          "Hear my prayer, Lord. Listen to my petitions. In your faithfulness and righteousness, relieve me.",
        citation: "Psalm 143:1-11",
      },
    ],
    readingTitle: "1 Peter 5:8-9 (Tuesday)",
    readingText:
      "Be sober and self-controlled. Be watchful. Your adversary, the devil, walks around like a roaring lion, seeking whom he may devour. Withstand him steadfast in your faith, knowing that your brothers who are in the world are undergoing the same sufferings.",
    readingCitation: "1 Peter 5:8-9",
  },
  3: {
    psalms: [
      {
        title: "Psalm 31:1-6 — Into Your Hand I Commend My Spirit",
        preview:
          "In you, Lord, I take refuge. Let me never be disappointed... Into your hand I commend my spirit. You redeem me, Lord, God of truth.",
        citation: "Psalm 31:1-6",
      },
      {
        title: "Psalm 130 — De Profundis (Out of the Depths)",
        preview:
          "Out of the depths I have cried to you, Lord.",
        citation: "Psalm 130:1-8",
      },
    ],
    readingTitle: "Ephesians 4:26-27 (Wednesday)",
    readingText:
      "“Be angry, and don't sin.” Don't let the sun go down on your wrath, and don't give place to the devil.",
    readingCitation: "Ephesians 4:26-27",
  },
  4: {
    psalms: [
      {
        title: "Psalm 16 — Preserve Me, O God",
        preview:
          "Preserve me, God, for I take refuge in you.",
        citation: "Psalm 16:1-11",
      },
    ],
    readingTitle: "1 Thessalonians 5:23 (Thursday)",
    readingText:
      "May the God of peace himself sanctify you completely. May your whole spirit, soul, and body be preserved blameless at the coming of our Lord Jesus Christ.",
    readingCitation: "1 Thessalonians 5:23",
  },
  5: {
    psalms: [
      {
        title: "Psalm 88 — A Song of Prayer in the Night",
        preview:
          "Lord, the God of my salvation, I have cried day and night before you.",
        citation: "Psalm 88:1-18",
      },
    ],
    readingTitle: "Jeremiah 14:9 (Friday)",
    readingText:
      "Yet you, Lord, are in the middle of us, and we are called by your name. Don't leave us.",
    readingCitation: "Jeremiah 14:9",
  },
  6: {
    psalms: [
      {
        title: "Psalm 4 — Trust in God at Nightfall",
        preview:
          "Answer me when I call, God of my righteousness... In peace I will both lay myself down and sleep, for you alone, Lord, make me live in safety.",
        citation: "Psalm 4:1-8",
      },
      {
        title: "Psalm 134 — Blessing the Lord by Night",
        preview:
          "Look! Praise the Lord, all you servants of the Lord, who stand by night in the Lord's house!",
        citation: "Psalm 134:1-3",
      },
    ],
    readingTitle: "Deuteronomy 6:4-7 (Saturday)",
    readingText:
      "Hear, Israel: The Lord is our God. The Lord is one. You shall love the Lord your God with all your heart, with all your soul, and with all your might. These words, which I command you today, shall be on your heart; and you shall teach them diligently to your children, and shall talk of them when you sit in your house, and when you walk by the way, and when you lie down, and when you rise up.",
    readingCitation: "Deuteronomy 6:4-7",
  },
};

function getEasternComplineTitle(riteId: LiturgicalRiteId): string {
  switch (riteId) {
    case "byzantine_catholic":
      return "Small Compline (Apodeipnon)";
    case "maronite":
      return "Night Prayer (Soutoro)";
    case "syro_malabar":
      return "Night Prayer (Suba'a)";
    default:
      return "Night Prayer (Compline)";
  }
}

function getEasternHourTitle(
  hourId: CanonicalHourId,
  riteId: LiturgicalRiteId,
): string {
  switch (hourId) {
    case "lauds":
      if (riteId === "byzantine_catholic") return "Morning Prayer (Orthros)";
      if (riteId === "maronite") return "Morning Prayer (Safro)";
      return "Morning Prayer (Sapra)";
    case "terce":
      return "Third Hour (Descent of the Holy Spirit)";
    case "sext":
      return "Sixth Hour (Christ's Crucifixion at Noon)";
    case "none":
      return "Ninth Hour (Hour of Christ's Death & Mercy)";
    case "vespers":
      if (riteId === "byzantine_catholic") return "Evening Prayer (Hesperinos)";
      if (riteId === "maronite") return "Evening Prayer (Ramsho)";
      return "Evening Prayer (Ramsha)";
    case "compline":
      return getEasternComplineTitle(riteId);
    case "angelus":
      return "The Angelus / Regina Caeli";
  }
}

// ---------------------------------------------------------------------------
// 3. Complete Canonical Hours Builder (6 Hours + Separated Angelus Devotion)
// ---------------------------------------------------------------------------

export function buildCanonicalHourOrder(
  hourId: CanonicalHourId,
  day: LiturgicalDayInfo,
  riteId: LiturgicalRiteId,
): CanonicalHourOrder {
  const eastern = isEasternRite(riteId);
  const dow = getDayOfWeekFromKey(day.dateKey);
  const sourceAttr = eastern
    ? "WEB-CE Scripture (PD) & Isabel Hapgood (1922) / Syriac Catholic Patrimony (PD)"
    : "WEB-CE Scripture (PD), Pre-1931 Roman Breviary & 19th-Century PD Hymn Translations";

  // ── Separated Marian Devotion: Angelus / Regina Caeli ────────────────────
  if (hourId === "angelus") {
    const devotion = getAngelusOrReginaCaeli(day.isEastertide);
    return {
      id: "angelus",
      riteId,
      title: day.isEastertide ? "Regina Caeli" : "The Angelus",
      traditionalName: "Marian Devotion · 6 AM · 12 PM · 6 PM",
      timeLabel: "6 AM · 12 PM · 6 PM",
      isMarianDevotion: true,
      isEasternTradition: eastern,
      subtitle: `${day.title} · Beloved 3× Daily Marian Devotion (Not a Canonical Hour)`,
      pastoralNote: MARIAN_DEVOTION_PASTORAL_NOTE,
      sourceAttribution: devotion.source,
      marianAntiphon: devotion,
      steps: [
        {
          id: "angelus-note",
          title: "About This Marian Devotion",
          rubric: devotion.seasonNote,
          text:
            "Traditionally rung by parish bells at morning (6 AM), noon (12 PM), and evening (6 PM), this cherished Marian devotion invites us to pause in the midst of work and honor the Incarnation (or the Resurrection during Eastertide). It is distinct from the Canonical Hours of the Liturgy of the Hours.",
        },
        {
          id: "angelus-prayer",
          title: devotion.title,
          rubric: day.isEastertide
            ? "Traditionally prayed standing throughout Eastertide."
            : "Make the Sign of the Cross and respond peacefully with each versicle.",
          text: devotion.text,
          parallelText: devotion.parallelText,
        },
      ],
    };
  }

  // ── 1. Lauds / Morning Prayer ────────────────────────────────────────────
  if (hourId === "lauds") {
    const otCanticle =
      dow === 6
        ? {
            title: "Canticle of Moses (Exodus 15:1-13)",
            preview:
              "I will sing to the Lord, for he has triumphed gloriously. He has thrown the horse and his rider into the sea.",
            citation: "Exodus 15:1-13",
          }
        : {
            title: "Canticle of the Three Young Men (Daniel 3:57-88)",
            preview:
              "Blessed are you in the firmament of heaven, to be praised and glorified forever! O all you works of the Lord, bless the Lord!",
            citation: "Daniel 3:57-88",
          };

    const praisePsalm =
      dow % 2 === 0
        ? {
            title: "Psalm 148 — All Creation Praises the Lord",
            preview:
              "Praise the Lord! Praise the Lord from the heavens! Praise him in the heights!",
            citation: "Psalm 148:1-14",
          }
        : {
            title: "Psalm 150 — Let Everything Praise the Lord",
            preview:
              "Praise the Lord! Praise God in his sanctuary! Praise him in his heavens for his acts of power!",
            citation: "Psalm 150:1-6",
          };

    const shortReading =
      dow === 0 || dow % 2 === 0
        ? {
            citation: "Romans 13:11-12",
            text:
              "Do this, knowing the time, that it is already time for you to awaken out of sleep, for salvation is now nearer to us than when we first believed. The night is far gone, and the day is near. Let's therefore throw off the deeds of darkness, and let's put on the armor of light.",
          }
        : {
            citation: "2 Corinthians 4:6",
            text:
              "Seeing it is God who said, “Light will shine out of darkness,” who has shone in our hearts to give the light of the knowledge of the glory of God in the face of Jesus Christ.",
          };

    const offering = getMorningOffering(riteId);

    return {
      id: "lauds",
      riteId,
      title: eastern ? getEasternHourTitle("lauds", riteId) : "Morning Prayer (Lauds)",
      traditionalName: eastern
        ? riteId === "byzantine_catholic"
          ? "Orthros"
          : riteId === "maronite"
            ? "Safro"
            : "Sapra"
        : "Ad Laudes Matutinas",
      timeLabel: "Dawn / 6 AM",
      isEasternTradition: eastern,
      subtitle: `${day.title} · Consecrating the Dawn to Christ the Rising Sun`,
      pastoralNote: HOURS_PASTORAL_NOTE,
      sourceAttribution: sourceAttr,
      steps: [
        {
          id: "lauds-opening",
          title: eastern ? "Opening Trisagion Prayers" : "Opening Versicle (Psalm 51:15)",
          rubric: eastern
            ? "Stand peacefully facing east or your icon corner."
            : "Trace a small cross upon your lips with your thumb.",
          text: eastern
            ? `${TRISAGION_FULL_EN}\n\n${COME_LET_US_WORSHIP_3X}`
            : `V. O Lord, open my lips.\nR. And my mouth shall declare Thy praise.\n\n${GLORY_BE_EN}`,
          parallelText: eastern
            ? TRISAGION_FULL_SLAVONIC
            : `V. Domine, labia mea aperies. R. Et os meum annuntiabit laudem tuam. ${GLORY_BE_LA}`,
          scriptureCitation: eastern ? undefined : "Psalm 51:15",
        },
        {
          id: "lauds-invitatory",
          title: "Invitatory Psalm (Psalm 95:1-7)",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Oh come, let's sing to the Lord. Let's shout aloud to the rock of our salvation!",
          scriptureCitation: "Psalm 95:1-7",
        },
        {
          id: "lauds-psalm-63",
          title: "Morning Psalm (Psalm 63:1-8)",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "God, you are my God. I will earnestly seek you. My soul thirsts for you.",
          scriptureCitation: "Psalm 63:1-8",
        },
        {
          id: "lauds-ot-canticle",
          title: otCanticle.title,
          rubric: "Old Testament Canticle (WEB-CE).",
          text: otCanticle.preview,
          scriptureCitation: otCanticle.citation,
        },
        {
          id: "lauds-praise-psalm",
          title: praisePsalm.title,
          rubric: "Laudate Praise Psalm (WEB-CE).",
          text: praisePsalm.preview,
          scriptureCitation: praisePsalm.citation,
        },
        {
          id: "lauds-reading",
          title: `Short Reading (${shortReading.citation})`,
          rubric: "WEB-CE Public Domain.",
          text: shortReading.text,
          scriptureCitation: shortReading.citation,
        },
        {
          id: "lauds-benedictus",
          title: "Canticle of Zechariah (Benedictus — Luke 1:68-79)",
          rubric: "Make the Sign of the Cross at the beginning of the Gospel Canticle.",
          text: BENEDICTUS_EN,
          parallelText: BENEDICTUS_LA,
          scriptureCitation: "Luke 1:68-79",
        },
        {
          id: "lauds-intercessions",
          title: "Morning Intercessions & Lord's Prayer",
          text:
            "Blessed be God, the Father of our Lord Jesus Christ, who hath guided us safely to the light of a new day:\n" +
            "— Renew our hearts in charity, patience, and purity of conscience.\n" +
            "— Sustain the Pope, bishops, priests, and deacons in faithful service.\n" +
            "— Comfort the sick, the lonely, the grieving, and all who labor this day.\n\n" +
            `${OUR_FATHER_EN}`,
          parallelText: OUR_FATHER_LA,
        },
        {
          id: "lauds-collect",
          title: `${offering.title} & Concluding Collect`,
          text:
            `${offering.text}\n\n` +
            "Let us pray. Almighty and everlasting God, who hast brought us in safety to the beginning of this day, preserve us by Thy mighty power, that today we fall into no sin, neither run into any kind of danger, but that all our doings may be ordered by Thy governance to do always what is righteous in Thy sight. Through Christ our Lord. Amen.\n\n" +
            SIGN_OF_CROSS_EN,
        },
      ],
    };
  }

  // ── 2. Terce / Midmorning Prayer (9 AM) ──────────────────────────────────
  if (hourId === "terce") {
    const reading =
      dow === 0
        ? {
            citation: "Acts 2:1-4",
            text:
              "Now when the day of Pentecost had come, they were all with one accord in one place. Suddenly there came from the sky a sound like the rushing of a mighty wind, and it filled all the house where they were sitting. Tongues like fire appeared and were distributed to them, and one sat on each of them. They were all filled with the Holy Spirit.",
          }
        : {
            citation: "1 John 4:16",
            text:
              "We know and have believed the love which God has for us. God is love, and he who remains in love remains in God, and God remains in him.",
          };

    return {
      id: "terce",
      riteId,
      title: eastern ? getEasternHourTitle("terce", riteId) : "Midmorning Prayer (Terce)",
      traditionalName: eastern ? "Third Hour · Descent of the Holy Spirit" : "Ad Tertiam · 9 AM",
      timeLabel: "9 AM",
      isEasternTradition: eastern,
      subtitle: `${day.title} · Honoring the Descent of the Holy Spirit at Pentecost`,
      pastoralNote: HOURS_PASTORAL_NOTE,
      sourceAttribution: sourceAttr,
      steps: [
        buildOpeningStep("terce-opening", day, riteId, "Opening Trisagion (Third Hour)"),
        {
          id: "terce-hymn",
          title: "Hymn: Nunc, Sancte, Nobis, Spiritus",
          rubric: "Pre-1931 Public Domain translation (Bl. John Henry Newman, 1836).",
          text:
            "Come, Holy Ghost, who ever One\n" +
            "Art with the Father and the Son;\n" +
            "Come, Holy Ghost, our souls possess\n" +
            "With Thy full flood of holiness.\n\n" +
            "In word and deed, by heart and tongue,\n" +
            "With all our powers, Thy praise be sung;\n" +
            "May love enwrap our mortal frame,\n" +
            "And others catch the living flame.\n\n" +
            "Almighty Father, hear our cry\n" +
            "Through Jesus Christ our Lord most High,\n" +
            "Who, with the Holy Ghost and Thee,\n" +
            "Doth live and reign eternally. Amen.",
          parallelText:
            "Nunc, Sancte, nobis, Spiritus, unum Patri cum Filio, dignare promptus ingeri nostro refusus pectori. Os, lingua, mens, sensus, vigor confessionem personent: flammescat igne caritas, accendat ardor proximos. Praesta, Pater piissime, Patrique compar Unice, cum Spiritu Paraclito regnans per omne saeculum. Amen.",
        },
        {
          id: "terce-psalm-119",
          title: "Psalm 119:33-40 — Teach Me Your Statutes",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Teach me, Lord, the way of your statutes. I will keep them to the end.",
          scriptureCitation: "Psalm 119:33-40",
        },
        {
          id: "terce-psalm-121",
          title: "Psalm 121 — My Help Comes from the Lord",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "I will lift up my eyes to the hills. Where does my help come from?",
          scriptureCitation: "Psalm 121:1-8",
        },
        {
          id: "terce-reading",
          title: `Short Reading (${reading.citation})`,
          rubric: "WEB-CE Public Domain.",
          text: reading.text,
          scriptureCitation: reading.citation,
        },
        {
          id: "terce-collect",
          title: "Collect of the Third Hour",
          text:
            "Let us pray. O God, who at the third hour didst pour forth the Holy Spirit upon the Apostles assembled in prayer, grant us the same heavenly grace, that purified in mind and strengthened in heart, we may walk faithfully in Your truth throughout this day. Through Christ our Lord. Amen.\n\n" +
            `${OUR_FATHER_EN}\n\n${SIGN_OF_CROSS_EN}`,
        },
      ],
    };
  }

  // ── 3. Sext / Midday Prayer (12 PM) ──────────────────────────────────────
  if (hourId === "sext") {
    const reading =
      dow === 5
        ? {
            citation: "1 Corinthians 1:23-24",
            text:
              "But we preach Christ crucified, a stumbling block to Jews and foolishness to Greeks, but to those who are called, both Jews and Greeks, Christ is the power of God and the wisdom of God.",
          }
        : {
            citation: "Galatians 6:2",
            text: "Bear one another's burdens, and so fulfill the law of Christ.",
          };

    return {
      id: "sext",
      riteId,
      title: eastern ? getEasternHourTitle("sext", riteId) : "Midday Prayer (Sext)",
      traditionalName: eastern ? "Sixth Hour · The Cross at Noon" : "Ad Sextam · 12 PM",
      timeLabel: "12 PM",
      isEasternTradition: eastern,
      subtitle: `${day.title} · Remembering Christ Nailed to the Cross at the Sixth Hour`,
      pastoralNote: HOURS_PASTORAL_NOTE,
      sourceAttribution: sourceAttr,
      steps: [
        buildOpeningStep("sext-opening", day, riteId, "Opening Trisagion (Sixth Hour)"),
        {
          id: "sext-hymn",
          title: "Hymn: Rector Potens, Verax Deus",
          rubric: "Pre-1931 Public Domain translation (John Mason Neale, 1851).",
          text:
            "O God of truth, O Lord of might,\n" +
            "Who orderest time and change aright,\n" +
            "And send'st the early morning ray,\n" +
            "And light'st the glow of perfect day:\n\n" +
            "Extinguish Thou each sinful fire,\n" +
            "And banish every ill desire;\n" +
            "And while Thou keep'st the body whole,\n" +
            "Shed forth Thy peace upon the soul.\n\n" +
            "O Father, that we ask be done,\n" +
            "Through Jesus Christ, Thine only Son;\n" +
            "Who, with the Holy Ghost and Thee,\n" +
            "Doth live and reign eternally. Amen.",
          parallelText:
            "Rector potens, verax Deus, qui temperas rerum vices, splendore mane illuminas, et ignibus meridiem: exstingue flammas litium, aufer calorem noxium, confer salutem corporum, veramque pacem cordium. Praesta, Pater piissime, Patrique compar Unice, cum Spiritu Paraclito regnans per omne saeculum. Amen.",
        },
        {
          id: "sext-psalm-119",
          title: "Psalm 119:105-112 — A Lamp to My Feet",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Your word is a lamp to my feet, and a light for my path.",
          scriptureCitation: "Psalm 119:105-112",
        },
        {
          id: "sext-psalm-122",
          title: "Psalm 122 — Peace Be Within You",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "I was glad when they said to me, “Let's go to the Lord's house!”",
          scriptureCitation: "Psalm 122:1-9",
        },
        {
          id: "sext-reading",
          title: `Short Reading (${reading.citation})`,
          rubric: "WEB-CE Public Domain.",
          text: reading.text,
          scriptureCitation: reading.citation,
        },
        {
          id: "sext-collect",
          title: "Collect of the Sixth Hour",
          text:
            "Let us pray. Lord Jesus Christ, who at the sixth hour didst mount the wood of the Cross for the salvation of the world, grant that the heat of discord and temptation may be extinguished in our hearts, and that through Thy Cross we may receive true peace of soul and body. Who livest and reignest forever and ever. Amen.\n\n" +
            `${OUR_FATHER_EN}\n\n${SIGN_OF_CROSS_EN}`,
        },
      ],
    };
  }

  // ── 4. None / Midafternoon Prayer (3 PM) ─────────────────────────────────
  if (hourId === "none") {
    const reading =
      dow === 5
        ? {
            citation: "Luke 23:44-46",
            text:
              "It was now about the sixth hour, and darkness came over the whole land until the ninth hour. The sun was darkened, and the veil of the temple was torn in two. Jesus, crying with a loud voice, said, “Father, into your hands I commit my spirit!” Having said this, he breathed his last.",
          }
        : {
            citation: "1 Peter 1:18-19",
            text:
              "Knowing that you were redeemed, not with corruptible things like silver or gold, from the useless way of life handed down from your fathers, but with precious blood, as of a lamb without blemish or spot, the blood of Christ.",
          };

    return {
      id: "none",
      riteId,
      title: eastern ? getEasternHourTitle("none", riteId) : "Midafternoon Prayer (None)",
      traditionalName: eastern
        ? "Ninth Hour · Hour of Christ's Death & Mercy"
        : "Ad Nonam · 3 PM Hour of Mercy",
      timeLabel: "3 PM",
      isEasternTradition: eastern,
      subtitle: `${day.title} · Remembering the Hour of Christ's Saving Death`,
      pastoralNote: HOURS_PASTORAL_NOTE,
      sourceAttribution: sourceAttr,
      steps: [
        buildOpeningStep("none-opening", day, riteId, "Opening Trisagion (Ninth Hour)"),
        {
          id: "none-hymn",
          title: "Hymn: Rerum, Deus, Tenax Vigor",
          rubric: "Pre-1931 Public Domain translation (John Mason Neale, 1851).",
          text:
            "O God, creation's secret force,\n" +
            "Thyself unmoved, all motion's source,\n" +
            "Who from the morn till evening's ray\n" +
            "Through all its changes guid'st the day:\n\n" +
            "Grant us, when this short life is past,\n" +
            "The glorious evening that shall last;\n" +
            "That, by a holy death attained,\n" +
            "Eternal glory may be gained.\n\n" +
            "O Father, that we ask be done,\n" +
            "Through Jesus Christ, Thine only Son;\n" +
            "Who, with the Holy Ghost and Thee,\n" +
            "Doth live and reign eternally. Amen.",
          parallelText:
            "Rerum, Deus, tenax vigor, immotus in te permanens, lucis diurnae tempora successibus determinans: largire lumen vespere, quo vita nusquam decidat, sed praemium mortis sacrae perennis instet gloria. Praesta, Pater piissime, Patrique compar Unice, cum Spiritu Paraclito regnans per omne saeculum. Amen.",
        },
        {
          id: "none-psalm-119",
          title: "Psalm 119:129-136 — Your Testimonies Are Wonderful",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Your testimonies are wonderful, therefore my soul keeps them.",
          scriptureCitation: "Psalm 119:129-136",
        },
        {
          id: "none-psalm-126",
          title: "Psalm 126 — Reaping in Joy",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "When the Lord brought back those who returned to Zion, we were like those who dream.",
          scriptureCitation: "Psalm 126:1-6",
        },
        {
          id: "none-reading",
          title: `Short Reading (${reading.citation})`,
          rubric: "WEB-CE Public Domain.",
          text: reading.text,
          scriptureCitation: reading.citation,
        },
        {
          id: "none-collect",
          title: "Collect of the Ninth Hour (Hour of Mercy)",
          text:
            "Let us pray. Lord Jesus Christ, who at the ninth hour bowed Thy head upon the Cross and commended Thy spirit into the Father's hands, have mercy upon us and upon the whole world. Comfort all who are dying this day, strengthen the weary with hope, and bring us at life's evening to the unsetting light of Thy Kingdom. Who livest and reignest forever and ever. Amen.\n\n" +
            `${OUR_FATHER_EN}\n\n${SIGN_OF_CROSS_EN}`,
        },
      ],
    };
  }

  // ── 5. Vespers / Evening Prayer ──────────────────────────────────────────
  if (hourId === "vespers") {
    const secondPsalm =
      day.isSunday || day.rank === "solemnity"
        ? {
            title: "Psalm 110 — The Lord's Royal Priesthood",
            preview:
              "The Lord says to my Lord, “Sit at my right hand, until I make your enemies your footstool for your feet.”",
            citation: "Psalm 110:1-4",
          }
        : {
            title: "Psalm 130 — De Profundis (Out of the Depths)",
            preview:
              "Out of the depths I have cried to you, Lord.",
            citation: "Psalm 130:1-8",
          };

    const reading =
      dow === 0 || dow % 2 === 1
        ? {
            citation: "1 Peter 5:5-7",
            text:
              "Humble yourselves therefore under the mighty hand of God, that he may exalt you in due time, casting all your worries on him, because he cares for you.",
          }
        : {
            citation: "Ephesians 4:29-32",
            text:
              "Let no corrupt speech proceed out of your mouth, but such as is good for building up as the need may be... Be kind to one another, tender hearted, forgiving each other, just as God also in Christ forgave you.",
          };

    return {
      id: "vespers",
      riteId,
      title: eastern ? getEasternHourTitle("vespers", riteId) : "Evening Prayer (Vespers)",
      traditionalName: eastern
        ? riteId === "byzantine_catholic"
          ? "Hesperinos"
          : riteId === "maronite"
            ? "Ramsho"
            : "Ramsha"
        : "Ad Vesperas",
      timeLabel: "Sunset / 6 PM",
      isEasternTradition: eastern,
      subtitle: `${day.title} · Evening Thanksgiving & Incense Prayer`,
      pastoralNote: HOURS_PASTORAL_NOTE,
      sourceAttribution: sourceAttr,
      steps: [
        buildOpeningStep("vesp-opening", day, riteId, "Opening Trisagion (Evening)"),
        {
          id: "vesp-phos-hilaron",
          title: "Evening Lamp Hymn: Phos Hilaron (O Gladsome Light)",
          rubric: "Ancient 3rd-century Christian evening hymn (Public Domain).",
          text: PHOS_HILARON_EN,
          parallelText: PHOS_HILARON_GR,
        },
        {
          id: "vesp-psalm-141",
          title: "Psalm 141:1-4 — Let My Prayer Rise Like Incense",
          rubric: "Tap to read full WEB-CE Scripture.",
          text: "Let my prayer be set before you like incense; the lifting up of my hands like the evening sacrifice.",
          scriptureCitation: "Psalm 141:1-4",
        },
        {
          id: "vesp-psalm-2",
          title: secondPsalm.title,
          rubric: "Tap to read full WEB-CE Scripture.",
          text: secondPsalm.preview,
          scriptureCitation: secondPsalm.citation,
        },
        {
          id: "vesp-nt-canticle",
          title: "New Testament Canticle (Philippians 2:6-11)",
          rubric: "Kenosis Hymn to Christ the Servant King (WEB-CE).",
          text: "Who, existing in the form of God, didn't consider equality with God a thing to be grasped...",
          scriptureCitation: "Philippians 2:6-11",
        },
        {
          id: "vesp-reading",
          title: `Short Reading (${reading.citation})`,
          rubric: "WEB-CE Public Domain.",
          text: reading.text,
          scriptureCitation: reading.citation,
        },
        {
          id: "vesp-magnificat",
          title: "Canticle of Mary (Magnificat — Luke 1:46-55)",
          rubric: "Make the Sign of the Cross at the beginning of the Gospel Canticle.",
          text: MAGNIFICAT_EN,
          parallelText: MAGNIFICAT_LA,
          scriptureCitation: "Luke 1:46-55",
        },
        {
          id: "vesp-intercessions",
          title: "Evening Intercessions & Lord's Prayer",
          text:
            "With grateful hearts at the close of day, let us pray to Christ, the Light that knows no evening:\n" +
            "— Forgive all wherein we have failed in charity, speech, or patience today.\n" +
            "— Bless our families, parishes, and those carrying hidden crosses tonight.\n" +
            "— Welcome the faithful departed into the radiant peace of Your eternal Kingdom.\n\n" +
            `${OUR_FATHER_EN}`,
          parallelText: OUR_FATHER_LA,
        },
        {
          id: "vesp-collect",
          title: "Concluding Evening Collect",
          text:
            "Let us pray. Lighten our darkness, we beseech Thee, O Lord; and by Thy great mercy defend us from all perils and dangers of this night; for the love of Thy only Son, our Savior Jesus Christ. Amen.\n\n" +
            SIGN_OF_CROSS_EN,
        },
      ],
    };
  }

  // ── 6. Compline / Night Prayer ───────────────────────────────────────────
  if (eastern) {
    const isGreatFast = isLentenOrFastSeason(day);
    const isByzantine = riteId === "byzantine_catholic";
    const isMaronite = riteId === "maronite";
    const syriacTrisagion =
      "Qadishat Aloho, Qadishat Hayelthono, Qadishat Lo Moyutho, ethraham 'alain. (3×)\n(Holy God, Holy Mighty, Holy Immortal, have mercy on us.)";

    const easternSteps: ComplineStep[] = [
      {
        id: "ec-trisagion",
        title: isByzantine
          ? "Opening Trisagion Prayers"
          : isMaronite
            ? "Opening Glory & Qadishat Aloho (Soutoro)"
            : "Opening Glory & Trisagion (Suba'a)",
        rubric: "Stand quietly facing your icon corner or crucifix.",
        text: isByzantine
          ? `${TRISAGION_FULL_EN}\n\nLord, have mercy. (12×)\n\n${COME_LET_US_WORSHIP_3X}`
          : "Glory to the Father, and to the Son, and to the Holy Spirit, now and always and forever. Amen.\n\nHoly God, Holy Mighty, Holy Immortal, have mercy on us. (3×)\n\n" +
            OUR_FATHER_EN,
        parallelText: isByzantine ? TRISAGION_FULL_SLAVONIC : syriacTrisagion,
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
        text: "Have mercy on me, God, according to your loving kindness.",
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
        title: "Symbol of Faith (Nicene-Constantinopolitan Creed)",
        text: NICENE_CREED_FULL_EN,
      },
      {
        id: "ec-st-macarius",
        title: isByzantine
          ? "Evening Prayer to Christ & Guardian Angel (Hapgood 1922 PD)"
          : "Syriac Night Prayer for Protection & Peace",
        text:
          "O Lord, our God, in whom we believe, and whose Name we invoke above every name, grant unto us as we go to sleep rest of soul and body, and preserve us from all illusions and dark pleasures. Calm the impulses of our passions, extinguish the fiery darts of the evil one, and grant us to rise in peace to glorify Thy holy Name.\n\n" +
          "O holy Angel, attendant on my wretched soul and afflicted life, forsake me not, a sinner, neither depart from me for my intemperance; guard me through this night and lead me in the path of salvation. Amen.",
      },
    ];

    if (isGreatFast) {
      easternSteps.push({
        id: "ec-st-ephrem",
        title: "Lenten Prayer of St. Ephrem the Syrian",
        rubric: "Traditionally prayed with three prostrations during the Great Fast.",
        text: ST_EPHREM_PRAYER_EN,
      });
    }

    if (isByzantine) {
      easternSteps.push(
        {
          id: "ec-theotokos",
          title: "Hymn to the Most Holy Theotokos",
          rubric: "Authentic Byzantine conclusion — no Roman Latin Marian antiphon is appended.",
          text: `${AXION_ESTIN_EN}\n\n${SPOTLESS_THEOTOKOS_EN}`,
          parallelText: AXION_ESTIN_SLAVONIC,
        },
        {
          id: "ec-dismissal",
          title: "Concluding Trisagion & O Lord of Hosts",
          text: `${TRISAGION_FULL_EN}\n\n${LORD_OF_HOSTS_EN}`,
          parallelText: TRISAGION_FULL_SLAVONIC,
        },
      );
    } else {
      easternSteps.push(
        {
          id: "ec-theotokos",
          title: isMaronite
            ? "Prayer to the Mother of Light (Yoldath Aloho)"
            : "Intercession of the Blessed Mother of God (Yaldath Alaha)",
          rubric: isMaronite
            ? "Authentic West Syriac conclusion — no Roman Latin Marian antiphon is appended."
            : "Authentic East Syriac conclusion — no Roman Latin Marian antiphon is appended.",
          text:
            "O Virgin Mother of God, Mother of the True Light, spread the shelter of your prayers over us this night. Intercede with your Son, Christ our Lord, that He may forgive our debts, guard our homes in peace, and grant us a holy and restful night.",
          parallelText:
            "Shlomo l'ekh Maryam, malyath taybutho, Moran 'amekh.\n(Peace to you, Mary, full of grace, our Lord is with you.)",
        },
        {
          id: "ec-dismissal",
          title: isMaronite
            ? "Concluding Qadishat Aloho & Blessing of Soutoro"
            : "Concluding Blessing of Suba'a (Night Prayer)",
          text:
            "Grant us, O Lord, a peaceful evening and a sinless night. Watch over us beneath the shadow of Your wings, and awaken us at dawn to praise Your glorious Name, Father, Son, and Holy Spirit, now and forever. Amen.\n\n" +
            SIGN_OF_CROSS_EN,
          parallelText: syriacTrisagion,
        },
      );
    }

    return {
      id: "compline",
      riteId,
      title: getEasternComplineTitle(riteId),
      traditionalName:
        riteId === "byzantine_catholic"
          ? "Apodeipnon"
          : riteId === "maronite"
            ? "Soutoro"
            : "Suba'a",
      timeLabel: "Bedtime",
      isEasternTradition: true,
      subtitle: `${day.title} · Eastern Catholic Night Prayer`,
      pastoralNote: HOURS_PASTORAL_NOTE,
      sourceAttribution: sourceAttr,
      steps: easternSteps,
    };
  }

  // Roman / Ordinariate 7-Day Compline
  const marianAntiphon = getMarianAntiphon(day.marianAntiphonId);
  const proper = SEVEN_DAY_COMPLINE[dow] ?? SEVEN_DAY_COMPLINE[0];

  const steps: ComplineStep[] = [
    buildOpeningStep("comp-opening", day, riteId, "Opening"),
    {
      id: "comp-examen-confiteor",
      title: "Brief Examination of Conscience & Confiteor",
      rubric:
        "Review your day in God's merciful presence. You may open the Journal Examen to record anything for Confession.",
      text: CONFITEOR_EN,
      parallelText: CONFITEOR_LA,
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
    ...proper.psalms.map((p, idx) => ({
      id: `comp-psalm-${dow}-${idx + 1}`,
      title: p.title,
      rubric: "Tap to read full WEB-CE Scripture.",
      text: p.preview,
      scriptureCitation: p.citation,
    })),
    {
      id: `comp-reading-${dow}`,
      title: `Short Reading — ${proper.readingTitle}`,
      rubric: "Seven-day Compline cycle (WEB-CE Public Domain).",
      text: proper.readingText,
      scriptureCitation: proper.readingCitation,
    },
    {
      id: "comp-responsory",
      title: "Short Responsory",
      text:
        "V. Into Thy hands, O Lord, I commend my spirit.\n" +
        "R. Into Thy hands, O Lord, I commend my spirit.\n" +
        "V. Thou hast redeemed us, O Lord, God of truth.\n" +
        "R. I commend my spirit.\n" +
        `V. ${GLORY_BE_EN}\n` +
        "R. Into Thy hands, O Lord, I commend my spirit.",
      parallelText:
        "In manus tuas, Domine, commendo spiritum meum. Redemisti nos, Domine, Deus veritatis. Gloria Patri, et Filio, et Spiritui Sancto. In manus tuas, Domine, commendo spiritum meum.",
    },
    {
      id: "comp-nunc-dimittis",
      title: "Canticle of Simeon (Nunc Dimittis — Luke 2:29-32)",
      rubric: "Make the Sign of the Cross at the beginning of the Canticle.",
      text: `Antiphon: ${SALVA_NOS_EN}\n\n${NUNC_DIMITTIS_EN}\n\nAntiphon: ${SALVA_NOS_EN}`,
      parallelText: `Antiphona: ${SALVA_NOS_LA}\n\n${NUNC_DIMITTIS_LA}\n\nAntiphona: ${SALVA_NOS_LA}`,
      scriptureCitation: "Luke 2:29-32",
    },
    {
      id: "comp-concluding-prayer",
      title: "Concluding Prayer & Night Blessing",
      text:
        "Let us pray. Visit, we beseech Thee, O Lord, this habitation, and drive far from it all snares of the enemy; let Thy holy angels dwell herein, to preserve us in peace; and may Thy blessing be always upon us. Through Christ our Lord. Amen.\n\n" +
        "May the Almighty and merciful Lord grant us a quiet night and a perfect end. Amen.",
      parallelText:
        "Visita, quaesumus, Domine, habitationem istam, et omnes insidias inimici ab ea longe repelle: Angeli tui sancti habitent in ea, qui nos in pace custodiant; et benedictio tua sit super nos semper. Per Christum Dominum nostrum. Amen. Noctem quietam et finem perfectum concedat nobis Dominus omnipotens. Amen.",
    },
    {
      id: "comp-marian-antiphon",
      title: `Seasonal Marian Antiphon: ${marianAntiphon.title}`,
      rubric: marianAntiphon.seasonNote,
      text: marianAntiphon.text,
      parallelText: marianAntiphon.parallelText,
    },
  ];

  return {
    id: "compline",
    riteId,
    title: "Night Prayer (Compline)",
    traditionalName: "Ad Completorium",
    timeLabel: "Bedtime",
    isEasternTradition: false,
    subtitle: `${day.title} · Traditional Roman Evening Office`,
    pastoralNote: HOURS_PASTORAL_NOTE,
    sourceAttribution: sourceAttr,
    marianAntiphon,
    steps,
  };
}

// ---------------------------------------------------------------------------
// Backward-Compatible Compline Wrapper
// ---------------------------------------------------------------------------

const EASTERN_THEOTOKOS_FALLBACK: DevotionalPrayerText = {
  id: "axion_estin",
  title: "Axion Estin (Hymn to the Theotokos)",
  subtitle: "It is truly meet to bless thee, O Theotokos",
  source: "Byzantine Liturgy of St. John Chrysostom — Hapgood 1922 Public Domain",
  parallelLabel: "Slavonic",
  text: AXION_ESTIN_EN,
  parallelText: AXION_ESTIN_SLAVONIC,
};

export function buildComplineOrder(
  day: LiturgicalDayInfo,
  riteId: LiturgicalRiteId,
): ComplineOrder {
  const order = buildCanonicalHourOrder("compline", day, riteId);
  return {
    id: `compline-${order.isEasternTradition ? "eastern" : "latin"}-${day.dateKey}`,
    riteId: order.riteId,
    title: order.title,
    subtitle: order.subtitle,
    isEasternTradition: order.isEasternTradition,
    pastoralNote: order.pastoralNote,
    marianAntiphon: order.isEasternTradition
      ? EASTERN_THEOTOKOS_FALLBACK
      : (order.marianAntiphon ?? getMarianAntiphon(day.marianAntiphonId)),
    steps: order.steps,
  };
}
