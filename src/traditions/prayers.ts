import type { PrayerEntry, TraditionId } from "@/traditions/types";

export const PRAYERS: PrayerEntry[] = [
  // ─── Roman Catholic ──────────────────────────────────────────────────────────
  {
    id: "catholic_contrition_traditional",
    traditions: ["catholic"],
    category: "contrition",
    title: "Traditional Act of Contrition",
    subtitle: "Classic devotional form",
    source: "Traditional Catholic Prayer Book",
    isDefaultActOfContrition: true,
    text:
      "O my God, I am heartily sorry for having offended Thee, and I detest all my sins because of Thy just punishments, but most of all because they offend Thee, my God, who art all good and deserving of all my love. I firmly resolve, with the help of Thy grace, to sin no more and to avoid the near occasions of sin. Amen.",
  },
  {
    id: "catholic_contrition_2023",
    traditions: ["catholic"],
    category: "contrition",
    title: "Order of Penance (2023) Act of Contrition",
    subtitle: "Revised English liturgical edition",
    source: "Order of Penance (ICEL / USCCB, 2023), No. 45",
    text:
      "My God, I am sorry for my sins with all my heart. In choosing to do wrong and failing to do good, I have sinned against you whom I should love above all things. I firmly intend, with your help, to do penance, to sin no more, and to avoid whatever leads me to sin. Our Savior Jesus Christ suffered and died for us. In his name, my God, have mercy. Amen.",
  },
  {
    id: "catholic_contrition_short",
    traditions: ["catholic"],
    category: "contrition",
    title: "Short Scriptural Contrition",
    subtitle: "Luke 18:13 & Psalm 51:3, 12",
    source: "Order of Penance, No. 45; Luke 18:13; Psalm 51:3, 12",
    text:
      "Lord Jesus Christ, Son of God, have mercy on me, a sinner.\n\nHave mercy on me, O God, according to your steadfast love; according to your abundant mercy blot out my transgressions. Create in me a clean heart, O God, and renew a right spirit within me. Amen.",
  },
  {
    id: "catholic_contrition_children",
    traditions: ["catholic"],
    category: "contrition",
    title: "Children's Act of Contrition",
    subtitle: "Simple prayer for First Confession",
    source: "Adapted for First Reconciliation",
    isKidFriendly: true,
    text:
      "Dear Jesus, I am very sorry for the wrong things I have done and the good things I forgot to do. Thank you for loving me and always forgiving me. With your help, I will try my very best to love you, listen to my parents, and be kind to everyone. Amen.",
  },
  {
    id: "catholic_before_examen",
    traditions: ["catholic"],
    category: "before_examen",
    title: "Prayer to the Holy Spirit Before Examination",
    subtitle: "Asking for light, honesty, and peace",
    source: "Traditional Preparation for Penance",
    text:
      "Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love.\n\nEnlighten my mind and soften my heart, that I may see my sins honestly — without excuse and without despair. Grant me sincere sorrow for having wounded your love, humility to confess clearly, and a firm resolve to walk anew in your grace. Through Christ our Lord. Amen.",
  },
  {
    id: "catholic_after_confession",
    traditions: ["catholic"],
    category: "after_confession",
    title: "Thanksgiving Prayer After Absolution",
    subtitle: "Gratitude for God's mercy",
    source: "Catholic Devotional Tradition",
    text:
      "Almighty and merciful Father, I thank you with all my heart for the gift of your forgiveness and the peace of a cleansed conscience. Give me grace to complete my assigned penance faithfully, to watch gently over my weaknesses, and to extend to others the mercy you have poured out upon me today. Stay with me, Lord Jesus, and keep me close to your Heart. Amen.",
  },
  {
    id: "catholic_spiritual_communion",
    traditions: ["catholic"],
    category: "devotional",
    title: "Act of Spiritual Communion",
    subtitle: "St. Alphonsus Liguori",
    source: "St. Alphonsus Liguori; CCC 1385; CIC Can. 916",
    rubricNote:
      "When conscious of unconfessed grave sin, the Church asks us to abstain from sacramental Communion until we receive absolution (CCC 1385; CIC Can. 916). Pray this act to unite your heart to Christ while awaiting Confession.",
    text:
      "My Jesus, I believe that You are present in the Most Holy Sacrament. I love You above all things, and I desire to receive You into my soul. Since I cannot at this moment receive You sacramentally, come at least spiritually into my heart. I embrace You as if You were already there and unite myself wholly to You. Never permit me to be separated from You. Amen.",
  },
  {
    id: "catholic_pope_intentions",
    traditions: ["catholic"],
    category: "indulgence",
    title: "Prayers for the Intentions of the Pope",
    subtitle: "Our Father, Hail Mary, and Glory Be",
    source: "Enchiridion Indulgentiarum (1999), Norm 20 §5",
    rubricNote:
      "Norm 20 §5 of the Enchiridion states that praying for the intentions of the Supreme Pontiff is fully satisfied by reciting one Our Father and one Hail Mary (or any other prayer according to piety and devotion).",
    text:
      "Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.\n\nHail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.\n\nGlory be to the Father, and to the Son, and to the Holy Spirit, as it was in the beginning, is now, and ever shall be, world without end. Amen.",
  },
  {
    id: "catholic_perfect_contrition",
    traditions: ["catholic"],
    category: "perfect_contrition",
    title: "Guide & Prayer for Perfect Contrition",
    subtitle: "Sorrow arising from love of God above all else",
    source: "Catechism of the Catholic Church §1452",
    rubricNote:
      "CCC 1452 teaches that contrition arising from a love by which God is loved above all else ('perfect contrition') remits venial sins and also obtains forgiveness of mortal sins when it includes the firm resolution to have recourse to sacramental confession as soon as possible. Note that under CIC Can. 916, one must still receive sacramental absolution before receiving Holy Communion except in grave necessity.",
    text:
      "Lord Jesus Christ, I love you above all things, not merely because I fear punishment, but because you are infinitely good, faithful, and worthy of all my love, and you poured out your life on the Cross for me.\n\nFrom the depths of my heart I grieve that I have wounded your love by my sins. Trusting wholly in your boundless mercy, I turn back to you now with all my heart. I firmly resolve, with the help of your grace, to sin no more, to avoid what leads me into sin, and to go to sacramental Confession at the earliest opportunity. Receive me, Lord, and restore me to your friendship. Amen.",
  },

  // ─── Eastern Orthodox ────────────────────────────────────────────────────────
  {
    id: "orthodox_trisagion_psalm50",
    traditions: ["orthodox"],
    category: "before_examen",
    title: "Trisagion Prayers & Psalm 50 (51)",
    subtitle: "Opening preparation for examination",
    source: "Orthodox Prayer Book; Psalm 50 (LXX)",
    text:
      "In the Name of the Father, and of the Son, and of the Holy Spirit. Amen.\n\nO Heavenly King, the Comforter, the Spirit of Truth, who art everywhere present and fillest all things, Treasury of blessings and Giver of life: come and abide in us, and cleanse us from every impurity, and save our souls, O Good One.\n\nHoly God, Holy Mighty, Holy Immortal, have mercy on us. (Three times)\nGlory to the Father, and to the Son, and to the Holy Spirit, now and ever and unto ages of ages. Amen.\n\nHave mercy on me, O God, according to Thy great mercy; and according to the multitude of Thy compassions blot out my transgression. Wash me thoroughly from mine iniquity, and cleanse me from my sin. For I know mine iniquity, and my sin is ever before me. Create in me a clean heart, O God, and renew a right spirit within me. Cast me not away from Thy presence, and take not Thy Holy Spirit from me. Restore unto me the joy of Thy salvation, and with Thy governing Spirit establish me. Amen.",
  },
  {
    id: "orthodox_before_confession",
    traditions: ["orthodox"],
    category: "before_confession",
    title: "Prayer Before Confession",
    subtitle: "Standing before the Gospel and Cross",
    source: "Orthodox Order of Holy Confession",
    rubricNote:
      "Pray quietly as you prepare to approach the analogion where the Holy Gospel Book and Cross rest, remembering that Christ Himself stands invisibly to heal your soul.",
    text:
      "O Lord Jesus Christ, Son of the Living God, Shepherd and Lamb, who takest away the sin of the world, who forgavest the debt of the two debtors and grantedst remission of sins to the sinful woman: Do Thou, O Master, remit, forgive, and pardon my sins — voluntary and involuntary, in knowledge and in ignorance, in transgression and disobedience. Grant me honest humility before Thy Holy Cross and Gospel, that hiding nothing and blaming no one, I may depart healed by Thy mercy. Amen.",
  },
  {
    id: "orthodox_st_ephrem",
    traditions: ["orthodox"],
    category: "devotional",
    title: "Prayer of St. Ephrem the Syrian",
    subtitle: "Healing of the passions",
    source: "St. Ephrem the Syrian (4th century)",
    rubricNote:
      "Traditionally prayed with prostrations during Great Lent, and cherished throughout the year as a mirror for examining the passions.",
    text:
      "O Lord and Master of my life, take from me the spirit of sloth, faint-heartedness, lust of power, and idle talk.\n\nBut give rather the spirit of chastity, humility, patience, and love to Thy servant.\n\nYea, O Lord and King, grant me to see my own sins and not to judge my brother; for blessed art Thou unto ages of ages. Amen.",
  },
  {
    id: "orthodox_jesus_prayer",
    traditions: ["orthodox"],
    category: "contrition",
    title: "The Jesus Prayer & Prayer of Repentance",
    subtitle: "Heartfelt repentance before Christ",
    source: "Orthodox Hesychast & Penitential Tradition",
    isDefaultActOfContrition: true,
    text:
      "Lord Jesus Christ, Son of God, have mercy on me, a sinner.\n\nI confess to Thee, O Lord my God and Creator, in the Holy Trinity glorified and worshiped, Father, Son, and Holy Spirit, all the sins I have committed in deed, in word, and in thought. Look upon my weakness with compassion, heal the wounds of my soul, and turn my heart wholly back to Thee. Amen.",
  },
  {
    id: "orthodox_after_confession",
    traditions: ["orthodox"],
    category: "after_confession",
    title: "Prayer After Confession",
    subtitle: "Thanksgiving for healing and mercy",
    source: "Orthodox Prayer Book",
    text:
      "O Lord my God, I thank Thee that Thou hast not cast me away in my transgressions, nor turned Thy face from my shame, but hast received my repentance and washed my soul in Thy boundless love for mankind. Strengthen me by Thy Holy Spirit to keep watch over my heart, to fulfill the spiritual rule entrusted to me, and to walk henceforth in humility, sobriety, and love for my neighbor. Amen.",
  },

  // ─── Anglican / Episcopal ────────────────────────────────────────────────────
  {
    id: "anglican_collect_purity",
    traditions: ["anglican"],
    category: "before_examen",
    title: "The Collect for Purity",
    subtitle: "Opening prayer for self-examination",
    source: "Book of Common Prayer (1979 / 2019)",
    text:
      "Almighty God, to you all hearts are open, all desires known, and from you no secrets are hid: Cleanse the thoughts of our hearts by the inspiration of your Holy Spirit, that we may perfectly love you, and worthily magnify your holy Name; through Christ our Lord. Amen.",
  },
  {
    id: "anglican_summary_of_law",
    traditions: ["anglican"],
    category: "before_confession",
    title: "The Summary of the Law",
    subtitle: "Christ's twofold commandment of love",
    source: "Book of Common Prayer; Matthew 22:37–40",
    text:
      "Hear what our Lord Jesus Christ says:\nYou shall love the Lord your God with all your heart, and with all your soul, and with all your mind. This is the first and great commandment. And the second is like it: You shall love your neighbor as yourself. On these two commandments hang all the Law and the Prophets.\n\nLord, have mercy upon us, and incline our hearts to keep this law. Amen.",
  },
  {
    id: "anglican_general_confession",
    traditions: ["anglican"],
    category: "devotional",
    title: "General Confession",
    subtitle: "Things done and things left undone",
    source: "Book of Common Prayer (1979 / 2019)",
    text:
      "Most merciful God, we confess that we have sinned against you in thought, word, and deed, by what we have done, and by what we have left undone. We have not loved you with our whole heart; we have not loved our neighbors as ourselves. We are truly sorry and we humbly repent. For the sake of your Son Jesus Christ, have mercy on us and forgive us; that we may delight in your will, and walk in your ways, to the glory of your Name. Amen.",
  },
  {
    id: "anglican_contrition",
    traditions: ["anglican"],
    category: "contrition",
    title: "Act of Contrition",
    subtitle: "Penitential prayer of amendment",
    source: "Book of Common Prayer — Reconciliation & Penitential Order",
    isDefaultActOfContrition: true,
    text:
      "Almighty God, Father of our Lord Jesus Christ, maker of all things, judge of all people: I acknowledge and bewail my manifold sins and wickedness, which I from time to time most grievously have committed, by thought, word, and deed, against your divine Majesty. I do earnestly repent, and am heartily sorry for these my misdoings. Have mercy upon me, most merciful Father; for your Son our Lord Jesus Christ's sake, forgive me all that is past; and grant that I may ever hereafter serve and please you in newness of life, to the honor and glory of your Name. Amen.",
  },
  {
    id: "anglican_after_reconciliation",
    traditions: ["anglican"],
    category: "after_confession",
    title: "Prayer After Reconciliation",
    subtitle: "Thanksgiving and resolve of amendment",
    source: "Anglican Devotional Tradition",
    text:
      "Gracious Father, I thank you for the assurance of your forgiving love in Jesus Christ, spoken to me anew through the ministry of your Church. Grant me the grace of your Holy Spirit to amend my life, to make restitution where I have wounded another, and to walk in charity, truth, and peace with all people; through Jesus Christ our Lord. Amen.",
  },

  // ─── Lutheran ────────────────────────────────────────────────────────────────
  {
    id: "lutheran_before_confession",
    traditions: ["lutheran"],
    category: "before_examen",
    title: "Prayer Before Private Confession",
    subtitle: "Examining one's vocation in the mirror of the Law",
    source: "Inspired by Martin Luther, Small Catechism, Chief Part V",
    text:
      "Gracious and merciful God, who desires not the death of a sinner but that we turn from our wickedness and live: Look upon me in mercy as I examine my life and calling in the light of your Ten Commandments. Keep me both from excusing my sin and from despairing of your grace, that I may bring every troubled burden to the cross and hear Christ's own word of forgiveness. Amen.",
  },
  {
    id: "lutheran_psalm51_contrition",
    traditions: ["lutheran"],
    category: "contrition",
    title: "Psalm 51 Contrition",
    subtitle: "Repentance trusting in Christ's promise",
    source: "Psalm 51:1–2, 10–12; Small Catechism Part V",
    isDefaultActOfContrition: true,
    text:
      "Have mercy on me, O God, according to your steadfast love; according to your abundant mercy blot out my transgressions. Wash me thoroughly from my iniquity, and cleanse me from my sin.\n\nCreate in me a clean heart, O God, and renew a right spirit within me. Cast me not away from your presence, and take not your Holy Spirit from me. Restore to me the joy of your salvation, and uphold me with a willing spirit.\n\nLord Jesus, I trust not in the perfection of my sorrow or confession, but in your Word of promise alone. Amen.",
  },
  {
    id: "lutheran_assurance_forgiveness",
    traditions: ["lutheran"],
    category: "devotional",
    title: "Assurance of Forgiveness",
    subtitle: "Christ's Word in the Office of the Keys",
    source: "Augsburg Confession Art. XI & XXV; John 20:22–23; 1 John 1:8–9",
    rubricNote:
      "Augsburg Confession Art. XI teaches that an enumeration of all sins is not necessary, nor is it even possible (Psalm 19:12). Private confession is treasured above all for the sake of Absolution — Christ's personal Gospel spoken directly to you.",
    text:
      "\"Receive the Holy Spirit. If you forgive the sins of any, they are forgiven them\" (John 20:22–23).\n\n\"If we confess our sins, he is faithful and just to forgive us our sins and to cleanse us from all unrighteousness\" (1 John 1:9).\n\nLord Jesus Christ, thank you that you have given your Church the Office of the Keys so that a troubled conscience need never wonder whether your mercy applies to me. Grant me joyful faith to receive your absolution as spoken from your own lips. Amen.",
  },
  {
    id: "lutheran_after_absolution",
    traditions: ["lutheran"],
    category: "after_confession",
    title: "Prayer After Absolution (Return to Baptism)",
    subtitle: "Daily renewal of baptismal grace",
    source: "Martin Luther, Small Catechism, Parts IV & V",
    text:
      "Almighty God, heavenly Father, I thank you with all my heart that you have spoken your word of forgiveness to me through your called servant and raised me anew in the grace of my Holy Baptism. By your Holy Spirit, daily drown the old sinful self within me, and raise up the new person to live before you in righteousness, purity, and cheerful service to my neighbor; through Jesus Christ, our Lord. Amen.",
  },
];

export const getPrayersForTradition = (tradition: TraditionId): PrayerEntry[] =>
  PRAYERS.filter((prayer) => prayer.traditions.includes(tradition));

export const getActOfContritionVariants = (tradition: TraditionId): PrayerEntry[] =>
  PRAYERS.filter(
    (prayer) =>
      prayer.category === "contrition" && prayer.traditions.includes(tradition),
  );

export const getPrayerById = (id: string): PrayerEntry | undefined =>
  PRAYERS.find((prayer) => prayer.id === id);
