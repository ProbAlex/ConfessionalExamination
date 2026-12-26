import type {
  LiturgicalDayInfo,
  LiturgyElement,
  LiturgyOrder,
  LiturgySection,
} from "../types";
import type { LiturgyOrderOptions } from "./romanOrdinaryOrder";

function isGoodFriday1962(day: LiturgicalDayInfo): boolean {
  return (
    /good_friday|good-friday|lords_passion|passion_of_the_lord/i.test(
      day.lectionaryKey,
    ) ||
    (day.seasonId === "triduum" &&
      /good friday|parasceve|passion of the lord/i.test(day.title))
  );
}

function isPenitentialSeason1962(day: LiturgicalDayInfo): boolean {
  return (
    day.seasonId === "advent" ||
    day.seasonId === "septuagesima" ||
    day.seasonId === "pre_lent" ||
    day.seasonId === "lent" ||
    day.seasonId === "passiontide" ||
    day.seasonId === "triduum" ||
    day.isPassiontide === true
  );
}

function shouldIncludeGloria1962(day: LiturgicalDayInfo): boolean {
  if (day.seasonId === "triduum") {
    return /holy thursday|maundy thursday|easter vigil/i.test(day.title);
  }
  // Sundays of Advent, Septuagesima/Pre-Lent, Lent, and Passiontide omit the Gloria in the 1962 Missal
  if (
    day.isSunday &&
    (day.seasonId === "advent" ||
      day.seasonId === "septuagesima" ||
      day.seasonId === "pre_lent" ||
      day.seasonId === "lent" ||
      day.seasonId === "passiontide" ||
      day.isPassiontide === true)
  ) {
    return false;
  }
  if (day.isPassiontide) {
    // Allow Gloria on non-Sunday 1st Class Feasts (e.g., Annunciation, St. Joseph) during Passiontide
    return (
      (day.rank === "class_1" || day.rank === "solemnity") &&
      !/feria|ember|ash wednesday|monday|tuesday|wednesday|thursday|friday|saturday/i.test(
        day.title,
      )
    );
  }
  if (
    day.rank === "class_1" ||
    day.rank === "class_2" ||
    day.rank === "class_3" ||
    day.rank === "solemnity" ||
    day.rank === "feast"
  ) {
    // Penitential ferias of Advent/Pre-Lent/Lent omit Gloria even when ranked higher
    if (
      !day.isSunday &&
      (day.seasonId === "advent" ||
        day.seasonId === "lent" ||
        day.seasonId === "septuagesima" ||
        day.seasonId === "pre_lent") &&
      /feria|ember|ash wednesday|monday|tuesday|wednesday|thursday|friday|saturday/i.test(
        day.title,
      )
    ) {
      return false;
    }
    return true;
  }
  if (day.isSunday) {
    return true;
  }
  return false;
}

function usesTract1962(day: LiturgicalDayInfo): boolean {
  return (
    day.seasonId === "septuagesima" ||
    day.seasonId === "pre_lent" ||
    day.seasonId === "lent" ||
    day.seasonId === "passiontide" ||
    day.seasonId === "triduum" ||
    day.isPassiontide === true
  );
}

