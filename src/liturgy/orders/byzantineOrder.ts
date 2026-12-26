import type {
  LiturgicalDayInfo,
  LiturgyElement,
  LiturgyOrder,
} from "../types";
import type { LiturgyOrderOptions } from "./romanOrdinaryOrder";

/**
 * Determines whether the Divine Liturgy of St. Basil the Great is appointed.
 * Celebrated 10 times per year in the Byzantine Catholic Church:
 * 1–5) The 5 Sundays of Great Lent
 * 6) Eve of the Nativity (Dec 24)
 * 7) Feast of St. Basil / Circumcision (Jan 1)
 * 8) Eve of Theophany (Jan 5)
 * 9) Great and Holy Thursday
 * 10) Great and Holy Saturday
 */
function isGreatFridayByzantine(day: LiturgicalDayInfo): boolean {
  return (
    /good_friday|great_friday/i.test(day.lectionaryKey) ||
    ((day.seasonId === "holy_week" || day.seasonId === "triduum") &&
      /great.*friday|good friday/i.test(day.title))
  );
}

export function isStBasilLiturgyDay(day: LiturgicalDayInfo): boolean {
  const mmdd = day.menaionMonthDay ?? day.dateKey.slice(5);
  if (mmdd === "01-01" || mmdd === "01-05" || mmdd === "12-24") {
    return true;
  }
  if (/st\.?\s*basil|basil the great/i.test(day.title)) {
    return true;
  }
  if (
    (day.seasonId === "great_lent" || day.seasonId === "lent") &&
    day.isSunday &&
    !/palm|flowery|entry.*jerusalem/i.test(day.title)
  ) {
    return true;
  }
  if (
    /sunday of orthodoxy|gregory palamas|veneration of the.*cross|john climacus|mary of egypt/i.test(
      day.title,
    )
  ) {
    return true;
  }
  if (
    (day.seasonId === "holy_week" || day.seasonId === "triduum") &&
    /thursday|saturday/i.test(day.title)
  ) {
    return true;
  }
  if (/holy_thursday|holy_saturday|great_thursday|great_saturday/i.test(day.lectionaryKey)) {
    return true;
  }
  return false;
}

/**
 * Checks whether today is a weekday of Great Lent (Mon–Fri, excluding Annunciation)
 * when the Liturgy of the Presanctified Gifts (Wed/Fri evenings) replaces full Divine Liturgy.
 */
function isPresanctifiedLentenWeekday(day: LiturgicalDayInfo): boolean {
  if (day.isSunday) return false;
  if (isGreatFridayByzantine(day)) return false;
  const mmdd = day.menaionMonthDay ?? day.dateKey.slice(5);
  if (mmdd === "03-25" || /annunciation/i.test(day.title)) {
    return false;
  }
  if (
    day.seasonId !== "great_lent" &&
    day.seasonId !== "lent" &&
    day.seasonId !== "holy_week"
  ) {
    return false;
  }
  // Parse local date safely without DST drift
  const [y, m, d] = day.dateKey.split("-").map(Number);
  if (!y || !m || !d) return false;
  const dow = new Date(y, m - 1, d, 12, 0, 0).getDay();
  // Wednesday (3) or Friday (5) — or Mon–Fri aliturgical Lenten weekdays
  return dow >= 1 && dow <= 5 && !isStBasilLiturgyDay(day);
}

