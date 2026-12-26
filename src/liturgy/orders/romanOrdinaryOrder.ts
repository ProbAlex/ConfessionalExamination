import type {
  LiturgicalDayInfo,
  LiturgyElement,
  LiturgyOrder,
  LiturgySection,
} from "../types";

export interface LiturgyOrderOptions {
  showLeoninePrayers1962?: boolean;
}

function isGoodFriday(day: LiturgicalDayInfo): boolean {
  return (
    /good_friday|good-friday|lords_passion|passion_of_the_lord/i.test(
      day.lectionaryKey,
    ) ||
    (day.seasonId === "triduum" &&
      /good friday|passion of the lord/i.test(day.title))
  );
}

function isEasterVigil(day: LiturgicalDayInfo): boolean {
  return (
    /easter_vigil|easter-vigil|holy_saturday|holy-saturday/i.test(
      day.lectionaryKey,
    ) ||
    /easter vigil/i.test(day.title) ||
    (day.seasonId === "triduum" && /holy saturday/i.test(day.title))
  );
}

function shouldIncludeGloria(day: LiturgicalDayInfo): boolean {
  if (day.seasonId === "triduum") {
    return /holy thursday|lord's supper|easter vigil/i.test(day.title);
  }
  if (day.isSunday && (day.seasonId === "advent" || day.seasonId === "lent")) {
    return false;
  }
  if (day.rank === "solemnity" || day.rank === "feast") {
    return true;
  }
  if (day.isSunday) {
    return true;
  }
  return false;
}

function isLentenAlleluiaOmitted(day: LiturgicalDayInfo): boolean {
  return (
    day.seasonId === "lent" ||
    day.isPassiontide === true ||
    isGoodFriday(day)
  );
}

const COPYRIGHT_NOTE =
  "The official English translation of the Roman Missal (Third Edition, ICEL 2011) is protected by copyright. This Pew Mode provides structural liturgical rubrics, posture cues, ancient Latin ordinaries, Public Domain pre-1931 English renderings, and Catechism notes. Please follow your parish missalette or pew card for the official vernacular responses.";

