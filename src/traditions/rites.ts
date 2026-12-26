import type { RiteVariant, TraditionId } from "@/traditions/types";

export const RITE_VARIANTS: RiteVariant[] = [
  // ─── Roman Catholic ──────────────────────────────────────────────────────────
  {
    id: "order_of_penance_2023",
    tradition: "catholic",
    title: "Order of Penance (2023 Revised Edition)",
    shortTitle: "Order of Penance (2023)",
    subtitle: "Current English liturgical rite of individual confession",
    source: "Order of Penance (ICEL / USCCB, 2023)",
    isDefault: true,
    openingNote:
      "Approach in peace and trust. The priest acts in the person of Christ the Good Shepherd, who rejoices to welcome you home.",
    steps: [
      {
        id: "cath-2023-greeting",
        title: "Sign of the Cross & Greeting",
        speaker: "both",
        rubric: "Kneel behind the screen or sit face-to-face, and make the Sign of the Cross.",
        text: "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.",
        responseText:
          "Priest: \"May the Lord be in your heart and help you to confess your sins with true sorrow.\" (or another brief welcome)",
      },
      {
        id: "cath-2023-scripture",
        title: "Reading of the Word of God (Optional)",
        speaker: "confessor",
        rubric: "The priest may read a short verse of Scripture proclaiming God's mercy.",
        text: "Listen peacefully as the priest reminds you of God's patience and desire to forgive.",
      },
      {
        id: "cath-2023-opening",
        title: "Opening Formula",
        speaker: "penitent",
        rubric: "Share simply how long it has been since your last confession.",
        text: "Bless me, Father, for I have sinned. {{ELAPSED_PHRASE}} These are my sins:",
      },
      {
        id: "cath-2023-confession",
        title: "Confession of Sins",
        speaker: "penitent",
        rubric:
          "Confess any mortal sins by kind and approximate number, along with any venial sins you wish to offer to God's healing grace.",
        text: "Speak plainly and honestly. When you finish, conclude with: \"For these and all the sins of my past life, especially those I may have forgotten, I am truly sorry.\"",
        showSinList: true,
      },
      {
        id: "cath-2023-counsel-penance",
        title: "Counsel & Acceptance of Penance",
        speaker: "confessor",
        rubric: "Listen attentively to the priest's words of encouragement and remember the penance he assigns.",
        text: "The priest offers brief pastoral counsel and assigns an act of penance (a prayer, work of mercy, or sacrifice) to aid your healing and renewal.",
      },
      {
        id: "cath-2023-contrition",
        title: "Act of Contrition",
        speaker: "penitent",
        rubric: "When invited by the priest, pray your Act of Contrition from the heart.",
        text: "Express your sorrow for sin and your firm resolve, with God's grace, to amend your life.",
        showActOfContrition: true,
      },
      {
        id: "cath-2023-absolution",
        title: "Prayer of Absolution",
        speaker: "confessor",
        rubric: "Bow your head as the priest extends his hands over you. Make the Sign of the Cross at the final words.",
        text:
          "God, the Father of mercies, through the Death and Resurrection of his Son has reconciled the world to himself and poured out the Holy Spirit for the forgiveness of sins; through the ministry of the Church may God grant you pardon and peace.\n\nAND I ABSOLVE YOU FROM YOUR SINS IN THE NAME OF THE FATHER, AND OF THE SON, + AND OF THE HOLY SPIRIT.",
        responseText: "Penitent: \"Amen.\"",
        note:
          "Includes the 2023 revised English translation of the Order of Penance ('poured out the Holy Spirit' and 'may God grant you pardon and peace').",
      },
      {
        id: "cath-2023-dismissal",
        title: "Proclamation of Praise & Dismissal",
        speaker: "both",
        rubric: "Respond with gratitude before leaving the confessional.",
        text: "Priest: \"Give thanks to the Lord, for he is good.\"",
        responseText:
          "Penitent: \"For his mercy endures forever.\"\nPriest: \"The Lord has freed you from your sins. Go in peace.\"\nPenitent: \"Thanks be to God.\"",
      },
    ],
  },
  {
    id: "catholic_children_first_confession",
    tradition: "catholic",
    title: "Children's First Confession Guide",
    shortTitle: "Children's Guide",
    subtitle: "Warm, gentle step-by-step guide for ages 7–12",
    source: "Order of Penance (Adapted for First Reconciliation)",
    isKidFriendly: true,
    openingNote:
      "Take a deep breath and smile! Jesus is so happy you came to talk to Him today. Confession is like getting a big hug of forgiveness.",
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
        rubric: "Tell Father when you last went to Confession (or that this is your first time!).",
        text: "Bless me, Father, for I have sinned. {{ELAPSED_PHRASE}}",
      },
      {
        id: "cath-kid-sins",
        title: "Tell Jesus What You Are Sorry For",
        speaker: "penitent",
        rubric: "Read your list slowly and honestly. Don't worry if you feel shy — Father is there to help you.",
        text: "When you are finished sharing your list, say: \"I am sorry for these and all my sins.\"",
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
        rubric: "Father raises his hand to bless and forgive you in Jesus's name. Make the Sign of the Cross at the end.",
        text:
          "God, the Father of mercies... through the ministry of the Church may God grant you pardon and peace. And I absolve you from your sins in the name of the Father, and of the Son, + and of the Holy Spirit.",
        responseText: "You say: \"Amen!\"",
      },
      {
        id: "cath-kid-dismissal",
        title: "Thank God & Go in Peace",
        speaker: "both",
        rubric: "Say thank you to Father, then go back to your pew to say your penance!",
        text: "Father: \"Give thanks to the Lord, for he is good.\"",
        responseText:
          "You say: \"For his mercy endures forever.\"\nFather: \"Go in peace.\"\nYou say: \"Thanks be to God!\"",
      },
    ],
  },

  // ─── Eastern Orthodox ────────────────────────────────────────────────────────
  {
    id: "orthodox_slavic",
    tradition: "orthodox",
    title: "Slavic Tradition (Before Cross & Gospel)",
    shortTitle: "Slavic Rite",
    subtitle: "Standing before the analogion with Slavic absolution",
    source: "Great Book of Needs (Trebnik) — Holy Mystery of Repentance",
    isDefault: true,
    openingNote:
      "Approach the analogion bearing the Holy Cross and Gospel Book with reverence. Remember that Christ Himself receives your confession; the priest stands beside you as a witness and spiritual physician.",
    steps: [
      {
        id: "orth-slavic-approach",
        title: "Standing Before the Cross & Gospel",
        speaker: "rubric",
        rubric: "Make the Sign of the Cross, bow, and stand peacefully before the Cross and Holy Gospel.",
        text: "Remember that you are speaking directly to Christ our Physician, who already knows your heart and desires your healing.",
      },
      {
        id: "orth-slavic-exhortation",
        title: "Exhortation of the Priest",
        speaker: "confessor",
        rubric: "Listen attentively to the priest's admonition before speaking.",
        text:
          "Behold, my child, Christ stands here invisibly receiving your confession. Therefore, be not ashamed, neither be afraid, and conceal nothing from me; but tell me without hesitation all things which you have done, that you may receive forgiveness from our Lord Jesus Christ. Behold, His holy icon is before us; and I am only a witness, bearing testimony before Him of all things which you say to me. But if you conceal anything from me, you shall have the greater sin. Take heed, therefore, lest having come to the physician, you depart unhealed.",
      },
      {
        id: "orth-slavic-confession",
        title: "Confession Before Christ",
        speaker: "penitent",
        rubric: "Confess plainly what burdens your conscience, without making excuses or accusing others.",
        text: "Speak honestly of sins in deed, word, and thought, as well as recurring passions you struggle against.",
        showSinList: true,
      },
      {
        id: "orth-slavic-counsel",
        title: "Spiritual Counsel & Rule (Epitimia)",
        speaker: "confessor",
        rubric: "Receive the priest's guidance as medicine for the soul.",
        text: "Your spiritual father may offer counsel, ask clarifying questions, or suggest a healing spiritual rule (epitimia) of prayer, fasting, or almsgiving.",
      },
      {
        id: "orth-slavic-contrition",
        title: "Prayer of Repentance",
        speaker: "penitent",
        rubric: "Kneel or bow your head beneath the priest's epitrachelion (stole).",
        text: "Offer your heart in silent repentance or pray the Jesus Prayer.",
        showActOfContrition: true,
      },
      {
        id: "orth-slavic-absolution",
        title: "Slavic Prayer of Absolution",
        speaker: "confessor",
        rubric: "Remain bowed under the epitrachelion as the priest prays the absolution and blesses you.",
        text:
          "May our Lord and God, Jesus Christ, through the grace and compassions of His love for mankind, forgive you, my child (Name), all your transgressions. And I, an unworthy priest, through the power given unto me by Him, do forgive and absolve you from all your sins, in the Name of the Father, and of the Son, + and of the Holy Spirit.",
        responseText: "Penitent: \"Amen.\"",
      },
      {
        id: "orth-slavic-veneration",
        title: "Veneration & Blessing",
        speaker: "rubric",
        rubric: "Rise in peace, kiss the Holy Cross and Gospel Book, and receive the priest's blessing.",
        text: "Give thanks to God for His healing mercy, and note any spiritual counsel or rule entrusted to you.",
      },
    ],
  },
  {
    id: "orthodox_greek",
    tradition: "orthodox",
    title: "Greek / Byzantine Tradition",
    shortTitle: "Greek / Byzantine",
    subtitle: "Byzantine prayer of pardon (David, Peter, the Publican)",
    source: "Mega Euchologion — Service of Holy Confession",
    openingNote:
      "In the Byzantine rite, the priest prays in the deprecatory form, invoking the mercy of God who pardoned David, Peter, the sinful woman, the publican, and the prodigal son.",
    steps: [
      {
        id: "orth-greek-approach",
        title: "Approach & Sign of the Cross",
        speaker: "rubric",
        rubric: "Make the Sign of the Cross before the icon of Christ, the Cross, and the Gospel.",
        text: "Come with humility and hope, trusting in the boundless philanthropy (love for mankind) of Christ.",
      },
      {
        id: "orth-greek-opening",
        title: "Opening Prayer of the Confessor",
        speaker: "confessor",
        rubric: "The priest welcomes you and prays that the Lord may receive your repentance.",
        text: "O God our Savior, who through Thy prophet Nathan grantedst remission to David when he repented of his sins, receive also this Thy servant who repents of the sins he has committed.",
      },
      {
        id: "orth-greek-confession",
        title: "Confession of Sins & Passions",
        speaker: "penitent",
        rubric: "Open your conscience truthfully before Christ without justifying yourself or blaming others.",
        text: "Name your sins and the passions that trouble your soul.",
        showSinList: true,
      },
      {
        id: "orth-greek-counsel",
        title: "Pastoral Counsel & Spiritual Medicine",
        speaker: "confessor",
        rubric: "Listen with openness to the priest's guidance.",
        text: "The priest offers spiritual direction and any prayerful rule to strengthen your watchfulness (nepsis).",
      },
      {
        id: "orth-greek-contrition",
        title: "Bowing in Repentance",
        speaker: "penitent",
        rubric: "Bow your head before the Cross and Gospel as the priest places his epitrachelion upon you.",
        text: "Pray quietly from the heart: \"Lord Jesus Christ, Son of God, have mercy on me, a sinner.\"",
        showActOfContrition: true,
      },
      {
        id: "orth-greek-absolution",
        title: "Byzantine Prayer of Absolution",
        speaker: "confessor",
        rubric: "Listen in stillness as the priest invokes God's forgiving mercy over you.",
        text:
          "May God, who pardoned David through Nathan the prophet when he confessed his sins, and Peter who wept bitterly for his denial, and the Harlot in tears at His feet, and the Publican, and the Prodigal Son — may that same God, through me a sinner, forgive you all things both in this life and in the life to come, and set you uncondemned before His dread judgment seat; for He is blessed unto ages of ages.",
        responseText: "Penitent: \"Amen.\"",
      },
      {
        id: "orth-greek-dismissal",
        title: "Veneration & Departure in Peace",
        speaker: "rubric",
        rubric: "Kiss the Holy Cross and Gospel, receive the priest's blessing, and depart in peace.",
        text: "Go in peace, giving thanks to God who heals the brokenhearted.",
      },
    ],
  },

  // ─── Anglican / Episcopal ────────────────────────────────────────────────────
  {
    id: "anglican_bcp_form_1",
    tradition: "anglican",
    title: "BCP Form One (Reconciliation of a Penitent)",
    shortTitle: "BCP Form One",
    subtitle: "Concise traditional rite from the Book of Common Prayer",
    source: "Book of Common Prayer (1979 / 2019), Reconciliation of a Penitent",
    isDefault: true,
    openingNote:
      "Anglican pastoral wisdom holds: 'All may, some should, none must.' Come freely to receive counsel, comfort, and the assurance of Christ's absolution.",
    steps: [
      {
        id: "ang-f1-opening",
        title: "Opening Petition & Blessing",
        speaker: "both",
        rubric: "Kneel or sit with the priest.",
        text: "Penitent: \"Bless me, for I have sinned.\"",
        responseText:
          "Priest: \"The Lord be in your heart and upon your lips that you may truly and humbly confess your sins: In the Name of the Father, and of the Son, and of the Holy Spirit. Amen.\"",
      },
      {
        id: "ang-f1-confession",
        title: "Confession of Sins",
        speaker: "penitent",
        rubric: "Begin with the BCP formula, then speak the sins that trouble your conscience.",
        text:
          "I confess to Almighty God, to his Church, and to you, that I have sinned by my own fault in thought, word, and deed, in things done and left undone; especially...\n\n[When finished, conclude:] For these and all other sins which I cannot now remember, I am truly sorry. I pray God to have mercy on me. I firmly intend amendment of life, and I humbly beg forgiveness of God and his Church, and ask you for counsel, direction, and absolution.",
        showSinList: true,
      },
      {
        id: "ang-f1-counsel",
        title: "Counsel & Amendment of Life",
        speaker: "confessor",
        rubric: "Listen to the priest's counsel, comfort, and practical guidance.",
        text: "The priest offers godly counsel, encouragement, and any fitting acts of amendment, prayer, or restitution.",
      },
      {
        id: "ang-f1-contrition",
        title: "Act of Contrition (Optional)",
        speaker: "penitent",
        rubric: "Pause silently before God, or pray an Act of Contrition if desired.",
        text: "Renew your trust in Christ's mercy and your resolve to walk in newness of life.",
        showActOfContrition: true,
      },
      {
        id: "ang-f1-absolution",
        title: "Declaration of Absolution",
        speaker: "confessor",
        rubric: "Receive the absolution in faith; you may make the Sign of the Cross at the blessing.",
        text:
          "Our Lord Jesus Christ, who has left power to his Church to absolve all sinners who truly repent and believe in him, of his great mercy forgive you all your offenses; and by his authority committed to me, I absolve you from all your sins: In the Name of the Father, and of the Son, + and of the Holy Spirit.",
        responseText: "Penitent: \"Amen.\"",
      },
      {
        id: "ang-f1-dismissal",
        title: "Dismissal in Peace",
        speaker: "both",
        rubric: "Respond with thanksgiving and depart in peace.",
        text: "Priest: \"The Lord has put away all your sins.\"",
        responseText:
          "Penitent: \"Thanks be to God.\"\nPriest: \"Go in peace, and pray for me, a sinner.\"",
      },
    ],
  },
  {
    id: "anglican_bcp_form_2",
    tradition: "anglican",
    title: "BCP Form Two (Extended Liturgical Form)",
    shortTitle: "BCP Form Two",
    subtitle: "Scriptural form with Psalm 51 and proclamation of joy",
    source: "Book of Common Prayer (1979), Reconciliation of a Penitent — Form Two",
    openingNote:
      "Form Two frames individual confession within Psalm 51 and a warm liturgical proclamation of God's welcoming joy in Christ.",
    steps: [
      {
        id: "ang-f2-opening",
        title: "Greeting & Psalm 51",
        speaker: "both",
        rubric: "The priest welcomes you and leads verses of Psalm 51.",
        text: "Priest: \"The Lord be with you.\" — Penitent: \"And also with you.\"\nPriest: \"Have mercy on me, O God, according to your loving-kindness; in your great compassion blot out my offenses...\"",
      },
      {
        id: "ang-f2-confession",
        title: "Confession Before God",
        speaker: "penitent",
        rubric: "Speak honestly before Almighty God, naming what weighs on your heart.",
        text: "Confess your sins in thought, word, and deed, in things done and things left undone, trusting in God's mercy.",
        showSinList: true,
      },
      {
        id: "ang-f2-contrition",
        title: "Prayer of Sorrow & Trust",
        speaker: "penitent",
        rubric: "Offer your sorrow to God and ask for grace to amend your life.",
        text: "Pray your Act of Contrition or affirm your desire to follow Christ anew.",
        showActOfContrition: true,
      },
      {
        id: "ang-f2-counsel",
        title: "Pastoral Counsel & Intercession",
        speaker: "confessor",
        rubric: "Receive counsel, encouragement, and any suggested acts of devotion or repair.",
        text: "The priest speaks words of Scripture and pastoral direction tailored to your walk with Christ.",
      },
      {
        id: "ang-f2-absolution",
        title: "Prayer of Absolution",
        speaker: "confessor",
        rubric: "The priest pronounces absolution in the Name of the Holy Trinity.",
        text:
          "Our Lord Jesus Christ, who offered himself to be the perfect sacrifice for the sins of the whole world, give you grace and power to overcome temptation, and by his authority committed to me, I absolve you from all your sins: In the Name of the Father, and of the Son, + and of the Holy Spirit.",
        responseText: "Penitent: \"Amen.\"",
      },
      {
        id: "ang-f2-dismissal",
        title: "Proclamation of Joy & Peace",
        speaker: "both",
        rubric: "Depart in the joy of reconciliation.",
        text:
          "Priest: \"Now there is rejoicing in heaven; for you were lost, and are found; you were dead, and are now alive in Christ Jesus our Lord. Go in peace. The Lord has put away all your sins.\"",
        responseText: "Penitent: \"Thanks be to God.\"",
      },
    ],
  },

  // ─── Lutheran ────────────────────────────────────────────────────────────────
  {
    id: "lutheran_small_catechism",
    tradition: "lutheran",
    title: "Small Catechism (Short Form of Confession)",
    shortTitle: "Small Catechism",
    subtitle: "Martin Luther's classic pastoral dialogue of confession",
    source: "Martin Luther, Small Catechism, Chief Part V (Confession)",
    isDefault: true,
    openingNote:
      "In Lutheran practice, private confession is a joyful gift of the Gospel — never a burdensome listing of every sin (Augsburg Confession Art. XI). Come to hear Christ's personal word of forgiveness.",
    steps: [
      {
        id: "luth-sc-request",
        title: "Requesting Confession & Absolution",
        speaker: "both",
        rubric: "Speak directly and simply to your pastor or confessor.",
        text: "Penitent: \"Dear Confessor, I ask you please to hear my confession and to pronounce forgiveness in order to fulfill God's will.\"",
        responseText: "Confessor: \"Proceed.\"",
      },
      {
        id: "luth-sc-confession",
        title: "Confession of Troubling Sins",
        speaker: "penitent",
        rubric:
          "Before God we plead guilty of all sins; before the confessor we speak especially those sins we know and feel in our hearts.",
        text:
          "I, a poor sinner, plead guilty before God of all sins. In particular I confess before you that...\n\n[When finished, conclude:] I am sorry for all of this and ask for grace. I want to do better.",
        showSinList: true,
        note: "Augsburg Confession Art. XI: Enumeration of every sin is not required; share whatever troubles your conscience.",
      },
      {
        id: "luth-sc-contrition",
        title: "Contrition & Faith (Optional)",
        speaker: "penitent",
        rubric: "Rest your heart in Psalm 51 and Christ's promise.",
        text: "Trust not in the perfection of your sorrow, but wholly in the mercy of Jesus Christ.",
        showActOfContrition: true,
      },
      {
        id: "luth-sc-dialogue",
        title: "The Confessor's Question",
        speaker: "both",
        rubric: "Hear the pastor's blessing and confess your faith in Christ's Office of the Keys.",
        text: "Confessor: \"God be merciful to you and strengthen your faith. Amen. Do you believe that my forgiveness is God's forgiveness?\"",
        responseText: "Penitent: \"Yes, dear Confessor.\"",
      },
      {
        id: "luth-sc-absolution",
        title: "Individual Absolution",
        speaker: "confessor",
        rubric: "Bow your head as the confessor lays hands upon you and speaks Christ's own forgiveness.",
        text:
          "Let it be done for you as you believe. And I, by the command of our Lord Jesus Christ, forgive you your sins in the name of the Father and of the Son + and of the Holy Spirit. Amen. Go in peace.",
        responseText: "Penitent: \"Amen.\"",
      },
      {
        id: "luth-sc-thanksgiving",
        title: "Return to Baptismal Joy",
        speaker: "rubric",
        rubric: "No penance is required as satisfaction for sin — Christ has paid the full price on the Cross.",
        text: "Receive any pastoral encouragement with gratitude, and walk forward in the freedom of your Holy Baptism.",
      },
    ],
  },
  {
    id: "lutheran_lsb",
    tradition: "lutheran",
    title: "Lutheran Service Book (Individual Confession)",
    shortTitle: "LSB Individual",
    subtitle: "Individual Confession and Absolution from LSB (pp. 292–293)",
    source: "Lutheran Service Book (2006), pp. 292–293",
    openingNote:
      "A rich liturgical setting of Individual Confession and Absolution grounded in Psalm 51, the Office of the Keys, and the apostolic blessing.",
    steps: [
      {
        id: "luth-lsb-invocation",
        title: "Invocation & Psalm 51",
        speaker: "both",
        rubric: "Make the Sign of the Cross in remembrance of your Baptism.",
        text: "Pastor: \"In the name of the Father and of the + Son and of the Holy Spirit.\"",
        responseText:
          "Penitent: \"Amen.\"\nPastor leads Psalm 51: \"Have mercy on me, O God, according to Your steadfast love...\"",
      },
      {
        id: "luth-lsb-confession",
        title: "Confession of Sins",
        speaker: "penitent",
        rubric: "Confess honestly the sins that weigh upon your conscience.",
        text:
          "I, a poor, miserable sinner, confess unto You all my sins and iniquities with which I have ever offended You and justly deserved Your temporal and eternal punishment. Especially I confess before you that...\n\n[Conclude:] I am heartily sorry for them and sincerely repent of them, and I pray You of Your boundless mercy and for the sake of the holy, innocent, bitter sufferings and death of Your beloved Son, Jesus Christ, to be gracious and merciful to me, a poor, sinful being.",
        showSinList: true,
      },
      {
        id: "luth-lsb-comfort",
        title: "Pastoral Comfort & Contrition",
        speaker: "penitent",
        rubric: "Receive the pastor's words of Gospel comfort from Holy Scripture.",
        text: "Hear Christ's promise of grace and hold fast to His mercy.",
        showActOfContrition: true,
      },
      {
        id: "luth-lsb-absolution",
        title: "Laying on of Hands & Absolution",
        speaker: "both",
        rubric: "Kneel or bow your head as the pastor lays hands upon you.",
        text:
          "Pastor: \"Do you believe that the forgiveness I speak is not my forgiveness but God's?\" — Penitent: \"Yes.\"\n\nPastor: \"Let it be done for you as you believe. In the stead and by the command of my Lord Jesus Christ I forgive you all your sins in the name of the Father and of the + Son and of the Holy Spirit.\"",
        responseText: "Penitent: \"Amen.\"",
      },
      {
        id: "luth-lsb-blessing",
        title: "Apostolic Blessing & Peace",
        speaker: "confessor",
        rubric: "Depart in the peace and certainty of Christ's forgiveness.",
        text:
          "Now may the God of peace Himself sanctify you completely, and may your whole spirit, soul, and body be kept blameless at the coming of our Lord Jesus Christ. He who calls you is faithful; He will surely do it. Go in + peace.",
        responseText: "Penitent: \"Amen.\"",
      },
    ],
  },
];

export const getRitesForTradition = (tradition: TraditionId): RiteVariant[] =>
  RITE_VARIANTS.filter((rite) => rite.tradition === tradition);

export const getRiteById = (id: string): RiteVariant | undefined =>
  RITE_VARIANTS.find((rite) => rite.id === id);

export const getDefaultRiteForTradition = (tradition: TraditionId): RiteVariant => {
  const rites = getRitesForTradition(tradition);
  return rites.find((rite) => rite.isDefault) ?? rites[0] ?? RITE_VARIANTS[0];
};
