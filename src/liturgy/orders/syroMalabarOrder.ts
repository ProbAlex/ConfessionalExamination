import type { LiturgicalDayInfo, LiturgyOrder } from "../types";
import type { LiturgyOrderOptions } from "./romanOrdinaryOrder";

function isGoodFridaySyroMalabar(day: LiturgicalDayInfo): boolean {
  return (
    /good_friday|great_friday/i.test(day.lectionaryKey) ||
    ((day.seasonId === "great_fast" ||
      day.seasonId === "triduum" ||
      day.seasonId === "holy_week") &&
      /great friday|good friday|hasha|passion/i.test(day.title))
  );
}

function buildGoodFridaySyroMalabarOrder(day: LiturgicalDayInfo): LiturgyOrder {
  return {
    id: `syro-malabar-good-friday-${day.dateKey}`,
    riteId: "syro_malabar",
    title: "Great Friday Service of the Passion of the Lord (Hasha)",
    subtitle: `${day.title} · Syro-Malabar Catholic Church (No Holy Qurbana / No Consecration)`,
    parallelLanguageLabel: "East Syriac (Transliteration)",
    sourceAttribution:
      "Structural Rubrics of the Syro-Malabar Great Friday Service (Hasha) · Ancient East Syriac Acclamations & Public Domain Prayers",
    copyrightNote:
      "The official English and Malayalam texts of the Syro-Malabar Great Friday Service are protected by copyright. On Great Friday there is NO Holy Qurbana, NO Anaphora, and NO Eucharistic Consecration.",
    isSpecialDayOrder: true,
    sections: [
      {
        id: "sm-gf-intro",
        shortTitle: "Opening",
        title: "Part I: Sanctuary Veiled & Opening Prayers",
        subtitle: "Strictly No Holy Qurbana / No Consecration Today",
        elements: [
          {
            id: "sm-gf-no-qurbana",
            speaker: "rubric",
            posture: "stand",
            postureLabel: "Stand in solemn silence",
            title: "No Holy Qurbana / No Consecration on Great Friday",
            text: "On Great Friday of the Passion (Hasha), the Syro-Malabar Church does NOT celebrate the Holy Qurbana or the Anaphora of Sts. Addai & Mari. The sanctuary curtain remains veiled in mourning as the parish meditates on the Lord's Passion, venerates the Holy Cross (Sleeba), and waits beside the Tomb.",
            explanationNote:
              "Great Friday is a day of strict fasting and abstinence under Syro-Malabar particular law (CCEO Can. 882). Holy Communion is ordinarily reserved for Viaticum to the dying, or per eparchial synodal rubric solely from Hosts consecrated on Pesaha Thursday without any Consecration.",
          },
          {
            id: "sm-gf-trisagion",
            speaker: "people",
            posture: "sign_of_cross",
            postureLabel: "Stand & cross yourself",
            title: "Opening Psalms, Laku Mara & Qandisha Alaha",
            text: "The assembly prays the Lord's Prayer, penitential Psalms, 'Laku Mara,' and the East Syriac Trisagion ('Qandisha Alaha...'), invoking Christ who endured the Cross for our salvation.",
            parallelText:
              "Qandisha Alaha, Qandisha Haylthana, Qandisha la Mayotha, ethraham 'alayn.",
          },
        ],
      },
      {
        id: "sm-gf-word",
        shortTitle: "Passion",
        title: "Part II: Prophecies, Epistle & Passion of the Lord",
        subtitle: "Isaiah 52–53, Apostle, and Passion Gospel",
        elements: [
          {
            id: "sm-gf-readings",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit",
            title: "Old Testament Prophecy & Apostolic Reading",
            text: "Listen attentively to the Suffering Servant prophecy (Isaiah 52:13–53:12), Psalm 31, and the Epistle of St. Paul / Hebrews (follow in the Readings tab).",
            citationKey: "first_reading",
          },
          {
            id: "sm-gf-passion",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand (bow / kneel at the death of Jesus)",
            title: "Proclamation of the Passion of Our Lord",
            text: "Stand with candles unlit as the Passion of Jesus Christ is solemnly proclaimed, followed by a brief reflection on His redemptive love.",
            parallelText: "Shubha lakh Mshiha Maran!",
            citationKey: "gospel",
          },
        ],
      },
      {
        id: "sm-gf-cross",
        shortTitle: "Sleeba",
        title: "Part III: Veneration & Procession of the Holy Cross (Sleeba)",
        subtitle: "Karozutha, Way of the Cross, and Burial Rite",
        elements: [
          {
            id: "sm-gf-karozutha",
            speaker: "deacon",
            speakerLabel: "Deacon & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Karozutha (Solemn Intercessions)",
            text: "Pray for the whole Catholic Church, our Holy Father the Pope, the Major Archbishop, bishops, all Christians, the suffering, and the faithful departed: 'Lord, have mercy on us.'",
            parallelText: "Maran ethraham 'alayn!",
          },
          {
            id: "sm-gf-veneration",
            speaker: "rubric",
            posture: "bow",
            postureLabel: "Kiss / venerate the Holy Cross in reverence",
            title: "Procession, Veneration of the Cross & Traditional Custom",
            text: "The Cross (Sleeba) is borne in solemn procession and laid upon a bier draped in linen. The faithful kiss the Cross in adoration; in many Kerala and diaspora parishes, the traditional bitter herb drink (kaipuneer) recalls Christ's thirst upon Calvary. All depart in quiet silence awaiting the Light of Qyamta (Easter).",
            parallelText: "Sleeba · Amin.",
          },
        ],
      },
    ],
  };
}

