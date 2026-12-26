import type {
  LiturgicalRiteId,
  RiteVariant,
  TraditionId,
} from "@/traditions/types";
import { getRiteProfile } from "@/traditions/ritesCatalog";

const ALL_CATHOLIC_RITES: LiturgicalRiteId[] = [
  "roman_ordinary",
  "roman_1962",
  "ordinariate_dw",
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

export const RITE_VARIANTS: RiteVariant[] = [
  // ─── Roman Rite (Ordinary Form) ─────────────────────────────────────────────
  {
    id: "order_of_penance_2023",
    tradition: "catholic",
    rites: ["roman_ordinary"],
    title: "Order of Penance (2023 Revised Edition)",
    shortTitle: "Order of Penance (2023)",
    subtitle: "Current English liturgical rite of individual confession",
    source: "Order of Penance (ICEL / USCCB, 2023)",
    copyrightNotice:
      "Short liturgical excerpts from the Order of Penance © 2023 International Commission on English in the Liturgy, Inc. (ICEL). All rights reserved.",
    isDefault: true,
    openingNote:
      "Approach in peace and trust. The priest acts in the person of Christ the Good Shepherd, who rejoices to welcome you home (CCC 1465).",
    steps: [
      {
        id: "cath-2023-greeting",
        title: "Sign of the Cross & Greeting",
        speaker: "both",
        rubric:
          "Kneel behind the screen or sit face-to-face, and make the Sign of the Cross.",
        text: "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.",
        responseText:
          'Priest: "May the Lord be in your heart and help you to confess your sins with true sorrow." (or another brief welcome)',
      },
      {
        id: "cath-2023-scripture",
        title: "Reading of the Word of God (Optional)",
        speaker: "confessor",
        rubric:
          "The priest may read a short verse of Scripture proclaiming God's mercy.",
        text: "Listen peacefully as the priest reminds you of God's patience and desire to forgive.",
      },
      {
        id: "cath-2023-opening",
        title: "Opening Formula",
        speaker: "penitent",
        rubric:
          "Share simply how long it has been since your last confession.",
        text: "Bless me, Father, for I have sinned. {{ELAPSED_PHRASE}} These are my sins:",
      },
      {
        id: "cath-2023-confession",
        title: "Confession of Sins",
        speaker: "penitent",
        rubric:
          "Confess any mortal sins by kind and approximate number (CCC 1456), along with any venial sins you wish to offer to God's healing grace.",
        text: 'Speak plainly and honestly. When you finish, conclude with: "For these and all the sins of my past life, especially those I may have forgotten, I am truly sorry."',
        showSinList: true,
      },
      {
        id: "cath-2023-counsel-penance",
        title: "Counsel & Acceptance of Penance",
        speaker: "confessor",
        rubric:
          "Listen attentively to the priest's words of encouragement and remember the penance he assigns.",
        text: "The priest offers brief pastoral counsel and assigns an act of penance (a prayer, work of mercy, or sacrifice) to aid your healing and renewal (CCC 1459).",
      },
      {
        id: "cath-2023-contrition",
        title: "Act of Contrition",
        speaker: "penitent",
        rubric:
          "When invited by the priest, pray your Act of Contrition from the heart.",
        text: "Express your sorrow for sin and your firm resolve, with God's grace, to amend your life.",
        showActOfContrition: true,
      },
      {
        id: "cath-2023-absolution",
        title: "Prayer of Absolution",
        speaker: "confessor",
        rubric:
          "Bow your head as the priest extends his hands over you. Make the Sign of the Cross at the final words.",
        text: "God, the Father of mercies, through the Death and Resurrection of his Son has reconciled the world to himself and poured out the Holy Spirit for the forgiveness of sins; through the ministry of the Church may God grant you pardon and peace.\n\nAND I ABSOLVE YOU FROM YOUR SINS IN THE NAME OF THE FATHER, AND OF THE SON, + AND OF THE HOLY SPIRIT.",
        responseText: 'Penitent: "Amen."',
        note: "Includes the 2023 revised English translation of the Order of Penance ('poured out the Holy Spirit' and 'may God grant you pardon and peace').",
      },
      {
        id: "cath-2023-dismissal",
        title: "Proclamation of Praise & Dismissal",
        speaker: "both",
        rubric: "Respond with gratitude before leaving the confessional.",
        text: 'Priest: "Give thanks to the Lord, for he is good."',
        responseText:
          'Penitent: "For his mercy endures forever."\nPriest: "The Lord has freed you from your sins. Go in peace."\nPenitent: "Thanks be to God."',
      },
    ],
  },

  // ─── Roman Rite (1962 Traditional Latin Mass / Rituale Romanum) ─────────────
  {
    id: "rituale_1962_parallel",
    tradition: "catholic",
    rites: ["roman_1962"],
    title: "Rituale Romanum (1962 Parallel Latin-English)",
    shortTitle: "Rituale 1962 (Latin)",
    subtitle: "Traditional Latin rite of Penance with pre-1931 English",
    source:
      "Rituale Romanum (1962), Tit. IV, Cap. II; Public Domain English (pre-1931)",
    parallelLanguageLabel: "Latin",
    openingNote:
      "In the 1962 Rituale Romanum, the confessor absolves in Latin using the immemorial formula of the Roman Church. Approach in calm trust, confessing mortal sins by kind and number (CCC 1456; CIC 1983).",
    steps: [
      {
        id: "tlm-1962-blessing",
        title: "Sign of the Cross & Benedicite",
        speaker: "both",
        rubric:
          "Kneel in the confessional, make the Sign of the Cross, and ask the priest's blessing.",
        text: "In the Name of the Father, and of the Son, and of the Holy Ghost. Amen.\n\nBless me, Father, for I have sinned. {{ELAPSED_PHRASE}}",
        parallelLabel: "Latin",
        parallelText:
          "In nomine Patris, et Filii, et Spiritus Sancti. Amen.\n\nBenedicite, Pater, quia peccavi.\n\nSacerdos: Dominus sit in corde tuo et in labiis tuis, ut rite confitearis omnia peccata tua: in nomine Patris, et Filii, + et Spiritus Sancti. Amen.",
        responseText:
          'Priest: "The Lord be in thy heart and on thy lips, that thou mayest rightly confess all thy sins: in the Name of the Father, and of the Son, + and of the Holy Ghost. Amen."',
      },
      {
        id: "tlm-1962-confiteor",
        title: "First Part of the Confiteor",
        speaker: "penitent",
        rubric:
          "Recite the traditional Confiteor up to 'through my most grievous fault,' striking your breast gently three times.",
        text: "I confess to Almighty God, to blessed Mary ever Virgin, to blessed Michael the Archangel, to blessed John the Baptist, to the holy Apostles Peter and Paul, to all the Saints, and to you, Father, that I have sinned exceedingly in thought, word, and deed: through my fault, through my fault, through my most grievous fault.",
        parallelLabel: "Latin",
        parallelText:
          "Confiteor Deo omnipotenti, beatae Mariae semper Virgini, beato Michaeli Archangelo, beato Ioanni Baptistae, sanctis Apostolis Petro et Paulo, omnibus Sanctis, et tibi, Pater: quia peccavi nimis cogitatione, verbo, et opere: mea culpa, mea culpa, mea maxima culpa.",
      },
      {
        id: "tlm-1962-confession",
        title: "Accusation of Sins & Closing of the Confiteor",
        speaker: "penitent",
        rubric:
          "Confess mortal sins by kind and approximate number, and any venial sins you desire to submit to the Keys. Then finish the Confiteor.",
        text: 'Speak your sins simply and completely. When finished, conclude:\n\n"For these and all the sins of my past life I am heartily sorry. Therefore I beseech blessed Mary ever Virgin, blessed Michael the Archangel, blessed John the Baptist, the holy Apostles Peter and Paul, all the Saints, and you, Father, to pray to the Lord our God for me."',
        parallelLabel: "Latin",
        parallelText:
          "Ideo precor beatam Mariam semper Virginem, beatum Michaelem Archangelum, beatum Ioannem Baptistam, sanctos Apostolos Petrum et Paulum, omnes Sanctos, et te, Pater, orare pro me ad Dominum Deum nostrum.",
        showSinList: true,
      },
      {
        id: "tlm-1962-counsel-misereatur",
        title: "Counsel, Penance, Misereatur & Indulgentiam",
        speaker: "confessor",
        rubric:
          "Listen carefully to the priest's counsel and assigned penance. He then prays the Misereatur and Indulgentiam.",
        text: "May Almighty God have mercy upon thee, forgive thee thy sins, and bring thee to life everlasting. Amen.\n\nMay the Almighty and Merciful Lord grant thee pardon, absolution, and remission of thy sins. Amen.",
        parallelLabel: "Latin",
        parallelText:
          "Misereatur tui omnipotens Deus, et dimissis peccatis tuis, perducat te ad vitam aeternam. Amen.\n\nIndulgentiam, absolutionem, et remissionem peccatorum tuorum tribuat tibi omnipotens et misericors Dominus. Amen.",
      },
      {
        id: "tlm-1962-contrition",
        title: "Act of Contrition",
        speaker: "penitent",
        rubric:
          "Recite your Act of Contrition devoutly while the priest prepares to impart absolution.",
        text: "Stir up true sorrow for having offended God and a firm purpose of amendment.",
        parallelLabel: "Latin",
        parallelText:
          "Deus meus, ex toto corde paenitet me omnium meorum peccatorum, eaque detestor, quia peccando non solum poenas a Te iuste statutas promeritus sum, sed praesertim quia offendi Te, summum bonum, ac dignum qui super omnia diligaris. Ideo firmiter propono, adiuvante gratia Tua, de cetero me non peccaturum peccandique occasiones proximas fugiturum. Amen.",
        showActOfContrition: true,
      },
      {
        id: "tlm-1962-absolution",
        title: "Traditional Formula of Absolution",
        speaker: "confessor",
        rubric:
          "Bow your head humbly as the priest raises his right hand and pronounces absolution. Make the Sign of the Cross at the blessing.",
        text: "May our Lord Jesus Christ absolve thee; and I, by His authority, absolve thee from every bond of excommunication and interdict, in so far as I have power and thou hast need. Thereupon, I absolve thee from thy sins in the Name of the Father, and of the Son, + and of the Holy Ghost. Amen.",
        parallelLabel: "Latin",
        parallelText:
          "Dominus noster Iesus Christus te absolvat: et ego auctoritate ipsius te absolvo ab omni vinculo excommunicationis (suspensionis) et interdicti, in quantum possum, et tu indiges. Deinde ego te absolvo a peccatis tuis in nomine Patris, et Filii, + et Spiritus Sancti. Amen.",
        responseText: 'Penitent: "Amen."',
      },
      {
        id: "tlm-1962-passio",
        title: "Passio Domini & Dismissal",
        speaker: "confessor",
        rubric:
          "Receive the final prayer commending your good works and sufferings to Christ's Passion, and depart in peace.",
        text: "May the Passion of our Lord Jesus Christ, the merits of the Blessed Virgin Mary and of all the Saints, whatever good thou shalt have done and whatever evil thou shalt have endured, be unto thee for the remission of sins, the increase of grace, and the reward of everlasting life. Go in peace.",
        parallelLabel: "Latin",
        parallelText:
          "Passio Domini nostri Iesu Christi, merita beatae Mariae Virginis et omnium Sanctorum, quidquid boni feceris et mali sustinueris, sint tibi in remissionem peccatorum, in augmentum gratiae, et praemium vitae aeternae. Vade in pace.",
        responseText: 'Penitent: "Thanks be to God." (Deo gratias.)',
      },
    ],
  },

  // ─── Personal Ordinariate (Divine Worship — Catholic Patrimony) ─────────────
  {
    id: "ordinariate_reconciliation",
    tradition: "catholic",
    rites: ["ordinariate_dw"],
    title: "Personal Ordinariate Reconciliation (Patrimonial Guide)",
    shortTitle: "Ordinariate Rite",
    subtitle: "Catholic Sacrament of Penance with English Prayer Book patrimony",
    source:
      "Catholic Catechism & Public Domain 1662 / 1928 Prayer Book Patrimony (Anglicanorum Coetibus)",
    openingNote:
      "Personal Ordinariate parishes celebrate the Catholic Sacrament of Penance in full communion with the See of Rome, using the approved Divine Worship ritual and Catholic sacramental absolution. This guide pairs Public Domain English patrimonial prayers with full Catholic confessional practice (CCC 1456; CIC 1983).",
    steps: [
      {
        id: "ord-greeting",
        title: "Sign of the Cross & Blessing",
        speaker: "both",
        rubric:
          "Kneel or sit reverently, make the Sign of the Cross, and ask Father's blessing.",
        text: "In the Name of the Father, and of the Son, and of the Holy Ghost. Amen.\n\nBless me, Father, for I have sinned. {{ELAPSED_PHRASE}}",
        responseText:
          'Priest: "The Lord be in thy heart and upon thy lips, that thou mayest truly and humbly confess thy sins: In the Name of the Father, and of the Son, + and of the Holy Ghost. Amen."',
      },
      {
        id: "ord-confession",
        title: "Patrimonial Confession of Sins",
        speaker: "penitent",
        rubric:
          "Confess any mortal sins by kind and approximate number (CCC 1456), together with venial sins and failings in things done and left undone.",
        text: 'I confess to Almighty God, to blessed Mary ever Virgin, to all the company of heaven, and to you, Father, that I have sinned exceedingly in thought, word, and deed, by my own fault, by what I have done, and by what I have left undone; especially...\n\n[Conclude:] For these and all my other sins which I cannot now remember, I am heartily sorry, I firmly purpose amendment of life, and I humbly ask pardon of God, and of you, Father, penance, counsel, and absolution.',
        showSinList: true,
      },
      {
        id: "ord-counsel",
        title: "Pastoral Counsel & Assigned Penance",
        speaker: "confessor",
        rubric:
          "Listen attentively to Father's counsel and note the sacramental penance he assigns.",
        text: "The priest offers spiritual counsel and assigns a fitting penance of prayer, almsgiving, or works of mercy (CCC 1459).",
      },
      {
        id: "ord-contrition",
        title: "Act of Contrition",
        speaker: "penitent",
        rubric:
          "Offer your heartfelt sorrow to Almighty God using your chosen Act of Contrition.",
        text: "Turn your heart wholly to God in humble repentance and firm resolve to amend your life.",
        showActOfContrition: true,
      },
      {
        id: "ord-absolution",
        title: "Catholic Sacramental Absolution",
        speaker: "confessor",
        rubric:
          "Bow your head as the Catholic priest pronounces sacramental absolution in the person of Christ. Make the Sign of the Cross at the final blessing.",
        text: "Our Lord Jesus Christ, who hath left power to His Church to absolve all sinners who truly repent and believe in Him, of His great mercy forgive thee thine offences: And by His authority committed to me, I absolve thee from all thy sins, In the Name of the Father, and of the Son, + and of the Holy Ghost.\n\n(Local Ordinariate parishes may also use the approved Order of Penance formula.)",
        responseText: 'Penitent: "Amen."',
        note: "100% Catholic sacramental absolution exercised under CIC 1983 and Anglicanorum Coetibus; local Ordinariate parishes celebrate from the approved Divine Worship ritual.",
      },
      {
        id: "ord-dismissal",
        title: "Thanksgiving & Dismissal",
        speaker: "both",
        rubric: "Give thanks to Almighty God and depart in peace.",
        text: 'Priest: "Give thanks unto the Lord, for He is gracious."',
        responseText:
          'Penitent: "And His mercy endureth for ever."\nPriest: "The Lord hath put away all thy sins. Go in peace."\nPenitent: "Thanks be to God."',
      },
    ],
  },

  // ─── Byzantine Catholic (Slavic Usage — CCEO 1990) ──────────────────────────
  {
    id: "byzantine_catholic_slavic",
    tradition: "catholic",
    rites: ["byzantine_catholic"],
    title: "Byzantine Catholic — Slavic Usage (Before Cross & Gospel)",
    shortTitle: "Byzantine (Slavic)",
    subtitle: "Standing before the analogion under the epitrachelion · CCEO Can. 718–736",
    source:
      "Byzantine Catholic Great Book of Needs (Trebnik); Isabel Hapgood (1922, Public Domain); CCEO Can. 718–736",
    parallelLanguageLabel: "Church Slavonic / Greek",
    openingNote:
      "Approach the analogion bearing the Holy Cross and Gospel Book with reverence. Christ Himself stands invisibly to heal your soul; the Catholic priest stands beside you as witness and physician in full communion with the Universal Church (CCEO Can. 718–736; CCC 1456).",
    steps: [
      {
        id: "byz-slavic-approach",
        title: "Approach Before the Cross & Holy Gospel",
        speaker: "rubric",
        rubric:
          "Make the Sign of the Cross (thumb and first two fingers joined, right shoulder to left), bow humbly, and stand before the Cross and Gospel.",
        text: "In the Name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\nRemember that you speak directly to Christ our Physician, who knows your heart and longs to heal you.",
        parallelLabel: "Church Slavonic / Greek",
        parallelText:
          "Vo imia Ottsa, i Syna, i Sviataho Dukha. Amin.\n(Eis to onoma tou Patros, kai tou Huiou, kai tou Hagiou Pneumatos. Amen.)",
      },
      {
        id: "byz-slavic-exhortation",
        title: "Exhortation of the Confessor",
        speaker: "confessor",
        rubric:
          "Listen peacefully as the priest reminds you of Christ's invisible presence.",
        text: "Behold, my child, Christ standeth here invisibly, receiving thy confession: wherefore be not ashamed, neither be afraid, and conceal thou nothing from me; but tell me, doubting not, all things which thou hast done; and so shalt thou have pardon from our Lord Jesus Christ. Lo, His holy image is before us: and I am but a witness, bearing testimony before Him of all things which thou dost say to me. But if thou shalt conceal anything from me, thou shalt have the greater sin. Take heed, therefore, that, having come to the physician, thou depart not unhealed.",
        parallelLabel: "Church Slavonic / Greek",
        parallelText:
          "Se, chado, Khristos nevidimo stoit, priemlia ispovedanie tvoe... Hospodi pomilui (Kyrie eleison).",
      },
      {
        id: "byz-slavic-confession",
        title: "Confession of Sins & Passions",
        speaker: "penitent",
        rubric:
          "Share how long it has been since your last confession. Confess any mortal/grave sins by kind and approximate number (CCC 1456) along with recurring passions and venial failings.",
        text: "{{ELAPSED_PHRASE}}\n\nSpeak truthfully before Christ without excusing yourself or accusing others. When finished, say: \"I have sinned, Lord, forgive me.\"",
        parallelLabel: "Church Slavonic / Greek",
        parallelText: "Sohreshikh, Hospodi, prosti mia. (Hemarton, Kyrie, synchoreson moi.)",
        showSinList: true,
      },
      {
        id: "byz-slavic-counsel",
        title: "Spiritual Counsel & Epitimia (Penance)",
        speaker: "confessor",
        rubric:
          "Receive your confessor's counsel and any assigned penance or spiritual rule (epitimia) as medicine for the soul (CCEO Can. 732).",
        text: "The priest offers pastoral counsel and assigns a healing prayer rule, fast, or act of charity to restore your soul.",
        parallelLabel: "Church Slavonic / Greek",
        parallelText: "Blahoslovi, Otche. (Eulogeson, Pater — Bless, Father.)",
      },
      {
        id: "byz-slavic-contrition",
        title: "Bowing Under the Epitrachelion",
        speaker: "penitent",
        rubric:
          "Bow your head or kneel beneath the priest's epitrachelion (stole) and pray from the heart.",
        text: "Offer your Prayer of Repentance or pray the Jesus Prayer quietly from the depths of your heart.",
        parallelLabel: "Church Slavonic / Greek",
        parallelText:
          "Hospodi Iisuse Khriste, Syne Bozhii, pomilui mia hreshnaho.\n(Kyrie Iesou Christe, Huie tou Theou, eleeson me ton hamartolon.)",
        showActOfContrition: true,
      },
      {
        id: "byz-slavic-absolution",
        title: "Slavic Catholic Prayer of Absolution",
        speaker: "confessor",
        rubric:
          "Remain bowed beneath the epitrachelion as the priest prays the absolution and blesses you with the Sign of the Cross.",
        text: "May our Lord and God, Jesus Christ, through the grace and compassions of His love toward mankind, forgive thee, my child (Name), all thy transgressions. And I, an unworthy priest, through the power given unto me by Him, do forgive and absolve thee from all thy sins, in the Name of the Father, and of the Son, + and of the Holy Spirit.",
        parallelLabel: "Church Slavonic / Greek",
        parallelText:
          "Hospod i Boh nash Iisus Khristos, blahodatiiu i shchedrotami svoho chelovekoliubiia, da prostit ti, chado... Proshchaiu i razreshaiu tia ot vsekh hrekhov tvoikh, vo imia Ottsa, i Syna, + i Sviataho Dukha. Amin.",
        responseText: 'Penitent: "Amen." (Amin.)',
      },
      {
        id: "byz-slavic-veneration",
        title: "Veneration of the Cross & Gospel",
        speaker: "rubric",
        rubric:
          "Rise in joy, venerate (kiss) the Holy Cross and Gospel Book, and receive the priest's blessing.",
        text: "Depart in peace, giving thanks to God for His healing mercy, and fulfill the epitimia entrusted to you.",
        parallelLabel: "Church Slavonic / Greek",
        parallelText: "Slava Tebi, Hospodi! (Doxa soi, Kyrie — Glory to Thee, O Lord!)",
      },
    ],
  },

  // ─── Byzantine Catholic (Greek Usage — CCEO 1990) ───────────────────────────
  {
    id: "byzantine_catholic_greek",
    tradition: "catholic",
    rites: ["byzantine_catholic"],
    title: "Byzantine Catholic — Greek Usage (Prayer of Pardon)",
    shortTitle: "Byzantine (Greek)",
    subtitle: "Deprecatory Byzantine prayer of pardon (Melkite / Greek Catholic) · CCEO",
    source:
      "Byzantine Euchologion (Public Domain translation); CCEO Can. 718–736",
    parallelLanguageLabel: "Greek",
    openingNote:
      "Used especially in Melkite, Greek, and Italo-Albanian Catholic parishes in full communion with Rome, this ancient Byzantine prayer invokes God who pardoned David, Peter, the sinful woman, the Publican, and the Prodigal Son.",
    steps: [
      {
        id: "byz-greek-approach",
        title: "Approach & Sign of the Cross",
        speaker: "rubric",
        rubric:
          "Make the Sign of the Cross before the icon of Christ, the Holy Cross, and the Gospel Book.",
        text: "In the Name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\nTrust in the boundless philanthropy (love for mankind) of Christ our Savior.",
        parallelLabel: "Greek",
        parallelText:
          "Eis to onoma tou Patros, kai tou Huiou, kai tou Hagiou Pneumatos. Amen.",
      },
      {
        id: "byz-greek-opening",
        title: "Opening Prayer of the Confessor",
        speaker: "confessor",
        rubric:
          "The priest welcomes you and prays that God may receive your repentance as He received King David.",
        text: "O God our Savior, who through Thy prophet Nathan grantedst remission to David when he repented of his sins, and acceptedst the prayer of repentance of Manasseh: Do Thou Thyself, with Thine accustomed love for mankind, receive this Thy servant who repents of the sins committed.",
        parallelLabel: "Greek",
        parallelText: "Kyrie eleison. (Lord, have mercy.)",
      },
      {
        id: "byz-greek-confession",
        title: "Confession of Sins & Passions",
        speaker: "penitent",
        rubric:
          "Share how long since your last confession, and confess mortal sins by kind and number (CCC 1456) along with venial sins and passions.",
        text: "{{ELAPSED_PHRASE}}\n\nOpen your conscience honestly before Christ without self-justification or blaming others.",
        parallelLabel: "Greek",
        parallelText: "Hemarton, Kyrie, synchoreson moi. (I have sinned, Lord, forgive me.)",
        showSinList: true,
      },
      {
        id: "byz-greek-counsel",
        title: "Pastoral Counsel & Spiritual Medicine",
        speaker: "confessor",
        rubric: "Listen attentively to the confessor's direction and assigned penance.",
        text: "The priest offers spiritual counsel and assigns a prayerful penance (epitimia) to strengthen watchfulness (nepsis).",
      },
      {
        id: "byz-greek-contrition",
        title: "Bowing Under the Epitrachelion",
        speaker: "penitent",
        rubric:
          "Bow your head as the priest lays his epitrachelion upon you, praying with contrite trust.",
        text: "Pray your Act of Repentance or repeat quietly: \"Lord Jesus Christ, Son of God, have mercy on me, a sinner.\"",
        parallelLabel: "Greek",
        parallelText:
          "Kyrie Iesou Christe, Huie tou Theou, eleeson me ton hamartolon.",
        showActOfContrition: true,
      },
      {
        id: "byz-greek-absolution",
        title: "Byzantine Prayer of Pardon & Absolution",
        speaker: "confessor",
        rubric:
          "Remain bowed in stillness as the priest prays the Byzantine absolution and blesses you.",
        text: "May God, who pardoned David through Nathan the prophet when he confessed his sins, and Peter who wept bitterly for his denial, and the sinful woman in tears at His feet, and the Publican, and the Prodigal Son — may that same God, through me a sinner, forgive and absolve thee of all things both in this life and in the life to come, and set thee uncondemned before His dread judgment seat, in the Name of the Father, and of the Son, + and of the Holy Spirit; for He is blessed unto ages of ages.",
        parallelLabel: "Greek",
        parallelText:
          "Ho Theos ho dia Nathan tou prophetou synchoresas to David... Eis to onoma tou Patros, kai tou Huiou, + kai tou Hagiou Pneumatos. Amen.",
        responseText: 'Penitent: "Amen."',
      },
      {
        id: "byz-greek-dismissal",
        title: "Veneration & Departure in Peace",
        speaker: "rubric",
        rubric:
          "Kiss the Holy Cross and Gospel Book, receive the priest's blessing, and depart in peace.",
        text: "Go in peace, praising Christ our God who heals the brokenhearted.",
        parallelLabel: "Greek",
        parallelText: "En eirene proelthomen. Doxa soi, Kyrie.",
      },
    ],
  },

  // ─── Maronite Catholic (West Syriac — CCEO 1990) ────────────────────────────
  {
    id: "maronite_reconciliation",
    tradition: "catholic",
    rites: ["maronite"],
    title: "Maronite Mystery of Reconciliation (West Syriac)",
    shortTitle: "Maronite Rite",
    subtitle: "Antiochian West Syriac rite with Syriac / Aramaic key phrases · CCEO",
    source:
      "Maronite Catholic Liturgical Patrimony (Hoosooyo of Forgiveness); CCEO Can. 718–736",
    parallelLanguageLabel: "Syriac / Aramaic",
    openingNote:
      "In the Maronite Catholic Church of Antioch, the Mystery of Reconciliation invokes God's forgiving mercy (Hoosooyo) upon the contrite heart in full communion with the Bishop of Rome (CCEO Can. 718–736; CCC 1456).",
    steps: [
      {
        id: "mar-opening",
        title: "Sign of the Cross & Barekhmor",
        speaker: "both",
        rubric:
          "Make the Sign of the Cross and ask the blessing of the priest (Abouna).",
        text: "In the Name of the Father, and of the Son, and of the Holy Spirit, one true God. Amen.\n\nBless me, Father (Abouna), for I have sinned. {{ELAPSED_PHRASE}}",
        parallelLabel: "Syriac / Aramaic",
        parallelText:
          "Bshem Abo w-Bro w-Ruho Qadisho, had Aloho shariro. Amin.\nBarekhmor (Bless, my lord/father).",
        responseText:
          'Priest: "May the Lord Jesus Christ, the Physician of our souls and bodies, enlighten your heart to confess your sins with true contrition."',
      },
      {
        id: "mar-trisagion",
        title: "Invocation of the Thrice-Holy God",
        speaker: "both",
        rubric:
          "Quietly invoke the mercy of the Crucified Christ using the ancient Antiochian Qadishat Aloho.",
        text: "Holy art Thou, O God; Holy art Thou, O Strong One; Holy art Thou, O Immortal One, who wast crucified for us: have mercy upon us.",
        parallelLabel: "Syriac / Aramaic",
        parallelText:
          "Qadishat Aloho, Qadishat Hayelthono, Qadishat Lo Moyutho, d-estlebth hlofain, ethraham 'alain.",
      },
      {
        id: "mar-confession",
        title: "Confession of Sins",
        speaker: "penitent",
        rubric:
          "Confess any mortal/grave sins by kind and approximate number (CCC 1456), along with venial sins you offer for healing.",
        text: 'Speak plainly and sincerely before God and your priest. Conclude with: "For these and all my sins, known and unknown, I ask God\'s pardon and your absolution, Father."',
        parallelLabel: "Syriac / Aramaic",
        parallelText: "Moran ethraham 'alain. (Our Lord, have mercy on us.)",
        showSinList: true,
      },
      {
        id: "mar-counsel",
        title: "Counsel & Assigned Penance",
        speaker: "confessor",
        rubric:
          "Receive Abouna's words of healing counsel and remember the penance he assigns.",
        text: "The priest offers spiritual guidance in the spirit of the Antiochian Fathers and assigns a healing penance (CCEO Can. 732).",
      },
      {
        id: "mar-contrition",
        title: "Act of Contrition",
        speaker: "penitent",
        rubric: "Pray your Act of Contrition sincerely from the heart.",
        text: "Offer your sorrow to the merciful Father and renew your resolve to walk in holiness.",
        showActOfContrition: true,
      },
      {
        id: "mar-absolution",
        title: "Hoosooyo & Catholic Absolution",
        speaker: "confessor",
        rubric:
          "Bow your head as the priest extends his hand in blessing and pronounces sacramental absolution. Make the Sign of the Cross at the final words.",
        text: "O merciful Lord, who desirest not the death of a sinner but that he turn and live, grant pardon and forgiveness (Hoosooyo) to this Thy servant. And by the authority of our Lord Jesus Christ committed to His Church, I absolve thee from all thy sins, in the Name of the Father, and of the Son, + and of the Holy Spirit.",
        parallelLabel: "Syriac / Aramaic",
        parallelText:
          "Bshem Abo, w-Bro, + w-Ruho Qadisho. Amin.",
        responseText: 'Penitent: "Amen." (Amin.)',
      },
      {
        id: "mar-dismissal",
        title: "Peace & Thanksgiving",
        speaker: "both",
        rubric: "Give thanks to God and depart in the peace of Christ.",
        text: 'Priest: "Go in peace; the Lord has forgiven your sins. Remember me in your prayers."',
        parallelLabel: "Syriac / Aramaic",
        parallelText: "Zel b-shlomo. (Go in peace.) / Tawdi l-Aloho. (Thanks be to God.)",
        responseText: 'Penitent: "Thanks be to God."',
      },
    ],
  },

  // ─── Syro-Malabar Catholic (East Syriac — CCEO 1990) ────────────────────────
  {
    id: "syro_malabar_reconciliation",
    tradition: "catholic",
    rites: ["syro_malabar"],
    title: "Syro-Malabar Sacrament of Reconciliation (East Syriac)",
    shortTitle: "Syro-Malabar Rite",
    subtitle: "St. Thomas Christian East Syriac rite with Syriac key phrases · CCEO",
    source:
      "Syro-Malabar Catholic Sacramental Patrimony; CCEO Can. 718–736",
    parallelLanguageLabel: "Syriac / East Syriac",
    openingNote:
      "Celebrating the apostolic St. Thomas Christian heritage in full communion with the Pope, the Syro-Malabar Sacrament of Reconciliation prepares the soul to approach the Holy Qurbana in purity and joy (CCEO Can. 718–736; CCC 1456).",
    steps: [
      {
        id: "sm-opening",
        title: "Sign of the Cross & Puqdanakon",
        speaker: "both",
        rubric:
          "Make the Sign of the Cross and ask the priest's (Achan's) blessing.",
        text: "In the Name of the Father, and of the Son, and of the Holy Spirit, forever. Amen.\n\nBless me, Father (Achan), for I have sinned. {{ELAPSED_PHRASE}}",
        parallelLabel: "Syriac / East Syriac",
        parallelText:
          "Bshem Awa w-Wra w-Ruha d-Qudsha l-'alam. Amin.\nPuqdanakon (By your command / Bless me, Father).",
        responseText:
          'Priest: "May the grace of our Lord Jesus Christ strengthen you to confess your sins honestly and receive His boundless mercy."',
      },
      {
        id: "sm-prayer",
        title: "Brief Penitential Invocation",
        speaker: "both",
        rubric: "Pause briefly to invoke the mercy of Christ before speaking.",
        text: "Our Lord, have mercy upon us. Lord, be pleased with us and forgive our debts and our sins.",
        parallelLabel: "Syriac / East Syriac",
        parallelText: "Maran Ethraham Alain. (Our Lord, have mercy on us.)",
      },
      {
        id: "sm-confession",
        title: "Confession of Sins",
        speaker: "penitent",
        rubric:
          "Confess any mortal/grave sins by kind and approximate number (CCC 1456), together with venial sins you wish to lay at the feet of Christ.",
        text: 'Speak honestly and clearly. When finished, say: "For these and all the sins of my past life, I am truly sorry and ask pardon of God and penance and absolution from you, Father."',
        showSinList: true,
      },
      {
        id: "sm-counsel",
        title: "Pastoral Counsel & Penance",
        speaker: "confessor",
        rubric:
          "Listen attentively to Achan's encouragement and remember the penance assigned.",
        text: "The priest offers pastoral counsel for Christian family and parish life and assigns an act of penance (CCEO Can. 732).",
      },
      {
        id: "sm-contrition",
        title: "Act of Contrition",
        speaker: "penitent",
        rubric: "Pray your Act of Contrition devoutly from the heart.",
        text: "Express your sincere sorrow and firm resolve to live as a faithful disciple of Christ.",
        showActOfContrition: true,
      },
      {
        id: "sm-absolution",
        title: "Catholic Sacramental Absolution",
        speaker: "confessor",
        rubric:
          "Bow your head as the priest extends his hand and imparts sacramental absolution. Make the Sign of the Cross at the final blessing.",
        text: "May God, the Father of mercies, who reconciled the world to Himself through the Death and Resurrection of His beloved Son and poured out the Holy Spirit for the forgiveness of sins, grant you pardon and peace through the ministry of the Church. And I absolve you from all your sins, in the Name of the Father, and of the Son, + and of the Holy Spirit.",
        parallelLabel: "Syriac / East Syriac",
        parallelText:
          "Bshem Awa, w-Wra, + w-Ruha d-Qudsha. Amin.",
        responseText: 'Penitent: "Amen." (Amin.)',
      },
      {
        id: "sm-dismissal",
        title: "Praise & Dismissal in Peace",
        speaker: "both",
        rubric: "Thank God with joy and prepare to fulfill your penance.",
        text: 'Priest: "The Lord has forgiven your sins. Go in peace and sin no more."',
        parallelLabel: "Syriac / East Syriac",
        parallelText: "Zel b-shlama. (Go in peace.) / Shuvha l-Alaha. (Glory to God.)",
        responseText: 'Penitent: "Thanks be to God."',
      },
    ],
  },

  // ─── Children's First Confession Guide (All Catholic Rites) ─────────────────
  {
    id: "catholic_children_first_confession",
    tradition: "catholic",
    rites: ALL_CATHOLIC_RITES,
    title: "Children's First Confession Guide",
    shortTitle: "Children's Guide",
    subtitle: "Warm, gentle step-by-step Catholic guide for ages 7–12",
    source: "Catholic First Reconciliation Guide (All Catholic Rites)",
    copyrightNotice:
      "Brief liturgical excerpt from the Order of Penance © 2023 International Commission on English in the Liturgy, Inc. (ICEL). All rights reserved.",
    isKidFriendly: true,
    openingNote:
      "Take a deep breath and smile! Jesus is so happy you came to talk to Him today. Confession is like getting a big hug of forgiveness from our Good Shepherd.",
    steps: [
      {
        id: "cath-kid-sign",
        title: "Make the Sign of the Cross",
        speaker: "penitent",
        rubric: "Kneel or sit comfortably and make the Sign of the Cross.",
        text: "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.",
      },
      {
        id: "cath-kid-opening",
        title: "Say Hello to Father",
        speaker: "penitent",
        rubric:
          "Tell Father when you last went to Confession (or that this is your first time!).",
        text: "Bless me, Father, for I have sinned. {{ELAPSED_PHRASE}}",
      },
      {
        id: "cath-kid-sins",
        title: "Tell Jesus What You Are Sorry For",
        speaker: "penitent",
        rubric:
          "Read your list slowly and honestly. Don't worry if you feel shy — Father is there to help you.",
        text: 'When you are finished sharing your list, say: "I am sorry for these and all my sins."',
        showSinList: true,
      },
      {
        id: "cath-kid-penance",
        title: "Listen to Father & Remember Your Penance",
        speaker: "confessor",
        rubric: "Listen closely to Father's kind advice.",
        text: "Father will talk gently with you and give you a prayer or kind deed (your penance) to do afterward.",
      },
      {
        id: "cath-kid-contrition",
        title: "Say Your Act of Contrition",
        speaker: "penitent",
        rubric: "Tell Jesus you are sorry and want to love Him more.",
        text: "Pray your Act of Contrition slowly and sincerely.",
        showActOfContrition: true,
      },
      {
        id: "cath-kid-absolution",
        title: "Receive Jesus's Forgiveness",
        speaker: "confessor",
        rubric:
          "Father raises his hand to bless and forgive you in Jesus's name. Make the Sign of the Cross at the end.",
        text: "Through the ministry of the Church may God grant you pardon and peace. And I absolve you from your sins in the name of the Father, and of the Son, + and of the Holy Spirit.",
        responseText: 'You say: "Amen!"',
      },
      {
        id: "cath-kid-dismissal",
        title: "Thank God & Go in Peace",
        speaker: "both",
        rubric:
          "Say thank you to Father, then go back to your pew to say your penance!",
        text: 'Father: "Give thanks to the Lord, for he is good."',
        responseText:
          'You say: "For his mercy endures forever."\nFather: "Go in peace."\nYou say: "Thanks be to God!"',
      },
    ],
  },
];

export const getRitesForTradition = (tradition: TraditionId): RiteVariant[] =>
  RITE_VARIANTS.filter((rite) => rite.tradition === tradition);

export const getRitesForRite = (riteId: LiturgicalRiteId): RiteVariant[] =>
  RITE_VARIANTS.filter(
    (variant) =>
      !variant.rites ||
      variant.rites.length === 0 ||
      variant.rites.includes(riteId),
  );

export const getDefaultRiteForRite = (riteId: LiturgicalRiteId): RiteVariant => {
  const profile = getRiteProfile(riteId);
  const directMatch = getRiteById(profile.defaultRiteVariantId);
  if (directMatch) {
    return directMatch;
  }
  const variants = getRitesForRite(riteId);
  return (
    variants.find((variant) => !variant.isKidFriendly) ??
    variants[0] ??
    RITE_VARIANTS[0]
  );
};

export const getRiteById = (id: string): RiteVariant | undefined =>
  RITE_VARIANTS.find((rite) => rite.id === id);

export const getDefaultRiteForTradition = (
  tradition: TraditionId,
): RiteVariant => {
  const rites = getRitesForTradition(tradition);
  return rites.find((rite) => rite.isDefault) ?? rites[0] ?? RITE_VARIANTS[0];
};
