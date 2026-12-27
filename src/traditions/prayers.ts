import type {
  LiturgicalRiteId,
  PrayerEntry,
  SpiritualityId,
  TraditionId,
} from "@/traditions/types";
import { PRAYERS_TREASURY } from "@/traditions/prayersTreasury";
import { getRiteProfile } from "@/traditions/ritesCatalog";

export const PRAYERS: PrayerEntry[] = [
  // ─── Universal Catholic Prayers (All 6 Catholic Rites) ──────────────────────
  {
    id: "catholic_contrition_traditional",
    traditions: ["catholic"],
    category: "contrition",
    title: "Traditional Act of Contrition",
    subtitle: "Classic Public Domain Catholic form",
    source: "Traditional Catholic Prayer Book (Public Domain, pre-1931)",
    isDefaultActOfContrition: true,
    text: "O my God, I am heartily sorry for having offended Thee, and I detest all my sins because of Thy just punishments, but most of all because they offend Thee, my God, who art all good and deserving of all my love. I firmly resolve, with the help of Thy grace, to sin no more and to avoid the near occasions of sin. Amen.",
  },
  {
    id: "catholic_contrition_2023",
    traditions: ["catholic"],
    category: "contrition",
    title: "Order of Penance (2023) Act of Contrition",
    subtitle: "Revised English liturgical edition",
    source: "Order of Penance (ICEL / USCCB, 2023), No. 45",
    copyrightNotice:
      "Act of Contrition from the Order of Penance © 2023 International Commission on English in the Liturgy, Inc. (ICEL). All rights reserved.",
    text: "My God, I am sorry for my sins with all my heart. In choosing to do wrong and failing to do good, I have sinned against you whom I should love above all things. I firmly intend, with your help, to do penance, to sin no more, and to avoid whatever leads me to sin. Our Savior Jesus Christ suffered and died for us. In his name, my God, have mercy. Amen.",
  },
  {
    id: "catholic_contrition_short",
    traditions: ["catholic"],
    category: "contrition",
    title: "Short Scriptural Contrition",
    subtitle: "Luke 18:13 & Psalm 51:1, 10 (WEB-CE / Public Domain)",
    source: "Holy Scripture (Luke 18:13; Psalm 51:1, 10 — Public Domain)",
    text: "Lord Jesus Christ, Son of God, have mercy on me, a sinner.\n\nHave mercy on me, God, according to your loving kindness. According to the multitude of your tender mercies, blot out my transgressions. Create in me a clean heart, O God. Renew a right spirit within me. Amen.",
  },
  {
    id: "catholic_contrition_children",
    traditions: ["catholic"],
    category: "contrition",
    title: "Children's Act of Contrition",
    subtitle: "Simple prayer for First Confession",
    source: "Catholic First Reconciliation Devotional (Original)",
    isKidFriendly: true,
    text: "Dear Jesus, I am very sorry for the wrong things I have done and the good things I forgot to do. Thank you for loving me and always forgiving me. With your help, I will try my very best to love you, listen to my parents, and be kind to everyone. Amen.",
  },
  {
    id: "catholic_before_examen",
    traditions: ["catholic"],
    category: "before_examen",
    title: "Prayer to the Holy Spirit Before Examination",
    subtitle: "Asking for light, honesty, and peace",
    source: "Traditional Catholic Preparation for Penance",
    text: "Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love.\n\nEnlighten my mind and soften my heart, that I may see my sins honestly — without excuse and without despair. Grant me sincere sorrow for having wounded your love, humility to confess clearly, and a firm resolve to walk anew in your grace. Through Christ our Lord. Amen.",
  },
  {
    id: "catholic_after_confession",
    traditions: ["catholic"],
    category: "after_confession",
    title: "Thanksgiving Prayer After Absolution",
    subtitle: "Gratitude for God's mercy",
    source: "Catholic Devotional Tradition",
    text: "Almighty and merciful Father, I thank you with all my heart for the gift of your forgiveness and the peace of a cleansed conscience. Give me grace to complete my assigned penance faithfully, to watch gently over my weaknesses, and to extend to others the mercy you have poured out upon me today. Stay with me, Lord Jesus, and keep me close to your Heart. Amen.",
  },
  {
    id: "catholic_spiritual_communion",
    traditions: ["catholic"],
    category: "devotional",
    title: "Act of Spiritual Communion",
    subtitle: "St. Alphonsus Liguori (Public Domain)",
    source: "St. Alphonsus Liguori; CCC 1385; CIC Can. 916; CCEO Can. 711",
    rubricNote:
      "When conscious of unconfessed grave sin, the Catholic Church teaches that we must receive sacramental absolution before receiving Holy Communion (CCC 1385; CIC Can. 916; CCEO Can. 711). Pray this act to unite your heart to Christ while awaiting Confession.",
    text: "My Jesus, I believe that You are present in the Most Holy Sacrament. I love You above all things, and I desire to receive You into my soul. Since I cannot at this moment receive You sacramentally, come at least spiritually into my heart. I embrace You as if You were already there and unite myself wholly to You. Never permit me to be separated from You. Amen.",
  },
  {
    id: "catholic_pope_intentions",
    traditions: ["catholic"],
    category: "indulgence",
    title: "Prayers for the Intentions of the Pope",
    subtitle: "Our Father, Hail Mary, and Glory Be",
    source: "Enchiridion Indulgentiarum (1999), Norm 20 §5 (Public Domain prayers)",
    rubricNote:
      "Norm 20 §5 of the Enchiridion states that praying for the intentions of the Supreme Pontiff is fully satisfied by reciting one Our Father and one Hail Mary (or any other prayer according to piety and devotion).",
    text: "Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.\n\nHail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.\n\nGlory be to the Father, and to the Son, and to the Holy Spirit, as it was in the beginning, is now, and ever shall be, world without end. Amen.",
  },
  {
    id: "catholic_perfect_contrition",
    traditions: ["catholic"],
    category: "perfect_contrition",
    title: "Guide & Prayer for Perfect Contrition",
    subtitle: "Sorrow arising from love of God above all else",
    source: "Catechism of the Catholic Church §1452",
    rubricNote:
      "CCC 1452 teaches that contrition arising from a love by which God is loved above all else ('perfect contrition') remits venial sins and also obtains forgiveness of mortal sins when it includes the firm resolution to have recourse to sacramental confession as soon as possible. Under CIC Can. 916 and CCEO Can. 711, one must still receive sacramental absolution before receiving Holy Communion except in grave necessity.",
    text: "Lord Jesus Christ, I love you above all things, not merely because I fear punishment, but because you are infinitely good, faithful, and worthy of all my love, and you poured out your life on the Cross for me.\n\nFrom the depths of my heart I grieve that I have wounded your love by my sins. Trusting wholly in your boundless mercy, I turn back to you now with all my heart. I firmly resolve, with the help of your grace, to sin no more, to avoid what leads me into sin, and to go to sacramental Confession at the earliest opportunity. Receive me, Lord, and restore me to your friendship. Amen.",
  },

  // ─── Universal Catholic Devotions (Originally Leonine / Traditional) ────────
  {
    id: "roman_1962_st_michael",
    traditions: ["catholic"],
    category: "saints_angels",
    title: "Prayer to St. Michael the Archangel",
    subtitle: "Leonine Prayer (1886 — Latin & Pre-1931 English)",
    source: "Pope Leo XIII (1886, Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Sancte Michael Archangele, defende nos in proelio; contra nequitiam et insidias diaboli esto praesidium. Imperet illi Deus, supplices deprecamur: tuque, Princeps militiae caelestis, Satanam aliosque spiritus malignos, qui ad perditionem animarum pervagantur in mundo, divina virtute, in infernum detrude. Amen.",
    rubricNote:
      "Traditionally prayed kneeling after Low Mass in the 1962 Roman Rite, and cherished by all Catholic faithful as a daily safeguard against temptation.",
    text: "Saint Michael the Archangel, defend us in battle; be our protection against the wickedness and snares of the devil. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, cast into hell Satan and all the evil spirits who prowl about the world seeking the ruin of souls. Amen.",
  },
  {
    id: "roman_1962_memorare",
    traditions: ["catholic"],
    category: "marian",
    title: "The Memorare",
    subtitle: "Traditional Marian Prayer (Latin & Pre-1931 English)",
    source: "Traditional Catholic Raccolta (Public Domain, pre-1931)",
    parallelLabel: "Latin",
    parallelText:
      "Memorare, o piissima Virgo Maria, non esse auditum a saeculo, quemquam ad tua currentem praesidia, tua implorantem auxilia, tua petentem suffragia, esse derelictum. Ego tali animatus confidentia, ad te, Virgo Virginum, Mater, curro, ad te venio, coram te gemens peccator assisto. Noli, Mater Verbi, verba mea despicere; sed audi propitia et exaudi. Amen.",
    text: "Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to thy protection, implored thy help, or sought thy intercession was left unaided. Inspired with this confidence, I fly unto thee, O Virgin of virgins, my Mother; to thee do I come, before thee I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in thy mercy hear and answer me. Amen.",
  },

  // ─── Personal Ordinariate (Divine Worship — Catholic Patrimony) ─────────────
  {
    id: "ordinariate_contrition_pd",
    traditions: ["catholic"],
    rites: ["ordinariate_dw"],
    category: "contrition",
    title: "Ordinariate Patrimonial Act of Contrition",
    subtitle: "Classic Prayer Book cadence (1662 / 1928 Public Domain)",
    source:
      "Public Domain English Prayer Book Patrimony (1662 / 1928) in Catholic Communion",
    text: "Almighty God, Father of our Lord Jesus Christ, Maker of all things, Judge of all men: I acknowledge and bewail my manifold sins and wickedness, which I, from time to time, most grievously have committed, by thought, word, and deed, against thy Divine Majesty. I do earnestly repent, and am heartily sorry for these my misdoings; the remembrance of them is grievous unto me. Have mercy upon me, most merciful Father; for thy Son our Lord Jesus Christ's sake, forgive me all that is past; and grant that I may ever hereafter serve and please thee in newness of life, to the honour and glory of thy Name; through Jesus Christ our Lord. Amen.",
  },
  {
    id: "ordinariate_collect_purity",
    traditions: ["catholic"],
    rites: ["ordinariate_dw"],
    category: "before_examen",
    title: "The Collect for Purity",
    subtitle: "Sarum & English Catholic Patrimony (Public Domain)",
    source: "Sarum Missal / 1662 & 1928 Prayer Book (Public Domain)",
    rubricNote:
      "Originally translated from the medieval Catholic Sarum Missal ('Deus, cui omne cor patet'), prayed before Mass and Examination of Conscience.",
    text: "Almighty God, unto whom all hearts are open, all desires known, and from whom no secrets are hid: Cleanse the thoughts of our hearts by the inspiration of thy Holy Spirit, that we may perfectly love thee, and worthily magnify thy holy Name; through Christ our Lord. Amen.",
  },
  {
    id: "ordinariate_humble_access",
    traditions: ["catholic"],
    rites: ["ordinariate_dw"],
    category: "devotional",
    title: "Prayer of Humble Access",
    subtitle: "Preparation for Holy Communion (1928 Public Domain)",
    source: "Public Domain English Patrimony (1928)",
    rubricNote:
      "Beloved in Personal Ordinariate parishes before Holy Communion, echoing the Syrophoenician woman (Matthew 15:27) and Catholic Eucharistic reverence.",
    text: "We do not presume to come to this thy Table, O merciful Lord, trusting in our own righteousness, but in thy manifold and great mercies. We are not worthy so much as to gather up the crumbs under thy Table. But thou art the same Lord, whose property is always to have mercy: Grant us therefore, gracious Lord, so to eat the flesh of thy dear Son Jesus Christ, and to drink his blood, that our sinful bodies may be made clean by his body, and our souls washed through his most precious blood, and that we may evermore dwell in him, and he in us. Amen.",
  },

  // ─── Byzantine Catholic Churches sui iuris ──────────────────────────────────
  {
    id: "byzantine_catholic_repentance",
    traditions: ["catholic"],
    rites: ["byzantine_catholic"],
    category: "contrition",
    title: "Byzantine Catholic Act of Repentance",
    subtitle: "Heartfelt contrition before Christ the Physician",
    source:
      "Byzantine Catholic Penitential Tradition (Isabel Hapgood 1922 / Public Domain)",
    parallelLabel: "Church Slavonic / Greek",
    parallelText:
      "Hospodi Iisuse Khriste, Syne Bozhii, pomilui mia hreshnaho.\n(Kyrie Iesou Christe, Huie tou Theou, eleeson me ton hamartolon.)",
    text: "Lord Jesus Christ, Son of God, have mercy on me, a sinner.\n\nI confess to Thee, O Lord my God and Creator, in the Holy Trinity glorified and worshiped, Father, Son, and Holy Spirit, all the sins which I have committed in deed, in word, and in thought. Look upon my weakness with compassion, heal the wounds of my soul, and grant me grace to turn wholly back to Thee and to sin no more. Amen.",
  },
  {
    id: "byzantine_catholic_trisagion",
    traditions: ["catholic"],
    rites: ["byzantine_catholic"],
    category: "before_examen",
    title: "Trisagion Prayers & Psalm 50 (LXX)",
    subtitle: "Byzantine opening before examination",
    source:
      "Byzantine Service Book (Isabel Hapgood 1922, Public Domain); Psalm 50 (LXX)",
    parallelLabel: "Church Slavonic / Greek",
    parallelText:
      "Sviatyi Bozhe, Sviatyi Krepkii, Sviatyi Bessmertnyi, pomilui nas.\n(Hagios ho Theos, Hagios Ischyros, Hagios Athanatos, eleeson hemas.)",
    text: "In the Name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\nO Heavenly King, the Comforter, the Spirit of Truth, who art everywhere present and fillest all things, Treasury of blessings and Giver of life: come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.\n\nHoly God, Holy Mighty, Holy Immortal, have mercy on us. (Three times)\nGlory to the Father, and to the Son, and to the Holy Spirit, now and ever and unto ages of ages. Amen.\n\nHave mercy on me, O God, according to Thy great mercy; and according to the multitude of Thy compassions blot out my transgression. Wash me thoroughly from mine iniquity, and cleanse me from my sin. Create in me a clean heart, O God, and renew a right spirit within me. Cast me not away from Thy presence, and take not Thy Holy Spirit from me. Restore unto me the joy of Thy salvation, and with Thy governing Spirit establish me. Amen.",
  },
  {
    id: "byzantine_catholic_st_ephrem",
    traditions: ["catholic"],
    rites: ["byzantine_catholic"],
    category: "devotional",
    title: "Prayer of St. Ephrem the Syrian",
    subtitle: "Healing of the passions (Great Lent & year-round)",
    source: "St. Ephrem the Syrian (4th century, Public Domain translation)",
    rubricNote:
      "Prayed throughout Great Lent with prostrations in Byzantine Catholic parishes, and treasured all year as a concise examination of the Eight Passions.",
    text: "O Lord and Master of my life, take from me the spirit of sloth, faint-heartedness, lust of power, and idle talk.\n\nBut give rather the spirit of chastity, humility, patience, and love to Thy servant.\n\nYea, O Lord and King, grant me to see my own sins and not to judge my brother; for blessed art Thou unto ages of ages. Amen.",
  },
  {
    id: "byzantine_catholic_before_confession",
    traditions: ["catholic"],
    rites: ["byzantine_catholic"],
    category: "before_confession",
    title: "Prayer Before the Mystery of Repentance",
    subtitle: "Standing before the Holy Cross and Gospel",
    source: "Byzantine Catholic Trebnik (Public Domain translation)",
    rubricNote:
      "Pray quietly before approaching the analogion, trusting that Christ Himself receives your confession and grants healing through the Catholic priesthood (CCEO Can. 718).",
    text: "O Lord Jesus Christ, Son of the Living God, Shepherd and Lamb, who takest away the sin of the world, who forgavest the debt of the two debtors and grantedst remission of sins to the sinful woman: Do Thou, O Master, remit, forgive, and pardon my sins — voluntary and involuntary, in knowledge and in ignorance, in transgression and disobedience. Grant me honest humility before Thy Holy Cross and Gospel, that hiding nothing and blaming no one, I may depart healed by Thy mercy. Amen.",
  },
  {
    id: "byzantine_catholic_jesus_prayer",
    traditions: ["catholic"],
    rites: ["byzantine_catholic"],
    spiritualities: ["hesychast"],
    category: "charism",
    title: "The Jesus Prayer (Prayer of the Heart)",
    subtitle: "Eastern Catholic Hesychast signature prayer · CCC §2667",
    source: "Eastern Catholic Patristic Tradition; CCC §§2667–2668 (Public Domain)",
    parallelLabel: "Church Slavonic / Greek",
    parallelText:
      "Hospodi Iisuse Khriste, Syne Bozhii, pomilui mia hreshnaho.\n(Kyrie Iesou Christe, Huie tou Theou, eleeson me ton hamartolon.)",
    rubricNote:
      "Praised in CCC §2667 as the simplest way of praying always, traditionally prayed quietly with a prayer rope (chotki / komboskini) in union with the breath.",
    text: "Lord Jesus Christ, Son of God, have mercy on me, a sinner.\n\nLord, let Your holy Name dwell peacefully in my heart, guarding my thoughts in watchfulness (nepsis), calming every troubled passion, and uniting my breath to Your unceasing mercy. Amen.",
  },

  // ─── Maronite Catholic (West Syriac) ────────────────────────────────────────
  {
    id: "maronite_contrition",
    traditions: ["catholic"],
    rites: ["maronite"],
    category: "contrition",
    title: "Maronite Act of Contrition & Hoosooyo of Repentance",
    subtitle: "West Syriac prayer of pardon and renewal",
    source: "Maronite Catholic Devotional Patrimony (Original / Public Domain)",
    parallelLabel: "Syriac / Aramaic",
    parallelText:
      "Moran ethraham 'alain. (Our Lord, have mercy on us.)\nBshem Abo w-Bro w-Ruho Qadisho. Amin.",
    text: "O merciful Lord, Father of compassion and God of all forgiveness (Hoosooyo), I am heartily sorry for all the sins by which I have wounded Your love in thought, word, and deed. Look not upon my failings, but upon the Precious Blood of Your Son poured out upon the Cross for the life of the world. With the help of Your grace and the intercession of the Blessed Virgin Mary, Mother of Light, and St. Maron, I firmly resolve to amend my life, to sin no more, and to walk in peace before You. Amen.",
  },
  {
    id: "maronite_st_ephrem_hymn",
    traditions: ["catholic"],
    rites: ["maronite"],
    category: "devotional",
    title: "Penitential Prayer in the Spirit of St. Ephrem",
    subtitle: "Antiochian prayer to Christ the Physician",
    source: "Inspired by St. Ephrem the Syrian, Harp of the Spirit (Original)",
    parallelLabel: "Syriac / Aramaic",
    parallelText: "Qadishat Aloho, Qadishat Hayelthono, Qadishat Lo Moyutho, ethraham 'alain.",
    text: "O Christ, Physician of our souls and Heavenly Bridegroom, open the door of Your mercy to my knocking. Heal the secret bruises of my heart, wash away the dust of pride and anger with the dew of Your grace, and make my soul a luminous dwelling place for Your Holy Spirit, that with St. Ephrem and St. Sharbel I may praise Your mercy forever. Amen.",
  },

  // ─── Syro-Malabar Catholic (East Syriac) ────────────────────────────────────
  {
    id: "syro_malabar_contrition",
    traditions: ["catholic"],
    rites: ["syro_malabar"],
    category: "contrition",
    title: "Syro-Malabar Act of Contrition & Slotha of Repentance",
    subtitle: "East Syriac prayer of contrition and hope",
    source: "Syro-Malabar Catholic Devotional Patrimony (Original / Public Domain)",
    parallelLabel: "Syriac / East Syriac",
    parallelText:
      "Maran Ethraham Alain. (Our Lord, have mercy on us.)\nBshem Awa w-Wra w-Ruha d-Qudsha. Amin.",
    text: "O Lord my God, who through Your beloved Son reconciled heaven and earth and called St. Thomas to confess 'My Lord and my God,' I am truly sorry for all my sins because they offend You, who are all good and worthy of all my love. Forgive my debts and heal my weakness through Your boundless mercy. With the help of Your grace, I firmly resolve to sin no more, to avoid the occasions of sin, and to approach Your Holy Qurbana with a clean and grateful heart. Amen.",
  },

  // ─── Catholic Charism Signature Prayers ─────────────────────────────────────
  {
    id: "charism_ignatian_suscipe",
    traditions: ["catholic"],
    spiritualities: ["ignatian"],
    category: "charism",
    title: "Suscipe (Take, Lord, and Receive)",
    subtitle: "St. Ignatius of Loyola · Ignatian Charism",
    source: "St. Ignatius of Loyola, Spiritual Exercises n. 234 (Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Suscipe, Domine, universam meam libertatem. Accipe memoriam, intellectum, atque voluntatem omnem. Quidquid habeo vel possideo, mihi largitus es; id tibi totum restituo, ac tuae prorsus voluntati trado gubernandum. Amorem tui solum cum gratia tua mihi dones, et dives sum satis, nec aliud quidquam ultra posco. Amen.",
    text: "Take, Lord, and receive all my liberty, my memory, my understanding, and my entire will — all that I have and possess. Thou hast given all to me. To Thee, O Lord, I return it. All is Thine; dispose of it wholly according to Thy will. Give me Thy love and Thy grace, for this is enough for me. Amen.",
  },
  {
    id: "charism_benedictine_prayer",
    traditions: ["catholic"],
    spiritualities: ["benedictine"],
    category: "charism",
    title: "Benedictine Prayer of Peace & Ora et Labora",
    subtitle: "St. Benedict of Nursia · Benedictine Charism",
    source: "Rule of St. Benedict & Benedictine Tradition (Public Domain / Original)",
    parallelLabel: "Latin",
    parallelText: "Ut in omnibus glorificetur Deus. Pax.",
    text: "Gracious and holy Father, incline the ear of my heart to Your Word today. Grant me stability in Your love, humility in my speech, hospitality toward everyone You place in my path, and peaceful discretion in all my prayer and work — that in all things God may be glorified, through Jesus Christ our Lord. Amen.",
  },
  {
    id: "charism_carmelite_nada_te_turbe",
    traditions: ["catholic"],
    spiritualities: ["carmelite"],
    category: "charism",
    title: "Let Nothing Disturb You (Nada Te Turbe)",
    subtitle: "St. Teresa of Ávila · Carmelite Charism",
    source:
      "St. Teresa of Ávila (1515–1582), Bookmark Prayer (Public Domain translation)",
    parallelLabel: "Spanish",
    parallelText:
      "Nada te turbe, nada te espante, todo se pasa, Dios no se muda; la paciencia todo lo alcanza; quien a Dios tiene nada le falta: solo Dios basta.",
    text: "Let nothing disturb thee,\nLet nothing affright thee;\nAll things are passing;\nGod never changeth.\nPatience obtaineth all things.\nNothing is wanting to him who possesseth God.\nGod alone sufficeth. Amen.",
  },
  {
    id: "charism_dominican_aquinas",
    traditions: ["catholic"],
    spiritualities: ["dominican"],
    category: "charism",
    title: "Prayer of St. Thomas Aquinas (Creator Ineffabilis)",
    subtitle: "St. Thomas Aquinas · Dominican Charism",
    source: "St. Thomas Aquinas (1225–1274), Prayer Before Study (Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Creator ineffabilis, qui de thesauris sapientiae tuae tres Angelorum hierarchias designasti et eas super caelum empyreum miro ordine collocasti, atque universi partes elegantissime distribuisti: tu, inquam, qui verus fons luminis et sapientiae diceris, atque supereminens principium, infundere digneris super intellectus mei tenebras tuae radium claritatis, duplices, in quibus natus sum, a me removens tenebras, peccatum scilicet et ignorantiam. Da mihi intelligendi acumen, retinendi capacitatem, addiscendi modum et facilitatem, interpretandi subtilitatem, loquendi gratiam copiosam. Ingressum instruas, progressum dirigas, egressum compleas. Tu, qui es verus Deus et homo, qui vivis et regnas in saecula saeculorum. Amen.",
    text: "Ineffable Creator, who out of the treasures of Thy wisdom hast appointed three hierarchies of angels, pour forth a ray of Thy brightness into the darkened places of my mind, and disperse from my soul the twofold darkness of sin and ignorance. Grant me keenness to understand, capacity to retain, and grace to speak and live the truth in charity, through Christ our Lord. Amen.",
  },
  {
    id: "charism_franciscan_san_damiano",
    traditions: ["catholic"],
    spiritualities: ["franciscan"],
    category: "charism",
    title: "Prayer Before the Crucifix at San Damiano",
    subtitle: "St. Francis of Assisi · Franciscan Charism",
    source: "St. Francis of Assisi (c. 1205, Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Summe, gloriose Deus, illumina tenebras cordis mei et da mihi fidem rectam, spem certam et caritatem perfectam, sensum et cognitionem, Domine, ut faciam tuum sanctum et verax mandatum. Amen.",
    text: "Most High, glorious God, enlighten the darkness of my heart and give me true faith, certain hope, and perfect charity, sense and knowledge, Lord, that I may carry out Your holy and true command. Amen.",
  },
  {
    id: "charism_salesian_direction",
    traditions: ["catholic"],
    spiritualities: ["salesian"],
    category: "charism",
    title: "Salesian Direction of Intention & Gentle Peace",
    subtitle: "St. Francis de Sales · Salesian Charism",
    source:
      "St. Francis de Sales, Introduction to the Devout Life (1609, Public Domain)",
    text: "My God, I offer You this day and all my thoughts, words, actions, and sufferings in union with the Sacred Heart of Jesus. Grant me gentleness toward my neighbor and calm patience with my own imperfections. Keep me from anxiety and harshness of spirit, that I may live today in joyful devotion right where You have placed me. Live, Jesus! Amen.",
  },

  // ─── Catholic Prayers & Litanies Treasury (48 prayers) ─────────────────────
  ...PRAYERS_TREASURY,
];