function buildGoodFridayOrder(day: LiturgicalDayInfo): LiturgyOrder {
  const sections: LiturgySection[] = [
    {
      id: "gf-word",
      shortTitle: "Word",
      title: "Part I: Liturgy of the Word",
      subtitle: "Silent entrance, prostration, Scripture, and the Passion of the Lord",
      elements: [
        {
          id: "gf-rubric-no-mass",
          speaker: "rubric",
          posture: "kneel",
          postureLabel: "Kneel in silence",
          title: "No Eucharistic Consecration on Good Friday",
          text: "On Good Friday, the Church does not celebrate the Eucharistic Sacrifice. The Priest and ministers enter in complete silence, prostrate before the bare altar, and then pray the opening Collect without a greeting.",
          explanationNote:
            "By ancient tradition, the Church abstains from celebrating Mass on Good Friday and Holy Saturday to remain in contemplative vigil beside the Cross and Tomb of Christ (CCC 1168–1169).",
        },
        {
          id: "gf-first-reading",
          speaker: "lector",
          posture: "sit",
          postureLabel: "Sit",
          title: "First Reading (Fourth Suffering Servant Song)",
          text: "Isaiah 52:13–53:12 — Follow in the Readings tab or parish missal.",
          citationKey: "first_reading",
        },
        {
          id: "gf-psalm",
          speaker: "choir",
          speakerLabel: "Cantor & People",
          posture: "sit",
          postureLabel: "Sit",
          title: "Responsorial Psalm",
          text: "Psalm 31 — 'Father, into your hands I commend my spirit.'",
          citationKey: "psalm",
        },
        {
          id: "gf-second-reading",
          speaker: "lector",
          posture: "sit",
          postureLabel: "Sit",
          title: "Second Reading",
          text: "Hebrews 4:14–16; 5:7–9 — Christ, our merciful High Priest, learned obedience through suffering.",
          citationKey: "second_reading",
        },
        {
          id: "gf-acclamation",
          speaker: "choir",
          speakerLabel: "Cantor & People",
          posture: "stand",
          postureLabel: "Stand",
          title: "Gospel Acclamation (Lenten Verse)",
          text: "Praise to You, Lord Jesus Christ, King of endless glory. Christ became obedient for us even to death, death on a cross.",
          parallelText: "Christus factus est pro nobis oboediens usque ad mortem, mortem autem crucis.",
        },
        {
          id: "gf-passion",
          speaker: "celebrant",
          speakerLabel: "Proclamation of the Passion",
          posture: "stand",
          postureLabel: "Stand (kneel at the death of Jesus)",
          title: "The Passion of Our Lord Jesus Christ according to John",
          text: "John 18:1–19:42 — All kneel in silent reverence when the death of our Lord on the Cross is proclaimed. A brief homily follows.",
          citationKey: "gospel",
        },
      ],
    },
    {
      id: "gf-intercessions",
      shortTitle: "Intercessions",
      title: "The Solemn Intercessions",
      subtitle: "Ten universal prayers for the Church and the whole world",
      elements: [
        {
          id: "gf-solemn-prayers",
          speaker: "celebrant",
          posture: "stand",
          postureLabel: "Stand / Kneel as invited",
          title: "Ten Universal Intentions",
          text: "The Deacon or reader announces each intention, the assembly kneels for silent prayer (if customary), and the Priest sings the concluding Collect: (1) Holy Church, (2) the Pope, (3) all orders and degrees of the faithful, (4) Catechumens, (5) Unity of Christians, (6) the Jewish people, (7) those who do not believe in Christ, (8) those who do not believe in God, (9) those in public office, and (10) those in tribulation.",
          explanationNote:
            "At the hour of Christ's saving Passion, the Church intercedes for every human soul, uniting her voice to the Mediator who stretches out His arms for the salvation of the world (CCC 2635).",
        },
      ],
    },
    {
      id: "gf-adoration",
      shortTitle: "Adoration",
      title: "Part II: Adoration of the Holy Cross",
      subtitle: "Behold the wood of the Cross, on which hung the salvation of the world",
      elements: [
        {
          id: "gf-behold-wood",
          speaker: "celebrant",
          posture: "stand",
          postureLabel: "Stand",
          title: "Showing of the Holy Cross (Three Times)",
          text: "The Cross is unveiled or carried in procession while the invitation is chanted three times: 'Behold the wood of the Cross, on which hung the salvation of the world.'",
          parallelText: "Ecce lignum Crucis, in quo salus mundi pependit.",
        },
        {
          id: "gf-come-adore",
          speaker: "people",
          posture: "kneel",
          postureLabel: "Kneel briefly in adoration",
          title: "Response of the Assembly",
          text: "Come, let us adore.",
          parallelText: "Venite, adoremus.",
        },
        {
          id: "gf-veneration",
          speaker: "rubric",
          posture: "genuflect",
          postureLabel: "Genuflect or bow before the Cross",
          title: "Individual Veneration & Reproaches",
          text: "The faithful approach in procession to venerate the Holy Cross by genuflecting, bowing deeply, or kissing the Cross while the Reproaches (Improperia) and 'Crux Fidelis' are sung.",
          explanationNote:
            "A plenary indulgence may be gained on Good Friday by devoutly assisting at the Adoration of the Cross under the usual conditions (Enchiridion Indulgentiarum, Grant 13 §1).",
        },
      ],
    },
    {
      id: "gf-communion",
      shortTitle: "Communion",
      title: "Part III: Holy Communion",
      subtitle: "From the Hosts consecrated on Holy Thursday (No Consecration)",
      elements: [
        {
          id: "gf-bring-eucharist",
          speaker: "rubric",
          posture: "stand",
          postureLabel: "Stand",
          title: "Bringing of the Blessed Sacrament",
          text: "A cloth is spread on the altar and the Blessed Sacrament, reserved from the Holy Thursday Evening Mass of the Lord's Supper, is brought in silence. There is no Eucharistic Prayer or Consecration.",
        },
        {
          id: "gf-pater",
          speaker: "people",
          posture: "stand",
          postureLabel: "Stand",
          title: "The Lord's Prayer (Traditional PD)",
          text: "Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.",
          parallelText:
            "Pater noster, qui es in caelis: sanctificetur nomen tuum; adveniat regnum tuum; fiat voluntas tua, sicut in caelo, et in terra. Panem nostrum cotidianum da nobis hodie; et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris; et ne nos inducas in tentationem; sed libera nos a malo. Amen.",
        },
        {
          id: "gf-communion-rite",
          speaker: "celebrant",
          posture: "kneel",
          postureLabel: "Kneel / Stand per parish custom",
          title: "Invitation & Reception of Holy Communion",
          text: "The Priest elevates the Sacred Host consecrated on Holy Thursday. Follow your parish missal for the response of humility, then receive Holy Communion reverently if in a state of grace (CCC 1385; CIC Can. 916).",
          parallelText:
            "Ecce Agnus Dei, ecce qui tollit peccata mundi. — Domine, non sum dignus...",
        },
        {
          id: "gf-dismissal",
          speaker: "rubric",
          posture: "bow",
          postureLabel: "Bow for Prayer over the People",
          title: "Prayer over the People & Silent Departure",
          text: "After the Prayer after Communion, the Priest prays a solemn blessing over the bowed assembly. All depart in silence and strip the altar once more.",
        },
      ],
    },
  ];

  return {
    id: `roman-ordinary-good-friday-${day.dateKey}`,
    riteId: "roman_ordinary",
    title: "Celebration of the Passion of the Lord",
    subtitle: `${day.title} · Roman Rite (Ordinary Form)`,
    parallelLanguageLabel: "Latin (Missale Romanum)",
    sourceAttribution:
      "Structural Rubrics of the Roman Missal · Ancient Latin Texts & Public Domain Translations",
    copyrightNote: COPYRIGHT_NOTE,
    isSpecialDayOrder: true,
    sections,
  };
}