function buildGreatFridayByzantineOrder(day: LiturgicalDayInfo): LiturgyOrder {
  return {
    id: `byzantine-great-friday-${day.dateKey}`,
    riteId: "byzantine_catholic",
    title: "Great and Holy Friday — Royal Hours & Vespers of Entombment",
    subtitle: `${day.title} · Byzantine Catholic (Aliturgical Day — No Divine Liturgy)`,
    parallelLanguageLabel: "Church Slavonic / Greek (Transliteration)",
    sourceAttribution:
      "Isabel Florence Hapgood (1922), Service Book (Public Domain) · Triodion Rubrics of Great and Holy Friday",
    copyrightNote:
      "Great and Holy Friday is strictly aliturgical in Byzantine tradition: neither the Divine Liturgy (Chrysostom / Basil) nor the Liturgy of the Presanctified Gifts is celebrated today. Modern eparchial translations are protected by copyright; please follow your parish service book.",
    isSpecialDayOrder: true,
    sections: [
      {
        id: "byz-gf-aliturgical",
        shortTitle: "Royal Hours",
        title: "Morning: The Royal Hours (1st, 3rd, 6th & 9th Hours)",
        subtitle: "Strictly Aliturgical — No Divine Liturgy or Presanctified Today",
        elements: [
          {
            id: "byz-gf-rubric",
            speaker: "rubric",
            posture: "stand",
            postureLabel: "Stand (prostrations as appointed)",
            title: "Great and Holy Friday Is Strictly Aliturgical",
            text: "Because Christ Himself—the true High Priest and Lamb—is offered on the Cross today, the Byzantine Catholic Church celebrates NO Divine Liturgy and NO Liturgy of the Presanctified Gifts on Great and Holy Friday. Instead, the faithful keep watch with the Royal Hours in the morning, Vespers of the Entombment in the afternoon, and Jerusalem Matins in the evening.",
            explanationNote:
              "This ancient Eastern custom mirrors the awe and stillness of Golgotha and the Tomb, as well as the strict fast prescribed for Great and Holy Friday (CCEO Can. 882).",
          },
          {
            id: "byz-gf-hours",
            speaker: "lector",
            posture: "stand",
            postureLabel: "Stand / Sit during readings",
            title: "Psalms, Prophecies, Epistles & Passion Gospels",
            text: "At the 1st, 3rd, 6th, and 9th Hours, three Psalms, an Old Testament Prophecy (Zechariah, Isaiah, Jeremiah), an Epistle, and a Gospel excerpt of the Passion are proclaimed, accompanied by the solemn troparia: 'Today is hung upon the tree He who hung the earth in the midst of the waters.'",
            parallelText: "Dnes visyt na dreve...",
            citationKey: "first_reading",
          },
        ],
      },
      {
        id: "byz-gf-vespers",
        shortTitle: "Entombment",
        title: "Afternoon: Great Vespers of the Taking Down from the Cross",
        subtitle: "Prophecies, Epistle, Composite Passion Gospel & Removal of the Corpus",
        elements: [
          {
            id: "byz-gf-vespers-readings",
            speaker: "lector",
            posture: "stand",
            postureLabel: "Stand for the Gospel; sit for OT readings",
            title: "Readings of Great Friday Vespers",
            text: "After 'Lord, I have cried,' three Old Testament lessons are chanted (Exodus 33:11–23; Job 42:12–17; Isaiah 52:13–54:1), followed by 1 Corinthians 1:18–2:2 and the composite Passion Gospel (Matthew 27, Luke 23, John 19).",
            parallelText: "Premudrost! Prosti! Uslyshim Sviatago Yevangelia.",
            citationKey: "gospel",
          },
          {
            id: "byz-gf-shroud-procession",
            speaker: "choir",
            speakerLabel: "Clergy & People",
            posture: "bow",
            postureLabel: "Stand & bow profoundly with lighted candles",
            title: "Procession & Placement of the Plashchanitsa (Epitaphios)",
            text: "While the Choir sings the troparion 'The noble Joseph, taking down Thy most pure Body from the Tree, wrapped it in a clean shroud with sweet spices, and laid it in a new tomb,' the Clergy carry the embroidered Burial Shroud (Plashchanitsa / Epitaphios) in procession and lay it upon the decorated Tomb in the center of the nave.",
            parallelText: "Blagoobraznyi Iosif, s dreva snem prechistoye Telo Tvoye...",
          },
          {
            id: "byz-gf-veneration",
            speaker: "rubric",
            posture: "bow",
            postureLabel: "Two prostrations, kiss the Shroud, one prostration",
            title: "Veneration of the Holy Shroud",
            text: "The faithful come forward in silent grief to make full prostrations (metanias) and kiss the wounds of Christ depicted on the Plashchanitsa, keeping vigil beside the Tomb.",
          },
        ],
      },
      {
        id: "byz-gf-lamentations",
        shortTitle: "Lamentations",
        title: "Evening: Jerusalem Matins (Lamentations at the Tomb)",
        subtitle: "Psalm 119 with the Three Stases of Lamentations & Candlelight Procession",
        elements: [
          {
            id: "byz-gf-statiji",
            speaker: "choir",
            speakerLabel: "Cantor & People",
            posture: "stand",
            postureLabel: "Stand holding lighted tapers",
            title: "The Three Stases of the Lamentations (Enkomia / Statiji)",
            text: "Gathered around the Tomb with candles, the assembly alternates the verses of Psalm 119 ('Blessed are the blameless in the way') with poignant poetic verses mourning the death of the Life-Giver and heralding His coming descent into Hades.",
            parallelText: "Blazheni neporochnii v puti... Zhizn vo grobe polozhilsia yesi, Christe!",
          },
          {
            id: "byz-gf-procession",
            speaker: "rubric",
            posture: "stand",
            postureLabel: "Process around the church; pass under the Shroud",
            title: "Funeral Procession & Prophecy of the Dry Bones",
            text: "To the tolling of a single bell, the Shroud is carried around the church while singing the Trisagion. Returning inside, Ezekiel 37:1–14 (the Valley of Dry Bones), 1 Corinthians 5:6–8, and Matthew 27:62–66 are proclaimed, concluding with the hushed Dismissal.",
            parallelText: "Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas.",
          },
        ],
      },
    ],
  };
}