function buildGoodFriday1962Order(day: LiturgicalDayInfo): LiturgyOrder {
  return {
    id: `roman-1962-good-friday-${day.dateKey}`,
    riteId: "roman_1962",
    title: "Solemn Afternoon Liturgy of the Passion (Good Friday)",
    subtitle: `${day.title} · Missale Romanum 1962`,
    parallelLanguageLabel: "Latin (Missale Romanum 1962)",
    sourceAttribution:
      "Missale Romanum (1962) Feria VI in Parasceve · Public Domain Latin & Pre-1931 English",
    copyrightNote:
      "The 1962 Missale Romanum Latin texts and pre-1931 English translations provided here are in the Public Domain. On Good Friday there is no Offertory, no Roman Canon, and no Consecration.",
    isSpecialDayOrder: true,
    sections: [
      {
        id: "tlm-gf-lessons",
        shortTitle: "Passion",
        title: "Part I: Lessons, Tracts & The Passion",
        subtitle: "Silent entry, prostration, prophecies, and St. John's Passion",
        elements: [
          {
            id: "tlm-gf-no-consecration",
            speaker: "rubric",
            posture: "kneel",
            postureLabel: "Kneel in silence",
            title: "Silent Entry & Prostration (No Consecration Today)",
            text: "Vested in black, the Priest and ministers enter the bare sanctuary in silence and prostrate themselves before the altar. On Good Friday, the Holy Sacrifice is not offered anew: there is NO Offertory, NO Roman Canon, and NO Consecration.",
            explanationNote:
              "Under the 1955/1962 Holy Week Ordo, the faithful participate in the Solemn Afternoon Liturgy of the Passion, receiving Holy Communion solely from the Hosts consecrated on Maundy Thursday (CCC 1168–1169).",
          },
          {
            id: "tlm-gf-first-lesson",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit",
            title: "First Lesson (Osee 6:1–6 / Isaiah 52–53) & First Tract",
            text: "Following the Opening Collect, the Reader chants the First Lesson and the Choir chants the Tract ('Domine, audivi'), without 'Gloria Patri.'",
            parallelText: "Lectio Osee Prophetae... Tractus: Domine, audivi auditum tuum.",
            citationKey: "first_reading",
          },
          {
            id: "tlm-gf-second-lesson",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit",
            title: "Second Lesson (Exodus 12:1–11) & Tract (Eripe me)",
            text: "After 'Flectamus genua — Levate' and the Collect, the Subdeacon chants the account of the Paschal Lamb (Exodus 12:1–11 in the 1962 Missal), followed by the Tract 'Eripe me, Domine.' (See Readings tab for Psalm 31 in the Ordinary Form lectionary.)",
            parallelText: "Lectio Libri Exodi... Tractus: Eripe me, Domine, ab homine malo.",
            citationKey: "psalm",
          },
          {
            id: "tlm-gf-passion",
            speaker: "celebrant",
            speakerLabel: "Three Deacons / Priest",
            posture: "stand",
            postureLabel: "Stand (kneel at the death of Jesus)",
            title: "The Passion According to St. John (John 18:1–19:42)",
            text: "Without candles, incense, or blessing, the Passion is chanted. All kneel in silent reverence when the Evangelist proclaims that Jesus bowed His head and gave up His spirit.",
            parallelText: "Passio Domini nostri Iesu Christi secundum Ioannem.",
            citationKey: "gospel",
          },
        ],
      },
      {
        id: "tlm-gf-solemn-prayers",
        shortTitle: "Prayers",
        title: "Part II: The Solemn Prayers (Orationes Sollemnes)",
        subtitle: "Nine universal intercessions of the 1962 Missale Romanum",
        elements: [
          {
            id: "tlm-gf-nine-prayers",
            speaker: "celebrant",
            speakerLabel: "Priest, Deacon & Subdeacon",
            posture: "kneel",
            postureLabel: "Stand at 'Oremus', kneel at 'Flectamus genua', rise at 'Levate'",
            title: "The Nine Solemn Prayers",
            text: "Nine solemn intercessions are chanted for: (1) Holy Church, (2) the Supreme Pontiff, (3) all Orders of the Church, (4) Civil Rulers, (5) Catechumens, (6) the Needs of the Faithful, (7) the Unity of the Church, (8) the Conversion of the Jews, and (9) the Conversion of Pagans/Unbelievers. Each ends with 'Per omnia saecula saeculorum. — Amen.'",
            parallelText: "Oremus. Flectamus genua. — Levate.",
          },
        ],
      },
      {
        id: "tlm-gf-adoration",
        shortTitle: "Cross",
        title: "Part III: Unveiling & Adoration of the Holy Cross",
        subtitle: "Ecce lignum Crucis, Improperia, and Crux Fidelis",
        elements: [
          {
            id: "tlm-gf-ecce-lignum",
            speaker: "celebrant",
            speakerLabel: "Priest & Choir / People",
            posture: "kneel",
            postureLabel: "Kneel briefly after each unveiling",
            title: "Ecce Lignum Crucis (Three Times)",
            text: "Unveiling the Cross in three stages, the Priest chants on rising tones: 'Behold the wood of the Cross, on which hung the salvation of the world.' All reply on bended knee: 'Come, let us adore.'",
            parallelText:
              "Ecce lignum Crucis, in quo salus mundi pependit. — Venite, adoremus.",
          },
          {
            id: "tlm-gf-improperia",
            speaker: "choir",
            speakerLabel: "Choir & Faithful",
            posture: "genuflect",
            postureLabel: "Remove shoes (customary for clergy); triple genuflection & kiss the Cross",
            title: "Adoration of the Cross, Reproaches & Pange Lingua",
            text: "The Priest, ministers, and faithful come forward to adore the Cross while the Choir chants the Reproaches (Improperia), the Greek and Latin Trisagion ('Agios o Theos — Sanctus Deus'), 'Crux Fidelis,' and 'Pange Lingua.'",
            parallelText:
              "Popule meus, quid feci tibi? Aut in quo contristavi te? Responde mihi.",
          },
        ],
      },
      {
        id: "tlm-gf-communion",
        shortTitle: "Communion",
        title: "Part IV: Holy Communion (From the Presanctified Host)",
        subtitle: "Zero Offertory, Zero Canon, Zero Consecration",
        elements: [
          {
            id: "tlm-gf-procession-repose",
            speaker: "rubric",
            posture: "stand",
            postureLabel: "Stand",
            title: "Translation of the Blessed Sacrament from the Altar of Repose",
            text: "A single cloth is laid on the altar. In solemn procession with candles, the Blessed Sacrament consecrated on Maundy Thursday is brought back to the main altar while the Choir chants the three Communion antiphons ('Adoramus te, Christe...'). There is NO Offertory and NO Roman Canon.",
          },
          {
            id: "tlm-gf-pater-noster",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand",
            title: "Pater Noster (Prayed Aloud by All)",
            text: "All pray the Lord's Prayer together with the Priest:\nOur Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive them that trespass against us; and lead us not into temptation, but deliver us from evil. Amen.",
            parallelText:
              "Pater noster, qui es in caelis... Sed libera nos a malo. — Amen.",
          },
          {
            id: "tlm-gf-ecce-agnus",
            speaker: "celebrant",
            speakerLabel: "Priest & Faithful",
            posture: "kneel",
            postureLabel: "Kneel (strike breast 3×)",
            title: "Confiteor, Ecce Agnus Dei & Holy Communion",
            text: "Following the silent Libera nos, the Server leads the Confiteor and the Priest says the Misereatur. After receiving the Sacred Host himself, he turns holding the Host (no Chalice): 'Ecce Agnus Dei...' All respond three times: 'Domine, non sum dignus...' The faithful in a state of grace kneel to receive the Presanctified Host on the tongue (CCC 1385; CIC Can. 916).",
            parallelText:
              "Ecce Agnus Dei, ecce qui tollit peccata mundi. — Domine, non sum dignus... (3×)",
          },
          {
            id: "tlm-gf-concluding-collects",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand, then depart in silence",
            title: "Three Concluding Collects & Silent Departure",
            text: "The Priest prays the three short Postcommunion Collects without a Final Blessing, Last Gospel, or Leonine Prayers. All genuflect and depart in hushed reverence.",
          },
        ],
      },
    ],
  };
}

function shouldIncludeCredo1962(day: LiturgicalDayInfo): boolean {
  return (
    day.isSunday ||
    day.rank === "class_1" ||
    day.rank === "solemnity" ||
    /apostle|doctor|blessed virgin|christmas|epiphany|ascension|pentecost/i.test(
      day.title,
    )
  );
}

