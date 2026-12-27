import type { PrayerEntry } from "@/traditions/types";

/**
 * Confessitron v3.1 — Catholic Prayers & Litanies Treasury
 *
 * All entries strictly uphold the Catechism of the Catholic Church (CCC),
 * CIC 1983, CCEO 1990, and Enchiridion Indulgentiarum (1999).
 *
 * IP / Public Domain Compliance:
 * Every text is either verified Public Domain (WEB-CE Scripture, pre-1931
 * Catholic translations, classical Latin / Greek / Slavonic / Syriac texts,
 * pre-1931 papal devotions) or an original reverent Catholic rendering.
 */
export const PRAYERS_TREASURY: PrayerEntry[] = [
  // ─── Confession Treasury Additions (2) ──────────────────────────────────────
  {
    id: "catholic_before_confession_alphonsus",
    traditions: ["catholic"],
    category: "before_confession",
    title: "Prayer Before Entering the Confessional",
    subtitle: "In the spirit of St. Alphonsus Liguori (Pre-1931 PD)",
    source: "Traditional Catholic Prayer Book (Public Domain, pre-1931)",
    text: "O my God, help me to make a good Confession. Mary, my dearest Mother, pray to Jesus for me. Help me to examine my conscience with honesty and calm, to recall my sins without fear, and to confess them humbly and plainly to Thy priest. Grant me true sorrow for having offended Thee and firm grace to amend my life. Jesus, meek and humble of heart, make my heart like unto Thine. Amen.",
  },
  {
    id: "catholic_after_confession_psalm103",
    traditions: ["catholic"],
    category: "after_confession",
    title: "Psalm 103: Thanksgiving After Absolution",
    subtitle: "Praise the LORD, my soul! (WEB-CE Public Domain)",
    source: "Holy Scripture — Psalm 103:1–22 (WEB-CE, Public Domain)",
    text: "Praise the LORD, my soul! All that is within me, praise his holy name!\nPraise the LORD, my soul, and don’t forget all his benefits,\nwho forgives all your sins, who heals all your diseases,\nwho redeems your life from destruction, who crowns you with loving kindness and tender mercies,\nwho satisfies your desire with good things, so that your youth is renewed like the eagle’s.\nThe LORD executes righteous acts, and justice for all who are oppressed.\nHe made known his ways to Moses, his deeds to the children of Israel.\nThe LORD is merciful and gracious, slow to anger, and abundant in loving kindness.\nHe will not always accuse; neither will he stay angry forever.\nHe has not dealt with us according to our sins, nor repaid us for our iniquities.\nFor as the heavens are high above the earth, so great is his loving kindness toward those who fear him.\nAs far as the east is from the west, so far has he removed our transgressions from us.\nLike a father has compassion on his children, so the LORD has compassion on those who fear him.\nFor he knows how we are made. He remembers that we are dust.\nAs for man, his days are like grass. As a flower of the field, so he flourishes.\nFor the wind passes over it, and it is gone. Its place remembers it no more.\nBut the LORD’s loving kindness is from everlasting to everlasting with those who fear him, his righteousness to children’s children,\nto those who keep his covenant, to those who remember to obey his precepts.\nThe LORD has established his throne in the heavens. His kingdom rules over all.\nPraise the LORD, you angels of his, who are mighty in strength, who fulfill his word, obeying the voice of his word.\nPraise the LORD, all you armies of his, you servants of his, who do his pleasure.\nPraise the LORD, all you works of his, in all places of his dominion. Praise the LORD, my soul!\n\nGlory be to the Father, and to the Son, and to the Holy Spirit, as it was in the beginning, is now, and ever shall be, world without end. Amen.",
  },

  // ─── Classic Catholic Litanies (6) ──────────────────────────────────────────
  {
    id: "litany_loreto",
    traditions: ["catholic"],
    category: "litany",
    title: "Litany of Loreto (Blessed Virgin Mary)",
    subtitle: "Litaniae Lauretanae (Traditional Pre-1931 PD)",
    source: "Traditional Catholic Raccolta (Public Domain, pre-1931)",
    rubricNote:
      "Partial indulgence granted to the faithful who devoutly recite the Litany of Loreto (Enchiridion Indulgentiarum, Grant 22).",
    parallelLabel: "Latin",
    parallelText:
      "Kyrie, eleison. Christe, eleison. Kyrie, eleison.\nChriste, audi nos. Christe, exaudi nos.\nPater de caelis, Deus, miserere nobis.\nFili, Redemptor mundi, Deus, miserere nobis.\nSpiritus Sancte, Deus, miserere nobis.\nSancta Trinitas, unus Deus, miserere nobis.\n\nSancta Maria, ora pro nobis.\nSancta Dei Genetrix, ora pro nobis.\nSancta Virgo virginum, ora pro nobis.\nMater Christi, ora pro nobis.\nMater divinae gratiae, ora pro nobis.\nMater purissima, ora pro nobis.\nMater castissima, ora pro nobis.\nMater inviolata, ora pro nobis.\nMater intemerata, ora pro nobis.\nMater amabilis, ora pro nobis.\nMater admirabilis, ora pro nobis.\nMater boni consilii, ora pro nobis.\nMater Creatoris, ora pro nobis.\nMater Salvatoris, ora pro nobis.\n\nVirgo prudentissima, ora pro nobis.\nVirgo veneranda, ora pro nobis.\nVirgo praedicanda, ora pro nobis.\nVirgo potens, ora pro nobis.\nVirgo clemens, ora pro nobis.\nVirgo fidelis, ora pro nobis.\n\nSpeculum iustitiae, ora pro nobis.\nSedes sapientiae, ora pro nobis.\nCausa nostrae laetitiae, ora pro nobis.\nVas spirituale, ora pro nobis.\nVas honorabile, ora pro nobis.\nVas insigne devotionis, ora pro nobis.\nRosa mystica, ora pro nobis.\nTurris Davidica, ora pro nobis.\nTurris eburnea, ora pro nobis.\nDomus aurea, ora pro nobis.\nFoederis arca, ora pro nobis.\nIanua caeli, ora pro nobis.\nStella matutina, ora pro nobis.\nSalus infirmorum, ora pro nobis.\nRefugium peccatorum, ora pro nobis.\nConsolatrix afflictorum, ora pro nobis.\nAuxilium Christianorum, ora pro nobis.\n\nRegina Angelorum, ora pro nobis.\nRegina Patriarcharum, ora pro nobis.\nRegina Prophetarum, ora pro nobis.\nRegina Apostolorum, ora pro nobis.\nRegina Martyrum, ora pro nobis.\nRegina Confessorum, ora pro nobis.\nRegina Virginum, ora pro nobis.\nRegina Sanctorum omnium, ora pro nobis.\nRegina sine labe originali concepta, ora pro nobis.\nRegina sacratissimi Rosarii, ora pro nobis.\nRegina pacis, ora pro nobis.\n\nAgnus Dei, qui tollis peccata mundi, parce nobis, Domine.\nAgnus Dei, qui tollis peccata mundi, exaudi nos, Domine.\nAgnus Dei, qui tollis peccata mundi, miserere nobis.\n\nV. Ora pro nobis, sancta Dei Genetrix.\nR. Ut digni efficiamur promissionibus Christi.\n\nOremus.\nConcede nos famulos tuos, quaesumus, Domine Deus, perpetua mentis et corporis sanitate gaudere: et gloriosa beatae Mariae semper Virginis intercessione, a praesenti liberari tristitia, et aeterna perfrui laetitia. Per Christum Dominum nostrum. Amen.",
    text: "Lord, have mercy on us.\nChrist, have mercy on us.\nLord, have mercy on us.\nChrist, hear us.\nChrist, graciously hear us.\n\nGod the Father of heaven, have mercy on us.\nGod the Son, Redeemer of the world, have mercy on us.\nGod the Holy Spirit, have mercy on us.\nHoly Trinity, one God, have mercy on us.\n\nHoly Mary, pray for us.\nHoly Mother of God, pray for us.\nHoly Virgin of virgins, pray for us.\nMother of Christ, pray for us.\nMother of divine grace, pray for us.\nMother most pure, pray for us.\nMother most chaste, pray for us.\nMother inviolate, pray for us.\nMother undefiled, pray for us.\nMother most amiable, pray for us.\nMother most admirable, pray for us.\nMother of good counsel, pray for us.\nMother of our Creator, pray for us.\nMother of our Savior, pray for us.\n\nVirgin most prudent, pray for us.\nVirgin most venerable, pray for us.\nVirgin most renowned, pray for us.\nVirgin most powerful, pray for us.\nVirgin most merciful, pray for us.\nVirgin most faithful, pray for us.\n\nMirror of justice, pray for us.\nSeat of wisdom, pray for us.\nCause of our joy, pray for us.\nSpiritual vessel, pray for us.\nVessel of honor, pray for us.\nSingular vessel of devotion, pray for us.\nMystical rose, pray for us.\nTower of David, pray for us.\nTower of ivory, pray for us.\nHouse of gold, pray for us.\nArk of the covenant, pray for us.\nGate of heaven, pray for us.\nMorning star, pray for us.\nHealth of the sick, pray for us.\nRefuge of sinners, pray for us.\nComforter of the afflicted, pray for us.\nHelp of Christians, pray for us.\n\nQueen of Angels, pray for us.\nQueen of Patriarchs, pray for us.\nQueen of Prophets, pray for us.\nQueen of Apostles, pray for us.\nQueen of Martyrs, pray for us.\nQueen of Confessors, pray for us.\nQueen of Virgins, pray for us.\nQueen of all Saints, pray for us.\nQueen conceived without original sin, pray for us.\nQueen of the most holy Rosary, pray for us.\nQueen of peace, pray for us.\n\nLamb of God, who takest away the sins of the world, spare us, O Lord.\nLamb of God, who takest away the sins of the world, graciously hear us, O Lord.\nLamb of God, who takest away the sins of the world, have mercy on us.\n\nV. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.\n\nLet us pray.\nGrant, we beseech Thee, O Lord God, that we Thy servants may enjoy perpetual health of mind and body; and, by the glorious intercession of blessed Mary, ever Virgin, be delivered from present sorrow, and enjoy eternal gladness. Through Christ our Lord. Amen.",
  },
  {
    id: "litany_sacred_heart",
    traditions: ["catholic"],
    category: "litany",
    title: "Litany of the Most Sacred Heart of Jesus",
    subtitle: "Approved by Pope Leo XIII (1899 — Public Domain)",
    source: "Pope Leo XIII (1899, Raccolta Public Domain)",
    rubricNote:
      "Partial indulgence granted to the faithful who devoutly recite the Litany of the Sacred Heart (Enchiridion Indulgentiarum, Grant 22).",
    text: "Lord, have mercy on us.\nChrist, have mercy on us.\nLord, have mercy on us.\nChrist, hear us.\nChrist, graciously hear us.\n\nGod the Father of heaven, have mercy on us.\nGod the Son, Redeemer of the world, have mercy on us.\nGod the Holy Spirit, have mercy on us.\nHoly Trinity, one God, have mercy on us.\n\nHeart of Jesus, Son of the Eternal Father, have mercy on us.\nHeart of Jesus, formed by the Holy Spirit in the womb of the Virgin Mother, have mercy on us.\nHeart of Jesus, substantially united to the Word of God, have mercy on us.\nHeart of Jesus, of infinite majesty, have mercy on us.\nHeart of Jesus, sacred temple of God, have mercy on us.\nHeart of Jesus, tabernacle of the Most High, have mercy on us.\nHeart of Jesus, house of God and gate of heaven, have mercy on us.\nHeart of Jesus, burning furnace of charity, have mercy on us.\nHeart of Jesus, abode of justice and love, have mercy on us.\nHeart of Jesus, full of goodness and love, have mercy on us.\nHeart of Jesus, abyss of all virtues, have mercy on us.\nHeart of Jesus, most worthy of all praise, have mercy on us.\nHeart of Jesus, King and center of all hearts, have mercy on us.\nHeart of Jesus, in whom are all the treasures of wisdom and knowledge, have mercy on us.\nHeart of Jesus, in whom dwells the fullness of divinity, have mercy on us.\nHeart of Jesus, in whom the Father was well pleased, have mercy on us.\nHeart of Jesus, of whose fullness we have all received, have mercy on us.\nHeart of Jesus, desire of the everlasting hills, have mercy on us.\nHeart of Jesus, patient and most merciful, have mercy on us.\nHeart of Jesus, enriching all who invoke Thee, have mercy on us.\nHeart of Jesus, fountain of life and holiness, have mercy on us.\nHeart of Jesus, propitiation for our sins, have mercy on us.\nHeart of Jesus, loaded down with opprobrium, have mercy on us.\nHeart of Jesus, bruised for our offenses, have mercy on us.\nHeart of Jesus, obedient unto death, have mercy on us.\nHeart of Jesus, pierced with a lance, have mercy on us.\nHeart of Jesus, source of all consolation, have mercy on us.\nHeart of Jesus, our life and resurrection, have mercy on us.\nHeart of Jesus, our peace and reconciliation, have mercy on us.\nHeart of Jesus, victim for sin, have mercy on us.\nHeart of Jesus, salvation of those who trust in Thee, have mercy on us.\nHeart of Jesus, hope of those who die in Thee, have mercy on us.\nHeart of Jesus, delight of all the saints, have mercy on us.\n\nLamb of God, who takest away the sins of the world, spare us, O Lord.\nLamb of God, who takest away the sins of the world, graciously hear us, O Lord.\nLamb of God, who takest away the sins of the world, have mercy on us.\n\nV. Jesus, meek and humble of heart.\nR. Make our hearts like unto Thine.\n\nLet us pray.\nAlmighty and eternal God, look upon the Heart of Thy most beloved Son and upon the praises and satisfaction which He offers Thee in the name of sinners; and do Thou, in Thy great goodness, grant pardon to those who seek Thy mercy, in the name of the same Jesus Christ, Thy Son, who liveth and reigneth with Thee forever and ever. Amen.",
  },
  {
    id: "litany_st_joseph",
    traditions: ["catholic"],
    category: "litany",
    title: "Litany of St. Joseph",
    subtitle: "Approved by Pope St. Pius X (1909 — Public Domain)",
    source: "Pope St. Pius X (1909, Raccolta Public Domain)",
    rubricNote:
      "Partial indulgence granted to the faithful who devoutly recite the Litany of St. Joseph (Enchiridion Indulgentiarum, Grant 22).",
    text: "Lord, have mercy.\nChrist, have mercy.\nLord, have mercy.\nChrist, hear us.\nChrist, graciously hear us.\n\nGod the Father of heaven, have mercy on us.\nGod the Son, Redeemer of the world, have mercy on us.\nGod the Holy Spirit, have mercy on us.\nHoly Trinity, one God, have mercy on us.\n\nHoly Mary, pray for us.\nSaint Joseph, pray for us.\nRenowned offspring of David, pray for us.\nLight of Patriarchs, pray for us.\nSpouse of the Mother of God, pray for us.\nChaste guardian of the Virgin, pray for us.\nFoster father of the Son of God, pray for us.\nDiligent protector of Christ, pray for us.\nHead of the Holy Family, pray for us.\nJoseph most just, pray for us.\nJoseph most chaste, pray for us.\nJoseph most prudent, pray for us.\nJoseph most strong, pray for us.\nJoseph most obedient, pray for us.\nJoseph most faithful, pray for us.\nMirror of patience, pray for us.\nLover of poverty, pray for us.\nModel of artisans, pray for us.\nGlory of home life, pray for us.\nGuardian of virgins, pray for us.\nPillar of families, pray for us.\nSolace of the wretched, pray for us.\nHope of the sick, pray for us.\nPatron of the dying, pray for us.\nTerror of demons, pray for us.\nProtector of Holy Church, pray for us.\n\nLamb of God, who takest away the sins of the world, spare us, O Lord.\nLamb of God, who takest away the sins of the world, graciously hear us, O Lord.\nLamb of God, who takest away the sins of the world, have mercy on us.\n\nV. He made him the lord of his household.\nR. And prince over all his possessions.\n\nLet us pray.\nO God, who in Thy ineffable providence didst vouchsafe to choose Blessed Joseph to be the spouse of Thy most holy Mother, grant, we beseech Thee, that we may be worthy to have him for our intercessor in heaven whom on earth we venerate as our protector: who livest and reignest world without end. Amen.",
  },
  {
    id: "litany_holy_name",
    traditions: ["catholic"],
    category: "litany",
    title: "Litany of the Most Holy Name of Jesus",
    subtitle: "Approved by Pope Leo XIII (1886 — Public Domain)",
    source: "Traditional Catholic Raccolta (Public Domain, 1862 / 1886)",
    rubricNote:
      "Partial indulgence granted to the faithful who devoutly recite the Litany of the Holy Name of Jesus (Enchiridion Indulgentiarum, Grant 22).",
    text: "Lord, have mercy on us.\nChrist, have mercy on us.\nLord, have mercy on us.\nJesus, hear us.\nJesus, graciously hear us.\n\nGod the Father of heaven, have mercy on us.\nGod the Son, Redeemer of the world, have mercy on us.\nGod the Holy Spirit, have mercy on us.\nHoly Trinity, one God, have mercy on us.\n\nJesus, Son of the living God, have mercy on us.\nJesus, splendor of the Father, have mercy on us.\nJesus, brightness of eternal light, have mercy on us.\nJesus, King of glory, have mercy on us.\nJesus, sun of justice, have mercy on us.\nJesus, Son of the Virgin Mary, have mercy on us.\nJesus, most amiable, have mercy on us.\nJesus, most admirable, have mercy on us.\nJesus, mighty God, have mercy on us.\nJesus, Father of the world to come, have mercy on us.\nJesus, angel of great counsel, have mercy on us.\nJesus, most powerful, have mercy on us.\nJesus, most patient, have mercy on us.\nJesus, most obedient, have mercy on us.\nJesus, meek and humble of heart, have mercy on us.\nJesus, lover of chastity, have mercy on us.\nJesus, our lover, have mercy on us.\nJesus, God of peace, have mercy on us.\nJesus, author of life, have mercy on us.\nJesus, model of virtues, have mercy on us.\nJesus, zealous for souls, have mercy on us.\nJesus, our God, have mercy on us.\nJesus, our refuge, have mercy on us.\nJesus, father of the poor, have mercy on us.\nJesus, treasure of the faithful, have mercy on us.\nJesus, good Shepherd, have mercy on us.\nJesus, true light, have mercy on us.\nJesus, eternal wisdom, have mercy on us.\nJesus, infinite goodness, have mercy on us.\nJesus, our way and our life, have mercy on us.\nJesus, joy of angels, have mercy on us.\nJesus, King of patriarchs, have mercy on us.\nJesus, Master of the apostles, have mercy on us.\nJesus, Teacher of the evangelists, have mercy on us.\nJesus, strength of martyrs, have mercy on us.\nJesus, light of confessors, have mercy on us.\nJesus, purity of virgins, have mercy on us.\nJesus, crown of all saints, have mercy on us.\n\nBe merciful, spare us, O Jesus.\nBe merciful, graciously hear us, O Jesus.\nFrom all evil, deliver us, O Jesus.\nFrom all sin, deliver us, O Jesus.\nFrom Thy wrath, deliver us, O Jesus.\nFrom the snares of the devil, deliver us, O Jesus.\nFrom the spirit of fornication, deliver us, O Jesus.\nFrom everlasting death, deliver us, O Jesus.\nFrom the neglect of Thy inspirations, deliver us, O Jesus.\nThrough the mystery of Thy holy Incarnation, deliver us, O Jesus.\nThrough Thy nativity, deliver us, O Jesus.\nThrough Thy infancy, deliver us, O Jesus.\nThrough Thy most divine life, deliver us, O Jesus.\nThrough Thy labors, deliver us, O Jesus.\nThrough Thy agony and passion, deliver us, O Jesus.\nThrough Thy cross and dereliction, deliver us, O Jesus.\nThrough Thy sufferings, deliver us, O Jesus.\nThrough Thy death and burial, deliver us, O Jesus.\nThrough Thy resurrection, deliver us, O Jesus.\nThrough Thy ascension, deliver us, O Jesus.\nThrough Thy institution of the Most Holy Eucharist, deliver us, O Jesus.\nThrough Thy joys, deliver us, O Jesus.\nThrough Thy glory, deliver us, O Jesus.\n\nLamb of God, who takest away the sins of the world, spare us, O Jesus.\nLamb of God, who takest away the sins of the world, graciously hear us, O Jesus.\nLamb of God, who takest away the sins of the world, have mercy on us, O Jesus.\n\nJesus, hear us.\nJesus, graciously hear us.\n\nLet us pray.\nO Lord Jesus Christ, who hast said: Ask, and ye shall receive; seek, and ye shall find; knock, and it shall be opened unto you; grant, we beseech Thee, to us who ask, the gift of Thy most divine love, that we may ever love Thee with all our heart, and in all our words and works, and never cease from praising Thee. Make us, O Lord, to have a perpetual fear and love of Thy holy Name; for Thou never failest to govern those whom Thou dost solidly establish in Thy love. Who livest and reignest world without end. Amen.",
  },
  {
    id: "litany_humility",
    traditions: ["catholic"],
    category: "litany",
    title: "Litany of Humility",
    subtitle: "Rafael Cardinal Merry del Val (d. 1930 — Public Domain)",
    source: "Rafael Cardinal Merry del Val (1865–1930, Public Domain)",
    rubricNote:
      "Prayed calmly and gradually—many saints advise asking first for the desire to desire these graces rather than forcing them anxiously.",
    text: "O Jesus! meek and humble of heart, hear me.\n\nFrom the desire of being esteemed, deliver me, O Jesus.\nFrom the desire of being loved, deliver me, O Jesus.\nFrom the desire of being extolled, deliver me, O Jesus.\nFrom the desire of being honored, deliver me, O Jesus.\nFrom the desire of being praised, deliver me, O Jesus.\nFrom the desire of being preferred to others, deliver me, O Jesus.\nFrom the desire of being consulted, deliver me, O Jesus.\nFrom the desire of being approved, deliver me, O Jesus.\n\nFrom the fear of being humiliated, deliver me, O Jesus.\nFrom the fear of being despised, deliver me, O Jesus.\nFrom the fear of suffering rebukes, deliver me, O Jesus.\nFrom the fear of being calumniated, deliver me, O Jesus.\nFrom the fear of being forgotten, deliver me, O Jesus.\nFrom the fear of being ridiculed, deliver me, O Jesus.\nFrom the fear of being wronged, deliver me, O Jesus.\nFrom the fear of being suspected, deliver me, O Jesus.\n\nThat others may be loved more than I, Jesus, grant me the grace to desire it.\nThat others may be esteemed more than I, Jesus, grant me the grace to desire it.\nThat in the opinion of the world others may increase and I may decrease, Jesus, grant me the grace to desire it.\nThat others may be chosen and I set aside, Jesus, grant me the grace to desire it.\nThat others may be praised and I unnoticed, Jesus, grant me the grace to desire it.\nThat others may be preferred to me in everything, Jesus, grant me the grace to desire it.\nThat others may become holier than I, provided that I may become as holy as I should, Jesus, grant me the grace to desire it. Amen.",
  },
  {
    id: "litany_saints_short",
    traditions: ["catholic"],
    category: "litany",
    title: "Litany of the Saints (Traditional Form)",
    subtitle: "Litaniae Sanctorum (Pre-1931 Public Domain)",
    source: "Traditional Roman Ritual / Raccolta (Public Domain, pre-1931)",
    text: "Lord, have mercy on us.\nChrist, have mercy on us.\nLord, have mercy on us.\nChrist, hear us.\nChrist, graciously hear us.\n\nGod the Father of heaven, have mercy on us.\nGod the Son, Redeemer of the world, have mercy on us.\nGod the Holy Spirit, have mercy on us.\nHoly Trinity, one God, have mercy on us.\n\nHoly Mary, pray for us.\nHoly Mother of God, pray for us.\nHoly Virgin of virgins, pray for us.\nSt. Michael, pray for us.\nSt. Gabriel, pray for us.\nSt. Raphael, pray for us.\nAll ye holy Angels and Archangels, pray for us.\nAll ye holy orders of blessed Spirits, pray for us.\n\nSt. John the Baptist, pray for us.\nSt. Joseph, pray for us.\nAll ye holy Patriarchs and Prophets, pray for us.\nSt. Peter, pray for us.\nSt. Paul, pray for us.\nSt. Andrew, pray for us.\nSt. John, pray for us.\nAll ye holy Apostles and Evangelists, pray for us.\nAll ye holy Disciples of the Lord, pray for us.\n\nSt. Stephen, pray for us.\nSt. Lawrence, pray for us.\nAll ye holy Martyrs, pray for us.\nSt. Ambrose, pray for us.\nSt. Augustine, pray for us.\nSt. Jerome, pray for us.\nSt. Gregory, pray for us.\nSt. Benedict, pray for us.\nSt. Francis, pray for us.\nSt. Dominic, pray for us.\nSt. Thomas Aquinas, pray for us.\nAll ye holy Priests and Levites, pray for us.\nAll ye holy Monks and Hermits, pray for us.\n\nSt. Mary Magdalene, pray for us.\nSt. Agatha, pray for us.\nSt. Lucy, pray for us.\nSt. Agnes, pray for us.\nSt. Cecilia, pray for us.\nSt. Catherine, pray for us.\nAll ye holy Virgins and Widows, pray for us.\nAll ye holy men and women, Saints of God, make intercession for us.\n\nBe merciful, spare us, O Lord.\nBe merciful, graciously hear us, O Lord.\nFrom all evil, O Lord, deliver us.\nFrom all sin, O Lord, deliver us.\nFrom everlasting death, O Lord, deliver us.\nBy the mystery of Thy holy Incarnation, O Lord, deliver us.\nBy Thy Cross and Passion, O Lord, deliver us.\nBy Thy Death and Burial, O Lord, deliver us.\nBy Thy holy Resurrection, O Lord, deliver us.\nBy Thy admirable Ascension, O Lord, deliver us.\nBy the coming of the Holy Spirit the Paraclete, O Lord, deliver us.\nIn the day of judgment, O Lord, deliver us.\n\nWe sinners, beseech Thee, hear us.\nThat Thou wouldst spare us, we beseech Thee, hear us.\nThat Thou wouldst pardon us, we beseech Thee, hear us.\nThat Thou wouldst vouchsafe to bring us to true penance, we beseech Thee, hear us.\nThat Thou wouldst vouchsafe to govern and preserve Thy holy Church, we beseech Thee, hear us.\nThat Thou wouldst vouchsafe to grant peace and true concord to Christian peoples, we beseech Thee, hear us.\nThat Thou wouldst vouchsafe to confirm and preserve us in Thy holy service, we beseech Thee, hear us.\nThat Thou wouldst grant eternal rest to all the faithful departed, we beseech Thee, hear us.\n\nLamb of God, who takest away the sins of the world, spare us, O Lord.\nLamb of God, who takest away the sins of the world, graciously hear us, O Lord.\nLamb of God, who takest away the sins of the world, have mercy on us.\n\nLet us pray.\nO God, whose property is always to have mercy and to spare, receive our petition, that we, and all Thy servants who are bound by the chain of sin, may by the compassion of Thy goodness mercifully be absolved. Through Christ our Lord. Amen.",
  },

  // ─── Before & After Mass / Eucharistic Prayers (9) ──────────────────────────
  {
    id: "mass_st_thomas_before",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "Prayer of St. Thomas Aquinas Before Holy Mass",
    subtitle: "Omnipotens sempiterne Deus (Latin & Pre-1931 PD)",
    source: "St. Thomas Aquinas (1225–1274); Roman Missal (Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Omnipotens sempiterne Deus, ecce accedo ad sacramentum unigeniti Filii tui Domini nostri Iesu Christi: accedo tamquam infirmus ad medicum vitae, immundus ad fontem misericordiae, caecus ad lumen claritatis aeternae, pauper et egenus ad Dominum caeli et terrae. Rogo ergo immensae largitatis tuae abundantiam, quatenus meam curare digneris infirmitatem, lavare foeditatem, illuminare caecitatem, ditare paupertatem, vestire nuditatem: ut panem Angelorum, Regem regum et Dominum dominantium, tanta suscipiam reverentia et humilitate, tanta contritione et devotione, tanta puritate et fide, tali proposito et intentione, sicut expedit saluti animae meae. Da mihi, quaeso, Dominici Corporis et Sanguinis non solum suscipere sacramentum, sed etiam rem et virtutem sacramenti. O mitissime Deus, da mihi Corpus unigeniti Filii tui Domini nostri Iesu Christi, quod traxit de Virgine Maria, sic suscipere, ut corpori suo mystico merear incorporari, et inter eius membra connumerari. O amantissime Pater, concede mihi dilectum Filium tuum, quem nunc velatum in via suscipere propono, revelata tandem facie perpetuo contemplari: Qui tecum vivit et regnat in unitate Spiritus Sancti Deus, per omnia saecula saeculorum. Amen.",
    text: "Almighty and everlasting God, behold I approach the Sacrament of Thine only-begotten Son, our Lord Jesus Christ. I approach as one sick to the Physician of life, as one unclean to the Fountain of mercy, as one blind to the Light of eternal brightness, as one poor and needy to the Lord of heaven and earth.\n\nI implore, therefore, the abundance of Thy boundless generosity, that Thou wouldst vouchsafe to heal my infirmity, to wash away my defilement, to enlighten my blindness, to enrich my poverty, and to clothe my nakedness: that I may receive the Bread of Angels, the King of kings and Lord of lords, with such reverence and humility, with such contrition and devotion, with such purity and faith, with such purpose and intention, as may be expedient for the salvation of my soul.\n\nGrant me, I beseech Thee, to receive not only the Sacrament of the Lord’s Body and Blood, but also the grace and power of the Sacrament. O most gentle God, grant me so to receive the Body of Thine only-begotten Son, our Lord Jesus Christ, which He took of the Virgin Mary, that I may be worthy to be incorporated into His Mystical Body and numbered among its members. O most loving Father, grant that I may one day behold face to face forever Thy beloved Son, whom now on my earthly pilgrimage I purpose to receive beneath the veil: who liveth and reigneth with Thee in the unity of the Holy Spirit, God, forever and ever. Amen.",
  },
  {
    id: "mass_st_ambrose_before",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "Prayer of St. Ambrose Before Mass (Short Form)",
    subtitle: "Ad mensam dulcissimi convivii (Pre-1931 PD)",
    source: "Attributed to St. Ambrose / Roman Missal (Public Domain)",
    text: "I come to the table of Your most sweet banquet, O loving Lord Jesus Christ, in fear and trembling, for I am a sinner, trusting not in my own merits, but in Your mercy and goodness. My heart and body are stained by many offenses; my mind and tongue have not been faithfully guarded. Therefore, O loving God, O awe-inspiring Majesty, I turn to You, the fountain of mercy, and hasten to be healed by You. To You, O Lord, I show my wounds; to You I lay bare my shame. I know my sins are many and great, and because of them I am afraid; yet I place my trust in Your mercies, which are without number. Look down upon me with the eyes of Your mercy, O Lord Jesus Christ, eternal King, God and Man, crucified for humanity. Hear me as I hope in You; have mercy upon me, full as I am of sin and misery, You who never cease to pour forth the fountain of pity. Hail, saving Victim, offered for me and for all mankind on the Cross. Hail, noble and precious Blood, flowing from the wounds of my crucified Lord Jesus Christ and washing away the sins of the whole world. Remember Your creature, O Lord, whom You have redeemed by Your Blood. I am sorry that I have sinned; I desire to amend what I have done. Take away from me, most merciful Father, all my iniquities and sins, that being purified in mind and body I may worthily taste the Holy of Holies. Grant that this sacred foretaste of Your Body and Blood, which I, though unworthy, intend to receive, may be the remission of my sins, the perfect cleansing of my faults, the driving away of evil thoughts, the renewal of good desires, the healthful working of works pleasing to You, and the sure protection of soul and body against the snares of my enemies. Amen.",
  },
  {
    id: "mass_anima_christi",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "Anima Christi (Soul of Christ)",
    subtitle: "14th-Century Eucharistic Prayer (Latin & Pre-1931 PD)",
    source:
      "14th c. Catholic Prayer; Enchiridion Indulgentiarum (1999), Thanksgiving after Communion (PD)",
    parallelLabel: "Latin",
    parallelText:
      "Anima Christi, sanctifica me.\nCorpus Christi, salva me.\nSanguis Christi, inebria me.\nAqua lateris Christi, lava me.\nPassio Christi, conforta me.\nO bone Iesu, exaudi me.\nIntra tua vulnera absconde me.\nNe permittas me separari a te.\nAb hoste maligno defende me.\nIn hora mortis meae voca me.\nEt iube me venire ad te,\nUt cum Sanctis tuis laudem te.\nIn saecula saeculorum. Amen.",
    text: "Soul of Christ, sanctify me.\nBody of Christ, save me.\nBlood of Christ, inebriate me.\nWater from the side of Christ, wash me.\nPassion of Christ, strengthen me.\nO good Jesus, hear me.\nWithin Thy wounds hide me.\nSuffer me not to be separated from Thee.\nFrom the malignant enemy defend me.\nIn the hour of my death call me.\nAnd bid me come to Thee,\nThat with Thy saints I may praise Thee\nForever and ever. Amen.",
  },
  {
    id: "mass_st_thomas_after",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "Thanksgiving of St. Thomas Aquinas After Communion",
    subtitle: "Gratias tibi ago (Latin & Pre-1931 PD)",
    source: "St. Thomas Aquinas (1225–1274); Roman Missal (Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Gratias tibi ago, Domine sancte, Pater omnipotens, aeterne Deus, qui me peccatorem, indignum famulum tuum, nullis meis meritis, sed sola dignatione misericordiae tuae satiare dignatus es pretioso Corpore et Sanguine Filii tui Domini nostri Iesu Christi. Et precor, ut haec sancta communio non sit mihi reatus ad poenam, sed intercessio salutaris ad veniam. Sit mihi armatura fidei, et scutum bonae voluntatis. Sit vitiorum meorum evacuatio, concupiscentiae et libidinis exterminatio, caritatis et patientiae, humilitatis et oboedientiae, omniumque virtutum augmentatio: contra insidias inimicorum omnium, tam visibilium quam invisibilium, firma defensio: motuum meorum, tam carnalium quam spiritualium, perfecta quietatio: in te uno ac vero Deo firma adhaesio; atque finis mei felix consummatio. Et precor te, ut ad illud ineffabile convivium me peccatorem perducere digneris, ubi tu cum Filio tuo et Spiritu Sancto sanctis tuis es lux vera, satietas plena, gaudium sempiternum, iucunditas consummata et felicitas perfecta. Per eundem Christum Dominum nostrum. Amen.",
    text: "I give Thee thanks, O holy Lord, Father almighty, eternal God, who hast vouchsafed, not through any merits of mine, but solely out of the condescension of Thy mercy, to satisfy me, a sinner and Thy unworthy servant, with the precious Body and Blood of Thy Son, our Lord Jesus Christ.\n\nI pray that this Holy Communion may not be to me an increase of guilt unto punishment, but a saving plea unto pardon. May it be to me an armor of faith and a shield of good will. May it be the rooting out of all vices, the extinction of evil desire and lust, and the increase of charity and patience, of humility and obedience, and of all virtues.\n\nMay it be a firm defense against the snares of all my enemies, visible and invisible; the perfect quieting of all my impulses, both of flesh and spirit; a firm clinging to Thee, the one true God; and a happy ending to my life. And I beseech Thee that Thou wouldst vouchsafe to bring me, a sinner, to that ineffable banquet, where Thou, with Thy Son and the Holy Spirit, art to Thy saints true light, full satisfaction, everlasting joy, complete delight, and perfect happiness. Through the same Christ our Lord. Amen.",
  },
  {
    id: "mass_st_bonaventure_after",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "Prayer of St. Bonaventure After Communion",
    subtitle: "Transfige, dulcissime Domine Iesu (Latin & Pre-1931 PD)",
    source: "St. Bonaventure (1221–1274); Roman Missal (Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Transfige, dulcissime Domine Iesu, medullas et viscera animae meae suavissimo ac saluberrimo amoris tui vulnere, vera serenaque et apostolica sanctissima caritate, ut langueat et liquefiat anima mea solo semper amore et desiderio tui; te concupiscat et deficiat in atria tua, cupiat dissolvi et esse tecum. Da ut anima mea te esuriat, panem Angelorum, refectionem animarum sanctarum, panem nostrum quotidianum, supersubstantialem, habentem omnem dulcedinem et saporem et omne delectamentum suavitatis. Te, in quem desiderant Angeli prospicere, semper esuriat et comedat cor meum, et dulcedine saporis tui repleantur viscera animae meae; te semper sitiat fontem vitae, fontem sapientiae et scientiae, fontem aeterni luminis, torrentem voluptatis, ubertatem domus Dei. Te semper ambiat, te quaerat, te inveniat, ad te tendat, ad te perveniat, te meditetur, te loquatur, et omnia operetur in laudem et gloriam nominis tui, cum humilitate et discretione, cum dilectione et delectatione, cum facilitate et affectu, cum perseverantia usque in finem; ut tu sis solus semper spes mea, tota fiducia mea, divitiae meae, delectatio mea, iucunditas mea, gaudium meum, quies et tranquillitas mea, pax mea, suavitas mea, odor meus, dulcedo mea, cibus meus, refectio mea, refugium meum, auxilium meum, sapientia mea, portio mea, possessio mea, thesaurus meus, in quo fixa et firma et immobiliter semper sit radicata mens mea et cor meum. Amen.",
    text: "Pierce, O most sweet Lord Jesus, my inmost soul with the most joyous and healthful wound of Thy love, with true, serene, and most holy apostolic charity, that my soul may ever languish and melt with love and longing for Thee, that it may yearn for Thee and faint for Thy courts, and long to be dissolved and to be with Thee.\n\nGrant that my soul may hunger after Thee, the Bread of Angels, the refreshment of holy souls, our daily and supersubstantial Bread, having all sweetness and savor and every delight of taste. Let my heart ever hunger after and feed upon Thee, upon whom the angels desire to look, and may my inmost soul be filled with the sweetness of Thy savor. May it ever thirst after Thee, the fountain of life, the fountain of wisdom and knowledge, the fountain of eternal light, the torrent of pleasure, the richness of the house of God.\n\nMay it ever compass Thee, seek Thee, find Thee, run to Thee, attain unto Thee, meditate upon Thee, speak of Thee, and do all things to the praise and glory of Thy Name, with humility and discretion, with love and delight, with ease and affection, and with perseverance unto the end. May Thou alone be ever my hope, my entire confidence, my riches, my delight, my pleasure, my joy, my rest and tranquility, my peace, my sweetness, my fragrance, my sweet savor, my food, my refreshment, my refuge, my help, my wisdom, my portion, my possession, and my treasure, in whom may my mind and my heart be fixed and firm and rooted immovably forevermore. Amen.",
  },
  {
    id: "mass_before_crucifix",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "Prayer Before a Crucifix (En Ego)",
    subtitle: "Plenary Indulgence on Lenten Fridays after Communion",
    source: "Enchiridion Indulgentiarum (1999), Grant 8 (Pre-1931 PD)",
    rubricNote:
      "A plenary indulgence is granted on the Fridays of Lent to the faithful who devoutly recite this prayer after Communion before a representation of Christ crucified (under the usual conditions); on other days of the year, a partial indulgence is granted.",
    parallelLabel: "Latin",
    parallelText:
      "En ego, o bone et dulcissime Iesu, ante conspectum tuum genibus me provolvo, ac maximo animi ardore te oro atque obtestor, ut meum in cor vividos fidei, spei et caritatis sensus, atque veram peccatorum meorum poenitentiam, eaque emendandi firmissimam voluntatem velis imprimere; dum magno animi affectu et dolore tua quinque vulnera mecum ipse considero, ac mente contemplor, illud prae oculis habens, quod iam in ore ponebat tuo David Propheta de te, o bone Iesu: Foderunt manus meas et pedes meos; dinumeraverunt omnia ossa mea. Amen.",
    text: "Look down upon me, good and gentle Jesus, while before Thy face I humbly kneel and, with burning soul, pray and beseech Thee to fix deep in my heart lively sentiments of faith, hope, and charity; true contrition for my sins, and a firm purpose of amendment.\n\nWhile I contemplate with great love and tender pity Thy five most precious wounds, pondering over them within me and calling to mind the words which David Thy prophet said of Thee, my Jesus: 'They have pierced My hands and My feet, they have numbered all My bones.' Amen.",
  },
  {
    id: "mass_o_salutaris_tantum_ergo",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "O Salutaris Hostia & Tantum Ergo",
    subtitle: "Hymns of St. Thomas Aquinas for Benediction (Latin & PD)",
    source: "St. Thomas Aquinas (c. 1264); Enchiridion Grant 7 (Public Domain)",
    rubricNote:
      "Tantum Ergo carries a partial indulgence, and a plenary indulgence when solemnly sung on Holy Thursday after the Mass of the Lord's Supper and on Corpus Christi (Enchiridion, Grant 7).",
    parallelLabel: "Latin",
    parallelText:
      "O salutaris Hostia,\nQuae caeli pandis ostium:\nBella premunt hostilia,\nDa robur, fer auxilium.\n\nUni trinoque Domino\nSit sempiterna gloria,\nQui vitam sine termino\nNobis donet in patria. Amen.\n\nTantum ergo Sacramentum\nVeneremur cernui:\nEt antiquum documentum\nNovo cedat ritui:\nPraestet fides supplementum\nSensuum defectui.\n\nGenitori, Genitoque\nLaus et iubilatio,\nSalus, honor, virtus quoque\nSit et benedictio:\nProcedenti ab utroque\nCompar sit laudatio. Amen.\n\nV. Panem de caelo praestitisti eis.\nR. Omne delectamentum in se habentem.\n\nOremus.\nDeus, qui nobis sub sacramento mirabili passionis tuae memoriam reliquisti: tribue, quaesumus, ita nos corporis et sanguinis tui sacra mysteria venerari, ut redemptionis tuae fructum in nobis iugiter sentiamus. Qui vivis et regnas in saecula saeculorum. Amen.",
    text: "O saving Victim, opening wide\nThe gate of heaven to man below:\nOur foes press on from every side;\nThine aid supply, Thy strength bestow.\n\nTo Thy great Name be endless praise,\nImmortal Godhead, One in Three;\nOh, grant us endless length of days,\nIn our true native land with Thee. Amen.\n\nDown in adoration falling,\nLo! the sacred Host we hail;\nLo! o’er ancient forms departing,\nNewer rites of grace prevail;\nFaith for all defects supplying,\nWhere the feeble senses fail.\n\nTo the everlasting Father,\nAnd the Son who reigns on high,\nWith the Holy Ghost proceeding\nForth from Each eternally,\nBe salvation, honor, blessing,\nMight and endless majesty. Amen.\n\nV. Thou hast given them bread from heaven.\nR. Having within it all sweetness.\n\nLet us pray.\nO God, who in this wonderful Sacrament hast left us a memorial of Thy Passion, grant us, we beseech Thee, so to venerate the sacred mysteries of Thy Body and Blood, that we may ever feel within ourselves the fruit of Thy redemption. Who livest and reignest world without end. Amen.",
  },
  {
    id: "mass_divine_praises",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "The Divine Praises",
    subtitle: "Benediction & Reparation (1797 — Public Domain)",
    source: "Fr. Luigi Felici, S.J. (1797; Raccolta Public Domain)",
    text: "Blessed be God.\nBlessed be His Holy Name.\nBlessed be Jesus Christ, true God and true Man.\nBlessed be the Name of Jesus.\nBlessed be His most Sacred Heart.\nBlessed be His most Precious Blood.\nBlessed be Jesus in the most Holy Sacrament of the Altar.\nBlessed be the Holy Spirit, the Paraclete.\nBlessed be the great Mother of God, Mary most Holy.\nBlessed be her Holy and Immaculate Conception.\nBlessed be her Glorious Assumption.\nBlessed be the name of Mary, Virgin and Mother.\nBlessed be St. Joseph, her most chaste spouse.\nBlessed be God in His Angels and in His Saints. Amen.",
  },
  {
    id: "mass_sacred_heart_reparation",
    traditions: ["catholic"],
    category: "before_after_mass",
    title: "Act of Reparation to the Sacred Heart (Iesu Dulcissime)",
    subtitle: "Pope Pius XI (1928 — Miserentissimus Redemptor, PD)",
    source: "Pope Pius XI (1928); Enchiridion Indulgentiarum, Grant 3 (PD)",
    rubricNote:
      "A plenary indulgence is granted when publicly recited on the Solemnity of the Sacred Heart of Jesus (under the usual conditions); otherwise a partial indulgence.",
    text: "O sweet Jesus, whose overflowing charity for men is requited by so much forgetfulness, negligence, and contempt, behold us prostrate before Thy altar, eager to repair by a special act of homage the cruel indifference and injuries to which Thy loving Heart is everywhere subject.\n\nMindful, alas, that we ourselves have had a share in such great indignities, which we now deplore from the depths of our hearts, we humbly ask Thy pardon and declare our readiness to atone by voluntary expiation not only for our own personal offenses, but also for the sins of those who, straying far from the path of salvation, refuse in their obstinate infidelity to follow Thee, their Shepherd and Leader, or, renouncing the vows of their baptism, have cast off the sweet yoke of Thy law.\n\nWe are now resolved to expiate each and every deplorable outrage committed against Thee; we are determined to make amends for the manifold offenses against Christian modesty in unbecoming dress and behavior, for all the foul seductions laid to ensnare the feet of the innocent, for the frequent violation of Sundays and holydays, and the shocking blasphemies uttered against Thee and Thy saints. We wish also to make amends for the insults to which Thy Vicar on earth and Thy priests are subjected, for the profanation by conscious neglect or terrible acts of sacrilege of the very Sacrament of Thy divine love; and lastly for the public crimes of nations who resist the rights and teaching authority of the Church which Thou hast founded.\n\nWould, O divine Jesus, we were able to wash away such abominations with our blood. We now offer, in reparation for these violations of Thy divine honor, the satisfaction Thou didst once make to Thy Eternal Father on the Cross and which Thou dost continue to renew daily on our altars; we offer it in union with the acts of atonement of Thy Virgin Mother and all the saints and of the pious faithful on earth; and we sincerely promise to make recompense, as far as we can with the help of Thy grace, for all neglect of Thy great love and for the sins we and others have committed in the past. Henceforth we will live a life of unwavering faith, of purity of conduct, of perfect observance of the precepts of the Gospel and especially that of charity. We promise to the best of our power to prevent others from offending Thee and to bring as many as possible to follow Thee.\n\nO loving Jesus, through the intercession of the Blessed Virgin Mary, our model in reparation, deign to receive the voluntary offering we make of this act of expiation; and by the crowning gift of perseverance keep us faithful unto death in our duty and the allegiance we owe to Thee, so that we may all one day come to that happy home, where Thou with the Father and the Holy Spirit livest and reignest God, world without end. Amen.",
  },

  // ─── Core Marian Prayers (7) ────────────────────────────────────────────────
  {
    id: "marian_sub_tuum",
    traditions: ["catholic"],
    category: "marian",
    title: "Sub Tuum Praesidium (We Fly to Thy Patronage)",
    subtitle: "Oldest extant Marian prayer (c. 250 AD, Latin & PD)",
    source: "3rd-century Alexandrian Papyrus / Roman Breviary (Public Domain)",
    rubricNote:
      "Partial indulgence granted to the faithful who devoutly recite the Sub Tuum Praesidium (Enchiridion Indulgentiarum, Grant 17).",
    parallelLabel: "Latin",
    parallelText:
      "Sub tuum praesidium confugimus, sancta Dei Genetrix; nostras deprecationes ne despicias in necessitatibus, sed a periculis cunctis libera nos semper, Virgo gloriosa et benedicta. Amen.",
    text: "We fly to thy patronage, O holy Mother of God; despise not our petitions in our necessities, but deliver us always from all dangers, O glorious and blessed Virgin. Amen.",
  },
  {
    id: "marian_salve_regina",
    traditions: ["catholic"],
    category: "marian",
    title: "Hail, Holy Queen (Salve Regina)",
    subtitle: "Traditional Marian Antiphon (Latin & Pre-1931 PD)",
    source: "11th c. Catholic Antiphon; Enchiridion Grant 17 (Public Domain)",
    parallelLabel: "Latin",
    parallelText:
      "Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia, ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.\n\nV. Ora pro nobis, sancta Dei Genetrix.\nR. Ut digni efficiamur promissionibus Christi.",
    text: "Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n\nV. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.",
  },
  {
    id: "marian_magnificat",
    traditions: ["catholic"],
    category: "marian",
    title: "The Magnificat (Canticle of Mary)",
    subtitle: "Luke 1:46–55 (WEB-CE & Latin Public Domain)",
    source: "Holy Scripture — Luke 1:46–55 (WEB-CE, Public Domain); Vulgate Latin",
    parallelLabel: "Latin",
    parallelText:
      "Magnificat anima mea Dominum,\net exsultavit spiritus meus in Deo salutari meo.\nQuia respexit humilitatem ancillae suae:\necce enim ex hoc beatam me dicent omnes generationes.\nQuia fecit mihi magna qui potens est,\net sanctum nomen eius.\nEt misericordia eius a progenie in progenies\ntimentibus eum.\nFecit potentiam in brachio suo,\ndispersit superbos mente cordis sui.\nDeposuit potentes de sede,\net exaltavit humiles.\nEsurientes implevit bonis,\net divites dimisit inanes.\nSuscepit Israel puerum suum,\nrecordatus misericordiae suae,\nsicut locutus est ad patres nostros,\nAbraham et semini eius in saecula.\n\nGloria Patri, et Filio, et Spiritui Sancto,\nsicut erat in principio, et nunc, et semper,\net in saecula saeculorum. Amen.",
    text: "My soul magnifies the Lord.\nMy spirit has rejoiced in God my Savior,\nfor he has looked at the humble state of his servant. For behold, from now on, all generations will call me blessed.\nFor he who is mighty has done great things for me. Holy is his name.\nHis mercy is for generations and generations on those who fear him.\nHe has shown strength with his arm. He has scattered the proud in the imagination of their hearts.\nHe has put down princes from their thrones, and has exalted the lowly.\nHe has filled the hungry with good things. He has sent the rich away empty.\nHe has given help to Israel, his servant, that he might remember mercy,\nas he spoke to our fathers, to Abraham and his offspring forever.\n\nGlory be to the Father, and to the Son, and to the Holy Spirit, as it was in the beginning, is now, and ever shall be, world without end. Amen.",
  },
  {
    id: "marian_angelus",
    traditions: ["catholic"],
    category: "marian",
    title: "The Angelus",
    subtitle: "Traditional 6 AM, Noon & 6 PM Devotion (Latin & PD)",
    source: "Traditional Catholic Prayer; Enchiridion Grant 17 (Public Domain)",
    rubricNote:
      "Prayed morning, noon, and evening outside Eastertide (during Eastertide, the Regina Caeli takes its place).",
    parallelLabel: "Latin",
    parallelText:
      "V. Angelus Domini nuntiavit Mariae.\nR. Et concepit de Spiritu Sancto.\nAve Maria, gratia plena, Dominus tecum. Benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.\n\nV. Ecce ancilla Domini.\nR. Fiat mihi secundum verbum tuum.\nAve Maria...\n\nV. Et Verbum caro factum est.\nR. Et habitavit in nobis.\nAve Maria...\n\nV. Ora pro nobis, sancta Dei Genetrix.\nR. Ut digni efficiamur promissionibus Christi.\n\nOremus.\nGratiam tuam, quaesumus, Domine, mentibus nostris infunde; ut qui, angelo nuntiante, Christi Filii tui incarnationem cognovimus, per passionem eius et crucem ad resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum. Amen.",
    text: "V. The Angel of the Lord declared unto Mary.\nR. And she conceived of the Holy Spirit.\nHail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.\n\nV. Behold the handmaid of the Lord.\nR. Be it done unto me according to thy word.\nHail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.\n\nV. And the Word was made flesh.\nR. And dwelt among us.\nHail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.\n\nV. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.\n\nLet us pray.\nPour forth, we beseech Thee, O Lord, Thy grace into our hearts, that we to whom the Incarnation of Christ Thy Son was made known by the message of an angel may by His Passion and Cross be brought to the glory of His Resurrection. Through the same Christ our Lord. Amen.",
  },
  {
    id: "marian_regina_caeli",
    traditions: ["catholic"],
    category: "marian",
    title: "Regina Caeli (Queen of Heaven)",
    subtitle: "Eastertide Marian Antiphon (Latin & Pre-1931 PD)",
    source: "12th c. Catholic Antiphon; Enchiridion Grant 17 (Public Domain)",
    rubricNote:
      "Replaces the Angelus throughout Eastertide, from Easter Sunday through Pentecost.",
    parallelLabel: "Latin",
    parallelText:
      "Regina caeli, laetare, alleluia:\nQuia quem meruisti portare, alleluia,\nResurrexit, sicut dixit, alleluia:\nOra pro nobis Deum, alleluia.\n\nV. Gaude et laetare, Virgo Maria, alleluia.\nR. Quia surrexit Dominus vere, alleluia.\n\nOremus.\nDeus, qui per resurrectionem Filii tui Domini nostri Iesu Christi mundum laetificare dignatus es: praesta, quaesumus, ut per eius Genetricem Virginem Mariam perpetuae capiamus gaudia vitae. Per eundem Christum Dominum nostrum. Amen.",
    text: "Queen of Heaven, rejoice, alleluia.\nFor He whom thou didst merit to bear, alleluia,\nHas risen as He said, alleluia.\nPray for us to God, alleluia.\n\nV. Rejoice and be glad, O Virgin Mary, alleluia.\nR. For the Lord has truly risen, alleluia.\n\nLet us pray.\nO God, who by the Resurrection of Thy Son, our Lord Jesus Christ, didst vouchsafe to give joy to the world: grant, we beseech Thee, that through His Mother, the Virgin Mary, we may obtain the joys of everlasting life. Through the same Christ our Lord. Amen.",
  },
  {
    id: "marian_my_queen_my_mother",
    traditions: ["catholic"],
    category: "marian",
    title: "Act of Consecration (O Domina Mea)",
    subtitle: "My Queen, My Mother (Pre-1931 Raccolta PD)",
    source: "Traditional Catholic Raccolta (Public Domain, pre-1931)",
    parallelLabel: "Latin",
    parallelText:
      "O Domina mea! O Mater mea! Tibi me totum offero; atque ut me tibi probem devotum, consecro tibi hodie oculos meos, aures meas, os meum, cor meum, plane me totum. Quoniam itaque tuus sum, o bona Mater, serva me, defende me, ut rem ac possessionem tuam. Amen.",
    text: "My Queen, my Mother, I give myself entirely to thee; and to show my devotion to thee, I consecrate to thee this day my eyes, my ears, my mouth, my heart, my whole being without reserve. Wherefore, good Mother, as I am thine own, keep me, guard me, as thy property and possession. Amen.",
  },
  {
    id: "marian_stabat_mater",
    traditions: ["catholic"],
    category: "marian",
    title: "Stabat Mater Dolorosa (Selected Verses)",
    subtitle: "13th-Century Lenten Sequence (Latin & Pre-1931 PD)",
    source:
      "Attributed to Jacopone da Todi (13th c., tr. Fr. Edward Caswall, d. 1878, PD)",
    parallelLabel: "Latin",
    parallelText:
      "Stabat Mater dolorosa\nIuxta crucem lacrimosa,\nDum pendebat Filius.\n\nCuius animam gementem,\nContristatam et dolentem\nPertransivit gladius.\n\nO quam tristis et afflicta\nFuit illa benedicta\nMater Unigeniti!\n\nQuae maerebat et dolebat,\nPia Mater, dum videbat\nNati poenas incliti.\n\nEia, Mater, fons amoris,\nMe sentire vim doloris\nFac, ut tecum lugeam.\n\nFac, ut ardeat cor meum\nIn amando Christum Deum,\nUt sibi complaceam.\n\nSancta Mater, istud agas,\nCrucifixi fige plagas\nCordi meo valide.\n\nQuando corpus morietur,\nFac, ut animae donetur\nParadisi gloria. Amen.",
    text: "At the Cross her station keeping,\nStood the mournful Mother weeping,\nClose to Jesus to the last.\n\nThrough her heart, His sorrow sharing,\nAll His bitter anguish bearing,\nNow at length the sword has passed.\n\nO how sad and sore distressed\nWas that Mother, highly blessed,\nOf the sole-begotten One!\n\nChrist above in torment hangs;\nShe beneath beholds the pangs\nOf her dying glorious Son.\n\nO thou Mother! fount of love!\nTouch my spirit from above,\nMake my heart with thine accord.\n\nMake me feel as thou hast felt;\nMake my soul to glow and melt\nWith the love of Christ my Lord.\n\nHoly Mother, pierce me through;\nIn my heart each wound renew\nOf my Savior crucified.\n\nWhile my body here decays,\nMay my soul Thy goodness praise,\nSafe in Paradise with Thee. Amen.",
  },

  // ─── Prayers to Angels & Saints (6) ─────────────────────────────────────────
  {
    id: "saints_guardian_angel",
    traditions: ["catholic"],
    category: "saints_angels",
    title: "Prayer to My Guardian Angel (Angele Dei)",
    subtitle: "Traditional morning & evening prayer (Latin & PD)",
    source: "Traditional Catholic Prayer; CCC 336 (Public Domain, pre-1931)",
    isKidFriendly: true,
    rubricNote:
      "The Catechism teaches that from infancy to death, human life is surrounded by the watchful care and intercession of our Guardian Angel (CCC 336).",
    parallelLabel: "Latin",
    parallelText:
      "Angele Dei, qui custos es mei, me, tibi commissum pietate superna, illumina, custodi, rege et guberna. Amen.",
    text: "Angel of God, my guardian dear,\nto whom God’s love commits me here,\never this day be at my side,\nto light and guard, to rule and guide. Amen.",
  },
  {
    id: "saints_st_joseph_leo_xiii",
    traditions: ["catholic"],
    category: "saints_angels",
    title: "Prayer to St. Joseph (Ad Te, Beate Ioseph)",
    subtitle: "Guardian of the Redeemer — Pope Leo XIII (1889 PD)",
    source:
      "Pope Leo XIII, Quamquam Pluries (1889, Public Domain); fresh faithful rendering",
    rubricNote:
      "Traditionally prayed especially during the month of March and October after the Rosary.",
    parallelLabel: "Latin",
    parallelText:
      "Ad te, beate Ioseph, in tribulatione nostra confugimus, atque implorato Sponsae tuae sanctissimae auxilio, patrocinium quoque tuum fidenter exposcimus. Per eam, quaesumus, quae te cum immaculata Virgine Dei Genetrice coniunxit, caritatem, perque paternum, quo Puerum Iesum amplexus es, amorem, supplices deprecamur, ut ad hereditatem, quam Iesus Christus acquisivit Sanguine suo, benignus respicias, ac necessitatibus nostris tua virtute et ope succurras.",
    text: "To you, O blessed Joseph, we turn in our affliction; having asked the aid of your most holy Spouse, we also seek your fatherly protection with confidence. By the bond of charity that united you to the Immaculate Virgin Mother of God, and by the fatherly love with which you embraced the Child Jesus, we humbly beg you to look kindly upon the inheritance Jesus Christ won with His Precious Blood, and to come to our aid in our needs by your power and intercession.\n\nWatch over the chosen family of Jesus Christ, most provident guardian of the Holy Family. Keep from us every stain of error and sin. Be near to us from heaven, our strong protector, in our struggle against the powers of darkness; and as once you rescued the Child Jesus from grave danger, so now defend God’s holy Church from every snare and adversity. Shield each of us beneath your constant care, that by your example and help we may live a holy life, die a peaceful death, and attain everlasting joy in heaven. Amen.",
  },
  {
    id: "saints_st_patrick_breastplate",
    traditions: ["catholic"],
    category: "saints_angels",
    title: "Christ With Me (Lorica of St. Patrick)",
    subtitle: "Prayer of Protection & Trust (Inspired by 5th c. PD)",
    source:
      "Traditional Irish Catholic Lorica (attributed to St. Patrick, 5th c., Public Domain)",
    rubricNote:
      "A beloved hymn of trust in the Holy Trinity and the constant presence of Christ in every moment of daily life.",
    text: "I rise today through the strength of heaven: the light of the sun, the radiance of the moon, the splendor of fire, the speed of lightning, the swiftness of wind, the depth of the sea, the firmness of earth, and the stability of rock.\n\nI bind myself today to the strength of God to guide me, the might of God to uphold me, the wisdom of God to teach me, the eye of God to watch over me, the ear of God to hear me, the word of God to speak for me, the hand of God to guard me, and the shield of God to protect me.\n\nChrist with me, Christ before me, Christ behind me,\nChrist in me, Christ beneath me, Christ above me,\nChrist on my right, Christ on my left,\nChrist when I lie down, Christ when I sit down, Christ when I arise,\nChrist in the heart of everyone who thinks of me,\nChrist in the mouth of everyone who speaks of me,\nChrist in every eye that sees me,\nChrist in every ear that hears me.\n\nI rise today through a mighty strength, the invocation of the Trinity: through belief in the Threeness, through confession of the Oneness of the Creator of all. Amen.",
  },
  {
    id: "saints_peace_prayer",
    traditions: ["catholic"],
    category: "saints_angels",
    title: "Prayer for Peace (Instrument of Christ’s Peace)",
    subtitle: "Classic early-20th-century Catholic devotion",
    source:
      "Anonymous French Catholic prayer (La Clochette, 1912; associated with Franciscan tradition, original rendering)",
    text: "Lord, make me an instrument of Your peace.\nWhere hatred wounds, let me sow Your love;\nwhere injury weighs heavy, let me offer pardon;\nwhere doubt clouds the heart, let me bring steadfast faith;\nwhere despair settles in, let me kindle hope;\nwhere darkness falls, let me carry Your light;\nwhere sorrow lingers, let me share quiet joy.\n\nO Divine Master, grant that I may seek not so much\nto be consoled as to console,\nto be understood as to understand,\nto be loved as to love.\nFor in giving we receive,\nin pardoning we are pardoned,\nand in dying to ourselves we are born to eternal life. Amen.",
  },
  {
    id: "saints_st_jude",
    traditions: ["catholic"],
    category: "saints_angels",
    title: "Prayer to St. Jude Thaddeus",
    subtitle: "Apostle & Patron of Difficult and Hopeful Causes",
    source: "Original Reverent Catholic Devotional Prayer (CCC 956)",
    rubricNote:
      "In the communion of saints, we honor St. Jude as a faithful Apostle and ask his intercession before Christ—never placing trust in superstition, but in God's provident mercy (CCC 956, 2111).",
    text: "Most holy Apostle, St. Jude Thaddeus, faithful servant and friend of Jesus, the Church honors you as a powerful intercessor in times of sorrow and trial. I come to you today burdened with a heavy need, asking you to bring my petition before the Heart of our Lord Jesus Christ.\n\nIntercede for me, blessed Apostle, that God may grant me steady hope when the path seems dark, calm trust in His holy will, and swift consolation if it serves my salvation and His glory. Teach me to cling faithfully to Christ in every trial, to reject discouragement and despair, and to give thanks to God for all His mercies now and forever. Through Christ our Lord. Amen.",
  },
  {
    id: "saints_st_anthony",
    traditions: ["catholic"],
    category: "saints_angels",
    title: "Prayer to St. Anthony of Padua",
    subtitle: "Franciscan Doctor of the Church & Friend of the Poor",
    source: "Original Reverent Catholic Devotional Prayer (CCC 956)",
    text: "O blessed St. Anthony, glowing lamp of Gospel wisdom and tender friend of the poor and afflicted, pray for me to the Child Jesus whom you held so lovingly in your arms.\n\nWhen I lose what is dear to me—whether a needed earthly thing, peace of soul, or the grace of a pure conscience—intercede for me that I may seek first the Kingdom of God. By your prayers, obtain for me humility of mind, generosity toward those in want, and perseverance in returning swiftly to Christ whenever I stray. St. Anthony of Padua, pray for us. Amen.",
  },

  // ─── Prayers for the Holy Souls / Faithful Departed (4) ─────────────────────
  {
    id: "souls_eternal_rest",
    traditions: ["catholic"],
    category: "holy_souls",
    title: "Eternal Rest (Requiem Aeternam)",
    subtitle: "Prayer for the Faithful Departed (Latin & PD)",
    source:
      "Roman Liturgy; Enchiridion Indulgentiarum (1999), Grant 29 (Public Domain)",
    rubricNote:
      "Partial indulgence applicable only to the souls in Purgatory (CCC 1030–1032; Enchiridion, Grant 29).",
    parallelLabel: "Latin",
    parallelText:
      "Requiem aeternam dona eis, Domine,\net lux perpetua luceat eis.\nRequiescant in pace. Amen.",
    text: "Eternal rest grant unto them, O Lord,\nand let perpetual light shine upon them.\nMay they rest in peace. Amen.",
  },
  {
    id: "souls_de_profundis",
    traditions: ["catholic"],
    category: "holy_souls",
    title: "De Profundis (Psalm 130)",
    subtitle: "Out of the Depths — WEB-CE & Latin Vulgate",
    source:
      "Holy Scripture — Psalm 130:1–8 (WEB-CE, Public Domain); Vulgate Ps 129; CCC 1032",
    rubricNote:
      "Traditional Catholic penitential psalm offered for the purification and eternal peace of the faithful departed.",
    parallelLabel: "Latin (Vulgate Ps 129)",
    parallelText:
      "De profundis clamavi ad te, Domine;\nDomine, exaudi vocem meam.\nFiant aures tuae intendentes\nin vocem deprecationis meae.\nSi iniquitates observaveris, Domine,\nDomine, quis sustinebit?\nQuia apud te propitiatio est;\net propter legem tuam sustinui te, Domine.\nSustinuit anima mea in verbo eius:\nsperavit anima mea in Domino.\nA custodia matutina usque ad noctem\nsperet Israel in Domino.\nQuia apud Dominum misericordia,\net copiosa apud eum redemptio.\nEt ipse redimet Israel\nex omnibus iniquitatibus eius.\n\nRequiem aeternam dona eis, Domine,\net lux perpetua luceat eis.\nRequiescant in pace. Amen.",
    text: "Out of the depths I have cried to you, LORD.\nLord, hear my voice. Let your ears be attentive to the voice of my petitions.\nIf you, LORD, kept a record of sins, Lord, who could stand?\nBut there is forgiveness with you, therefore you are feared.\nI wait for the LORD. My soul waits. I hope in his word.\nMy soul longs for the Lord more than watchmen long for the morning, more than watchmen for the morning.\nIsrael, hope in the LORD, for there is loving kindness with the LORD. Abundant redemption is with him.\nHe will redeem Israel from all their sins.\n\nEternal rest grant unto them, O Lord, and let perpetual light shine upon them. May they rest in peace. Amen.",
  },
  {
    id: "souls_deceased_family",
    traditions: ["catholic"],
    category: "holy_souls",
    title: "Prayer for Deceased Parents, Family & Friends",
    subtitle: "Commending loved ones to God’s mercy (CCC 1030–1032)",
    source: "Original Reverent Catholic Devotional Prayer (CCC 1030–1032)",
    text: "O God, who commanded us to honor our father and mother and to love our family in charity, have mercy on the souls of my departed parents, relatives, and friends. Remember the love they shared, forgive whatever sins and human weaknesses they carried in this life, and cleanse them swiftly in the radiance of Your mercy.\n\nBy the merits of the Passion, Death, and Resurrection of Your Son, our Lord Jesus Christ, welcome them into the company of Your saints, where sorrow and parting are no more. Grant us consolation in Christian hope, that we may serve You faithfully here and be reunited forever in the joy of Your Kingdom. Through Christ our Lord. Amen.",
  },
  {
    id: "souls_all_faithful",
    traditions: ["catholic"],
    category: "holy_souls",
    title: "Prayer for All the Faithful Departed",
    subtitle: "Especially the souls most forgotten (2 Macc 12:46)",
    source: "Original Catholic Prayer (2 Maccabees 12:46; CCC 1030–1032)",
    rubricNote:
      "Praying for the dead is a holy and wholesome thought (2 Macc 12:46) and a spiritual work of mercy cherished throughout the Catholic Church.",
    text: "Merciful Father, Lord of the living and the dead, look with tender compassion upon all the souls undergoing purification in Purgatory, especially those who have no one left on earth to pray for them. In union with the Holy Sacrifice of the Mass offered throughout the world today, we offer our humble prayers, sacrifices, and works of mercy for their swift deliverance.\n\nWash away every lingering stain of sin in the Precious Blood of Jesus, the Lamb who was slain. Bring them safely home to behold Your face in unending light, joy, and peace, together with the Blessed Virgin Mary, St. Joseph, and all the angels and saints. Amen.",
  },

  // ─── Daily Blessings, Creeds & Indulgenced Hymns (8) ────────────────────────
  {
    id: "daily_grace_before_meals",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "Grace Before Meals (Benedic, Domine)",
    subtitle: "Traditional Catholic table blessing (Latin & PD)",
    source: "Traditional Roman Ritual (Public Domain, pre-1931)",
    isKidFriendly: true,
    parallelLabel: "Latin",
    parallelText:
      "Benedic, Domine, nos et haec tua dona, quae de tua largitate sumus sumpturi. Per Christum Dominum nostrum. Amen.",
    text: "Bless us, O Lord, and these Thy gifts, which we are about to receive from Thy bounty, through Christ our Lord. Amen.",
  },
  {
    id: "daily_grace_after_meals",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "Grace After Meals (Agimus Tibi Gratias)",
    subtitle: "Traditional thanksgiving after eating (Latin & PD)",
    source: "Traditional Roman Ritual (Public Domain, pre-1931)",
    isKidFriendly: true,
    parallelLabel: "Latin",
    parallelText:
      "Agimus tibi gratias, omnipotens Deus, pro universis beneficiis tuis, qui vivis et regnas in saecula saeculorum. Amen.\n\nV. Fidelium animae per misericordiam Dei requiescant in pace.\nR. Amen.",
    text: "We give Thee thanks, almighty God, for all Thy benefits, who livest and reignest world without end. Amen.\n\nMay the souls of the faithful departed, through the mercy of God, rest in peace. Amen.",
  },
  {
    id: "daily_acts_faith_hope_charity",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "Acts of Faith, Hope, and Charity",
    subtitle: "Theological Virtues — Enchiridion Grant 28 (PD)",
    source:
      "Traditional Catholic Prayer Book (pre-1931 PD); Enchiridion Indulgentiarum, Grant 28; CCC 1812–1829",
    rubricNote:
      "Partial indulgence granted to the faithful who devoutly recite an act of the theological virtues (Enchiridion Indulgentiarum, Grant 28).",
    text: "Act of Faith\nO my God, I firmly believe that Thou art one God in three divine Persons, Father, Son, and Holy Spirit. I believe that Thy divine Son became man and died for our sins, and that He will come to judge the living and the dead. I believe these and all the truths which the holy Catholic Church teaches, because Thou hast revealed them, who canst neither deceive nor be deceived. Amen.\n\nAct of Hope\nO my God, relying on Thy infinite goodness and promises, I hope to obtain pardon of my sins, the help of Thy grace, and life everlasting, through the merits of Jesus Christ, my Lord and Redeemer. Amen.\n\nAct of Charity\nO my God, I love Thee above all things, with my whole heart and soul, because Thou art all good and worthy of all my love. I love my neighbor as myself for the love of Thee. I forgive all who have injured me, and I ask pardon of all whom I have injured. Amen.",
  },
  {
    id: "daily_veni_creator",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "Veni Creator Spiritus (Come, Creator Spirit)",
    subtitle: "9th-century Pentecost Hymn — Grant 26 (Latin & PD)",
    source:
      "Rabanus Maurus (9th c., tr. Fr. Edward Caswall, d. 1878, PD); Enchiridion Grant 26",
    rubricNote:
      "Plenary indulgence when solemnly recited or sung on January 1 and on Pentecost Sunday (under the usual conditions); otherwise a partial indulgence (Enchiridion, Grant 26).",
    parallelLabel: "Latin",
    parallelText:
      "Veni, Creator Spiritus,\nMentes tuorum visita,\nImple superna gratia,\nQuae tu creasti pectora.\n\nQui diceris Paraclitus,\nAltissimi donum Dei,\nFons vivus, ignis, caritas,\nEt spiritalis unctio.\n\nAccende lumen sensibus,\nInfunde amorem cordibus,\nInfirma nostri corporis\nVirtute firmans perpeti.\n\nHostem repellas longius,\nPacemque dones protinus;\nDuctore sic te praevio\nVitemus omne noxium.\n\nPer te sciamus da Patrem,\nNoscamus atque Filium,\nTeque utriusque Spiritum\nCredamus omni tempore.\n\nDeo Patri sit gloria,\nEt Filio, qui a mortuis\nSurrexit, ac Paraclito,\nIn saeculorum saecula. Amen.",
    text: "Come, Holy Ghost, Creator blest,\nAnd in our hearts take up Thy rest;\nCome with Thy grace and heavenly aid,\nTo fill the hearts which Thou hast made.\n\nO Comforter, to Thee we cry,\nThou heavenly gift of God most high;\nThou fount of life, and fire of love,\nAnd sweet anointing from above.\n\nThy light to every sense impart,\nAnd shed Thy love in every heart;\nTo keep our feeble bodies strong,\nWith grace and courage all life long.\n\nFar from us drive the deadly foe;\nTrue peace unto us swiftly show;\nSo led by Thee, our steadfast guide,\nNo evil thing shall turn us wide.\n\nMake us to know the Father well,\nAnd of His Son’s bright glory tell;\nAnd Thee, the Spirit of Them both,\nLet us confess with living troth.\n\nTo God the Father, glory be,\nAnd to the Son, who rose so free,\nAnd to the Spirit Paraclete,\nNow and forever, as is meet. Amen.",
  },
  {
    id: "daily_te_deum",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "Te Deum Laudamus (Hymn of Thanksgiving)",
    subtitle: "Traditional Solemn Hymn — Grant 26 (Latin & PD)",
    source:
      "4th-century Christian Hymn (Roman Breviary, pre-1931 PD); Enchiridion Grant 26",
    rubricNote:
      "Plenary indulgence when solemnly recited or sung in public thanksgiving on December 31 (under the usual conditions); otherwise a partial indulgence (Enchiridion, Grant 26).",
    parallelLabel: "Latin (Opening & Closing)",
    parallelText:
      "Te Deum laudamus: te Dominum confitemur.\nTe aeternum Patrem omnis terra veneratur.\nTibi omnes Angeli, tibi caeli et universae potestates:\nTibi Cherubim et Seraphim incessabili voce proclamant:\nSanctus, Sanctus, Sanctus, Dominus Deus Sabaoth.\nPleni sunt caeli et terra maiestatis gloriae tuae.\n...\nIn te, Domine, speravi: non confundar in aeternum.",
    text: "We praise Thee, O God; we acknowledge Thee to be the Lord.\nAll the earth doth worship Thee, the Father everlasting.\nTo Thee all angels cry aloud, the heavens and all the powers therein.\nTo Thee Cherubim and Seraphim continually do cry:\nHoly, Holy, Holy, Lord God of Sabaoth!\nHeaven and earth are full of the majesty of Thy glory.\n\nThe glorious choir of the Apostles praiseth Thee.\nThe praiseworthy company of the Prophets praiseth Thee.\nThe white-robed army of Martyrs praiseth Thee.\nThe holy Church throughout all the world doth acknowledge Thee:\nThe Father of infinite majesty;\nThine adorable, true, and only Son;\nAlso the Holy Spirit, the Comforter.\n\nThou art the King of glory, O Christ.\nThou art the everlasting Son of the Father.\nWhen Thou tookest upon Thee to deliver man, Thou didst not abhor the Virgin’s womb.\nWhen Thou hadst overcome the sharpness of death, Thou didst open the kingdom of heaven to all believers.\nThou sittest at the right hand of God, in the glory of the Father.\nWe believe that Thou shalt come to be our Judge.\nWe therefore pray Thee, help Thy servants, whom Thou hast redeemed with Thy Precious Blood.\nMake them to be numbered with Thy saints in glory everlasting.\n\nO Lord, save Thy people, and bless Thine inheritance.\nGovern them, and lift them up forever.\nDay by day we bless Thee; and we praise Thy Name forever, yea, forever and ever.\nVouchsafe, O Lord, to keep us this day without sin.\nHave mercy upon us, O Lord, have mercy upon us.\nLet Thy mercy, O Lord, be upon us, as we have hoped in Thee.\nIn Thee, O Lord, have I hoped: let me never be confounded. Amen.",
  },
  {
    id: "daily_creed_apostles",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "The Apostles’ Creed",
    subtitle: "Symbolum Apostolorum (Full Latin & Pre-1931 PD)",
    source:
      "Traditional Catholic Catechism & Roman Ritual (Public Domain, pre-1931); CCC 194–196",
    parallelLabel: "Latin",
    parallelText:
      "Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae.\nEt in Iesum Christum, Filium eius unicum, Dominum nostrum,\nqui conceptus est de Spiritu Sancto, natus ex Maria Virgine,\npassus sub Pontio Pilato, crucifixus, mortuus, et sepultus,\ndescendit ad inferos, tertia die resurrexit a mortuis,\nascendit ad caelos, sedet ad dexteram Dei Patris omnipotentis,\ninde venturus est iudicare vivos et mortuos.\nCredo in Spiritum Sanctum,\nsanctam Ecclesiam catholicam, sanctorum communionem,\nremissionem peccatorum,\ncarnis resurrectionem,\nvitam aeternam. Amen.",
    text: "I believe in God, the Father Almighty, Creator of heaven and earth;\nand in Jesus Christ, His only Son, our Lord;\nwho was conceived by the Holy Spirit, born of the Virgin Mary,\nsuffered under Pontius Pilate, was crucified, died, and was buried.\nHe descended into hell; on the third day He rose again from the dead.\nHe ascended into heaven, and sitteth at the right hand of God the Father Almighty;\nfrom thence He shall come to judge the living and the dead.\nI believe in the Holy Spirit,\nthe holy Catholic Church, the communion of saints,\nthe forgiveness of sins,\nthe resurrection of the body,\nand life everlasting. Amen.",
  },
  {
    id: "daily_creed_nicene",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "The Nicene-Constantinopolitan Creed",
    subtitle: "Symbolum Nicaenum-Constantinopolitanum (Latin & PD)",
    source:
      "Councils of Nicaea (325) & Constantinople (381); Pre-1931 PD English; CCC 195, 247–248",
    rubricNote:
      "Eastern Catholic Churches sui iuris legitimately recite this Creed without the Filioque clause while remaining in full communion with the Catholic faith (CCC 247–248).",
    parallelLabel: "Latin",
    parallelText:
      "Credo in unum Deum, Patrem omnipotentem, factorem caeli et terrae, visibilium omnium et invisibilium.\nEt in unum Dominum Iesum Christum, Filium Dei unigenitum, et ex Patre natum ante omnia saecula.\nDeum de Deo, lumen de lumine, Deum verum de Deo vero, genitum, non factum, consubstantialem Patri: per quem omnia facta sunt.\nQui propter nos homines et propter nostram salutem descendit de caelis.\nEt incarnatus est de Spiritu Sancto ex Maria Virgine, et homo factus est.\nCrucifixus etiam pro nobis sub Pontio Pilato; passus et sepultus est,\net resurrexit tertia die, secundum Scripturas,\net ascendit in caelum, sedet ad dexteram Patris.\nEt iterum venturus est cum gloria, iudicare vivos et mortuos, cuius regni non erit finis.\nEt in Spiritum Sanctum, Dominum et vivificantem: qui ex Patre Filioque procedit.\nQui cum Patre et Filio simul adoratur et conglorificatur: qui locutus est per prophetas.\nEt unam, sanctam, catholicam et apostolicam Ecclesiam.\nConfiteor unum baptisma in remissionem peccatorum.\nEt exspecto resurrectionem mortuorum, et vitam venturi saeculi. Amen.",
    text: "I believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible.\nAnd in one Lord Jesus Christ, the only-begotten Son of God, born of the Father before all ages;\nGod of God, Light of Light, true God of true God; begotten, not made, consubstantial with the Father, by whom all things were made.\nWho for us men and for our salvation came down from heaven;\nand was incarnate by the Holy Spirit of the Virgin Mary, and was made man.\nHe was crucified also for us under Pontius Pilate, suffered and was buried.\nAnd the third day He rose again according to the Scriptures,\nand ascended into heaven, and sitteth at the right hand of the Father.\nAnd He shall come again with glory to judge the living and the dead, of whose kingdom there shall be no end.\nAnd in the Holy Spirit, the Lord and Giver of life, who proceedeth from the Father and the Son;\nwho together with the Father and the Son is adored and glorified; who spoke by the prophets.\nAnd one, holy, catholic, and apostolic Church.\nI confess one baptism for the remission of sins.\nAnd I look for the resurrection of the dead, and the life of the world to come. Amen.",
  },
  {
    id: "daily_prayer_for_priests",
    traditions: ["catholic"],
    category: "daily_blessings",
    title: "Prayer for Priests, Vocations & the Holy Father",
    subtitle: "Interceding for shepherds after Christ’s own Heart",
    source: "Original Reverent Catholic Prayer (CCC 1548, 1592)",
    text: "O Jesus, Eternal High Priest, hold close within Your Sacred Heart our Holy Father, our bishop, and all priests who stand in Your person to preach Your Gospel, absolve sinners, and offer the Holy Sacrifice of the Altar.\n\nKeep them steadfast in purity, humble in service, brave in truth, and gentle toward the weak and suffering. Raise up generous young men and women to answer Your call to the priesthood and consecrated life, so that Your Church may never lack faithful shepherds to feed Your flock with the Bread of Life and the mercy of Confession. Mary, Mother of Priests, pray for them. Amen.",
  },

  // ─── Eastern Catholic Treasury (6 — Available to All Catholic Rites) ────────
  {
    id: "eastern_byzantine_pre_communion",
    traditions: ["catholic"],
    category: "eastern_treasury",
    title: "Pre-Communion Prayer of St. John Chrysostom",
    subtitle: "Byzantine Catholic Divine Liturgy (Fresh PD Rendering)",
    source:
      "Divine Liturgy of St. John Chrysostom (inspired by Isabel Hapgood 1922 PD)",
    rubricNote:
      "Shared across the Catholic Church as a luminous confession of the Real Presence of Christ in the Holy Eucharist.",
    text: "I believe, O Lord, and I confess that You are truly the Christ, the Son of the living God, who came into the world to save sinners, of whom I am the first. I also believe that this is truly Your most pure Body, and that this is truly Your own precious Blood.\n\nTherefore I pray to You: have mercy on me and forgive my transgressions, voluntary and involuntary, in word and in deed, in knowledge and in ignorance. Make me worthy to partake without condemnation of Your most pure Mysteries, for the forgiveness of sins and for life everlasting.\n\nOf Your mystical Supper, O Son of God, accept me today as a communicant; for I will not speak of Your Mystery to Your enemies, nor give You a kiss like Judas, but like the thief I confess to You: Remember me, O Lord, in Your Kingdom. Let not the partaking of Your Holy Mysteries be to my judgment or condemnation, O Lord, but to the healing of my soul and body. Amen.",
  },
  {
    id: "eastern_byzantine_axion_estin",
    traditions: ["catholic"],
    category: "eastern_treasury",
    title: "Axion Estin (It Is Truly Meet)",
    subtitle: "Byzantine Catholic Hymn to the Theotokos",
    source:
      "Byzantine Catholic Liturgy (c. 982 AD; Isabel Hapgood 1922 PD, fresh rendering)",
    parallelLabel: "Greek / Church Slavonic",
    parallelText:
      "Axion estin os alethos makarizein se ten Theotokon, ten aeimakariston kai panamometon kai Metera tou Theou hemon.\nTen timioteran ton Cheroubim kai endoxoteran asygkritos ton Seraphim, ten adiaphthoros Theon Logon tekousan, ten ontos Theotokon, se megalynomen.\n\n(Slavonic: Dostojno jest’ jako voistinu blazhiti Tia, Bohoroditse...)",
    text: "It is truly meet and right to bless You, O Theotokos, ever-blessed and most pure, and the Mother of our God. More honorable than the Cherubim, and incomparably more glorious than the Seraphim, without corruption You gave birth to God the Word: true Mother of God, we magnify You. Amen.",
  },
  {
    id: "eastern_byzantine_pascha",
    traditions: ["catholic"],
    category: "eastern_treasury",
    title: "Paschal Troparion (Christ Is Risen)",
    subtitle: "Byzantine Catholic Hymn of the Resurrection",
    source:
      "Ancient Byzantine Paschal Liturgy (Public Domain; Isabel Hapgood 1922)",
    rubricNote:
      "Sung joyfully throughout Pascha (Eastertide) in Byzantine Catholic parishes, and beloved by Catholics of both East and West.",
    parallelLabel: "Greek / Church Slavonic",
    parallelText:
      "Christos anesti ek nekron, thanato thanaton patesas, kai tois en tois mnemasi zoen charisamenos.\n\nKhristos voskrese iz mertvykh, smertiiu smert’ poprav, i sushchim vo hrobikh zhyvot darovav.",
    text: "Christ is risen from the dead,\ntrampling down death by death,\nand upon those in the tombs bestowing life! (Three times)",
  },
  {
    id: "eastern_byzantine_heavenly_king",
    traditions: ["catholic"],
    category: "eastern_treasury",
    title: "O Heavenly King (Basileu Ouranie)",
    subtitle: "Byzantine Catholic Prayer to the Holy Spirit",
    source:
      "Byzantine Horologion (Isabel Hapgood 1922, Public Domain; CCC 2671)",
    parallelLabel: "Greek / Church Slavonic",
    parallelText:
      "Basileu ouranie, Paraklete, to Pneuma tes aletheias, ho pantachou paron kai ta panta pleron, ho thesauros ton agathon kai zoes choregos, elthe kai skenoson en hemin, kai katharison hemas apo pases kelidos, kai soson, Agathe, tas psychas hemon.\n\nTsariu Nebesnyi, Uteshiteliu, Dushe istiny, izhe vezde syi i vsia ispolniaiai, sokrovishche blagikh i zhizni Podateliu, priidi i vselisia v ny, i ochisti ny ot vsiakiia skverny, i spasi, Blazhe, dushi nasha.",
    text: "O Heavenly King, the Comforter, the Spirit of Truth, who are everywhere present and fill all things, Treasury of blessings and Giver of life: come and abide in us, cleanse us from every stain, and save our souls, O Good One. Amen.",
  },
  {
    id: "eastern_maronite_incense",
    traditions: ["catholic"],
    category: "eastern_treasury",
    title: "Maronite Prayer of Incense (Hoosooyo)",
    subtitle: "West Syriac Prayer of Pardon & Fragrance",
    source:
      "Maronite Catholic Liturgical Patrimony (Original reverent prayer inspired by Hoosooyo)",
    parallelLabel: "Syriac / Aramaic",
    parallelText:
      "Qadishat Aloho, Qadishat Hayelthono, Qadishat Lo Moyutho, ethraham 'alain.\n(Holy God, Holy Mighty, Holy Immortal, have mercy on us.)",
    text: "Receive, O Lord, the fragrance of our humble prayers like rising incense before Your altar of grace. Grant pardon (Hoosooyo) to Your servants, healing to the sick, comfort to the grieving, and peaceful rest to the faithful departed.\n\nRemember, O merciful Savior, Your holy Church, our bishops and priests, and all families gathered under Your protection. Through the intercession of the Blessed Virgin Mary, Mother of Light, St. Maron, St. Sharbel, and all the saints of Antioch, fill our hearts with Your joy, that we may glorify You, Father, Son, and Holy Spirit, forever and ever. Amen.",
  },
  {
    id: "eastern_syro_malabar_laku_mara",
    traditions: ["catholic"],
    category: "eastern_treasury",
    title: "Laku Mara (Lord of All, We Praise You)",
    subtitle: "Syro-Malabar Catholic Hymn of Praise",
    source:
      "East Syriac Liturgy of St. Thomas Christians (Public Domain / faithful rendering)",
    parallelLabel: "East Syriac",
    parallelText:
      "Laku Mara d-kula mawdenan, w-lakh Isho' Mshiha mshabhinan.\nD-ant hu mnahmana d-pagrayn, w-ant hu parokha d-nafshatan.",
    text: "Lord of all, we bow down and thank You;\nJesus Christ, we sing Your praise.\nYou are the One who raises our bodies from the dust,\nand You are the Savior of our souls.\n\nWith the apostles and St. Thomas who confessed You, ‘My Lord and my God,’ we lift our hearts in gratitude for Your boundless mercy and life-giving Mysteries. Keep us steadfast in faith, radiant in charity, and joyful in hope until the dawn of Your everlasting Kingdom. Amen.",
  },
];