function buildEasterVigilOrder(day: LiturgicalDayInfo): LiturgyOrder {
  const sections: LiturgySection[] = [
    {
      id: "ev-light",
      shortTitle: "Light",
      title: "Part I: Service of Light (Lucernarium)",
      subtitle: "Blessing of the New Fire, Paschal Candle, and Exsultet",
      elements: [
        {
          id: "ev-holy-saturday-note",
          speaker: "rubric",
          posture: "stand",
          postureLabel: "Stand (outdoors or in darkened church)",
          title: "The Mother of All Vigils",
          text: "No Mass is celebrated during the daytime on Holy Saturday. After nightfall, the faithful gather around a blazing fire. The Priest blesses the new fire and marks the Paschal Candle with the Cross, Alpha and Omega, the current year, and five grains of incense representing the five wounds of Christ.",
          explanationNote:
            "St. Augustine called the Easter Vigil 'the mother of all holy vigils,' keeping watch for the Lord's Resurrection (CCC 1169).",
        },
        {
          id: "ev-lumen-christi",
          speaker: "deacon",
          speakerLabel: "Deacon / Priest & People",
          posture: "stand",
          postureLabel: "Stand holding lighted tapers",
          title: "Procession of the Paschal Candle (Three Times)",
          text: "As the Paschal Candle is carried through the dark church, the minister chants three times: 'The Light of Christ' — and the assembly answers: 'Thanks be to God.' The flame is passed from candle to candle until the church glows with light.",
          parallelText: "Lumen Christi. — Deo gratias.",
        },
        {
          id: "ev-exsultet",
          speaker: "deacon",
          speakerLabel: "Deacon / Cantor",
          posture: "stand",
          postureLabel: "Stand holding candles",
          title: "The Easter Proclamation (Exsultet)",
          text: "The solemn Paschal Praeconium is chanted, proclaiming this truly blessed night in which heaven and earth are reconciled through Christ's victory over sin and death.",
          parallelText: "Exsultet iam angelica turba caelorum...",
        },
      ],
    },
    {
      id: "ev-word",
      shortTitle: "Word",
      title: "Part II: Liturgy of the Word",
      subtitle: "Salvation history from Creation to the Empty Tomb",
      elements: [
        {
          id: "ev-ot-readings",
          speaker: "lector",
          posture: "sit",
          postureLabel: "Sit (candles extinguished)",
          title: "Old Testament Readings & Psalms",
          text: "Up to seven Old Testament readings (minimum three, always including Exodus 14 — the Crossing of the Red Sea) are proclaimed, each followed by a Responsorial Psalm and a Collect.",
          citationKey: "first_reading",
        },
        {
          id: "ev-gloria",
          speaker: "people",
          posture: "stand",
          postureLabel: "Stand",
          title: "Gloria in Excelsis & Ringing of the Bells",
          text: "The altar candles are lit, the organ sounds, church bells ring joyfully, and all sing the Gloria (traditional PD): Glory to God in the highest, and on earth peace to men of good will. We praise Thee, we bless Thee, we adore Thee, we glorify Thee...",
          parallelText:
            "Gloria in excelsis Deo et in terra pax hominibus bonae voluntatis...",
        },
        {
          id: "ev-epistle",
          speaker: "lector",
          posture: "sit",
          postureLabel: "Sit",
          title: "Epistle (Romans 6:3–11)",
          text: "St. Paul proclaims that all baptized into Christ Jesus were baptized into His death, so that we too might walk in newness of life.",
          citationKey: "second_reading",
        },
        {
          id: "ev-alleluia",
          speaker: "choir",
          speakerLabel: "Priest / Cantor & People",
          posture: "stand",
          postureLabel: "Stand",
          title: "Solemn Easter Alleluia & Psalm 118",
          text: "For the first time since before Lent, the Priest intones the Solemn Alleluia three times on rising pitches, answered by all, followed by Psalm 118.",
          parallelText: "Alleluia, alleluia, alleluia!",
          citationKey: "psalm",
        },
        {
          id: "ev-gospel",
          speaker: "deacon",
          speakerLabel: "Deacon / Priest",
          posture: "stand",
          postureLabel: "Stand",
          title: "The Resurrection Gospel",
          text: "Proclamation of the Resurrection Gospel (Year A: Matthew 28:1–10; Year B: Mark 16:1–7; Year C: Luke 24:1–12), followed by the Homily.",
          citationKey: "gospel",
        },
      ],
    },
    {
      id: "ev-baptismal",
      shortTitle: "Baptism",
      title: "Part III: Baptismal Liturgy",
      subtitle: "Litany of the Saints, Blessing of Water, Sacraments of Initiation & Renewal",
      elements: [
        {
          id: "ev-litany-saints",
          speaker: "choir",
          speakerLabel: "Cantors & People",
          posture: "stand",
          postureLabel: "Stand",
          title: "Litany of the Saints & Blessing of Baptismal Water",
          text: "The assembly invokes the Saints in heaven. The Priest blesses the baptismal font, lowering the Paschal Candle into the water, and administers Baptism (and Confirmation) to the Elect.",
        },
        {
          id: "ev-renewal",
          speaker: "people",
          posture: "stand",
          postureLabel: "Stand holding lighted candles",
          title: "Renewal of Baptismal Promises & Sprinkling",
          text: "All relight their candles, renounce Satan and all his empty promises, profess the Baptismal Creed, and are sprinkled with the newly blessed Easter water.",
          explanationNote:
            "Renewing baptismal vows during the Easter Vigil is enriched with a plenary indulgence under the usual conditions (Enchiridion Indulgentiarum, Grant 28 §1).",
        },
      ],
    },
    {
      id: "ev-eucharist",
      shortTitle: "Eucharist",
      title: "Part IV: Liturgy of the Eucharist",
      subtitle: "First Eucharistic Sacrifice of the Risen Lord",
      elements: [
        {
          id: "ev-offertory-canon",
          speaker: "celebrant",
          posture: "kneel",
          postureLabel: "Stand for Preface; Kneel for Eucharistic Prayer",
          title: "Offertory, Sanctus & Eucharistic Prayer",
          text: "The gifts are prepared, the Easter Preface and Sanctus are sung, and the assembly kneels as Christ becomes truly, really, and substantially present in the Consecration (CCC 1374).",
          parallelText:
            "Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua. Hosanna in excelsis.",
        },
        {
          id: "ev-communion",
          speaker: "people",
          posture: "stand",
          postureLabel: "Stand for Our Father; Kneel/Stand for Communion",
          title: "Lord's Prayer, Agnus Dei & First Easter Communion",
          text: "After the Lord's Prayer, Sign of Peace, and Agnus Dei, the newly initiated receive their First Holy Communion, followed by all the faithful in a state of grace.",
          parallelText: "Agnus Dei, qui tollis peccata mundi: miserere nobis / dona nobis pacem.",
        },
        {
          id: "ev-dismissal",
          speaker: "deacon",
          speakerLabel: "Deacon / Priest & People",
          posture: "stand",
          postureLabel: "Stand",
          title: "Solemn Easter Blessing & Double Alleluia Dismissal",
          text: "The Priest imparts the Solemn Easter Blessing. The Deacon dismisses the assembly with the double Easter Alleluia; all reply with joyful thanksgiving.",
          parallelText: "Ite, missa est, alleluia, alleluia. — Deo gratias, alleluia, alleluia.",
        },
      ],
    },
  ];

  return {
    id: `roman-ordinary-easter-vigil-${day.dateKey}`,
    riteId: "roman_ordinary",
    title: "The Easter Vigil in the Holy Night",
    subtitle: `${day.title} · Roman Rite (Ordinary Form)`,
    parallelLanguageLabel: "Latin (Missale Romanum)",
    sourceAttribution:
      "Structural Rubrics of the Roman Missal · Ancient Latin Texts & Public Domain Translations",
    copyrightNote: COPYRIGHT_NOTE,
    isSpecialDayOrder: true,
    sections,
  };
}

