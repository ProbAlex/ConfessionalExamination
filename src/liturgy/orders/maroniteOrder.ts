import type { LiturgicalDayInfo, LiturgyOrder } from "../types";
import type { LiturgyOrderOptions } from "./romanOrdinaryOrder";

function isGoodFridayMaronite(day: LiturgicalDayInfo): boolean {
  return (
    /good_friday|great_friday/i.test(day.lectionaryKey) ||
    ((day.seasonId === "great_lent" ||
      day.seasonId === "triduum" ||
      day.seasonId === "holy_week") &&
      /great friday|good friday|crucifixion/i.test(day.title))
  );
}

function buildGoodFridayMaroniteOrder(day: LiturgicalDayInfo): LiturgyOrder {
  return {
    id: `maronite-good-friday-${day.dateKey}`,
    riteId: "maronite",
    title: "Great Friday of the Crucifixion (Signing of the Chalice & Adoration)",
    subtitle: `${day.title} · Maronite Catholic Church (No Anaphora / No Consecration)`,
    parallelLanguageLabel: "West Syriac (Transliteration)",
    sourceAttribution:
      "Structural Rubrics of the Maronite Passion Week (Hasho) · Ancient Syriac Acclamations & Public Domain Prayers",
    copyrightNote:
      "The official Maronite Service of the Great Friday of the Crucifixion is protected by copyright. No Holy Qurbono (no Anaphora, no Institution Narrative, no Epiclesis, and no Consecration) is celebrated today.",
    isSpecialDayOrder: true,
    sections: [
      {
        id: "mar-gf-word",
        shortTitle: "Word",
        title: "Part I: Incense & Liturgy of the Word",
        subtitle: "Hoosooyo, Qadishat Aloho, and Passion of the Lord",
        elements: [
          {
            id: "mar-gf-no-qurbono",
            speaker: "rubric",
            posture: "stand",
            postureLabel: "Stand in solemn mourning",
            title: "No Holy Qurbono / No Consecration on Great Friday",
            text: "On Great Friday of the Crucifixion, the Maronite Church does NOT celebrate the Anaphora or consecrate bread and wine. Instead, the faithful keep watch through the Liturgy of the Word, the Rite of the Signing of the Chalice (Rishmat al-Kas), and the Adoration and Burial Procession of the Cross (Sajdeh).",
            explanationNote:
              "This deeply moving Antiochene rite unites the parish with Christ crucified and entombed, keeping strictly the fast prescribed by Maronite particular law (CCEO Can. 882).",
          },
          {
            id: "mar-gf-qadishat",
            speaker: "people",
            posture: "sign_of_cross",
            postureLabel: "Stand & cross yourself",
            title: "Qadishat Aloho (West Syriac Trisagion)",
            text: "Holy art Thou, O God; Holy art Thou, O Strong One; Holy art Thou, O Immortal One, who wast crucified for us, have mercy on us. (3×)",
            parallelText:
              "Qadishat Aloho, Qadishat Hayeltono, Qadishat Lo Moyuto, d'estlebt hlofayn etraham 'alayn.",
          },
          {
            id: "mar-gf-readings",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit for readings; stand for the Passion Gospel",
            title: "Prophecy, Epistle & Passion Gospel",
            text: "Listen to Isaiah 52:13–53:12, the Apostolic reading, and the solemn Passion Gospel of our Lord Jesus Christ (open the Readings tab for WEB-CE text).",
            citationKey: "gospel",
          },
        ],
      },
      {
        id: "mar-gf-signing",
        shortTitle: "Signing",
        title: "Part II: Rite of the Signing of the Chalice (Rishmat al-Kas)",
        subtitle: "Presanctified Host from Thursday of the Mysteries — Zero Consecration",
        elements: [
          {
            id: "mar-gf-rishmat",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Stand / Bow deeply in adoration",
            title: "Signing of the Unconsecrated Chalice with the Presanctified Host",
            text: "The Priest prepares a chalice of unconsecrated wine mixed with water—there is NO Anaphora, NO Words of Institution, NO Epiclesis, and NO Consecration. Reverently taking a Presanctified Host consecrated on Thursday of the Mysteries, he signs the chalice in the form of a cross, recalling the blood and water that flowed from Christ's pierced side (John 19:34). The faithful in a state of grace may then receive Holy Communion from the Presanctified Host (CCEO Can. 711; CCC 1385).",
            parallelText: "Rishmat al-Kas · Abun d'bashmayo",
          },
        ],
      },
      {
        id: "mar-gf-adoration",
        shortTitle: "Cross",
        title: "Part III: Adoration & Procession of the Cross (Sajdeh)",
        subtitle: "Funeral procession and entombment of the Crucified",
        elements: [
          {
            id: "mar-gf-sajdeh",
            speaker: "choir",
            speakerLabel: "Clergy & People",
            posture: "kneel",
            postureLabel: "Genuflect / Process with candles",
            title: "Funeral Bier, Lamentations & Veneration",
            text: "The crucifix is veiled in white linen with fragrant herbs and spices, lifted upon a bier, and carried in solemn procession through the church while the faithful sing Syriac lamentations and the Trisagion. At the conclusion, the people venerate the wounded Christ laid in the tomb.",
            parallelText: "Etraham 'alayn Moryo!",
          },
          {
            id: "mar-gf-dismissal",
            speaker: "rubric",
            posture: "bow",
            postureLabel: "Bow and depart in silence",
            title: "Silent Departure",
            text: "The lights remain dimmed and the faithful depart in hushed anticipation of the Saturday of the Light and the Glorious Resurrection.",
          },
        ],
      },
    ],
  };
}