export function buildByzantineOrder(
  day: LiturgicalDayInfo,
  _options?: LiturgyOrderOptions,
): LiturgyOrder {
  if (isGreatFridayByzantine(day)) {
    return buildGreatFridayByzantineOrder(day);
  }
  const isStBasil = isStBasilLiturgyDay(day);
  const isPresanctifiedNote = isPresanctifiedLentenWeekday(day);
  const liturgyName = isStBasil
    ? "Divine Liturgy of Our Father Among the Saints, Basil the Great"
    : "Divine Liturgy of Our Father Among the Saints, John Chrysostom";

  const enarxisElements: LiturgyElement[] = [];

  if (isPresanctifiedNote) {
    enarxisElements.push({
      id: "byz-presanctified-rubric",
      speaker: "rubric",
      posture: "stand",
      postureLabel: "Pastoral Rubric — Great Lent Weekday",
      title: "Liturgy of the Presanctified Gifts (Lenten Weekdays)",
      text: "On weekdays of Great Lent (Monday through Friday, except the Feast of the Annunciation), the full Divine Liturgy is not celebrated because its joyful Paschal character yields to Lenten fasting. Instead, Byzantine Catholic parishes celebrate the Liturgy of the Presanctified Gifts (attributed to St. Gregory the Dialogist) in the evening—especially on Wednesdays and Fridays—distributing Holy Communion consecrated the previous Sunday.",
      explanationNote:
        "During the Presanctified Liturgy, the Prayer of St. Ephrem with prostrations and 'Let my prayer arise in Thy sight as incense' (Psalm 141) replace the joyful Anaphora.",
    });
  }

  enarxisElements.push(
    {
      id: "byz-blessing",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "sign_of_cross",
      postureLabel: "Stand & make the Sign of the Cross (right-to-left)",
      title: "Opening Blessing",
      text: "P: Blessed is the Kingdom of the Father, and of the Son, and of the Holy Spirit, now, and ever, and unto ages of ages.\nPeople: Amen.",
      parallelText:
        "Blagoslovenno Tsarstvo Ottsa i Syna i Sviatago Dukha, nyne i prisno i vo veki vekov. — Amin.",
      explanationNote:
        "Byzantine Catholics make the Sign of the Cross with thumb and first two fingers joined (Holy Trinity), two last fingers folded to the palm (two natures of Christ), moving from forehead, to breast, to right shoulder, then left shoulder.",
    },
    {
      id: "byz-great-litany",
      speaker: "deacon",
      speakerLabel: "Deacon / Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "The Great Litany (Ektenia of Peace)",
      text: "D: In peace let us pray to the Lord. — People: Lord, have mercy.\nD: For the peace from above, and for the salvation of our souls, let us pray to the Lord. — People: Lord, have mercy.\nD: For the peace of the whole world, for the welfare of the holy Churches of God, and for the union of all, let us pray to the Lord. — People: Lord, have mercy.\nD: For our Holy Father N., Pope of Rome; for our Most Reverend Patriarch / Metropolitan N.; for our God-loving Bishop N., for the venerable Priesthood, the Diaconate in Christ, for all the clergy and the people, let us pray to the Lord. — People: Lord, have mercy.\nD: Commemorating our all-holy, immaculate, most blessed and glorious Lady Theotokos and ever-virgin Mary, with all the Saints, let us commend ourselves and each other, and all our life unto Christ our God. — People: To Thee, O Lord.",
      parallelText:
        "Mirom Gospodu pomolimsia. — Gospodi, pomilui. (Kyrie, eleison.)\nTebe, Gospodi.",
      explanationNote:
        "Notice the explicit Catholic commemoration of the Pope of Rome alongside the Eastern Catholic Patriarch/Metropolitan and Eparchial Bishop, expressing full visible communion with the Apostolic See (CCEO Can. 43, 55).",
    },
    {
      id: "byz-antiphons",
      speaker: "choir",
      speakerLabel: "Cantor & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Three Antiphons (or Typical Psalms & Beatitudes)",
      text: "The assembly sings the First Antiphon ('Through the prayers of the Theotokos, O Saviour, save us'), the Second Antiphon with the ancient hymn 'Only-begotten Son and Word of God, who art immortal...', and the Third Antiphon or Beatitudes ('In Thy Kingdom remember us, O Lord...').",
      parallelText:
        "Molitvami Bogoroditsy, Spase, spasi nas. / Yedinorodnyi Syne i Slove Bozhii...",
    },
    {
      id: "byz-little-entrance",
      speaker: "deacon",
      speakerLabel: "Deacon, Priest & People",
      posture: "bow",
      postureLabel: "Stand & bow as the Gospel passes",
      title: "The Little Entrance & Troparia",
      text: "The Priest and Deacon carry the Gospel Book in procession into the Sanctuary.\nD: Wisdom! Let us attend!\nPeople: O come, let us worship and fall down before Christ. O Son of God, who art risen from the dead [or festal refrain], save us who sing unto Thee: Alleluia!\nThen the Troparia and Kontakia of the Sunday Tone (Octoechos) or Feast are sung.",
      parallelText:
        "Premudrost! Prosti! Priidite, poklonimsia i pripadem ko Christu. Spasi ny, Syne Bozhii... Alliluia.",
    },
    {
      id: "byz-trisagion",
      speaker: "people",
      posture: "sign_of_cross",
      postureLabel: "Stand & cross yourself with each invocation",
      title: "The Trisagion Hymn",
      text: "Holy God, Holy Mighty, Holy Immortal, have mercy on us. (Three times.)\nGlory to the Father, and to the Son, and to the Holy Spirit, both now and ever, and unto ages of ages. Amen.\nHoly Immortal, have mercy on us.\nHoly God, Holy Mighty, Holy Immortal, have mercy on us.\n(On Nativity, Theophany, Pascha, and Pentecost: 'As many as have been baptized into Christ have put on Christ. Alleluia.' On Cross Feasts: 'Before Thy Cross we bow down in worship, O Master, and Thy holy Resurrection we glorify.')",
      parallelText:
        "Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas. (Agios o Theos, Agios Ischyros, Agios Athanatos, eleison imas.)",
    },
  );

  const wordElements: LiturgyElement[] = [
    {
      id: "byz-epistle",
      speaker: "lector",
      posture: "sit",
      postureLabel: "Sit",
      title: "Prokeimenon & The Epistle",
      text: "The Reader chants the Prokeimenon (psalm verse) and proclaims the Epistle reading of the day. Follow today's reading in the Readings tab.",
      parallelText: "Prokimen... Apostola chtenie.",
      citationKey: "first_reading",
    },
    {
      id: "byz-alleluia-gospel",
      speaker: "deacon",
      speakerLabel: "Deacon / Priest & People",
      posture: "stand",
      postureLabel: "Stand (bow head as Gospel is read)",
      title: "Alleluia & The Holy Gospel",
      text: "Choir: Alleluia, alleluia, alleluia!\nP: Wisdom! Let us attend! Let us listen to the Holy Gospel. Peace be unto all.\nPeople: And to thy spirit.\nD: The reading from the Holy Gospel according to Saint N.\nPeople: Glory to Thee, O Lord, glory to Thee.\n[At the conclusion:] People: Glory to Thee, O Lord, glory to Thee.",
      parallelText:
        "Alliluia! Premudrost! Prosti! Uslyshim Sviatago Yevangelia. Mir vsem. — I dukhovi tvoyemu. — Slava Tebe, Gospodi, slava Tebe.",
      citationKey: "gospel",
    },
    {
      id: "byz-fervent-litany",
      speaker: "deacon",
      speakerLabel: "Deacon / Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Homily & Litany of Fervent Supplication",
      text: "After the Homily, the Deacon chants the Litany of Fervent Supplication: 'Let us say with all our soul and with all our mind, let us say:' — People: 'Lord, have mercy!' (sung threefold on each petition).",
      parallelText: "Gospodi, pomilui! (3×)",
    },
  ];

  const faithfulElements: LiturgyElement[] = [
    {
      id: "byz-cherubic-hymn",
      speaker: "choir",
      speakerLabel: "Choir & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "The Cherubic Hymn (Cheruvikon)",
      text: "Let us who mystically represent the Cherubim, and who sing the thrice-holy hymn to the life-creating Trinity, now lay aside all earthly cares...",
      parallelText:
        "Izhe Cheruvimy taino obrazuyushche, i Zhivotvoriashchei Troitse Trisviatuyu pesn pripevayushche, vsiakoye nyne zhiteiskoye otlozhim popechcheniye...",
    },
    {
      id: "byz-great-entrance",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "bow",
      postureLabel: "Stand & bow reverently as the Gifts pass",
      title: "The Great Entrance & Catholic Commemorations",
      text: "Carrying the Diskos (paten) and Chalice through the church, the Priest commemorates: 'Our Holy Father N., Pope of Rome; our Most Reverend Patriarch / Metropolitan N.; our God-loving Bishop N.; all the priesthood, civil authorities, and all of you, faithful Christians, may the Lord God remember in His Kingdom, always, now and ever, and unto ages of ages.'\nPeople: Amen. That we may receive the King of all, who comes invisibly upborne by the angelic hosts. Alleluia, alleluia, alleluia!",
      parallelText:
        "Vsekh vas pravoslavnykh [pravovernykh] christian da pomianet Gospod Bog vo Tsarstvii Svoyem... — Amin. Yako da Tsaria vsekh podimem... Alliluia.",
    },
    {
      id: "byz-peace-creed",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand",
      title: "Kiss of Peace & The Symbol of Faith (Nicene-Constantinopolitan Creed)",
      text: "D: Let us love one another, that with one mind we may confess:\nPeople: Father, Son, and Holy Spirit: the Trinity, one in essence and undivided!\nD: The doors! The doors! In wisdom, let us attend!\nAll: I believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible: And in one Lord Jesus Christ, the Son of God, the Only-begotten, begotten of the Father before all ages; Light of Light, true God of true God, begotten, not made, of one essence with the Father, by whom all things were made. Who for us men, and for our salvation, came down from heaven, and was incarnate of the Holy Spirit and the Virgin Mary, and became man; and was crucified also for us under Pontius Pilate, and suffered, and was buried; and the third day He rose again, according to the Scriptures; and ascended into heaven, and sitteth at the right hand of the Father; and He shall come again with glory to judge the living and the dead; whose kingdom shall have no end. And in the Holy Spirit, the Lord, the Giver of life, who proceedeth from the Father; who with the Father and the Son together is worshipped and glorified; who spake by the Prophets. In one, holy, catholic, and apostolic Church. I acknowledge one Baptism for the remission of sins. I look for the resurrection of the dead, and the life of the age to come. Amen.",
      parallelText:
        "Veruyu vo Yedinago Boga Ottsa, Vsederzhitelia, Tvortsa nebu i zemli...",
      explanationNote:
        "Byzantine Catholic Churches profess the original 381 Constantinople text of the Creed in full doctrinal harmony with the Catholic Church (CCC 247–248).",
    },
  ];

  const anaphoraMarianHymn: LiturgyElement = isStBasil
    ? {
        id: "byz-marian-st-basil",
        speaker: "choir",
        speakerLabel: "Choir & People (St. Basil Proper Hymn)",
        posture: "stand",
        postureLabel: "Stand",
        title: "Hymn to the Theotokos — All of Creation Rejoices in Thee",
        text: "All of creation rejoices in thee, O Full of Grace: the assembly of angels and the race of men. O sanctified temple and spiritual paradise, the glory of virgins, from whom God was incarnate and became a Child—our God before the ages. He made thy body into a throne, and thy womb He made more spacious than the heavens. All of creation rejoices in thee, O Full of Grace. Glory to thee!",
        parallelText:
          "O Tebe raduyetsia, Blagodatnaya, vsiakaia tvar, angelskii sobor i chelovecheskii rod...",
        explanationNote:
          "At the Divine Liturgy of St. Basil the Great, 'All of creation rejoices in thee' (O Tebe raduyetsia) replaces 'It is truly meet' (Axion Estin).",
      }
    : {
        id: "byz-marian-axion-estin",
        speaker: "choir",
        speakerLabel: "Choir & People",
        posture: "stand",
        postureLabel: "Stand",
        title: "Hymn to the Theotokos — It Is Truly Meet (Axion Estin)",
        text: "It is truly meet to bless thee, O Theotokos, ever-blessed and most pure, and the Mother of our God. More honorable than the Cherubim, and more glorious beyond compare than the Seraphim: without defilement thou gavest birth to God the Word: true Theotokos, we magnify thee.",
        parallelText:
          "Dostoyno yest yako voistinu blazhiti tia, Bogoroditsu, prisnoblazhennuyu i preneporochnuyu i Mater Boga nashego... (Axion estin os alethos makarizein se tin Theotokon...)",
      };

  const anaphoraElements: LiturgyElement[] = [
    {
      id: "byz-anaphora-opening",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: isStBasil
        ? "Anaphora of St. Basil the Great — Opening Dialogue"
        : "Anaphora of St. John Chrysostom — Opening Dialogue",
      text: "D: Let us stand aright! Let us stand with fear! Let us attend, that we may offer the Holy Oblation in peace.\nPeople: A mercy of peace, a sacrifice of praise.\nP: The grace of our Lord Jesus Christ, and the love of God the Father, and the communion of the Holy Spirit be with you all.\nPeople: And with thy spirit.\nP: Let us lift up our hearts.\nPeople: We lift them up unto the Lord.\nP: Let us give thanks unto the Lord.\nPeople: It is meet and right to worship Father, Son, and Holy Spirit: the Trinity, one in essence and undivided.",
      parallelText:
        "Milost mira, zhertvu khvaleniia. — Gorem imeem serdtsa. — Dostoyno i pravedno yest poklaniatisia Ottsu i Synu i Sviatomu Dukhu...",
    },
    {
      id: "byz-sanctus",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand",
      title: "Triumphal Hymn (Sanctus)",
      text: "Holy, Holy, Holy, Lord of Sabaoth; heaven and earth are full of Thy glory. Hosanna in the highest. Blessed is He that cometh in the name of the Lord. Hosanna in the highest.",
      parallelText:
        "Sviat, Sviat, Sviat Gospod Savaof, ispoln nebo i zemlia slavy Tvoyeya; osanna v vyshnikh...",
    },
    {
      id: "byz-institution-epiclesis",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "bow",
      postureLabel: "Stand & bow deeply (kneel if parish custom on non-Paschal days)",
      title: "Words of Institution, Anamnesis & Epiclesis",
      text: "P: Take, eat; this is My Body, which is broken for you for the remission of sins. — People: Amen.\nP: Drink of it, all of you; this is My Blood of the New Testament, which is shed for you and for many for the remission of sins. — People: Amen.\nP: Thine own of Thine own we offer unto Thee, on behalf of all and for all.\nPeople: We praise Thee, we bless Thee, we give thanks unto Thee, O Lord, and we pray unto Thee, O our God.\n[At the altar, the Priest invokes the Holy Spirit (Epiclesis) to change the Bread and Wine into the precious Body and Blood of Christ.]",
      parallelText:
        "Tvoya ot Tvoikh Tebe prinosiashche o vsekh i za vsia. — Tebe poyem, Tebe blagoslovim, Tebe blagodarim, Gospodi, i molim ti sia, Bozhe nash.",
      explanationNote:
        "In the Byzantine Liturgy, the Words of Institution and the Epiclesis form one unified consecratory prayer through which the Bread and Wine truly become the Body and Blood of Christ (CCC 1353, 1374).",
    },
    anaphoraMarianHymn,
    {
      id: "byz-commemoration-hierarchy",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "stand",
      postureLabel: "Stand",
      title: "Catholic Commemoration of Pope, Patriarch/Metropolitan & Bishop",
      text: "P: Among the first be mindful, O Lord, of our Holy Father N., Pope of Rome; of our Most Reverend Patriarch / Metropolitan N.; and of our God-loving Bishop N., whom do Thou grant unto Thy holy Churches in peace, safety, honor, health, and length of days, rightly dividing the word of Thy truth.\nPeople: And of all mankind (and of each and all).",
      parallelText:
        "V pervikh pomiani, Gospodi, Sviateishago Vselenskago Arkhiereya N., Papu Rimskago... — I vsekh i vsia.",
    },
  ];

  const communionElements: LiturgyElement[] = [
    {
      id: "byz-our-father",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand",
      title: "The Lord's Prayer",
      text: "Our Father, who art in heaven, hallowed be Thy name. Thy kingdom come. Thy will be done, on earth as it is in heaven. Give us this day our daily bread; and forgive us our debts, as we forgive our debtors; and lead us not into temptation, but deliver us from the evil one.\nP: For Thine is the Kingdom, and the power, and the glory, of the Father, and of the Son, and of the Holy Spirit, now, and ever, and unto ages of ages.\nPeople: Amen.",
      parallelText: "Otche nash, Izhe yesi na nebesekh...",
    },
    {
      id: "byz-holy-things",
      speaker: "celebrant",
      speakerLabel: "Priest & People",
      posture: "bow",
      postureLabel: "Stand & bow",
      title: "Elevation — Holy Things Are for the Holy!",
      text: "P: Let us attend! Holy things are for the holy!\nPeople: One is Holy, One is Lord, Jesus Christ, to the glory of God the Father. Amen.",
      parallelText:
        "Sviataya sviatym! — Yedin Sviat, Yedin Gospod, Iisus Christos, vo slavu Boga Ottsa. Amin.",
    },
    {
      id: "byz-pre-communion",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand with arms crossed over chest",
      title: "Pre-Communion Prayer (Isabel Hapgood 1922 — Public Domain)",
      text: "I believe, O Lord, and I confess that Thou art truly the Christ, the Son of the living God, who camest into the world to save sinners, of whom I am chief. And I believe that this is truly Thine own immaculate Body, and that this is truly Thine own precious Blood. Wherefore I pray Thee: have mercy upon me and forgive my transgressions both voluntary and involuntary, of word and of deed, of knowledge and of ignorance; and make me worthy to partake without condemnation of Thine immaculate Mysteries, unto remission of my sins, and unto life everlasting. Amen.\nOf Thy Mystical Supper, O Son of God, accept me today as a communicant; for I will not speak of Thy Mystery to Thine enemies, neither like Judas will I give Thee a kiss; but like the thief will I confess Thee: Remember me, O Lord, in Thy Kingdom. May the communion of Thy Holy Mysteries be neither to my judgment, nor to my condemnation, O Lord, but to the healing of soul and body. Amen.",
      parallelText:
        "Veruyu, Gospodi, i ispoveduyu, yako Ty yesi voistinu Christos, Syn Boga zhivago...",
      explanationNote:
        "Catholics conscious of grave sin must receive the Mystery of Repentance (Confession) prior to approaching the Holy Chalice (CCEO Can. 711; CCC 1385).",
    },
    {
      id: "byz-communion-reception",
      speaker: "rubric",
      posture: "stand",
      postureLabel: "Stand; arms crossed; open mouth wide",
      title: "Reception of Holy Communion (Both Species on the Spoon)",
      text: "P: In the fear of God, and with faith [and love], draw near!\nPeople: Blessed is He that cometh in the name of the Lord; God is the Lord and hath revealed Himself unto us.\nApproach standing with arms crossed over your chest, state your baptismal name softly, tilt your head slightly back, and open your mouth wide so the Priest may place the leavened Body and Blood of Christ gently on your tongue without closing your lips on the spoon.",
    },
    {
      id: "byz-true-light",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand",
      title: "Thanksgiving & Dismissal",
      text: "People: We have seen the True Light! We have received the Heavenly Spirit! We have found the True Faith, worshipping the undivided Trinity, who hath saved us.\nLet our mouths be filled with Thy praise, O Lord, that we may sing of Thy glory...\n[After the Prayer Behind the Ambo:]\nPeople: Blessed be the Name of the Lord, henceforth and forevermore. (3×)\nThe Priest gives the Final Blessing and Dismissal, and the faithful come forward to venerate the Cross and receive Antidoron (blessed bread).",
      parallelText:
        "Videkhom Svet istinnyi, priyakhom Dukha nebesnago... Budi imia Gospodne blagoslovenno ot nyne i do veka. (3×)",
    },
  ];

  return {
    id: `byzantine-${isStBasil ? "st-basil" : "chrysostom"}-${day.dateKey}`,
    riteId: "byzantine_catholic",
    title: liturgyName,
    subtitle: `${day.title}${day.octoechosTone ? ` · Tone ${day.octoechosTone}` : ""} · Byzantine Catholic`,
    parallelLanguageLabel: "Church Slavonic / Greek (Transliteration)",
    sourceAttribution:
      "Isabel Florence Hapgood (1922), Service Book (Public Domain) · Adapted for Byzantine Catholic Communion with Rome",
    copyrightNote:
      "The English liturgical text displayed here is drawn from Isabel Florence Hapgood's 1922 Public Domain Service Book (with authentic Byzantine Catholic commemorations of the Pope of Rome, Patriarch/Metropolitan, and Bishop). Modern eparchial translations (such as the 2006/2007 Ruthenian Revised Divine Liturgy) are protected by copyright; please use your parish pew book alongside this guide.",
    isSpecialDayOrder: isStBasil || isPresanctifiedNote,
    sections: [
      {
        id: "byz-enarxis",
        shortTitle: "Enarxis",
        title: "Enarxis, Antiphons & Little Entrance",
        subtitle: "Opening Blessing, Great Litany, and Trisagion",
        elements: enarxisElements,
      },
      {
        id: "byz-word",
        shortTitle: "Word",
        title: "Liturgy of the Word",
        subtitle: "Prokeimenon, Epistle, Gospel, and Fervent Litany",
        elements: wordElements,
      },
      {
        id: "byz-faithful",
        shortTitle: "Entrance",
        title: "Cherubic Hymn, Great Entrance & Creed",
        subtitle: "Liturgy of the Faithful",
        elements: faithfulElements,
      },
      {
        id: "byz-anaphora",
        shortTitle: "Anaphora",
        title: isStBasil
          ? "Anaphora of St. Basil the Great"
          : "Anaphora of St. John Chrysostom",
        subtitle: "Eucharistic Sacrifice, Epiclesis & Hymn to the Theotokos",
        elements: anaphoraElements,
      },
      {
        id: "byz-communion",
        shortTitle: "Communion",
        title: "Our Father, Communion & Dismissal",
        subtitle: "Holy things are for the holy",
        elements: communionElements,
      },
    ],
  };
}