export function buildRomanOrdinaryOrder(
  day: LiturgicalDayInfo,
  _options?: LiturgyOrderOptions,
): LiturgyOrder {
  if (isGoodFriday(day)) {
    return buildGoodFridayOrder(day);
  }
  if (isEasterVigil(day)) {
    return buildEasterVigilOrder(day);
  }

  const includeGloria = shouldIncludeGloria(day);
  const omitAlleluia = isLentenAlleluiaOmitted(day);
  const hasSecondReading =
    day.isSunday || day.rank === "solemnity" || day.rank === "feast";
  const includeCreed = day.isSunday || day.rank === "solemnity";

  const introElements: LiturgyElement[] = [
    {
      id: "ro-entrance",
      speaker: "celebrant",
      posture: "stand",
      postureLabel: "Stand",
      title: "Entrance & Sign of the Cross",
      text: "As the Entrance Chant concludes, all make the Sign of the Cross: In the name of the Father, and of the Son, and of the Holy Spirit. Amen.",
      parallelText: "In nomine Patris, et Filii, et Spiritus Sancti. Amen.",
      explanationNote:
        "We begin the Sacred Liturgy marked with the Sign of the Cross, recalling our Baptism into the Triune God (CCC 1235, 2157).",
    },
    {
      id: "ro-greeting",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Liturgical Greeting",
      text: "The Priest greets the assembly in the grace of the Trinity; follow your parish missal for the official vernacular response.",
      parallelText: "Dominus vobiscum. — Et cum spiritu tuo.",
    },
    {
      id: "ro-penitential",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand (strike breast at fault)",
      title: "Penitential Act (Confiteor or Tropes)",
      text: "After a brief pause to acknowledge our sins, the assembly prays the Penitential Act (Confiteor, or three invocations of Christ's mercy) from the parish missal. On Sundays, the Blessing and Sprinkling of Water may replace it.",
      parallelText:
        "Confiteor Deo omnipotenti et vobis, fratres, quia peccavi nimis cogitatione, verbo, opere et omissione: mea culpa, mea culpa, mea maxima culpa...",
      explanationNote:
        "The Penitential Act cleanses venial sins and disposes our hearts for the Eucharist, though it lacks the efficacy of the Sacrament of Penance for mortal sin (CCC 1385, 1458).",
    },
    {
      id: "ro-kyrie",
      speaker: "celebrant",
      speakerLabel: "Priest / Cantor & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Kyrie (Lord, Have Mercy)",
      text: "Lord, have mercy. — Christ, have mercy. — Lord, have mercy. (Omitted if already included in the third form of the Penitential Act.)",
      parallelText: "Kyrie, eleison. — Christe, eleison. — Kyrie, eleison.",
    },
  ];

  if (includeGloria) {
    introElements.push({
      id: "ro-gloria",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand (bow at the name of Jesus)",
      title: "Gloria in Excelsis (Traditional PD)",
      text: "Glory to God in the highest, and on earth peace to men of good will. We praise Thee, we bless Thee, we adore Thee, we glorify Thee, we give Thee thanks for Thy great glory, O Lord God, heavenly King, God the Father almighty. O Lord, the only-begotten Son, Jesus Christ; O Lord God, Lamb of God, Son of the Father, who takest away the sins of the world, have mercy on us; who takest away the sins of the world, receive our prayer; who sittest at the right hand of the Father, have mercy on us. For Thou alone art holy; Thou alone art Lord; Thou alone, O Jesus Christ, art most high, with the Holy Ghost, in the glory of God the Father. Amen.",
      parallelText:
        "Gloria in excelsis Deo et in terra pax hominibus bonae voluntatis. Laudamus te, benedicimus te, adoramus te, glorificamus te...",
      explanationNote:
        "An ancient angelic hymn (Luke 2:14) sung on Sundays outside Advent and Lent, and on Solemnities and Feasts. Follow your parish missal for the official ICEL English text.",
    });
  } else {
    introElements.push({
      id: "ro-gloria-omitted-rubric",
      speaker: "rubric",
      posture: "stand",
      postureLabel: "Stand",
      title: "Hymn of Praise Omitted Today",
      text:
        day.seasonId === "advent" || day.seasonId === "lent"
          ? "In keeping with the penitential and expectant character of this season, the hymn of praise is omitted today until the great feast arrives."
          : "On ordinary weekdays and memorials, the liturgy moves directly from the Kyrie to the Collect.",
    });
  }

  introElements.push({
    id: "ro-collect",
    speaker: "celebrant",
    posture: "stand",
    postureLabel: "Stand",
    title: "The Collect (Opening Prayer)",
    text: "The Priest invites all to 'Let us pray,' pauses for silent personal intentions, and gathers them into the Collect of the day. The assembly responds: Amen.",
    parallelText: "Oremus... Per omnia saecula saeculorum. — Amen.",
  });

  const wordElements: LiturgyElement[] = [
    {
      id: "ro-first-reading",
      speaker: "lector",
      posture: "sit",
      postureLabel: "Sit",
      title: "First Reading",
      text: "Listen attentively to the Word of God (open the Readings tab for today's full WEB-CE Scripture text). At the conclusion, respond: Thanks be to God.",
      parallelText: "Verbum Domini. — Deo gratias.",
      citationKey: "first_reading",
    },
    {
      id: "ro-psalm",
      speaker: "choir",
      speakerLabel: "Cantor & People",
      posture: "sit",
      postureLabel: "Sit",
      title: "Responsorial Psalm",
      text: "Meditate upon the First Reading by singing or reciting the Psalm refrain with the Cantor.",
      citationKey: "psalm",
    },
  ];

  if (hasSecondReading) {
    wordElements.push({
      id: "ro-second-reading",
      speaker: "lector",
      posture: "sit",
      postureLabel: "Sit",
      title: "Second Reading",
      text: "Proclaimed from the New Testament Epistles, Acts, or Revelation on Sundays, Solemnities, and Feasts. Respond: Thanks be to God.",
      parallelText: "Verbum Domini. — Deo gratias.",
      citationKey: "second_reading",
    });
  }

  wordElements.push(
    omitAlleluia
      ? {
          id: "ro-gospel-acclamation-lent",
          speaker: "choir",
          speakerLabel: "Cantor & People",
          posture: "stand",
          postureLabel: "Stand",
          title: "Gospel Acclamation (Lenten Verse)",
          text: "Praise to You, Lord Jesus Christ, King of endless glory (or another approved Lenten acclamation from the parish missal).",
          parallelText: "Laus tibi, Christe, Rex aeternae gloriae.",
          explanationNote:
            "Throughout the forty days of Lent, the Church fasts from the joyful word of Easter until the Resurrection Vigil.",
        }
      : {
          id: "ro-gospel-acclamation",
          speaker: "choir",
          speakerLabel: "Cantor & People",
          posture: "stand",
          postureLabel: "Stand",
          title: "Gospel Acclamation (Alleluia)",
          text: "Alleluia, alleluia! Sing the Gospel verse and repeat the Alleluia to welcome Christ speaking in the Holy Gospel.",
          parallelText: "Alleluia, alleluia!",
        },
    {
      id: "ro-gospel",
      speaker: "deacon",
      speakerLabel: "Deacon / Priest",
      posture: "sign_of_cross",
      postureLabel: "Stand & trace small Cross on forehead, lips, and heart",
      title: "The Holy Gospel",
      text: "The Deacon or Priest announces the Gospel. Trace a small Sign of the Cross on your forehead, lips, and heart, praying that Christ's Gospel may be in your mind, on your lips, and in your heart. At the end, acclaim Christ our Lord.",
      parallelText:
        "Gloria tibi, Domine. ... Verbum Domini. — Laus tibi, Christe.",
      citationKey: "gospel",
      explanationNote:
        "The proclamation of the Gospel is the high point of the Liturgy of the Word, for Christ Himself speaks when Sacred Scripture is read in the Church (CCC 1088, 1154).",
    },
    {
      id: "ro-homily",
      speaker: "celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: "Homily",
      text: "Receive the preaching of the Word and allow a brief silence afterward to take one grace to heart.",
    },
  );

  if (includeCreed) {
    wordElements.push({
      id: "ro-creed",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand (bow deeply at the Incarnation)",
      title: "Profession of Faith — Nicene Creed (Traditional PD)",
      text: "I believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible. And in one Lord Jesus Christ, the only-begotten Son of God, born of the Father before all ages. God of God, Light of Light, true God of true God; begotten, not made, consubstantial with the Father; by whom all things were made. Who for us men, and for our salvation, came down from heaven. [Bow profoundly; genuflect on Christmas & Annunciation:] And was incarnate by the Holy Ghost of the Virgin Mary: and was made man. He was crucified also for us, suffered under Pontius Pilate, and was buried. And the third day He rose again according to the Scriptures; and ascended into heaven. He sitteth at the right hand of the Father; and He shall come again with glory to judge both the living and the dead; of whose kingdom there shall be no end. And I believe in the Holy Ghost, the Lord and Giver of life, who proceedeth from the Father and the Son; who together with the Father and the Son is adored and glorified; who spoke by the prophets. And in one, holy, Catholic, and Apostolic Church. I confess one Baptism for the remission of sins. And I look for the resurrection of the dead, and the life of the world to come. Amen.",
      parallelText:
        "Credo in unum Deum, Patrem omnipotentem... Et incarnatus est de Spiritu Sancto ex Maria Virgine, et homo factus est...",
      explanationNote:
        "Follow your parish missal for the official ICEL wording (or the Apostles' Creed during Lent/Easter). The profound bow honors the mystery of the Word made flesh (CCC 195, 456).",
    });
  }

  wordElements.push({
    id: "ro-universal-prayer",
    speaker: "people",
    posture: "stand",
    postureLabel: "Stand",
    title: "Universal Prayer (Prayers of the Faithful)",
    text: "Unite your heart to the petitions for the Church, civil leaders, those in need, the local community, and the faithful departed. Respond: Lord, hear our prayer (or parish response).",
  });

  const eucharistElements: LiturgyElement[] = [
    {
      id: "ro-offertory",
      speaker: "celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: "Preparation of the Gifts",
      text: "Bread and wine are brought to the altar. Silently place your own joys, struggles, and sacrifices upon the paten with the offering of the Church.",
      parallelText:
        "Benedictus es, Domine, Deus universi... — Benedictus Deus in saecula.",
      explanationNote:
        "In the offertory, the fruits of creation and human labor become the matter that Christ will transform into His Body and Blood (CCC 1350).",
    },
    {
      id: "ro-orate-fratres",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Invitation to Prayer & Prayer over the Offerings",
      text: "Stand when the Priest invites the assembly to pray that our sacrifice may be acceptable to God the Almighty Father. Follow your parish missal for the response, and answer 'Amen' to the Prayer over the Offerings.",
      parallelText:
        "Orate, fratres... — Suscipiat Dominus sacrificium de manibus tuis ad laudem et gloriam nominis sui, ad utilitatem quoque nostram totiusque Ecclesiae suae sanctae.",
    },
    {
      id: "ro-preface",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Preface Dialogue",
      text: "Lift up your heart to the Lord in thanksgiving as the Priest chants the Preface of the season or feast.",
      parallelText:
        "Dominus vobiscum. — Et cum spiritu tuo. Sursum corda. — Habemus ad Dominum. Gratias agamus Domino Deo nostro. — Dignum et iustum est.",
    },
    {
      id: "ro-sanctus",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand",
      title: "Sanctus (Traditional PD)",
      text: "Holy, Holy, Holy, Lord God of Hosts. Heaven and earth are full of Thy glory. Hosanna in the highest. Blessed is He that cometh in the name of the Lord. Hosanna in the highest.",
      parallelText:
        "Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua. Hosanna in excelsis. Benedictus qui venit in nomine Domini. Hosanna in excelsis.",
    },
    {
      id: "ro-eucharistic-prayer",
      speaker: "celebrant",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "The Eucharistic Prayer & Consecration",
      text: "Kneel in deep adoration. The Priest invokes the Holy Spirit (Epiclesis) and speaks the very words of Christ over the bread and wine. At the Elevation of the Sacred Host and the Chalice, gaze with faith upon our Lord truly present—Body, Blood, Soul, and Divinity—and silently adore Him ('My Lord and my God').",
      explanationNote:
        "Through the words of Christ and the invocation of the Holy Spirit, the whole substance of the bread and wine is changed into the Body and Blood of Christ—transubstantiation (CCC 1374–1377).",
    },
    {
      id: "ro-memorial-acclamation",
      speaker: "people",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Mystery of Faith & Great Amen",
      text: "Following the Consecration, proclaim the Mystery of Faith from your parish missal. The Priest offers the Sacrifice in union with the Pope, Bishop, saints, and departed, culminating in the Doxology ('Through Him, and with Him, and in Him...'), to which all sing the Great Amen.",
      parallelText:
        "Mysterium fidei. ... Per ipsum, et cum ipso, et in ipso... Per omnia saecula saeculorum. — Amen.",
    },
  ];

  const communionElements: LiturgyElement[] = [
    {
      id: "ro-our-father",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand",
      title: "The Lord's Prayer (Traditional PD)",
      text: "Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil.",
      parallelText:
        "Pater noster, qui es in caelis: sanctificetur nomen tuum; adveniat regnum tuum; fiat voluntas tua, sicut in caelo, et in terra...",
    },
    {
      id: "ro-peace",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Embolism & Rite of Peace",
      text: "After the Priest's prayer for deliverance from evil (Embolism), join in the doxology (traditional PD: 'For Thine is the kingdom, and the power, and the glory, forever.' — or follow your parish missal). When invited, offer a reverent sign of Christ's peace to those nearby.",
      parallelText: "Pax Domini sit semper vobiscum. — Et cum spiritu tuo.",
    },
    {
      id: "ro-agnus-dei",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand, then kneel",
      title: "Fraction & Agnus Dei (Traditional PD)",
      text: "Lamb of God, who takest away the sins of the world, have mercy on us. Lamb of God, who takest away the sins of the world, have mercy on us. Lamb of God, who takest away the sins of the world, grant us peace.",
      parallelText:
        "Agnus Dei, qui tollis peccata mundi: miserere nobis (2×) / dona nobis pacem.",
    },
    {
      id: "ro-ecce-agnus",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "kneel",
      postureLabel: "Kneel",
      title: "Invitation to Holy Communion",
      text: "The Priest elevates the Broken Host: 'Behold the Lamb of God.' Join the assembly in the Centurion's prayer of humility (Matt 8:8) from your parish missal.",
      parallelText:
        "Ecce Agnus Dei, ecce qui tollit peccata mundi. — Domine, non sum dignus, ut intres sub tectum meum, sed tantum dic verbo, et sanabitur anima mea.",
      explanationNote:
        "To receive Holy Communion worthily, a Catholic must be in a state of grace (free of unconfessed mortal sin, CCC 1385; CIC Can. 916) and have observed the one-hour Eucharistic fast (CIC Can. 919). Those not receiving may make an Act of Spiritual Communion.",
    },
    {
      id: "ro-reception",
      speaker: "rubric",
      posture: "bow",
      postureLabel: "Bow before receiving; kneel or sit in thanksgiving",
      title: "Reception & Thanksgiving",
      text: "When the minister says 'The Body of Christ,' respond 'Amen.' After returning to your pew, kneel or sit in silent personal thanksgiving with Jesus dwelling within you.",
    },
    {
      id: "ro-postcommunion",
      speaker: "celebrant",
      posture: "stand",
      postureLabel: "Stand",
      title: "Prayer after Communion",
      text: "Stand as the Priest prays the Prayer after Communion, asking that the grace of the Eucharist bear fruit in our lives. Respond: Amen.",
    },
  ];

  const concludingElements: LiturgyElement[] = [
    {
      id: "ro-blessing",
      speaker: "celebrant",
      posture: "sign_of_cross",
      postureLabel: "Stand & make the Sign of the Cross",
      title: "Final Blessing",
      text: "The Priest greets the assembly and imparts the blessing of the Father, the Son, and the Holy Spirit. Respond: Amen.",
      parallelText:
        "Benedicat vos omnipotens Deus, Pater, et Filius, et Spiritus Sanctus. — Amen.",
    },
    {
      id: "ro-dismissal",
      speaker: "deacon",
      speakerLabel: "Deacon / Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Dismissal",
      text: "Sent forth to love and serve the Lord in the world, the assembly answers: Thanks be to God.",
      parallelText: day.isEastertide
        ? "Ite, missa est, alleluia, alleluia. — Deo gratias, alleluia, alleluia."
        : "Ite, missa est. — Deo gratias.",
      explanationNote:
        "The Latin dismissal 'Ite, missa est' gives the Mass its name—we are 'sent' as missionary disciples bearing Christ into the world (CCC 1332).",
    },
  ];

  return {
    id: `roman-ordinary-${day.dateKey}`,
    riteId: "roman_ordinary",
    title: "Order of the Holy Mass",
    subtitle: `${day.title} · Roman Rite (Ordinary Form)`,
    parallelLanguageLabel: "Latin (Missale Romanum)",
    sourceAttribution:
      "Roman Missal Structural Rubrics · Ancient Latin Ordinaries & Pre-1931 Public Domain Translations",
    copyrightNote: COPYRIGHT_NOTE,
    sections: [
      {
        id: "ro-intro",
        shortTitle: "Intro",
        title: "Introductory Rites",
        subtitle: "Gathering in the Trinity and preparing our hearts",
        elements: introElements,
      },
      {
        id: "ro-word",
        shortTitle: "Word",
        title: "Liturgy of the Word",
        subtitle: "Listening to Sacred Scripture and professing the Faith",
        elements: wordElements,
      },
      {
        id: "ro-eucharist",
        shortTitle: "Eucharist",
        title: "Liturgy of the Eucharist",
        subtitle: "Offering, Consecration, and the Sacrifice of Calvary made present",
        elements: eucharistElements,
      },
      {
        id: "ro-communion",
        shortTitle: "Communion",
        title: "Communion Rite",
        subtitle: "Receiving the Bread of Life in humble adoration",
        elements: communionElements,
      },
      {
        id: "ro-concluding",
        shortTitle: "Dismissal",
        title: "Concluding Rites",
        subtitle: "Blessed and sent forth into the world",
        elements: concludingElements,
      },
    ],
  };
}