export const getPrayersForTradition = (tradition: TraditionId): PrayerEntry[] =>
  PRAYERS.filter((prayer) => prayer.traditions.includes(tradition));

export const getActOfContritionVariants = (
  tradition: TraditionId,
): PrayerEntry[] =>
  PRAYERS.filter(
    (prayer) =>
      prayer.category === "contrition" && prayer.traditions.includes(tradition),
  );

export const getPrayersForRite = (
  riteId: LiturgicalRiteId,
  spiritualityId?: SpiritualityId,
): PrayerEntry[] =>
  PRAYERS.filter((prayer) => {
    const hasRiteFilter = Boolean(prayer.rites && prayer.rites.length > 0);
    const hasSpiritualityFilter = Boolean(
      prayer.spiritualities && prayer.spiritualities.length > 0,
    );

    if (!hasRiteFilter && !hasSpiritualityFilter) {
      return true;
    }

    const matchesRite = hasRiteFilter
      ? (prayer.rites?.includes(riteId) ?? false)
      : false;
    const matchesSpirituality =
      hasSpiritualityFilter && spiritualityId && spiritualityId !== "none"
        ? (prayer.spiritualities?.includes(spiritualityId) ?? false)
        : false;

    return matchesRite || matchesSpirituality;
  });

export const getActOfContritionVariantsForRite = (
  riteId: LiturgicalRiteId,
): PrayerEntry[] => {
  const profile = getRiteProfile(riteId);
  const matching = PRAYERS.filter(
    (prayer) =>
      prayer.category === "contrition" &&
      (!prayer.rites ||
        prayer.rites.length === 0 ||
        prayer.rites.includes(riteId)),
  );

  return [...matching].sort((a, b) => {
    const aIsRiteDefault = a.id === profile.defaultActOfContritionId ? 0 : 1;
    const bIsRiteDefault = b.id === profile.defaultActOfContritionId ? 0 : 1;
    if (aIsRiteDefault !== bIsRiteDefault) {
      return aIsRiteDefault - bIsRiteDefault;
    }
    const aIsRiteSpecific = a.rites?.includes(riteId) ? 0 : 1;
    const bIsRiteSpecific = b.rites?.includes(riteId) ? 0 : 1;
    if (aIsRiteSpecific !== bIsRiteSpecific) {
      return aIsRiteSpecific - bIsRiteSpecific;
    }
    return 0;
  });
};

export const getPrayerById = (id: string): PrayerEntry | undefined =>
  PRAYERS.find((prayer) => prayer.id === id);