export function buildSyroMalabarOrder(
  day: LiturgicalDayInfo,
  _options?: LiturgyOrderOptions,
): LiturgyOrder {
  if (isGoodFridaySyroMalabar(day)) {
    return buildGoodFridaySyroMalabarOrder(day);
  }
  const hasSecondReading =
    day.isSunday || day.rank === "solemnity" || day.rank === "feast";

  return {
    id: `syro-malabar-qurbana-${day.dateKey}`,
    riteId: "syro_malabar",
    title: "The Holy Qurbana (Anaphora of Sts. Addai & Mari)",
    subtitle: `${day.title} · Syro-Malabar Catholic Church (East Syriac Rite)`,
    parallelLanguageLabel: "East Syriac (Transliteration)",
    sourceAttribution:
      "Structural Rubrics of the Syro-Malabar Holy Qurbana · Ancient East Syriac Acclamations & Public Domain Prayers",
    copyrightNote:
      "The official English and Malayalam texts of the Order of the Syro-Malabar Qurbana (Synod of Bishops of the Syro-Malabar Church) are protected by copyright. This Pew Mode provides structural liturgical rubrics, posture cues, traditional East Syriac liturgical titles, Public Domain prayers, and Catechism reflections for use with your parish Qurbana text.",
    sections: [
      {
        id: "sm-intro",
        shortTitle: "Intro",
        title: "Introductory Rite (Enarxis)",
        subtitle: "Puqdanakon, Glory to God in the Highest, and Our Father with Qanona",
        elements: [
          {
            id: "sm-puqdanakon",
            speaker: "celebrant",
            speakerLabel: "Celebrant & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Puqdanakon (Announcement of the Beginning)",
            text: "As the curtain of the sanctuary opens, the Celebrant chants 'At your command' (Puqdanakon), and the assembly answers 'By the command of Christ!' — signifying that the Qurbana is celebrated by the authority of our Risen Lord.",
            parallelText: "Puqdanakon! — Puqdaneh d'Mshiha!",
          },
          {
            id: "sm-glory-highest",
            speaker: "celebrant",
            speakerLabel: "Celebrant & People",
            posture: "sign_of_cross",
            postureLabel: "Stand & make the Sign of the Cross",
            title: "Glory to God in the Highest (Three Times)",
            text: "C: Glory to God in the highest. (3×)\nPeople: Amen.\nC: And on earth peace and good hope to all humanity, forever and ever.\nPeople: Amen.",
            parallelText:
              "Teshbohta l'Alaha bamrome. (3×) — Amin. W'al ar'a shlama w'sabra taba labnay nasha b'kulzban l'alam. — Amin.",
          },
          {
            id: "sm-our-father-qanona",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand",
            title: "Our Father with the Qanona (Sanctus Framing)",
            text: "Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; [Qanona:] Holy, Holy, Holy are You! Heaven and earth are full of Your glory; angels and mortals sing Your praise: Holy, Holy, Holy are You! ... Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our debts and sins, as we also have forgiven our debtors; and lead us not into temptation, but deliver us from the evil one. For Thine is the kingdom, the power, and the glory, forever and ever. Amen.",
            parallelText:
              "Abun d'bashmayya... Qandishat, Qandishat, Qandishat!",
            explanationNote:
              "Framing the Lord's Prayer with the angelic Sanctus (Qanona) is a beloved hallmark of the East Syriac Qurbana, uniting earth with the heavenly choir from the very first prayer.",
          },
          {
            id: "sm-marmitha",
            speaker: "choir",
            speakerLabel: "Cantor & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Opening Prayer & Marmitha (Psalms)",
            text: "The Celebrant prays the seasonal opening prayer, followed by the antiphonal chanting of the appointed Psalms (Marmitha) and the Anthem of the Sanctuary (Onitha d'Qanke).",
          },
        ],
      },
      {
        id: "sm-word",
        shortTitle: "Word",
        title: "Liturgy of the Word",
        subtitle: "Laku Mara, Qandisha Alaha, Readings, Gospel, and Karozutha",
        elements: [
          {
            id: "sm-laku-mara",
            speaker: "people",
            posture: "bow",
            postureLabel: "Stand & bow in praise",
            title: "Laku Mara (Resurrection Hymn — 'Lord of All')",
            text: "Lord of all, we bow and praise You; Jesus Christ, we glorify You; for You are the Resurrection of our bodies and the wondrous Savior of our souls.",
            parallelText:
              "Laku Mara d'kulla mawdenan, w'lakh Isho Mshiha mshabhinan, d'at hu m'nahmana d'pagren, w'at hu paroqeh d'naphshathan.",
            explanationNote:
              "Attributed to ancient East Syriac hymnography, Laku Mara celebrates Christ the Risen Lord as Savior of both body and soul.",
          },
          {
            id: "sm-qandisha-alaha",
            speaker: "people",
            posture: "sign_of_cross",
            postureLabel: "Stand & cross yourself",
            title: "Qandisha Alaha (East Syriac Trisagion)",
            text: "Holy God, Holy Mighty One, Holy Immortal One, have mercy on us. (Sung three times with Glory be to the Father...)",
            parallelText:
              "Qandisha Alaha, Qandisha Haylthana, Qandisha la Mayotha, ethraham 'alayn.",
          },
          {
            id: "sm-readings",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit",
            title: "Old Testament & Apostolic Readings (Shuraya & Apostle)",
            text: "Listen attentively to the Old Testament / Prophecy reading and the Epistle of St. Paul (available in the Readings tab), separated by the Psalm (Shuraya / Zummara).",
            citationKey: "first_reading",
          },
          {
            id: "sm-psalm",
            speaker: "choir",
            speakerLabel: "Cantor & People",
            posture: "sit",
            postureLabel: "Sit",
            title: "Shuraya / Zummara (Psalm)",
            text: "Sing the appointed psalm refrain before the Epistle and Gospel.",
            citationKey: "psalm",
          },
          ...(hasSecondReading
            ? [
                {
                  id: "sm-second-reading",
                  speaker: "lector" as const,
                  posture: "sit" as const,
                  postureLabel: "Sit",
                  title: "Apostle (Epistle of St. Paul)",
                  text: "Proclaimed on Sundays and Feast Days. Respond: Praise be to Christ our Lord.",
                  citationKey: "second_reading" as const,
                },
              ]
            : []),
          {
            id: "sm-gospel",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand",
            title: "Gospel Procession & Holy Gospel",
            text: "Stand with joyful reverence as the Book of the Gospels is borne in procession with candles and incense. Respond 'Glory to You, O Christ our Lord' before and after the proclamation, then sit for the Homily.",
            parallelText: "Shubha lakh Mshiha Maran!",
            citationKey: "gospel",
          },
          {
            id: "sm-karozutha",
            speaker: "deacon",
            speakerLabel: "Deacon / Server & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Karozutha (Litany of Intercessions)",
            text: "Unite in the universal prayers for the Church, our Holy Father the Pope, the Major Archbishop, Bishops, families, the sick, and the departed, responding: 'Lord, have mercy on us.'",
            parallelText: "Maran ethraham 'alayn!",
          },
        ],
      },
      {
        id: "sm-gifts",
        shortTitle: "Gifts",
        title: "Preparation of the Gifts (Onitha d'Raze)",
        subtitle: "Transfer of the Mysteries and Profession of Faith",
        elements: [
          {
            id: "sm-onitha-draze",
            speaker: "choir",
            speakerLabel: "Choir & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Onitha d'Raze (Hymn of the Mysteries)",
            text: "The Bread and Wine are carried solemnly to the Altar while the assembly sings the Hymn of the Mysteries, recalling the passion, death, and resurrection of Christ.",
            parallelText: "Onitha d'Raze",
          },
          {
            id: "sm-creed",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand (bow at the Incarnation)",
            title: "Nicene-Constantinopolitan Creed (Traditional PD)",
            text: "We believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible. And in one Lord Jesus Christ, the only-begotten Son of God... who for us and for our salvation came down from heaven, was incarnate by the Holy Spirit and the Virgin Mary, and became man...",
          },
        ],
      },
      {
        id: "sm-anaphora",
        shortTitle: "Anaphora",
        title: "Anaphora of Sts. Addai & Mari",
        subtitle: "Peace, Qandish, Institution Narrative, Intercessions, and Epiclesis",
        elements: [
          {
            id: "sm-peace-dialogue",
            speaker: "celebrant",
            speakerLabel: "Celebrant & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Exchange of Peace & Opening Dialogue",
            text: "Exchange the greeting of peace ('Peace be with you'). Lift up your minds and hearts to the God of Abraham, Isaac, and Israel as the Priest begins the First G'hantha (inclination prayer).",
            parallelText: "Shlama 'amkon! — L'el nehwun mad'aykon!",
          },
          {
            id: "sm-qandish",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand",
            title: "Qandish (Sanctus)",
            text: "Holy, Holy, Holy, Lord God of power and might. Heaven and earth are full of Your praises. Hosanna in the highest! Blessed is He who came and is to come in the name of the Lord. Hosanna in the highest!",
            parallelText:
              "Qandish, Qandish, Qandish Marya Haylthana! Mlen shmayya w'ar'a teshbhateh. Osh'ana bamrome!",
          },
          {
            id: "sm-institution-anamnesis",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel or Bow deeply in adoration",
            title: "Institution Narrative, Anamnesis & Catholic Commemorations",
            text: "In profound reverence, follow the Words of Institution and the Anamnesis remembering Christ's saving Passion, Death, Resurrection, and Ascension (CCC 1374). The Celebrant intercedes for our Holy Father the Pope of Rome, the Major Archbishop of the Syro-Malabar Church, our Eparchial Bishop, the saints, and the faithful departed.",
            explanationNote:
              "The Anaphora of Sts. Addai and Mari—disciples of St. Thomas the Apostle—is one of the most ancient living Eucharistic Prayers in Christian history, cherished in full communion with the Catholic Church.",
          },
          {
            id: "sm-epiclesis",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel or Bow in silent awe",
            title: "Epiclesis (Invocation of the Holy Spirit)",
            text: "D: Pray in silence and reverence; peace be with us.\nThe Celebrant prays that the Holy Spirit may come and rest upon this Qurbana, blessing and sanctifying it for the pardon of debts, forgiveness of sins, and the great hope of resurrection from the dead. People: Amen.",
            parallelText: "B'shelya w'b'dehltha qomun w'salaw! — Amin.",
          },
        ],
      },
      {
        id: "sm-communion",
        shortTitle: "Communion",
        title: "Fraction, Communion & Thanksgiving",
        subtitle: "B'raka, Lord's Prayer, and Reception of the Holy Mysteries",
        elements: [
          {
            id: "sm-fraction",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand",
            title: "Rite of Fraction & Signing (B'raka)",
            text: "The Celebrant breaks the Sacred Body, dips a portion into the Precious Blood, and signs the Mysteries in the Name of the Father, Son, and Holy Spirit, proclaiming the reconciliation of heaven and earth.",
          },
          {
            id: "sm-communion-rite",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand & bow before receiving",
            title: "Lord's Prayer, 'Holy Things to the Holy' & Reception",
            text: "After praying the Lord's Prayer with Qanona, the Celebrant elevates the Sacred Mysteries: 'The Holy Mysteries are fitting for the holy!' People reply: 'One Holy Father, One Holy Son, One Holy Spirit; glory be to them forever. Amen.'\nApproach reverently to receive Holy Communion if in a state of grace (CCEO Can. 711; CCC 1385), followed by the Teshbohta (Thanksgiving Hymn).",
            parallelText: "Qudsha l'qandishe ya'e b'shlamutha!",
          },
        ],
      },
      {
        id: "sm-huttama",
        shortTitle: "Huttama",
        title: "Concluding Blessing (Huttama)",
        subtitle: "Sealed in the grace of the Holy Qurbana",
        elements: [
          {
            id: "sm-huttama-blessing",
            speaker: "celebrant",
            posture: "sign_of_cross",
            postureLabel: "Stand, bow head, & make the Sign of the Cross",
            title: "Huttama (Final Sealing Blessing)",
            text: "The Celebrant imparts the Huttama ('Seal' of the Qurbana), invoking Christ's blessing upon the faithful, their families, and their work. People respond: Amen.",
            parallelText: "Huttama · Amin.",
          },
        ],
      },
    ],
  };
}