export function buildMaroniteOrder(
  day: LiturgicalDayInfo,
  _options?: LiturgyOrderOptions,
): LiturgyOrder {
  if (isGoodFridayMaronite(day)) {
    return buildGoodFridayMaroniteOrder(day);
  }
  return {
    id: `maronite-qurbono-${day.dateKey}`,
    riteId: "maronite",
    title: "The Holy Qurbono (Anaphora of the Twelve Apostles)",
    subtitle: `${day.title} · Maronite Catholic Church (West Syriac Rite)`,
    parallelLanguageLabel: "West Syriac (Transliteration)",
    sourceAttribution:
      "Structural Rubrics of the Maronite Holy Qurbono · Ancient Syriac Acclamations & Public Domain Prayers",
    copyrightNote:
      "The official English Book of Offering (Qurbono) published by the Maronite Eparchies is protected by copyright. This Pew Mode provides structural liturgical rubrics, posture cues, ancient West Syriac acclamations, Public Domain prayers, and Catechism reflections for use alongside your parish Book of Offering.",
    sections: [
      {
        id: "mar-hoosooyo",
        shortTitle: "Incense",
        title: "Preparation & Service of Incense (Hoosooyo)",
        subtitle: "Opening Doxology, Proemion, Sedro, and Etro",
        elements: [
          {
            id: "mar-opening-doxology",
            speaker: "celebrant",
            speakerLabel: "Priest & People",
            posture: "sign_of_cross",
            postureLabel: "Stand & make the Sign of the Cross",
            title: "Opening Doxology",
            text: "Glory be to the Father, and to the Son, and to the Holy Spirit, now and forever.\nPeople: Amen.",
            parallelText:
              "Shubho l'Abo w'l'Bro w'l'Ruho Qadisho, men 'olam w'adamo l'olam 'olmin. — Amin.",
          },
          {
            id: "mar-hoosooyo-sedro",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand (or sit during the Sedro per parish custom)",
            title: "Hoosooyo (Prayer of Forgiveness), Proemion & Sedro",
            text: "The Priest places incense into the censer and prays the Proemion (introduction) and Sedro (poetic prayer of repentance, mercy, and praise proper to the liturgical season), while the fragrance of incense fills the sanctuary as a sign of the prayers of the saints rising before God (Rev 8:4).",
            parallelText: "Hoosooyo · Proemion · Sedro · Etro",
            explanationNote:
              "The Hoosooyo ('propitiation / forgiveness') is a distinctive jewel of the Antiochene West Syriac liturgy, preparing the congregation in contrition before hearing the Word of God.",
          },
        ],
      },
      {
        id: "mar-word",
        shortTitle: "Word",
        title: "Liturgy of the Word",
        subtitle: "Qadishat Aloho, Mazmooro, Epistle, and Holy Gospel",
        elements: [
          {
            id: "mar-qadishat-aloho",
            speaker: "people",
            posture: "sign_of_cross",
            postureLabel: "Stand & cross yourself",
            title: "Qadishat Aloho (West Syriac Trisagion)",
            text: "Holy art Thou, O God; Holy art Thou, O Strong One; Holy art Thou, O Immortal One, who wast crucified for us, have mercy on us. (Sung three times.)",
            parallelText:
              "Qadishat Aloho, Qadishat Hayeltono, Qadishat Lo Moyuto, d'estlebt hlofayn etraham 'alayn. (3×)",
            explanationNote:
              "In the Antiochene Syriac tradition, the Trisagion is addressed directly to Christ, the Second Person of the Trinity, who suffered on the Cross for our salvation.",
          },
          {
            id: "mar-mazmooro",
            speaker: "choir",
            speakerLabel: "Cantor & People",
            posture: "sit",
            postureLabel: "Sit",
            title: "Mazmooro (Psalm of the Readings)",
            text: "Listen and respond to the Psalm preparing our hearts for the Apostolic reading.",
            citationKey: "psalm",
          },
          {
            id: "mar-epistle",
            speaker: "lector",
            posture: "sit",
            postureLabel: "Sit",
            title: "The Epistle",
            text: "Proclaimed from the letters of St. Paul or the Catholic Epistles (open the Readings tab for today's WEB-CE text). At the end, praise Christ for His Apostles.",
            parallelText: "Shubho l'Moryo d'Shlihe.",
            citationKey: "first_reading",
          },
          {
            id: "mar-gospel",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand",
            title: "Halleluia & Proclamation of the Holy Gospel",
            text: "Candle-bearers and incense honor the Book of the Gospels. The Priest greets the assembly ('Peace be with you' — 'And with your spirit') and proclaims the Gospel of our Lord Jesus Christ, followed by the Homily.",
            parallelText: "Shlomo l'kulkhon. — W'am ruho dilokh.",
            citationKey: "gospel",
          },
        ],
      },
      {
        id: "mar-creed-offering",
        shortTitle: "Offering",
        title: "Profession of Faith, Offering & Peace",
        subtitle: "Nicene Creed, Transfer of the Gifts, and Rite of Peace",
        elements: [
          {
            id: "mar-creed",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand (bow at the Incarnation)",
            title: "Nicene-Constantinopolitan Creed (Traditional PD)",
            text: "We believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible. And in one Lord Jesus Christ, the only-begotten Son of God, born of the Father before all ages... who for us men and for our salvation came down from heaven, and was incarnate by the Holy Spirit of the Virgin Mary, and became man...",
            parallelText: "Mhaymninan b'had Aloho Abo Ahid Kul...",
          },
          {
            id: "mar-offering-gifts",
            speaker: "celebrant",
            posture: "sit",
            postureLabel: "Sit, then Stand",
            title: "Rite of the Offering (Qorbono)",
            text: "The bread and wine are brought to the altar while the assembly sings the Hymn of the Offering, uniting our prayers and intentions with the unbloody Sacrifice.",
          },
          {
            id: "mar-shlomo",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand",
            title: "Rite of Peace (Shlomo)",
            text: "The Priest receives the peace from the altar and passes it to the ministers, who carry it down through the pews: clasp hands gently with your neighbor and exchange Christ's peace.",
            parallelText: "Shlomo d'Moryo 'amokh / 'amakh.",
            explanationNote:
              "In the Maronite liturgy, peace flows visibly from Christ on the altar through the sanctuary into the entire congregation (CCC 1348).",
          },
        ],
      },
      {
        id: "mar-anaphora",
        shortTitle: "Anaphora",
        title: "Anaphora of the Twelve Apostles",
        subtitle: "Sanctus, Words of Institution, Epiclesis, and Commemorations",
        elements: [
          {
            id: "mar-anaphora-dialogue",
            speaker: "celebrant",
            speakerLabel: "Priest & People",
            posture: "stand",
            postureLabel: "Stand",
            title: "Anaphora Dialogue & Qadish (Sanctus)",
            text: "P: The love of God the Father, the grace of the only-begotten Son, and the communion and indwelling of the Holy Spirit be with you all.\nPeople: And with your spirit.\nP: Lift up your thoughts and minds and hearts.\nPeople: We lift them up to the Lord.\nAll: Holy, Holy, Holy, Lord God of Hosts; heaven and earth are full of Your glory. Hosanna in the highest!",
            parallelText:
              "Qadish, Qadish, Qadish Moryo Hayeltono. Mlen shmayo w'ar'o men shubheh. Ush'ano b'amrome.",
          },
          {
            id: "mar-institution",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel or Bow deeply in adoration",
            title: "Words of Institution & Elevation (Syriac Aramaic)",
            text: "The Priest chants the Words of Institution in the Lord's own Syriac-Aramaic tongue over the Bread and the Chalice, elevating the Sacred Body and Precious Blood while the assembly adores Christ truly present (CCC 1374). Respond in faith to the Anamnesis.",
            parallelText:
              "Hono'u Pagro dil... Honow Koso d'Admo dil...",
          },
          {
            id: "mar-epiclesis",
            speaker: "celebrant",
            posture: "kneel",
            postureLabel: "Kneel or Bow",
            title: "Epiclesis (Invocation of the Holy Spirit)",
            text: "Fluttering his hands over the Sacred Mysteries like the wings of the Spirit hovering over creation, the Priest cries aloud three times: 'Have mercy on me, O God, in Your goodness...' — and the people respond: 'Have mercy on us, O Lord!'",
            parallelText: "Etraham 'alayn Moryo!",
          },
          {
            id: "mar-commemorations",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand",
            title: "Commemorations (Diptychs)",
            text: "The Priest offers the Sacrifice in communion with our Holy Father N., Pope of Rome, our Maronite Patriarch of Antioch and all the East, our Eparchial Bishop, all clergy, the Mother of God, St. Maron and the saints, and all the faithful departed.",
          },
        ],
      },
      {
        id: "mar-communion",
        shortTitle: "Communion",
        title: "Fraction, Our Father & Holy Communion",
        subtitle: "Signing of the Mysteries and Reception of Christ",
        elements: [
          {
            id: "mar-fraction",
            speaker: "celebrant",
            posture: "stand",
            postureLabel: "Stand",
            title: "Rite of Fraction, Signing & Mingling",
            text: "The Priest breaks the Sacred Host, signs the Precious Blood with a particle, and unites Body and Blood while chanting the poignant Prayer of Fraction in praise of the Lamb of God.",
          },
          {
            id: "mar-abun",
            speaker: "people",
            posture: "stand",
            postureLabel: "Stand",
            title: "The Lord's Prayer (Abun d'bashmayo)",
            text: "Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.",
            parallelText:
              "Abun d'bashmayo, nethqadash shmokh, tithe malkuthokh, nehwe sebyonokh aykano d'bashmayo of b'ar'o...",
          },
          {
            id: "mar-holy-things-communion",
            speaker: "celebrant",
            speakerLabel: "Priest & People",
            posture: "bow",
            postureLabel: "Stand & bow; approach reverently",
            title: "Invitation & Holy Communion",
            text: "P: Holy things to the holy, with perfection, purity, and sanctity!\nPeople: One Holy Father, One Holy Son, One Holy Spirit! Blessed be the Name of the Lord...\nApproach to receive Holy Communion (customarily by intinction on the tongue) if in a state of grace (CCEO Can. 711; CCC 1385), followed by a Hymn of Thanksgiving.",
            parallelText: "Qudshe l'qadishe!",
          },
        ],
      },
      {
        id: "mar-huttomo",
        shortTitle: "Huttomo",
        title: "Final Blessing (Huttomo)",
        subtitle: "Sent forth in the peace and mercy of Christ",
        elements: [
          {
            id: "mar-blessing",
            speaker: "celebrant",
            posture: "sign_of_cross",
            postureLabel: "Stand & make the Sign of the Cross",
            title: "Huttomo (Concluding Blessing & Hymn)",
            text: "The Priest imparts the final Trinitarian blessing ('Go in peace, my beloved brothers and sisters...') and the assembly sings the seasonal Huttomo (concluding hymn), carrying the blessing of the Holy Qurbono into daily life.",
            parallelText: "Zel b'shlomo! — B'hube d'Moryo!",
          },
        ],
      },
    ],
  };
}
