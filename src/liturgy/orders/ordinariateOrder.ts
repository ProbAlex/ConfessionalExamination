import type {
  LiturgicalDayInfo,
  LiturgyElement,
  LiturgyOrder,
} from "../types";
import type { LiturgyOrderOptions } from "./romanOrdinaryOrder";

function isGoodFridayOrdinariate(day: LiturgicalDayInfo): boolean {
  return (
    /good_friday|good-friday|lords_passion|passion_of_the_lord/i.test(
      day.lectionaryKey,
    ) ||
    (day.seasonId === "triduum" &&
      /good friday|passion of the lord/i.test(day.title))
  );
}

function shouldIncludeGloriaOrdinariate(day: LiturgicalDayInfo): boolean {
  if (day.seasonId === "triduum") {
    return /holy thursday|lord's supper|easter vigil/i.test(day.title);
  }
  if (
    day.isSunday &&
    (day.seasonId === "advent" ||
      day.seasonId === "lent" ||
      day.seasonId === "pre_lent")
  ) {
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

function buildGoodFridayOrdinariateOrder(day: LiturgicalDayInfo): LiturgyOrder {
  return {
    id: `ordinariate-dw-good-friday-${day.dateKey}`,
    riteId: "ordinariate_dw",
    title: "The Liturgy of the Lord's Passion (Good Friday)",
    subtitle: `${day.title} · Personal Ordinariate (1662/1928 BCP Patrimony)`,
    sourceAttribution:
      "1662 & 1928 Book of Common Prayer Good Friday Patrimony (Public Domain) & Structural Rubrics",
    copyrightNote:
      "The official 2015 Divine Worship: The Missal is protected by copyright. On Good Friday, no Eucharistic Sacrifice or Consecration takes place; Holy Communion is distributed from the Reserved Sacrament consecrated on Maundy Thursday.",
    isSpecialDayOrder: true,
    sections: [
      {
        id: "ord-gf-word",
        shortTitle: "Word",
        title: "Part I: Liturgy of the Word & Passion",
        subtitle: "Silent entry, prostration, Scripture, and St. John's Passion",
        elements: [
          {
            id: "ord-gf-no-consecration",
            speaker: "rubric",
            posture: "kneel",
            postureLabel: "Kneel in silence",
            title: "Silent Entrance & Prostration (No Consecration)",
            text: "The Priest and ministers enter in silence, prostrate before the bare altar, and recite the Good Friday Collect without greeting. There is NO Offertory, NO Roman Canon, and NO Eucharistic Consecration today.",
            explanationNote:
              "In union with the whole Catholic Church, the Personal Ordinariates keep Good Friday without celebrating Mass, gazing in quiet love upon Christ crucified (CCC 1168–1169).",
          },
          {
            id: "ord-gf-first-reading",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit",
            title: "First Reading (Isaiah 52:13–53:12)",
            text: "Follow today's WEB-CE reading of the Fourth Suffering Servant Song in the Readings tab.",
            citationKey: "first_reading",
          },
          {
            id: "ord-gf-psalm",
            speaker: "choir",
            speakerLabel: "Cantor & People",
            posture: "sit",
            postureLabel: "Sit",
            title: "Psalm 31",
            text: "Meditate upon the appointed Psalm of trust in the hour of suffering.",
            citationKey: "psalm",
          },
          {
            id: "ord-gf-second-reading",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit",
            title: "Second Reading (Hebrews 4:14–16; 5:7–9)",
            text: "Christ our High Priest sympathizes with our weaknesses and became the source of eternal salvation.",
            citationKey: "second_reading",
          },
          {
            id: "ord-gf-passion",
            speaker: "celebrant",
            speakerLabel: "Proclamation of the Passion",
            posture: "stand",
            postureLabel: "Stand (kneel at the death of Jesus)",
            title: "The Passion According to St. John (John 18:1–19:42)",
            text: "Stand for the Passion Gospel and kneel in silence when the death of Christ on the Cross is proclaimed. A brief homily follows.",
            citationKey: "gospel",
          },
        ],
      },
      {
        id: "ord-gf-collects",
        shortTitle: "Collects",
        title: "Part II: The Solemn Collects",
        subtitle: "Universal intercessions in Anglican-patrimony prayer-book style",
        elements: [
          {
            id: "ord-gf-solemn-collects",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Stand for bidding, kneel for silent prayer, stand/respond Amen",
            title: "Universal Intercessions for the Church & the World",
            text: "In the noble cadence of the 1662 Good Friday Collects and the Roman Solemn Intercessions, the Church prays for Holy Church, the Pope and Ordinary, all orders of clergy and faithful, Catechumens, Christian unity, the Jewish people, those who do not believe in Christ or God, civil authorities, and all in sorrow or need.",
          },
        ],
      },
      {
        id: "ord-gf-veneration",
        shortTitle: "Cross",
        title: "Part III: Veneration of the Holy Cross",
        subtitle: "Behold the wood of the Cross & the Reproaches",
        elements: [
          {
            id: "ord-gf-ecce-lignum",
            speaker: "celebrant",
            speakerLabel: "Priest & People",
            posture: "kneel",
            postureLabel: "Kneel briefly after each showing",
            title: "Showing of the Cross (Three Times)",
            text: "P: Behold the wood of the Cross, whereon hung the Saviour of the world.\nR: O come, let us worship.",
          },
          {
            id: "ord-gf-reproaches",
            speaker: "rubric",
            posture: "genuflect",
            postureLabel: "Genuflect or bow before the Cross",
            title: "Individual Veneration & Reproaches",
            text: "The faithful come forward to venerate the Cross while the Reproaches ('O my people, what have I done unto thee?'), the Trisagion, and 'Crux Fidelis' are sung.",
          },
        ],
      },
      {
        id: "ord-gf-communion",
        shortTitle: "Communion",
        title: "Part IV: Holy Communion (Reserved Sacrament)",
        subtitle: "From the Maundy Thursday Consecration — Zero Consecration",
        elements: [
          {
            id: "ord-gf-bring-gifts",
            speaker: "rubric",
            posture: "stand",
            postureLabel: "Stand",
            title: "Return of the Blessed Sacrament",
            text: "The altar is dressed with a fair linen cloth and the Blessed Sacrament, consecrated on Maundy Thursday, is brought to the altar in silence. There is NO Offertory and NO Roman Canon.",
          },
          {
            id: "ord-gf-lords-prayer",
            speaker: "people",
            posture: "kneel",
            postureLabel: "Kneel or Stand",
            title: "The Lord's Prayer (1662 BCP — Public Domain)",
            text: "Our Father, which art in heaven, Hallowed be thy Name. Thy kingdom come. Thy will be done, in earth as it is in heaven. Give us this day our daily bread. And forgive us our trespasses, As we forgive them that trespass against us. And lead us not into temptation; But deliver us from evil. Amen.",
          },
          {
            id: "ord-gf-reception",
            speaker: "rubric",
            posture: "kneel",
            postureLabel: "Kneel to receive Holy Communion",
            title: "Ecce Agnus Dei & Reception of Holy Communion",
            text: "After the Centurion's prayer of humility ('Lord, I am not worthy...'), the faithful in a state of grace approach to receive Holy Communion from the Hosts reserved on Maundy Thursday (CCC 1385; CIC Can. 916).",
          },
          {
            id: "ord-gf-dismissal",
            speaker: "celebrant",
            posture: "bow",
            postureLabel: "Bow for Prayer over the People; depart in silence",
            title: "Prayer over the People & Silent Departure",
            text: "Following the Postcommunion Prayer and the Prayer over the People, the ministers and faithful depart in silence.",
          },
        ],
      },
    ],
  };
}

export function buildOrdinariateOrder(
  day: LiturgicalDayInfo,
  _options?: LiturgyOrderOptions,
): LiturgyOrder {
  if (isGoodFridayOrdinariate(day)) {
    return buildGoodFridayOrdinariateOrder(day);
  }
  const includeGloria = shouldIncludeGloriaOrdinariate(day);
  const omitAlleluia =
    day.seasonId === "lent" ||
    day.seasonId === "pre_lent" ||
    day.seasonId === "septuagesima" ||
    day.isPassiontide === true;
  const hasSecondReading =
    day.isSunday || day.rank === "solemnity" || day.rank === "feast";
  const includeCreed = day.isSunday || day.rank === "solemnity";

  const introElements: LiturgyElement[] = [
    {
      id: "ord-sign-cross",
      speaker: "celebrant",
      posture: "stand",
      postureLabel: "Stand",
      title: "Introit & Sign of the Cross",
      text: "In the Name of the Father, and of the Son, and of the Holy Ghost. Amen.",
    },
    {
      id: "ord-collect-purity",
      speaker: "celebrant",
      posture: "stand",
      postureLabel: "Stand",
      title: "Collect for Purity (1662 BCP — Public Domain)",
      text: "Almighty God, unto whom all hearts be open, all desires known, and from whom no secrets are hid: Cleanse the thoughts of our hearts by the inspiration of thy Holy Spirit, that we may perfectly love thee, and worthily magnify thy holy Name; through Christ our Lord. Amen.",
      explanationNote:
        "A beloved prayer from the medieval Sarum Use preserved in the 1662 Book of Common Prayer and carried into Catholic communion through the Personal Ordinariates (Anglicanorum coetibus).",
    },
    {
      id: "ord-summary-law",
      speaker: "celebrant",
      posture: "stand",
      postureLabel: "Stand",
      title: "Summary of the Law (1928 BCP — Public Domain)",
      text: "Hear what our Lord Jesus Christ saith: Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind. This is the first and great commandment. And the second is like unto it: Thou shalt love thy neighbour as thyself. On these two commandments hang all the Law and the Prophets. (Matthew 22:37–40)",
    },
    {
      id: "ord-kyrie",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand",
      title: "Kyrie Eleison",
      text: "Lord, have mercy upon us. (3×)\nChrist, have mercy upon us. (3×)\nLord, have mercy upon us. (3×)",
    },
  ];

  if (includeGloria) {
    introElements.push({
      id: "ord-gloria",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand (bow at the Holy Name)",
      title: "Gloria in Excelsis (1662 BCP — Public Domain)",
      text: "Glory be to God on high, and in earth peace, good will towards men. We praise thee, we bless thee, we worship thee, we glorify thee, we give thanks to thee for thy great glory, O Lord God, heavenly King, God the Father Almighty. O Lord, the only-begotten Son, Jesu Christ; O Lord God, Lamb of God, Son of the Father, that takest away the sins of the world, have mercy upon us. Thou that takest away the sins of the world, have mercy upon us. Thou that takest away the sins of the world, receive our prayer. Thou that sittest at the right hand of God the Father, have mercy upon us. For thou only art holy; thou only art the Lord; thou only, O Christ, with the Holy Ghost, art most high in the glory of God the Father. Amen.",
    });
  } else {
    introElements.push({
      id: "ord-gloria-omitted",
      speaker: "rubric",
      posture: "stand",
      postureLabel: "Stand",
      title: "Gloria Omitted Today",
      text:
        day.seasonId === "advent" ||
        day.seasonId === "lent" ||
        day.seasonId === "pre_lent" ||
        day.seasonId === "septuagesima"
          ? "The Gloria in excelsis is omitted during Advent, Pre-Lent, and Lent except on Solemnities and Feasts."
          : "The Mass proceeds directly from the Kyrie to the Collect of the Day.",
    });
  }

  introElements.push({
    id: "ord-collect",
    speaker: "celebrant",
    posture: "stand",
    postureLabel: "Stand",
    title: "The Collect of the Day",
    text: "P: The Lord be with you.\nR: And with thy spirit.\nP: Let us pray. [The Priest prays the Collect of the Day.] ... Amen.",
  });

  const wordElements: LiturgyElement[] = [
    {
      id: "ord-first-reading",
      speaker: "lector",
      posture: "sit",
      postureLabel: "Sit",
      title: "First Reading",
      text: "Follow today's Scripture in the Readings tab. Respond at the end: Thanks be to God.",
      citationKey: "first_reading",
    },
    {
      id: "ord-psalm",
      speaker: "choir",
      speakerLabel: "Cantor & People",
      posture: "sit",
      postureLabel: "Sit",
      title: "Psalm / Gradual",
      text: "Sing or recite the appointed Psalm.",
      citationKey: "psalm",
    },
  ];

  if (hasSecondReading) {
    wordElements.push({
      id: "ord-second-reading",
      speaker: "lector",
      posture: "sit",
      postureLabel: "Sit",
      title: "Second Reading",
      text: "Proclaimed on Sundays, Solemnities, and Feasts. Respond: Thanks be to God.",
      citationKey: "second_reading",
    });
  }

  wordElements.push(
    {
      id: "ord-gospel-acclamation",
      speaker: "choir",
      speakerLabel: "Cantor & People",
      posture: "stand",
      postureLabel: "Stand",
      title: omitAlleluia ? "Tract / Lenten Acclamation" : "Alleluia & Gospel Verse",
      text: omitAlleluia
        ? "Praise to thee, O Christ, King of eternal glory."
        : "Alleluia, alleluia!",
    },
    {
      id: "ord-gospel",
      speaker: "deacon",
      speakerLabel: "Deacon / Priest",
      posture: "sign_of_cross",
      postureLabel: "Stand & sign forehead, lips, and heart",
      title: "The Holy Gospel",
      text: "P: The Lord be with you. R: And with thy spirit.\nP: A reading from the holy Gospel according to N. R: Glory be to thee, O Lord.\n[At the conclusion:] R: Praise be to thee, O Christ.",
      citationKey: "gospel",
    },
    {
      id: "ord-homily",
      speaker: "celebrant",
      posture: "sit",
      postureLabel: "Sit",
      title: "Sermon / Homily",
      text: "Receive the preaching of the Word.",
    },
  );

  if (includeCreed) {
    wordElements.push({
      id: "ord-creed",
      speaker: "people",
      posture: "stand",
      postureLabel: "Stand (bow or genuflect at the Incarnation)",
      title: "The Nicene Creed (1662 BCP — Public Domain)",
      text: "I believe in one God the Father Almighty, Maker of heaven and earth, And of all things visible and invisible: And in one Lord Jesus Christ, the only-begotten Son of God, Begotten of his Father before all worlds, God of God, Light of Light, Very God of very God, Begotten, not made, Being of one substance with the Father, By whom all things were made: Who for us men, and for our salvation came down from heaven, [Bow profoundly / Genuflect:] And was incarnate by the Holy Ghost of the Virgin Mary, And was made man, And was crucified also for us under Pontius Pilate. He suffered and was buried, And the third day he rose again according to the Scriptures, And ascended into heaven, And sitteth on the right hand of the Father. And he shall come again with glory to judge both the quick and the dead: Whose kingdom shall have no end. And I believe in the Holy Ghost, The Lord and giver of life, Who proceedeth from the Father and the Son, Who with the Father and the Son together is worshipped and glorified, Who spake by the Prophets. And I believe one [holy,] Catholick and Apostolick Church. I acknowledge one Baptism for the remission of sins. And I look for the Resurrection of the dead, And the life of the world to come. Amen.",
      explanationNote:
        "The official 2015 Divine Worship: The Missal confesses 'one, holy, Catholic, and Apostolic Church' in full harmony with the Nicene-Constantinopolitan Creed (CCC 811); the word 'holy' was omitted in the historical 1662 Book of Common Prayer printing.",
    });
  }

  return {
    id: `ordinariate-dw-${day.dateKey}`,
    riteId: "ordinariate_dw",
    title: "Order of Mass (Ordinariate Patrimony)",
    subtitle: `${day.title} · Personal Ordinariate (1662/1928 BCP Public Domain Patrimony)`,
    sourceAttribution:
      "1662 & 1928 Book of Common Prayer (Public Domain Patrimonial Texts) & Roman Canon Structural Guide",
    copyrightNote:
      "The official 2015 Divine Worship: The Missal (approved by the Holy See for the Personal Ordinariates established under Anglicanorum coetibus) is protected by copyright. This Pew Mode provides Public Domain 1662/1928 BCP patrimonial prayers alongside structural rubrics and postures; please consult your parish pew missal for the official 2015 Divine Worship texts.",
    sections: [
      {
        id: "ord-intro",
        shortTitle: "Intro",
        title: "Introductory Rites",
        subtitle: "Collect for Purity, Summary of the Law, Kyrie, and Gloria",
        elements: introElements,
      },
      {
        id: "ord-word",
        shortTitle: "Word",
        title: includeCreed ? "Liturgy of the Word & Creed" : "Liturgy of the Word",
        subtitle: includeCreed
          ? "Scripture, Homily, and Nicene Creed"
          : "Scripture and Homily",
        elements: wordElements,
      },
      {
        id: "ord-penitential",
        shortTitle: "Penitential",
        title: "Prayers of the People & Penitential Rite",
        subtitle: "General Confession, Absolution, and the Comfortable Words",
        elements: [
          {
            id: "ord-intercessions",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand or Kneel",
            title: "Prayers of the People",
            text: "Pray for the whole state of Christ's Church—the Pope, Ordinary, clergy, civil authorities, the suffering, and the faithful departed.",
          },
          {
            id: "ord-invitation",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel",
            title: "Invitation to Confession (1662 BCP — Public Domain)",
            text: "Ye that do truly and earnestly repent you of your sins, and are in love and charity with your neighbours, and intend to lead a new life, following the commandments of God, and walking from henceforth in his holy ways: Draw near with faith, and take this holy Sacrament to your comfort; and make your humble confession to Almighty God, meekly kneeling upon your knees.",
          },
          {
            id: "ord-general-confession",
            speaker: "people",
            posture: "kneel",
            postureLabel: "Kneel",
            title: "General Confession (1662 BCP — Public Domain)",
            text: "Almighty God, Father of our Lord Jesus Christ, Maker of all things, Judge of all men: We acknowledge and bewail our manifold sins and wickedness, Which we, from time to time, most grievously have committed, By thought, word, and deed, Against thy Divine Majesty, Provoking most justly thy wrath and indignation against us. We do earnestly repent, And are heartily sorry for these our misdoings; The remembrance of them is grievous unto us; The burden of them is intolerable. Have mercy upon us, Have mercy upon us, most merciful Father; For thy Son our Lord Jesus Christ's sake, Forgive us all that is past; And grant that we may ever hereafter Serve and please thee In newness of life, To the honour and glory of thy Name; Through Jesus Christ our Lord. Amen.",
          },
          {
            id: "ord-absolution",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel & make the Sign of the Cross",
            title: "Pronouncement of Absolution",
            text: "The Priest stands and pronounces the liturgical absolution over the kneeling faithful. (Note: As in all Latin Rite Masses, this remits venial sin; mortal sin requires individual sacramental Confession — CCC 1385, 1456.)",
          },
          {
            id: "ord-comfortable-words",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel or Sit",
            title: "The Comfortable Words (1662 BCP — Public Domain)",
            text: "Hear what comfortable words our Saviour Christ saith unto all that truly turn to him:\n• Come unto me all that travail and are heavy laden, and I will refresh you. (Matthew 11:28)\n• So God loved the world, that he gave his only-begotten Son, to the end that all that believe in him should not perish, but have everlasting life. (John 3:16)\nHear also what Saint Paul saith:\n• This is a true saying, and worthy of all men to be received, That Christ Jesus came into the world to save sinners. (1 Timothy 1:15)\nHear also what Saint John saith:\n• If any man sin, we have an Advocate with the Father, Jesus Christ the righteous; and he is the propitiation for our sins. (1 John 2:1–2)",
          },
        ],
      },
      {
        id: "ord-eucharist",
        shortTitle: "Eucharist",
        title: "Offertory & The Roman Canon",
        subtitle: "Sursum Corda, Sanctus, and Eucharistic Sacrifice",
        elements: [
          {
            id: "ord-offertory",
            speaker: "celebrant",
            posture: "sit",
            postureLabel: "Sit, then stand at 'Pray, brethren'",
            title: "Offertory & Orate, Fratres",
            text: "The bread and wine are prepared at the altar. Stand when the Priest invites the assembly to pray that our sacrifice may be acceptable to God the Father Almighty.",
          },
          {
            id: "ord-preface-sanctus",
            speaker: "celebrant",
            speakerLabel: "Priest & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Sursum Corda & Sanctus (1662 BCP — Public Domain)",
            text: "P: The Lord be with you. R: And with thy spirit.\nP: Lift up your hearts. R: We lift them up unto the Lord.\nP: Let us give thanks unto our Lord God. R: It is meet and right so to do.\n[After the Preface, all sing:]\nHoly, Holy, Holy, Lord God of hosts, heaven and earth are full of thy glory: Glory be to thee, O Lord most High. Blessed is he that cometh in the name of the Lord. Hosanna in the highest.",
          },
          {
            id: "ord-roman-canon",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel",
            title: "The Roman Canon (Structural Outline)",
            text: "Kneel in deep reverence as the Priest prays the Roman Canon (in prayer-book English in the official 2015 Divine Worship missal), commemorating the Pope, Ordinary, living, and saints. At the Consecration and Elevation of the Sacred Host and Chalice, adore Christ truly present in Body, Blood, Soul, and Divinity (CCC 1374). Proclaim the Mystery of Faith and the Great Amen.",
            explanationNote:
              "Personal Ordinariate Masses celebrate the fullness of Catholic Eucharistic faith using the Roman Canon clothed in sacral English patrimony.",
          },
        ],
      },
      {
        id: "ord-communion",
        shortTitle: "Communion",
        title: "Communion Rite",
        subtitle: "Lord's Prayer, Prayer of Humble Access, and Thanksgiving",
        elements: [
          {
            id: "ord-lords-prayer",
            speaker: "people",
            posture: "kneel",
            postureLabel: "Kneel or Stand",
            title: "The Lord's Prayer (1662 BCP — Public Domain)",
            text: "Our Father, which art in heaven, Hallowed be thy Name. Thy kingdom come. Thy will be done, in earth as it is in heaven. Give us this day our daily bread. And forgive us our trespasses, As we forgive them that trespass against us. And lead us not into temptation; But deliver us from evil. Amen.",
          },
          {
            id: "ord-agnus-dei",
            speaker: "people",
            posture: "kneel",
            postureLabel: "Kneel",
            title: "Peace & Agnus Dei",
            text: "O Lamb of God, that takest away the sins of the world, have mercy upon us. (2×)\nO Lamb of God, that takest away the sins of the world, grant us thy peace.",
          },
          {
            id: "ord-humble-access",
            speaker: "people",
            posture: "kneel",
            postureLabel: "Kneel",
            title: "Prayer of Humble Access (1928 BCP — Public Domain)",
            text: "We do not presume to come to this thy Table, O merciful Lord, trusting in our own righteousness, but in thy manifold and great mercies. We are not worthy so much as to gather up the crumbs under thy Table. But thou art the same Lord, whose property is always to have mercy: Grant us therefore, gracious Lord, so to eat the flesh of thy dear Son Jesus Christ, and to drink his blood, that our sinful bodies may be made clean by his body, and our souls washed through his most precious blood, and that we may evermore dwell in him, and he in us. Amen.",
            explanationNote:
              "One of the jewels of the English liturgical patrimony, expressing profound Eucharistic humility inspired by the Canaanite woman (Matt 15:27) and St. John Chrysostom.",
          },
          {
            id: "ord-reception",
            speaker: "rubric",
            posture: "kneel",
            postureLabel: "Kneel at the altar rail",
            title: "Ecce Agnus Dei & Holy Communion",
            text: "Respond with the Centurion's prayer ('Lord, I am not worthy...') and approach to receive Holy Communion reverently, traditionally kneeling at the rail, if in a state of grace (CCC 1385; CIC Can. 916).",
          },
          {
            id: "ord-postcommunion",
            speaker: "people",
            posture: "kneel",
            postureLabel: "Kneel",
            title: "Post-Communion Thanksgiving (1662 BCP — Public Domain)",
            text: "Almighty and everliving God, we most heartily thank thee, for that thou dost vouchsafe to feed us, who have duly received these holy mysteries, with the spiritual food of the most precious Body and Blood of thy Son our Saviour Jesus Christ; and dost assure us thereby of thy favour and goodness towards us; and that we are very members incorporate in the mystical body of thy Son, which is the blessed company of all faithful people; and are also heirs through hope of thy everlasting kingdom, by the merits of the most precious death and passion of thy dear Son. And we most humbly beseech thee, O heavenly Father, so to assist us with thy grace, that we may continue in that holy fellowship, and do all such good works as thou hast prepared for us to walk in; through Jesus Christ our Lord, to whom, with thee and the Holy Ghost, be all honour and glory, world without end. Amen.",
          },
        ],
      },
      {
        id: "ord-concluding",
        shortTitle: "Last Gospel",
        title: "Blessing, Dismissal & Last Gospel",
        subtitle: "Sent forth in Christ, the Word made Flesh",
        elements: [
          {
            id: "ord-blessing-dismissal",
            speaker: "celebrant",
            posture: "sign_of_cross",
            postureLabel: "Kneel for Blessing, then Stand",
            title: "Dismissal & Final Blessing",
            text: "The Priest gives the Final Blessing in the Name of the Father, the Son, and the Holy Ghost, and dismisses the assembly in peace: 'Go in peace.' — 'Thanks be to God.'",
          },
          {
            id: "ord-last-gospel",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand (genuflect at 'And the Word was made flesh')",
            title: "The Last Gospel (John 1:1–14 — Public Domain)",
            text: "In the beginning was the Word, and the Word was with God, and the Word was God. The same was in the beginning with God. All things were made by him; and without him was not any thing made that was made. In him was life; and the life was the light of men. And the light shineth in darkness; and the darkness comprehended it not... [GENUFLECT:] AND THE WORD WAS MADE FLESH, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth.\nR: Thanks be to God.",
          },
        ],
      },
    ],
  };
}