export function buildRoman1962Order(
  day: LiturgicalDayInfo,
  options?: LiturgyOrderOptions,
): LiturgyOrder {
  if (isGoodFriday1962(day)) {
    return buildGoodFriday1962Order(day);
  }
  const isPassiontide = day.isPassiontide === true;
  const includeGloria = shouldIncludeGloria1962(day);
  const useTract = usesTract1962(day);
  const includeCredo = shouldIncludeCredo1962(day);
  const showLeonine = options?.showLeoninePrayers1962 !== false;

  const footOfAltarElements: LiturgyElement[] = [
    {
      id: "tlm-sign-cross",
      speaker: "celebrant",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Sign of the Cross & Introibo",
      text: "P: In the name of the Father, and of the Son, and of the Holy Ghost. Amen.\nP: I will go in unto the altar of God.\nS: To God, who giveth joy to my youth.",
      parallelText:
        "S: In nomine Patris, et Filii, et Spiritus Sancti. Amen.\nS: Introibo ad altare Dei.\nM: Ad Deum qui laetificat iuventutem meam.",
    },
  ];

  if (isPassiontide) {
    footOfAltarElements.push({
      id: "tlm-iudica-omitted-passiontide",
      speaker: "rubric",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Psalm 42 (Iudica me) Omitted in Passiontide",
      text: "During Passiontide (from Passion Sunday through Holy Saturday), Psalm 42 (Iudica me, Deus) is suppressed at the Prayers at the Foot of the Altar, and the Gloria Patri is omitted at the Introit and Lavabo in mourning for our Lord's Passion. The Priest proceeds immediately to 'Adiutorium nostrum.'",
      explanationNote:
        "The omission of Psalm 42 ('Judge me, O God') reflects the ancient Roman solemnity of Passiontide as the Church enters mystically into Christ's suffering.",
    });
  } else {
    footOfAltarElements.push({
      id: "tlm-psalm-42",
      speaker: "celebrant",
      speakerLabel: "Priest & Server",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Psalm 42 (Iudica me, Deus)",
      text: "P: Judge me, O God, and distinguish my cause from the nation that is not holy: deliver me from the unjust and deceitful man.\nS: For Thou, O God, art my strength: why hast Thou cast me off? and why do I go sorrowful whilst the enemy afflicteth me?\nP: Send forth Thy light and Thy truth: they have conducted me, and brought me unto Thy holy hill, and into Thy tabernacles.\nS: And I will go in unto the altar of God: to God, who giveth joy to my youth.\nP: To Thee, O God, my God, I will give praise upon the harp: why art thou sad, O my soul? and why dost thou disquiet me?\nS: Hope in God, for I will still give praise to Him: the salvation of my countenance, and my God.\nP: Glory be to the Father, and to the Son, and to the Holy Ghost.\nS: As it was in the beginning, is now, and ever shall be, world without end. Amen.\nP: I will go in unto the altar of God.\nS: To God, who giveth joy to my youth.",
      parallelText:
        "S: Iudica me, Deus, et discerne causam meam de gente non sancta: ab homine iniquo et doloso erue me.\nM: Quia tu es, Deus, fortitudo mea: quare me repulisti, et quare tristis incedo, dum affligit me inimicus?\nS: Emitte lucem tuam et veritatem tuam: ipsa me deduxerunt et adduxerunt in montem sanctum tuum, et in tabernacula tua.\nM: Et introibo ad altare Dei: ad Deum qui laetificat iuventutem meam.\nS: Confitebor tibi in cithara, Deus, Deus meus: quare tristis es, anima mea, et quare conturbas me?\nM: Spera in Deo, quoniam adhuc confitebor illi: salutare vultus mei, et Deus meus.\nS: Gloria Patri, et Filio, et Spiritui Sancto.\nM: Sicut erat in principio, et nunc, et semper: et in saecula saeculorum. Amen.\nS: Introibo ad altare Dei.\nM: Ad Deum qui laetificat iuventutem meam.",
    });
  }

  footOfAltarElements.push(
    {
      id: "tlm-adiutorium",
      speaker: "celebrant",
      speakerLabel: "Priest & Server",
      posture: "sign_of_cross",
      postureLabel: "Kneel & make the Sign of the Cross",
      title: "Our Help is in the Name of the Lord",
      text: "P: Our help is in the name of the Lord.\nS: Who made heaven and earth.",
      parallelText:
        "S: Adiutorium nostrum in nomine Domini.\nM: Qui fecit caelum et terram.",
    },
    {
      id: "tlm-double-confiteor",
      speaker: "people",
      speakerLabel: "Priest, then Server & People",
      posture: "kneel",
      postureLabel: "Kneel (strike breast 3× at 'through my fault')",
      title: "The Double Confiteor",
      text: "The Priest bows deeply and recites the Confiteor first, to which the Server replies 'May almighty God have mercy upon thee...' Then the Server and Faithful pray:\nI confess to almighty God, to blessed Mary ever Virgin, to blessed Michael the Archangel, to blessed John the Baptist, to the holy Apostles Peter and Paul, to all the Saints, and to thee, Father, that I have sinned exceedingly in thought, word, and deed: through my fault, through my fault, through my most grievous fault. Therefore I beseech blessed Mary ever Virgin, blessed Michael the Archangel, blessed John the Baptist, the holy Apostles Peter and Paul, all the Saints, and thee, Father, to pray to the Lord our God for me.\nP: May almighty God have mercy upon you, forgive you your sins, and bring you to life everlasting. Amen.\nP: May the almighty and merciful Lord grant us pardon, absolution, and remission of our sins. Amen.",
      parallelText:
        "Confiteor Deo omnipotenti, beatae Mariae semper Virgini, beato Michaeli Archangelo, beato Ioanni Baptistae, sanctis Apostolis Petro et Paulo, omnibus Sanctis, et tibi, pater: quia peccavi nimis cogitatione, verbo et opere: mea culpa, mea culpa, mea maxima culpa. Ideo precor beatam Mariam semper Virginem, beatum Michaelem Archangelum, beatum Ioannem Baptistam, sanctos Apostolos Petrum et Paulum, omnes Sanctos, et te, pater, orare pro me ad Dominum Deum nostrum.\nS: Misereatur vestri omnipotens Deus, et, dimissis peccatis vestris, perducat vos ad vitam aeternam. Amen.\nS: Indulgentiam, absolutionem, et remissionem peccatorum nostrorum tribuat nobis omnipotens et misericors Dominus. Amen.",
    },
    {
      id: "tlm-ascent",
      speaker: "celebrant",
      speakerLabel: "Priest & Server",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Ascent to the Altar (Aufer a nobis)",
      text: "P: Thou wilt turn, O God, and bring us to life.\nS: And Thy people shall rejoice in Thee.\nP: Show us, O Lord, Thy mercy.\nS: And grant us Thy salvation.\nP: O Lord, hear my prayer.\nS: And let my cry come unto Thee.\nP: The Lord be with you.\nS: And with thy spirit.\nAscending the altar steps silently, the Priest prays: Take away from us our iniquities, we beseech Thee, O Lord, that we may be worthy to enter with pure minds into the Holy of Holies.",
      parallelText:
        "S: Deus, tu conversus vivificabis nos. M: Et plebs tua laetabitur in te.\nS: Ostende nobis, Domine, misericordiam tuam. M: Et salutare tuum da nobis.\nS: Domine, exaudi orationem meam. M: Et clamor meus ad te veniat.\nS: Dominus vobiscum. M: Et cum spiritu tuo.\nS: Aufer a nobis, quaesumus, Domine, iniquitates nostras...",
    },
  );

  const catechumensElements: LiturgyElement[] = [
    {
      id: "tlm-introit",
      speaker: "celebrant",
      posture: "sign_of_cross",
      postureLabel: "Kneel (Low Mass) / Stand (Sung Mass)",
      title: "Introit",
      text: isPassiontide
        ? "The Priest moves to the Epistle side and reads the Proper Introit of the day, making the Sign of the Cross (during Passiontide, the Gloria Patri is omitted at the Introit)."
        : "The Priest moves to the Epistle side and reads the Proper Introit of the day with the Gloria Patri, making the Sign of the Cross.",
      parallelText: "Introitus (Proprium de Tempore / de Sanctis).",
    },
    {
      id: "tlm-kyrie",
      speaker: "celebrant",
      speakerLabel: "Priest & Server / Choir",
      posture: "kneel",
      postureLabel: "Kneel (Low Mass) / Stand (Sung Mass)",
      title: "Ninefold Kyrie",
      text: "Lord, have mercy (3×). — Christ, have mercy (3×). — Lord, have mercy (3×).",
      parallelText:
        "Kyrie, eleison (3×). — Christe, eleison (3×). — Kyrie, eleison (3×).",
    },
  ];

  if (includeGloria) {
    catechumensElements.push({
      id: "tlm-gloria",
      speaker: "celebrant",
      speakerLabel: "Priest / Choir",
      posture: "stand",
      postureLabel: "Stand (bow at the name of Jesus)",
      title: "Gloria in Excelsis Deo",
      text: "Glory be to God on high, and on earth peace to men of good will. We praise Thee, we bless Thee, we adore Thee, we glorify Thee. We give Thee thanks for Thy great glory, O Lord God, heavenly King, God the Father almighty. O Lord, the only-begotten Son, Jesus Christ; O Lord God, Lamb of God, Son of the Father, who takest away the sins of the world, have mercy on us; who takest away the sins of the world, receive our prayer; who sittest at the right hand of the Father, have mercy on us. For Thou only art holy; Thou only art the Lord; Thou only, O Jesus Christ, with the Holy Ghost, art most high in the glory of God the Father. Amen.",
      parallelText:
        "Gloria in excelsis Deo, et in terra pax hominibus bonae voluntatis. Laudamus te, benedicimus te, adoramus te, glorificamus te. Gratias agimus tibi propter magnam gloriam tuam, Domine Deus, Rex caelestis, Deus Pater omnipotens. Domine Fili unigenite, Iesu Christe; Domine Deus, Agnus Dei, Filius Patris, qui tollis peccata mundi, miserere nobis; qui tollis peccata mundi, suscipe deprecationem nostram; qui sedes ad dexteram Patris, miserere nobis. Quoniam tu solus Sanctus, tu solus Dominus, tu solus Altissimus, Iesu Christe, cum Sancto Spiritu, in gloria Dei Patris. Amen.",
    });
  } else {
    catechumensElements.push({
      id: "tlm-gloria-omitted",
      speaker: "rubric",
      title: "Gloria Omitted Today",
      text: isPenitentialSeason1962(day)
        ? "In accordance with the rubrics of the 1962 Missal, the Gloria in excelsis is omitted during Advent, Septuagesima, Lent, and Passiontide (except on Class I/II Feasts)."
        : "On this ferial or votive observance, the Mass proceeds directly from the Kyrie to the Collect.",
    });
  }

  catechumensElements.push(
    {
      id: "tlm-collect",
      speaker: "celebrant",
      posture: "stand",
      postureLabel: "Stand (Sung Mass) / Kneel (Low Mass)",
      title: "Dominus Vobiscum & Collect",
      text: "P: The Lord be with you.\nS: And with thy spirit.\nP: Let us pray. [The Priest prays the Collect(s) of the day.] ... world without end.\nS: Amen.",
      parallelText:
        "S: Dominus vobiscum. M: Et cum spiritu tuo.\nS: Oremus... Per omnia saecula saeculorum. M: Amen.",
    },
    {
      id: "tlm-epistle",
      speaker: "celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: "The Epistle",
      text: "The Priest (or Subdeacon at Solemn Mass) reads the Lesson or Epistle. At the conclusion, the Server replies: Thanks be to God.",
      parallelText: "Lectio Epistolae... — Deo gratias.",
      citationKey: "first_reading",
    },
    {
      id: "tlm-gradual",
      speaker: "celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: useTract
        ? "Gradual & Tract (Septuagesima–Holy Saturday)"
        : "Gradual, Alleluia & Sequence",
      text: useTract
        ? "From Septuagesima through Holy Saturday, the Alleluia is replaced by the penitential Tract following the Gradual."
        : "The Gradual and Alleluia (or Double Alleluia in Eastertide, and Sequence on major feasts such as Easter, Pentecost, Corpus Christi, and Our Lady of Sorrows) are read or chanted.",
      parallelText: useTract
        ? "Graduale et Tractus."
        : "Graduale et Alleluia (Sequentia in festis propriis).",
      citationKey: "psalm",
    },
    {
      id: "tlm-gospel",
      speaker: "celebrant",
      posture: "sign_of_cross",
      postureLabel: "Stand & sign forehead, lips, and heart",
      title: "Munda Cor Meum & The Holy Gospel",
      text: "Bowing at the center, the Priest prays silently: 'Cleanse my heart and my lips, O almighty God...' Then at the Gospel side:\nP: The Lord be with you. S: And with thy spirit.\nP: The continuation of the holy Gospel according to N.\nS: Glory be to Thee, O Lord.\n[At the end:] S: Praise be to Thee, O Christ.",
      parallelText:
        "Munda cor meum ac labia mea, omnipotens Deus...\nS: Dominus vobiscum. M: Et cum spiritu tuo.\nS: Sequentia sancti Evangelii secundum N. M: Gloria tibi, Domine.\nM: Laus tibi, Christe.",
      citationKey: "gospel",
    },
  );

  if (includeCredo) {
    catechumensElements.push({
      id: "tlm-credo",
      speaker: "celebrant",
      speakerLabel: "Priest & Choir / People",
      posture: "stand",
      postureLabel: "Stand (genuflect at 'Et incarnatus est')",
      title: "Credo in Unum Deum (Nicene Creed)",
      text: "I believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible. And in one Lord Jesus Christ, the only-begotten Son of God, born of the Father before all ages. God of God, Light of Light, true God of true God; begotten, not made, consubstantial with the Father; by whom all things were made. Who for us men, and for our salvation, came down from heaven. [GENUFLECT:] And was incarnate by the Holy Ghost of the Virgin Mary: AND WAS MADE MAN. He was crucified also for us, suffered under Pontius Pilate, and was buried. And the third day He rose again according to the Scriptures; and ascended into heaven. He sitteth at the right hand of the Father; and He shall come again with glory to judge both the living and the dead; of whose kingdom there shall be no end. And in the Holy Ghost, the Lord and Giver of life, who proceedeth from the Father and the Son; who together with the Father and the Son is adored and glorified; who spoke by the prophets. And one, holy, Catholic, and Apostolic Church. I confess one Baptism for the remission of sins. And I look for the resurrection of the dead, and the life of the world to come. Amen.",
      parallelText:
        "Credo in unum Deum, Patrem omnipotentem, factorem caeli et terrae, visibilium omnium et invisibilium. Et in unum Dominum Iesum Christum, Filium Dei unigenitum... [GENUFLECTITUR:] Et incarnatus est de Spiritu Sancto ex Maria Virgine: ET HOMO FACTUS EST. Crucifixus etiam pro nobis: sub Pontio Pilato passus, et sepultus est... Et exspecto resurrectionem mortuorum. Et vitam venturi saeculi. Amen.",
    });
  }

  const offertoryElements: LiturgyElement[] = [
    {
      id: "tlm-suscipe",
      speaker: "silent_celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: "Offertory & Offering of the Host (Suscipe, Sancte Pater)",
      text: "Receive, O holy Father, almighty and eternal God, this spotless host, which I, Thine unworthy servant, offer unto Thee, my living and true God, for mine own countless sins, offenses, and negligences, and for all here present, as also for all faithful Christians, both living and dead: that it may be of avail for salvation both to me and to them unto life everlasting. Amen.",
      parallelText:
        "Suscipe, sancte Pater, omnipotens aeterne Deus, hanc immaculatam hostiam, quam ego indignus famulus tuus offero tibi Deo meo vivo et vero, pro innumerabilibus peccatis, et offensionibus, et neglegentiis meis, et pro omnibus circumstantibus, sed et pro omnibus fidelibus christianis vivis atque defunctis: ut mihi, et illis proficiat ad salutem in vitam aeternam. Amen.",
    },
    {
      id: "tlm-offerimus",
      speaker: "silent_celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: "Offering of the Chalice (Offerimus tibi)",
      text: "After mingling water with wine ('O God, who in creating human nature didst wonderfully dignify it...'), the Priest offers the chalice: We offer unto Thee, O Lord, the chalice of salvation, beseeching Thy clemency that it may ascend in the sight of Thy divine Majesty with a sweet savor for our salvation and for that of the whole world. Amen.",
      parallelText:
        "Offerimus tibi, Domine, calicem salutaris, tuam deprecantes clementiam: ut in conspectu divinae maiestatis tuae, pro nostra et totius mundi salute, cum odore suavitatis ascendat. Amen.",
    },
    {
      id: "tlm-lavabo",
      speaker: "silent_celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: "Lavabo (Psalm 25:6–12)",
      text: isPassiontide
        ? "I will wash my hands among the innocent, and will compass Thine altar, O Lord... (During Passiontide, the Gloria Patri is omitted at the Lavabo.)"
        : "I will wash my hands among the innocent, and will compass Thine altar, O Lord: that I may hear the voice of Thy praise, and tell of all Thy wondrous works... Glory be to the Father, and to the Son, and to the Holy Ghost.",
      parallelText:
        "Lavabo inter innocentes manus meas: et circumdabo altare tuum, Domine...",
    },
    {
      id: "tlm-orate-fratres",
      speaker: "celebrant",
      speakerLabel: "Priest & Server",
      posture: "kneel",
      postureLabel: "Stand (Sung Mass) / Kneel (Low Mass)",
      title: "Orate, Fratres & Secret",
      text: "P: Pray, brethren, that my sacrifice and yours may be acceptable to God the Father almighty.\nS: May the Lord receive the sacrifice from thy hands, to the praise and glory of His name, to our benefit, and to that of all His holy Church.\nP: Amen. [The Priest then prays the Proper Secret silently, concluding aloud:] World without end.\nS: Amen.",
      parallelText:
        "S: Orate, fratres: ut meum ac vestrum sacrificium acceptabile fiat apud Deum Patrem omnipotentem.\nM: Suscipiat Dominus sacrificium de manibus tuis ad laudem et gloriam nominis sui, ad utilitatem quoque nostram, totiusque Ecclesiae suae sanctae.\nS: Amen. [Secreta submissa voce] ... Per omnia saecula saeculorum. M: Amen.",
    },
  ];

  const canonElements: LiturgyElement[] = [
    {
      id: "tlm-preface",
      speaker: "celebrant",
      speakerLabel: "Priest & Server",
      posture: "stand",
      postureLabel: "Stand (Sung Mass) / Kneel (Low Mass)",
      title: "Preface Dialogue",
      text: "P: The Lord be with you. S: And with thy spirit.\nP: Lift up your hearts. S: We have lifted them up to the Lord.\nP: Let us give thanks to the Lord our God. S: It is meet and just.",
      parallelText:
        "S: Dominus vobiscum. M: Et cum spiritu tuo.\nS: Sursum corda. M: Habemus ad Dominum.\nS: Gratias agamus Domino Deo nostro. M: Dignum et iustum est.",
    },
    {
      id: "tlm-sanctus",
      speaker: "celebrant",
      speakerLabel: "Priest / Choir",
      posture: "kneel",
      postureLabel: "Kneel at the bell",
      title: "Sanctus & Benedictus",
      text: "Holy, Holy, Holy, Lord God of Sabaoth. Heaven and earth are full of Thy glory. Hosanna in the highest. Blessed is He that cometh in the name of the Lord. Hosanna in the highest.",
      parallelText:
        "Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua. Hosanna in excelsis. Benedictus qui venit in nomine Domini. Hosanna in excelsis.",
    },
    {
      id: "tlm-canon-rubric",
      speaker: "rubric",
      posture: "kneel",
      postureLabel: "Kneel in reverent silence",
      title: "The Roman Canon (Prayed Silently — Submissa Voce)",
      text: "From 'Te igitur' through the Minor Elevation, the Priest prays the ancient Roman Canon silently (submissa voce). The sacred silence invites the faithful into contemplative union with Christ the High Priest entering the Holy of Holies.",
      explanationNote:
        "The Roman Canon (Eucharistic Prayer I) has been prayed in substantially this form since the fourth century and unites the Church on earth with the angels and saints in Calvary's one Sacrifice (CCC 1366–1370).",
    },
    {
      id: "tlm-te-igitur",
      speaker: "silent_celebrant",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Te Igitur, Memento of the Living & Communicantes",
      text: "We therefore humbly pray and beseech Thee, most merciful Father, through Jesus Christ Thy Son, our Lord, that Thou wouldst vouchsafe to accept and bless these gifts... which we offer unto Thee in the first place for Thy holy Catholic Church, together with Thy servant our Pope N., and our Bishop N. Remember, O Lord, Thy servants and handmaids... In communion with the memory of the glorious ever Virgin Mary, the Apostles, and Martyrs...",
      parallelText:
        "Te igitur, clementissime Pater, per Iesum Christum Filium tuum Dominum nostrum, supplices rogamus ac petimus... Memento, Domine, famulorum famularumque tuarum... Communicantes, et memoriam venerantes...",
    },
    {
      id: "tlm-consecration",
      speaker: "silent_celebrant",
      posture: "kneel",
      postureLabel: "Kneel in adoration (bow at Elevation)",
      title: "The Consecration & Elevation",
      text: "Hanc igitur & Quam oblationem: At the warning bell, the Priest spreads his hands over the oblations. Bending low, he whispers the Words of Consecration over the Host ('Hoc est enim Corpus meum'), genuflects in adoration, and elevates the Sacred Host as the bell rings. Next he consecrates the Chalice—containing within the ancient formula the words 'Mysterium Fidei' ('The Mystery of Faith')—genuflects, and elevates the Chalice of the Precious Blood.",
      parallelText:
        "HOC EST ENIM CORPUS MEUM.\nHIC EST ENIM CALIX SANGUINIS MEI, NOVI ET AETERNI TESTAMENTI: MYSTERIUM FIDEI: QUI PRO VOBIS ET PRO MULTIS EFFUNDETUR IN REMISSIONEM PECCATORUM.",
      explanationNote:
        "In the 1962 Missal, 'Mysterium Fidei' is spoken silently by the Priest within the words of Consecration of the Chalice. Gaze upon the elevated Host and Chalice with faith and whisper silently: 'My Lord and my God!' (CCC 1374).",
    },
    {
      id: "tlm-after-consecration",
      speaker: "silent_celebrant",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Unde et Memores, Memento of the Dead & Minor Elevation",
      text: "The Priest offers the spotless Victim (Unde et memores, Supra quae, Supplices te rogamus), remembers the faithful departed (Memento etiam), strikes his breast aloud at 'Nobis quoque peccatoribus' ('To us sinners also'), and elevates the Host and Chalice together at the Minor Elevation: Through Him, and with Him, and in Him, is unto Thee, God the Father almighty, in the unity of the Holy Ghost, all honor and glory. [Aloud:] World without end.\nS: Amen.",
      parallelText:
        "Unde et memores... Memento etiam, Domine, famulorum famularumque tuarum... Nobis quoque peccatoribus... Per ipsum, et cum ipso, et in ipso... Per omnia saecula saeculorum. M: Amen.",
    },
  ];

  const communionElements: LiturgyElement[] = [
    {
      id: "tlm-pater-noster",
      speaker: "celebrant",
      speakerLabel: "Priest & Server",
      posture: "kneel",
      postureLabel: "Kneel (Stand at Sung Mass)",
      title: "Pater Noster (The Lord's Prayer)",
      text: "P: Let us pray. Taught by Thy saving precepts, and guided by Thy divine institution, we make bold to say: Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive them that trespass against us; and lead us not into temptation.\nS: But deliver us from evil.\nP: Amen (silently).",
      parallelText:
        "S: Oremus: Praeceptis salutaribus moniti, et divina institutione formati, audemus dicere: Pater noster, qui es in caelis: sanctificetur nomen tuum: adveniat regnum tuum: fiat voluntas tua, sicut in caelo, et in terra. Panem nostrum cotidianum da nobis hodie: et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris. Et ne nos inducas in tentationem.\nM: Sed libera nos a malo. S: Amen.",
    },
    {
      id: "tlm-fraction-agnus",
      speaker: "celebrant",
      speakerLabel: "Priest / Choir",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Fraction & Agnus Dei",
      text: "After the silent Libera nos, the Priest breaks the Host and drops a particle into the Chalice ('May the peace of the Lord be always with you' — 'And with thy spirit'). Striking his breast three times, he prays:\nLamb of God, who takest away the sins of the world, have mercy on us. (2×)\nLamb of God, who takest away the sins of the world, grant us peace.",
      parallelText:
        "Pax Domini sit semper vobiscum. M: Et cum spiritu tuo.\nAgnus Dei, qui tollis peccata mundi: miserere nobis (2×) / dona nobis pacem.",
    },
    {
      id: "tlm-domine-non-sum-dignus",
      speaker: "celebrant",
      speakerLabel: "Priest & Faithful",
      posture: "kneel",
      postureLabel: "Kneel (strike breast 3×)",
      title: "Ecce Agnus Dei & Domine, Non Sum Dignus (3×)",
      text: "After receiving the Sacred Host and Precious Blood, the Priest turns holding the Host:\nP: Behold the Lamb of God, behold Him who taketh away the sins of the world.\nAll (3×): Lord, I am not worthy that Thou shouldst enter under my roof; say but the word, and my soul shall be healed.",
      parallelText:
        "S: Ecce Agnus Dei, ecce qui tollit peccata mundi.\nDomine, non sum dignus, ut intres sub tectum meum: sed tantum dic verbo, et sanabitur anima mea. (3×)",
    },
    {
      id: "tlm-communion-reception",
      speaker: "rubric",
      posture: "kneel",
      postureLabel: "Kneel at the Communion rail",
      title: "Holy Communion & Postcommunion",
      text: "The faithful in a state of grace kneel at the altar rail to receive Holy Communion on the tongue. The Priest says: 'May the Body of our Lord Jesus Christ preserve thy soul unto life everlasting. Amen.' (The communicant does not say Amen.) After the ablutions, the Priest reads the Communion Antiphon and Postcommunion Prayer.",
      parallelText:
        "Corpus Domini nostri Iesu Christi custodiat animam tuam in vitam aeternam. Amen.",
      explanationNote:
        "Remember the canonical requirement of the state of grace (CCC 1385; CIC Can. 916) and the Eucharistic fast (minimum 1 hour under CIC 1983 Can. 919; traditionally 3 hours or from midnight as voluntary devotion).",
    },
  ];

  const dismissalElements: LiturgyElement[] = [
    {
      id: "tlm-ite-missa-est",
      speaker: "celebrant",
      speakerLabel: "Priest & Server",
      posture: "kneel",
      postureLabel: "Kneel (Stand at Sung Mass)",
      title: includeGloria ? "Ite, Missa Est" : "Ite, Missa Est / Benedicamus Domino",
      text: includeGloria
        ? "P: The Lord be with you. S: And with thy spirit.\nP: Go, the Mass is ended. S: Thanks be to God."
        : "P: The Lord be with you. S: And with thy spirit.\nP: Go, the Mass is ended (or 'Let us bless the Lord' when Benedicamus Domino is prescribed). S: Thanks be to God.",
      parallelText: day.isEastertide
        ? "Ite, missa est, alleluia, alleluia. — Deo gratias, alleluia, alleluia."
        : includeGloria
          ? "Ite, missa est. — Deo gratias."
          : "Ite, missa est / Benedicamus Domino. — Deo gratias.",
    },
    {
      id: "tlm-blessing",
      speaker: "celebrant",
      posture: "sign_of_cross",
      postureLabel: "Kneel & make the Sign of the Cross",
      title: "Placeat Tibi & Final Blessing",
      text: "After praying 'May the homage of my service be pleasing to Thee, O Holy Trinity,' the Priest turns and blesses the people:\nP: May almighty God bless you, the Father, and the Son, and the Holy Ghost.\nS: Amen.",
      parallelText:
        "Benedicat vos omnipotens Deus, Pater, et Filius, et Spiritus Sanctus. — Amen.",
    },
    {
      id: "tlm-last-gospel",
      speaker: "celebrant",
      posture: "stand",
      postureLabel: "Stand (genuflect at 'And the Word was made flesh')",
      title: "The Last Gospel (John 1:1–14)",
      text: "P: The Lord be with you. S: And with thy spirit.\nP: The beginning of the holy Gospel according to Saint John. S: Glory be to Thee, O Lord.\nIn the beginning was the Word, and the Word was with God, and the Word was God. The same was in the beginning with God. All things were made by Him: and without Him was made nothing that was made. In Him was life, and the life was the light of men: and the light shineth in darkness, and the darkness did not comprehend it. There was a man sent from God, whose name was John. This man came for a witness, to give testimony of the light, that all men might believe through him. He was not the light, but was to give testimony of the light. That was the true light, which enlighteneth every man that cometh into this world. He was in the world, and the world was made by Him, and the world knew Him not. He came unto His own, and His own received Him not. But as many as received Him, He gave them power to be made the sons of God, to them that believe in His name: who are born, not of blood, nor of the will of the flesh, nor of the will of man, but of God. [GENUFLECT:] AND THE WORD WAS MADE FLESH, and dwelt among us (and we saw His glory, the glory as it were of the only-begotten of the Father), full of grace and truth.\nS: Thanks be to God.",
      parallelText:
        "Initium sancti Evangelii secundum Ioannem. — Gloria tibi, Domine.\nIn principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum... [GENUFLECTITUR:] ET VERBUM CARO FACTUM EST, et habitavit in nobis: et vidimus gloriam eius, gloriam quasi Unigeniti a Patre, plenum gratiae et veritatis.\nM: Deo gratias.",
    },
  ];

  const sections: LiturgySection[] = [
    {
      id: "tlm-foot-of-altar",
      shortTitle: "Altar Foot",
      title: "Prayers at the Foot of the Altar",
      subtitle: "Introibo, Psalm 42, and the Double Confiteor",
      elements: footOfAltarElements,
    },
    {
      id: "tlm-catechumens",
      shortTitle: "Word",
      title: "Mass of the Catechumens",
      subtitle: "Introit, Kyrie, Gloria, Readings, and Credo",
      elements: catechumensElements,
    },
    {
      id: "tlm-offertory",
      shortTitle: "Offertory",
      title: "The Offertory",
      subtitle: "Suscipe, Lavabo, Orate fratres, and Secret",
      elements: offertoryElements,
    },
    {
      id: "tlm-canon",
      shortTitle: "Canon",
      title: "Preface, Sanctus & The Roman Canon",
      subtitle: "The silent Eucharistic Sacrifice (Submissa Voce)",
      elements: canonElements,
    },
    {
      id: "tlm-communion",
      shortTitle: "Communion",
      title: "Communion Rite",
      subtitle: "Pater Noster, Agnus Dei, and Holy Communion",
      elements: communionElements,
    },
    {
      id: "tlm-dismissal",
      shortTitle: "Last Gospel",
      title: "Dismissal, Blessing & Last Gospel",
      subtitle: "Ite, missa est and John 1:1–14",
      elements: dismissalElements,
    },
  ];

  if (showLeonine) {
    sections.push({
      id: "tlm-leonine",
      shortTitle: "Leonine",
      title: "Leonine Prayers after Low Mass",
      subtitle: "Prescribed by Pope Leo XIII & Pope St. Pius X for the conversion of sinners and liberty of the Church",
      elements: [
        {
          id: "tlm-leonine-ave",
          speaker: "people",
          posture: "kneel",
          postureLabel: "Kneel",
          title: "Three Hail Marys",
          text: "Hail Mary, full of grace, the Lord is with thee; blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen. (Recited three times.)",
          parallelText:
            "Ave Maria, gratia plena, Dominus tecum; benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen. (3×)",
        },
        {
          id: "tlm-leonine-salve",
          speaker: "people",
          posture: "kneel",
          postureLabel: "Kneel",
          title: "Salve Regina (Hail, Holy Queen)",
          text: "Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\nP: Pray for us, O holy Mother of God.\nR: That we may be made worthy of the promises of Christ.\nP: Let us pray. O God, our refuge and our strength, look down with favor upon Thy people who cry to Thee; and through the intercession of the glorious and immaculate Virgin Mary, Mother of God, of blessed Joseph her Spouse, of Thy blessed Apostles Peter and Paul, and of all the Saints, mercifully and graciously hear the prayers which we pour forth for the conversion of sinners, and for the liberty and exaltation of our holy Mother the Church. Through the same Christ our Lord. R: Amen.",
          parallelText:
            "Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve... Ora pro nobis, sancta Dei Genetrix. — Ut digni efficiamur promissionibus Christi.\nOremus. Deus, refugium nostrum et virtus...",
        },
        {
          id: "tlm-leonine-st-michael",
          speaker: "people",
          posture: "kneel",
          postureLabel: "Kneel",
          title: "Prayer to St. Michael the Archangel",
          text: "Saint Michael the Archangel, defend us in battle; be our protection against the wickedness and snares of the devil. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, thrust into hell Satan and all the evil spirits who prowl about the world seeking the ruin of souls. Amen.",
          parallelText:
            "Sancte Michael Archangele, defende nos in proelio; contra nequitiam et insidias diaboli esto praesidium. Imperet illi Deus, supplices deprecamur: tuque, Princeps militiae caelestis, Satanam aliosque spiritus malignos, qui ad perditionem animarum pervagantur in mundo, divina virtute in infernum detrude. Amen.",
        },
        {
          id: "tlm-leonine-sacred-heart",
          speaker: "people",
          posture: "kneel",
          postureLabel: "Kneel",
          title: "Three Invocations to the Most Sacred Heart of Jesus",
          text: "P: Most Sacred Heart of Jesus,\nR: Have mercy on us. (Three times.)",
          parallelText: "Cor Iesu sacratissimum, — Miserere nobis. (3×)",
        },
      ],
    });
  }

  return {
    id: `roman-1962-${day.dateKey}`,
    riteId: "roman_1962",
    title: "Ordo Missae (1962 Traditional Latin Mass)",
    subtitle: `${day.title} · Missale Romanum 1962`,
    parallelLanguageLabel: "Latin (Missale Romanum 1962)",
    sourceAttribution:
      "Missale Romanum (1962) Latin & Pre-1931 Public Domain English Translations (Fr. Lasance / Fortescue)",
    copyrightNote:
      "The Latin Ordinary of the 1962 Missale Romanum and the pre-1931 English translations displayed here are in the Public Domain. Proper chants and readings for the day are available in the Readings tab or your hand missal.",
    sections,
  };
}
