import type { LectionaryEntry, LiturgicalDayInfo } from "@/liturgy/types";

function entry(
  key: string,
  title: string,
  first: string | undefined,
  psalm: string | undefined,
  second: string | undefined,
  gospel: string,
  refrain?: string,
): [string, LectionaryEntry] {
  return [
    key,
    {
      key,
      title,
      firstReading: first
        ? { label: "First Reading", citation: first }
        : undefined,
      responsorialPsalm: psalm
        ? { label: "Responsorial Psalm", citation: psalm, refrain }
        : undefined,
      secondReading: second
        ? { label: "Second Reading", citation: second }
        : undefined,
      gospel: { label: "Gospel", citation: gospel },
    },
  ];
}

const ENTRIES_LIST: Array<[string, LectionaryEntry]> = [
  // =========================================================================
  // ADVENT SUNDAYS (CYCLES A, B, C)
  // =========================================================================
  entry(
    "advent_1_A",
    "1st Sunday of Advent (Year A)",
    "Isaiah 2:1-5",
    "Psalm 122:1-9",
    "Romans 13:11-14",
    "Matthew 24:37-44",
    "I was glad when they said to me, “Let’s go to the LORD’s house!”",
  ),
  entry(
    "advent_2_A",
    "2nd Sunday of Advent (Year A)",
    "Isaiah 11:1-10",
    "Psalm 72:1-2, 7-8, 12-13, 17",
    "Romans 15:4-9",
    "Matthew 3:1-12",
    "In his days, the righteous shall flourish, and abundance of peace, until the moon is no more.",
  ),
  entry(
    "advent_3_A",
    "3rd Sunday of Advent — Gaudete (Year A)",
    "Isaiah 35:1-6, 10",
    "Psalm 146:6-10",
    "James 5:7-10",
    "Matthew 11:2-11",
    "The LORD will reign forever; your God, O Zion, to all generations. Praise the LORD!",
  ),
  entry(
    "advent_4_A",
    "4th Sunday of Advent (Year A)",
    "Isaiah 7:10-14",
    "Psalm 24:1-6",
    "Romans 1:1-7",
    "Matthew 1:18-24",
    "Who may ascend to the LORD’s hill? Who may stand in his holy place?",
  ),
  entry(
    "advent_1_B",
    "1st Sunday of Advent (Year B)",
    "Isaiah 63:16-17, 19",
    "Psalm 80:2-3, 15-16, 18-19",
    "1 Corinthians 1:3-9",
    "Mark 13:33-37",
    "Turn us again, God. Cause your face to shine, and we will be saved.",
  ),
  entry(
    "advent_2_B",
    "2nd Sunday of Advent (Year B)",
    "Isaiah 40:1-5, 9-11",
    "Psalm 85:9-13",
    "2 Peter 3:8-14",
    "Mark 1:1-8",
    "Surely his salvation is near those who fear him, that glory may dwell in our land.",
  ),
  entry(
    "advent_3_B",
    "3rd Sunday of Advent — Gaudete (Year B)",
    "Isaiah 61:1-2, 10-11",
    "Luke 1:46-54",
    "1 Thessalonians 5:16-24",
    "John 1:6-8, 19-28",
    "For he who is mighty has done great things for me. Holy is his name.",
  ),
  entry(
    "advent_4_B",
    "4th Sunday of Advent (Year B)",
    "2 Samuel 7:1-5, 8-12, 14, 16",
    "Psalm 89:2-5, 27, 29",
    "Romans 16:25-27",
    "Luke 1:26-38",
    "Love stands firm forever. You established the heavens. Your faithfulness is in them.",
  ),
  entry(
    "advent_1_C",
    "1st Sunday of Advent (Year C)",
    "Jeremiah 33:14-16",
    "Psalm 25:4-5, 8-10, 14",
    "1 Thessalonians 3:12-4:2",
    "Luke 21:25-28, 34-36",
    "To you, LORD, I lift up my soul.",
  ),
  entry(
    "advent_2_C",
    "2nd Sunday of Advent (Year C)",
    "Baruch 5:1-9",
    "Psalm 126:1-6",
    "Philippians 1:4-6, 8-11",
    "Luke 3:1-6",
    "The LORD has done great things for us, and we are glad.",
  ),
  entry(
    "advent_3_C",
    "3rd Sunday of Advent — Gaudete (Year C)",
    "Zephaniah 3:14-18",
    "Psalm 85:9-13",
    "Philippians 4:4-7",
    "Luke 3:10-18",
    "Mercy and truth meet together. Righteousness and peace have kissed each other.",
  ),
  entry(
    "advent_4_C",
    "4th Sunday of Advent (Year C)",
    "Micah 5:1-4",
    "Psalm 80:2-3, 15-16, 18-19",
    "Hebrews 10:5-10",
    "Luke 1:39-45",
    "Turn us again, LORD God of Armies. Cause your face to shine, and we will be saved.",
  ),

  // =========================================================================
  // CHRISTMAS SEASON
  // =========================================================================
  entry(
    "solemnity_christmas",
    "The Nativity of the Lord (Christmas Day)",
    "Isaiah 52:7-10",
    "Psalm 98:1-6",
    "Hebrews 1:1-6",
    "John 1:1-18",
    "All the ends of the earth have seen the salvation of our God.",
  ),
  entry(
    "feast_holy_family",
    "The Holy Family of Jesus, Mary, and Joseph",
    "Sirach 3:2-6, 12-14",
    "Psalm 128:1-5",
    "Colossians 3:12-21",
    "Luke 2:41-52",
    "Blessed is everyone who fears the LORD, who walks in his ways.",
  ),
  entry(
    "solemnity_mary_mother_of_god",
    "Solemnity of Mary, the Holy Mother of God",
    "Numbers 6:22-27",
    "Psalm 67:2-3, 5-7",
    "Galatians 4:4-7",
    "Luke 2:16-21",
    "God will bless us. All the ends of the earth shall fear him.",
  ),
  entry(
    "solemnity_epiphany",
    "The Epiphany of the Lord",
    "Isaiah 60:1-6",
    "Psalm 72:1-2, 7-8, 10-13",
    "Ephesians 3:2-3, 5-6",
    "Matthew 2:1-12",
    "Yes, all kings shall fall down before him. All nations shall serve him.",
  ),
  entry(
    "feast_baptism_of_lord",
    "The Baptism of the Lord",
    "Isaiah 42:1-4, 6-7",
    "Psalm 29:1-4, 9-10",
    "Acts 10:34-38",
    "Luke 3:15-16, 21-22",
    "The LORD will give strength to his people. The LORD will bless his people with peace.",
  ),

  // =========================================================================
  // LENT & HOLY WEEK (CYCLES A, B, C)
  // =========================================================================
  entry(
    "lent_ash_wednesday",
    "Ash Wednesday",
    "Joel 2:12-18",
    "Psalm 51:3-6, 12-14, 17",
    "2 Corinthians 5:20-6:2",
    "Matthew 6:1-6, 16-18",
    "Have mercy on me, God, according to your loving kindness.",
  ),
  entry(
    "lent_1_A",
    "1st Sunday of Lent (Year A)",
    "Genesis 2:7-9; 3:1-7",
    "Psalm 51:3-6, 12-14, 17",
    "Romans 5:12-19",
    "Matthew 4:1-11",
    "Have mercy on me, God, according to your loving kindness.",
  ),
  entry(
    "lent_2_A",
    "2nd Sunday of Lent (Year A)",
    "Genesis 12:1-4",
    "Psalm 33:4-5, 18-20, 22",
    "2 Timothy 1:8-10",
    "Matthew 17:1-9",
    "Let your loving kindness be on us, LORD, since we have hoped in you.",
  ),
  entry(
    "lent_3_A",
    "3rd Sunday of Lent (Year A)",
    "Exodus 17:3-7",
    "Psalm 95:1-2, 6-9",
    "Romans 5:1-2, 5-8",
    "John 4:5-42",
    "Today, oh that you would hear his voice!",
  ),
  entry(
    "lent_4_A",
    "4th Sunday of Lent — Laetare (Year A)",
    "1 Samuel 16:1, 6-7, 10-13",
    "Psalm 23:1-6",
    "Ephesians 5:8-14",
    "John 9:1-41",
    "The LORD is my shepherd; I shall lack nothing.",
  ),
  entry(
    "lent_5_A",
    "5th Sunday of Lent (Year A)",
    "Ezekiel 37:12-14",
    "Psalm 130:1-8",
    "Romans 8:8-11",
    "John 11:1-45",
    "Israel, hope in the LORD, for there is loving kindness with the LORD. Abundant redemption is with him.",
  ),
  entry(
    "lent_1_B",
    "1st Sunday of Lent (Year B)",
    "Genesis 9:8-15",
    "Psalm 25:4-9",
    "1 Peter 3:18-22",
    "Mark 1:12-15",
    "All the paths of the LORD are loving kindness and truth to such as keep his covenant and his testimonies.",
  ),
  entry(
    "lent_2_B",
    "2nd Sunday of Lent (Year B)",
    "Genesis 22:1-2, 9-13, 15-18",
    "Psalm 116:10, 15-19",
    "Romans 8:31-34",
    "Mark 9:2-10",
    "I will offer to you the sacrifice of thanksgiving, and will call on the LORD’s name.",
  ),
  entry(
    "lent_3_B",
    "3rd Sunday of Lent (Year B)",
    "Exodus 20:1-17",
    "Psalm 19:8-11",
    "1 Corinthians 1:22-25",
    "John 2:13-25",
    "The LORD’s precepts are right, rejoicing the heart. The LORD’s commandment is pure, enlightening the eyes.",
  ),
  entry(
    "lent_4_B",
    "4th Sunday of Lent — Laetare (Year B)",
    "2 Chronicles 36:14-16, 19-23",
    "Psalm 137:1-6",
    "Ephesians 2:4-10",
    "John 3:14-21",
    "If I forget you, Jerusalem, let my right hand forget its skill.",
  ),
  entry(
    "lent_5_B",
    "5th Sunday of Lent (Year B)",
    "Jeremiah 31:31-34",
    "Psalm 51:3-4, 12-15",
    "Hebrews 5:7-9",
    "John 12:20-33",
    "Restore to me the joy of your salvation. Uphold me with a willing spirit.",
  ),
  entry(
    "lent_1_C",
    "1st Sunday of Lent (Year C)",
    "Deuteronomy 26:4-10",
    "Psalm 91:1-2, 10-15",
    "Romans 10:8-13",
    "Luke 4:1-13",
    "He will call on me, and I will answer him. I will be with him in trouble.",
  ),
  entry(
    "lent_2_C",
    "2nd Sunday of Lent (Year C)",
    "Genesis 15:5-12, 17-18",
    "Psalm 27:1, 7-9, 13-14",
    "Philippians 3:17-4:1",
    "Luke 9:28-36",
    "The LORD is my light and my salvation. Whom shall I fear?",
  ),
  entry(
    "lent_3_C",
    "3rd Sunday of Lent (Year C)",
    "Exodus 3:1-8, 13-15",
    "Psalm 103:1-4, 6-8, 11",
    "1 Corinthians 10:1-6, 10-12",
    "Luke 13:1-9",
    "The LORD is merciful and gracious, slow to anger, and abundant in loving kindness.",
  ),
  entry(
    "lent_4_C",
    "4th Sunday of Lent — Laetare (Year C)",
    "Joshua 5:9-12",
    "Psalm 34:2-7",
    "2 Corinthians 5:17-21",
    "Luke 15:1-3, 11-32",
    "I sought the LORD, and he answered me, and delivered me from all my fears.",
  ),
  entry(
    "lent_5_C",
    "5th Sunday of Lent (Year C)",
    "Isaiah 43:16-21",
    "Psalm 126:1-6",
    "Philippians 3:8-14",
    "John 8:1-11",
    "The LORD has done great things for us, and we are glad.",
  ),
  entry(
    "palm_sunday_A",
    "Palm Sunday of the Passion of the Lord (Year A)",
    "Isaiah 50:4-7",
    "Psalm 22:8-9, 17-20, 23-24",
    "Philippians 2:6-11",
    "Matthew 26:14-27:66",
    "My God, my God, why have you forsaken me?",
  ),
  entry(
    "palm_sunday_B",
    "Palm Sunday of the Passion of the Lord (Year B)",
    "Isaiah 50:4-7",
    "Psalm 22:8-9, 17-20, 23-24",
    "Philippians 2:6-11",
    "Mark 14:1-15:47",
    "My God, my God, why have you forsaken me?",
  ),
  entry(
    "palm_sunday_C",
    "Palm Sunday of the Passion of the Lord (Year C)",
    "Isaiah 50:4-7",
    "Psalm 22:8-9, 17-20, 23-24",
    "Philippians 2:6-11",
    "Luke 22:14-23:56",
    "My God, my God, why have you forsaken me?",
  ),

  // =========================================================================
  // SACRED PASCHAL TRIDUUM & EASTERTIDE
  // =========================================================================
  entry(
    "holy_thursday",
    "Holy Thursday — Evening Mass of the Lord's Supper",
    "Exodus 12:1-8, 11-14",
    "Psalm 116:12-13, 15-18",
    "1 Corinthians 11:23-26",
    "John 13:1-15",
    "What will I give to the LORD for all his benefits toward me?",
  ),
  entry(
    "good_friday",
    "Good Friday of the Passion of the Lord",
    "Isaiah 52:13-53:12",
    "Psalm 31:2, 6, 12-13, 15-17",
    "Hebrews 4:14-16; 5:7-9",
    "John 18:1-19:42",
    "Into your hand I commend my spirit. You redeem me, LORD, God of truth.",
  ),
  entry(
    "easter_vigil",
    "The Easter Vigil in the Holy Night",
    "Genesis 1:1-2:2",
    "Psalm 104:1-2, 5-6, 10, 12-14, 24, 35",
    "Romans 6:3-11",
    "Luke 24:1-12",
    "You send out your Spirit and they are created. You renew the face of the ground.",
  ),
  entry(
    "easter_sunday",
    "Easter Sunday of the Resurrection of the Lord",
    "Acts 10:34, 37-43",
    "Psalm 118:1-2, 16-17, 22-23",
    "Colossians 3:1-4",
    "John 20:1-9",
    "I will not die, but live, and declare the LORD’s works.",
  ),
  entry(
    "easter_2_A",
    "2nd Sunday of Easter — Divine Mercy Sunday (Year A)",
    "Acts 2:42-47",
    "Psalm 118:2-4, 13-15, 22-24",
    "1 Peter 1:3-9",
    "John 20:19-31",
    "This is the day that the LORD has made. We will rejoice and be glad in it!",
  ),
  entry(
    "easter_2_B",
    "2nd Sunday of Easter — Divine Mercy Sunday (Year B)",
    "Acts 4:32-35",
    "Psalm 118:2-4, 13-15, 22-24",
    "1 John 5:1-6",
    "John 20:19-31",
    "This is the day that the LORD has made. We will rejoice and be glad in it!",
  ),
  entry(
    "easter_2_C",
    "2nd Sunday of Easter — Divine Mercy Sunday (Year C)",
    "Acts 5:12-16",
    "Psalm 118:2-4, 13-15, 22-24",
    "Revelation 1:9-13, 17-19",
    "John 20:19-31",
    "This is the day that the LORD has made. We will rejoice and be glad in it!",
  ),
  entry(
    "easter_3_A",
    "3rd Sunday of Easter (Year A)",
    "Acts 2:14, 22-33",
    "Psalm 16:1-2, 5, 7-11",
    "1 Peter 1:17-21",
    "Luke 24:13-35",
    "You will show me the path of life. In your presence is fullness of joy.",
  ),
  entry(
    "easter_3_B",
    "3rd Sunday of Easter (Year B)",
    "Acts 3:13-15, 17-19",
    "Psalm 4:2, 4, 7-8",
    "1 John 2:1-5",
    "Luke 24:35-48",
    "In peace I will both lay myself down and sleep, for you alone, LORD, make me live in safety.",
  ),
  entry(
    "easter_3_C",
    "3rd Sunday of Easter (Year C)",
    "Acts 5:27-32, 40-41",
    "Psalm 30:2, 4-6, 11-12",
    "Revelation 5:11-14",
    "John 21:1-19",
    "LORD my God, I cried to you, and you have healed me.",
  ),
  entry(
    "easter_4_A",
    "4th Sunday of Easter — Good Shepherd Sunday (Year A)",
    "Acts 2:14, 36-41",
    "Psalm 23:1-6",
    "1 Peter 2:20-25",
    "John 10:1-10",
    "The LORD is my shepherd; I shall lack nothing.",
  ),
  entry(
    "easter_4_B",
    "4th Sunday of Easter — Good Shepherd Sunday (Year B)",
    "Acts 4:8-12",
    "Psalm 118:1, 8-9, 21-23, 26, 28-29",
    "1 John 3:1-2",
    "John 10:11-18",
    "The stone which the builders rejected has become the cornerstone.",
  ),
  entry(
    "easter_4_C",
    "4th Sunday of Easter — Good Shepherd Sunday (Year C)",
    "Acts 13:14, 43-52",
    "Psalm 100:1-3, 5",
    "Revelation 7:9, 14-17",
    "John 10:27-30",
    "We are his people, and the sheep of his pasture.",
  ),
  entry(
    "easter_5_A",
    "5th Sunday of Easter (Year A)",
    "Acts 6:1-7",
    "Psalm 33:1-2, 4-5, 18-19",
    "1 Peter 2:4-9",
    "John 14:1-12",
    "Let your loving kindness be on us, LORD, since we have hoped in you.",
  ),
  entry(
    "easter_5_B",
    "5th Sunday of Easter (Year B)",
    "Acts 9:26-31",
    "Psalm 22:26-28, 30-31",
    "1 John 3:18-24",
    "John 15:1-8",
    "All the ends of the earth shall remember and turn to the LORD.",
  ),
  entry(
    "easter_5_C",
    "5th Sunday of Easter (Year C)",
    "Acts 14:21-27",
    "Psalm 145:8-13",
    "Revelation 21:1-5",
    "John 13:31-35",
    "Your kingdom is an everlasting kingdom. Your dominion endures throughout all generations.",
  ),
  entry(
    "easter_6_A",
    "6th Sunday of Easter (Year A)",
    "Acts 8:5-8, 14-17",
    "Psalm 66:1-7, 16, 20",
    "1 Peter 3:15-18",
    "John 14:15-21",
    "Make a joyful shout to God, all the earth!",
  ),
  entry(
    "easter_6_B",
    "6th Sunday of Easter (Year B)",
    "Acts 10:25-26, 34-35, 44-48",
    "Psalm 98:1-4",
    "1 John 4:7-10",
    "John 15:9-17",
    "The LORD has made known his salvation.",
  ),
  entry(
    "easter_6_C",
    "6th Sunday of Easter (Year C)",
    "Acts 15:1-2, 22-29",
    "Psalm 67:2-3, 5-7",
    "Revelation 21:10-14, 22-23",
    "John 14:23-29",
    "Let the peoples praise you, God. Let all the peoples praise you.",
  ),
  entry(
    "easter_7_A",
    "7th Sunday of Easter (Year A)",
    "Acts 1:12-14",
    "Psalm 27:1, 4, 7-8",
    "1 Peter 4:13-16",
    "John 17:1-11",
    "I will see the goodness of the LORD in the land of the living.",
  ),
  entry(
    "easter_7_B",
    "7th Sunday of Easter (Year B)",
    "Acts 1:15-17, 20-26",
    "Psalm 103:1-2, 11-12, 19-20",
    "1 John 4:11-16",
    "John 17:11-19",
    "The LORD has established his throne in the heavens. His kingdom rules over all.",
  ),
  entry(
    "easter_7_C",
    "7th Sunday of Easter (Year C)",
    "Acts 7:55-60",
    "Psalm 97:1-2, 6-7, 9",
    "Revelation 22:12-14, 16-17, 20",
    "John 17:20-26",
    "For you, LORD, are most high above all the earth.",
  ),
  entry(
    "solemnity_ascension_A",
    "The Ascension of the Lord (Year A)",
    "Acts 1:1-11",
    "Psalm 47:2-3, 6-9",
    "Ephesians 1:17-23",
    "Matthew 28:16-20",
    "God reigns over the nations. God sits on his holy throne.",
  ),
  entry(
    "solemnity_ascension_B",
    "The Ascension of the Lord (Year B)",
    "Acts 1:1-11",
    "Psalm 47:2-3, 6-9",
    "Ephesians 4:1-13",
    "Mark 16:15-20",
    "God reigns over the nations. God sits on his holy throne.",
  ),
  entry(
    "solemnity_ascension_C",
    "The Ascension of the Lord (Year C)",
    "Acts 1:1-11",
    "Psalm 47:2-3, 6-9",
    "Ephesians 1:17-23",
    "Luke 24:46-53",
    "God reigns over the nations. God sits on his holy throne.",
  ),
  entry(
    "solemnity_pentecost",
    "Pentecost Sunday",
    "Acts 2:1-11",
    "Psalm 104:1, 24, 29-31, 34",
    "1 Corinthians 12:3-7, 12-13",
    "John 20:19-23",
    "You send out your Spirit and they are created. You renew the face of the ground.",
  ),

  // =========================================================================
  // SOLEMNITIES OF THE LORD IN ORDINARY TIME
  // =========================================================================
  entry(
    "solemnity_trinity_A",
    "The Most Holy Trinity (Year A)",
    "Exodus 34:4-6, 8-9",
    "Daniel 3:52-56",
    "2 Corinthians 13:11-13",
    "John 3:16-18",
    "Blessed are you, O Lord, you God of our fathers, to be praised and exalted above all forever!",
  ),
  entry(
    "solemnity_trinity_B",
    "The Most Holy Trinity (Year B)",
    "Deuteronomy 4:32-34, 39-40",
    "Psalm 33:4-6, 9, 18-20, 22",
    "Romans 8:14-17",
    "Matthew 28:16-20",
    "For the LORD’s word is right. All his work is done in faithfulness.",
  ),
  entry(
    "solemnity_trinity_C",
    "The Most Holy Trinity (Year C)",
    "Proverbs 8:22-31",
    "Psalm 8:4-9",
    "Romans 5:1-5",
    "John 16:12-15",
    "LORD, our Lord, how majestic is your name in all the earth!",
  ),
  entry(
    "solemnity_corpus_christi_A",
    "The Most Holy Body and Blood of Christ (Year A)",
    "Deuteronomy 8:2-3, 14-16",
    "Psalm 147:12-15, 19-20",
    "1 Corinthians 10:16-17",
    "John 6:51-58",
    "Praise the LORD, Jerusalem! Praise your God, Zion!",
  ),
  entry(
    "solemnity_corpus_christi_B",
    "The Most Holy Body and Blood of Christ (Year B)",
    "Exodus 24:3-8",
    "Psalm 116:12-13, 15-18",
    "Hebrews 9:11-15",
    "Mark 14:12-16, 22-26",
    "I will take the cup of salvation, and call on the LORD’s name.",
  ),
  entry(
    "solemnity_corpus_christi_C",
    "The Most Holy Body and Blood of Christ (Year C)",
    "Genesis 14:18-20",
    "Psalm 110:1-4",
    "1 Corinthians 11:23-26",
    "Luke 9:11-17",
    "You are a priest forever in the order of Melchizedek.",
  ),
  entry(
    "solemnity_sacred_heart_A",
    "The Most Sacred Heart of Jesus (Year A)",
    "Hosea 11:1, 3-4, 8-9",
    "Psalm 103:1-4, 6-8, 10",
    "1 John 4:7-16",
    "Matthew 11:25-30",
    "The LORD is merciful and gracious, slow to anger, and abundant in loving kindness.",
  ),
  entry(
    "solemnity_sacred_heart_B",
    "The Most Sacred Heart of Jesus (Year B)",
    "Hosea 11:1, 3-4, 8-9",
    "Psalm 23:1-6",
    "Ephesians 3:8-12, 14-19",
    "John 19:31-37",
    "Surely goodness and loving kindness shall follow me all the days of my life, and I will dwell in the LORD’s house forever.",
  ),
  entry(
    "solemnity_sacred_heart_C",
    "The Most Sacred Heart of Jesus (Year C)",
    "Ezekiel 34:11-16",
    "Psalm 23:1-6",
    "Romans 5:5-11",
    "Luke 15:3-7",
    "The LORD is my shepherd; I shall lack nothing.",
  ),
  entry(
    "solemnity_christ_the_king_A",
    "Our Lord Jesus Christ, King of the Universe (Year A)",
    "Ezekiel 34:11-12, 15-17",
    "Psalm 23:1-3, 5-6",
    "1 Corinthians 15:20-26, 28",
    "Matthew 25:31-46",
    "The LORD is my shepherd; I shall lack nothing.",
  ),
  entry(
    "solemnity_christ_the_king_B",
    "Our Lord Jesus Christ, King of the Universe (Year B)",
    "Daniel 7:13-14",
    "Psalm 93:1-2, 5",
    "Revelation 1:5-8",
    "John 18:33-37",
    "The LORD reigns! He is clothed with majesty!",
  ),
  entry(
    "solemnity_christ_the_king_C",
    "Our Lord Jesus Christ, King of the Universe (Year C)",
    "2 Samuel 5:1-3",
    "Psalm 122:1-5",
    "Colossians 1:12-20",
    "Luke 23:35-43",
    "I was glad when they said to me, “Let’s go to the LORD’s house!”",
  ),

  // =========================================================================
  // FIXED SOLEMNITIES & MAJOR FEASTS
  // =========================================================================
  entry(
    "feast_presentation",
    "The Presentation of the Lord",
    "Malachi 3:1-4",
    "Psalm 24:7-10",
    "Hebrews 2:14-18",
    "Luke 2:22-40",
    "Who is this King of glory? The LORD of Armies is the King of glory!",
  ),
  entry(
    "solemnity_st_joseph",
    "St. Joseph, Spouse of the Blessed Virgin Mary",
    "2 Samuel 7:4-5, 12-14, 16",
    "Psalm 89:2-5, 27, 29",
    "Romans 4:13, 16-18, 22",
    "Matthew 1:16, 18-21, 24",
    "I will also make his offspring endure forever, and his throne as the days of heaven.",
  ),
  entry(
    "solemnity_annunciation",
    "The Annunciation of the Lord",
    "Isaiah 7:10-14; 8:10",
    "Psalm 40:7-11",
    "Hebrews 10:4-10",
    "Luke 1:26-38",
    "I delight to do your will, my God. Yes, your law is within my heart.",
  ),
  entry(
    "solemnity_john_baptist",
    "Nativity of St. John the Baptist",
    "Isaiah 49:1-6",
    "Psalm 139:1-3, 13-15",
    "Acts 13:22-26",
    "Luke 1:57-66, 80",
    "I will give thanks to you, for I am fearfully and wonderfully made.",
  ),
  entry(
    "solemnity_peter_paul",
    "Sts. Peter and Paul, Apostles",
    "Acts 12:1-11",
    "Psalm 34:2-9",
    "2 Timothy 4:6-8, 17-18",
    "Matthew 16:13-19",
    "The LORD’s angel encamps around those who fear him, and delivers them.",
  ),
  entry(
    "feast_transfiguration",
    "The Transfiguration of the Lord",
    "Daniel 7:9-10, 13-14",
    "Psalm 97:1-2, 5-6, 9",
    "2 Peter 1:16-19",
    "Matthew 17:1-9",
    "The LORD reigns! Let the earth rejoice!",
  ),
  entry(
    "solemnity_assumption",
    "The Assumption of the Blessed Virgin Mary",
    "Revelation 11:19; 12:1-6, 10",
    "Psalm 45:10-12, 16",
    "1 Corinthians 15:20-27",
    "Luke 1:39-56",
    "At your right hand the queen stands in gold of Ophir.",
  ),
  entry(
    "feast_exaltation_cross",
    "The Exaltation of the Holy Cross",
    "Numbers 21:4-9",
    "Psalm 78:1-2, 34-38",
    "Philippians 2:6-11",
    "John 3:13-17",
    "They remembered that God was their rock, the Most High God, their redeemer.",
  ),
  entry(
    "solemnity_all_saints",
    "Solemnity of All Saints",
    "Revelation 7:2-4, 9-14",
    "Psalm 24:1-6",
    "1 John 3:1-3",
    "Matthew 5:1-12",
    "This is the generation of those who seek Him, who seek your face—even Jacob.",
  ),
  entry(
    "commemoration_all_souls",
    "All Souls' Day — Commemoration of All the Faithful Departed",
    "Wisdom 3:1-9",
    "Psalm 23:1-6",
    "Romans 5:5-11",
    "John 6:37-40",
    "The LORD is my shepherd; I shall lack nothing.",
  ),
  entry(
    "feast_lateran_basilica",
    "The Dedication of the Lateran Basilica",
    "Ezekiel 47:1-2, 8-9, 12",
    "Psalm 46:2-3, 5-6, 8-9",
    "1 Corinthians 3:9-11, 16-17",
    "John 2:13-22",
    "God is within her. She shall not be moved. God will help her at dawn.",
  ),
  entry(
    "solemnity_immaculate_conception",
    "The Immaculate Conception of the Blessed Virgin Mary",
    "Genesis 3:9-15, 20",
    "Psalm 98:1-4",
    "Ephesians 1:3-6, 11-12",
    "Luke 1:26-38",
    "Sing to the LORD a new song, for he has done marvelous things!",
  ),
  entry(
    "feast_guadalupe",
    "Our Lady of Guadalupe",
    "Revelation 11:19; 12:1-6, 10",
    "Psalm 45:10-12, 16",
    "Galatians 4:4-7",
    "Luke 1:39-47",
    "So the king will desire your beauty, honor him, for he is your lord.",
  ),

  // =========================================================================
  // ORDINARY TIME SUNDAYS 2–33 (YEAR A)
  // =========================================================================
  entry("ordinary_2_A", "2nd Sunday in Ordinary Time (Year A)", "Isaiah 49:3, 5-6", "Psalm 40:2, 4, 7-10", "1 Corinthians 1:1-3", "John 1:29-34"),
  entry("ordinary_3_A", "3rd Sunday in Ordinary Time (Year A)", "Isaiah 9:1-4", "Psalm 27:1, 4, 13-14", "1 Corinthians 1:10-13, 17", "Matthew 4:12-23"),
  entry("ordinary_4_A", "4th Sunday in Ordinary Time (Year A)", "Zephaniah 2:3; 3:12-13", "Psalm 146:6-10", "1 Corinthians 1:26-31", "Matthew 5:1-12"),
  entry("ordinary_5_A", "5th Sunday in Ordinary Time (Year A)", "Isaiah 58:7-10", "Psalm 112:4-9", "1 Corinthians 2:1-5", "Matthew 5:13-16"),
  entry("ordinary_6_A", "6th Sunday in Ordinary Time (Year A)", "Sirach 15:15-20", "Psalm 119:1-2, 4-5, 17-18, 33-34", "1 Corinthians 2:6-10", "Matthew 5:17-37"),
  entry("ordinary_7_A", "7th Sunday in Ordinary Time (Year A)", "Leviticus 19:1-2, 17-18", "Psalm 103:1-4, 8, 10, 12-13", "1 Corinthians 3:16-23", "Matthew 5:38-48"),
  entry("ordinary_8_A", "8th Sunday in Ordinary Time (Year A)", "Isaiah 49:14-15", "Psalm 62:2-3, 6-9", "1 Corinthians 4:1-5", "Matthew 6:24-34"),
  entry("ordinary_9_A", "9th Sunday in Ordinary Time (Year A)", "Deuteronomy 30:10-14", "Psalm 31:1-3, 16, 24", "Romans 3:21-25, 28", "Matthew 7:21-27"),
  entry("ordinary_10_A", "10th Sunday in Ordinary Time (Year A)", "Hosea 6:3-6", "Psalm 50:1, 8, 12-15", "Romans 4:18-25", "Matthew 9:9-13"),
  entry("ordinary_11_A", "11th Sunday in Ordinary Time (Year A)", "Exodus 19:2-6", "Psalm 100:1-3, 5", "Romans 5:6-11", "Matthew 9:36-10:8"),
  entry("ordinary_12_A", "12th Sunday in Ordinary Time (Year A)", "Jeremiah 20:10-13", "Psalm 69:8-10, 14, 17, 33-35", "Romans 5:12-15", "Matthew 10:26-33"),
  entry("ordinary_13_A", "13th Sunday in Ordinary Time (Year A)", "2 Kings 4:8-11, 14-16", "Psalm 89:2-3, 16-19", "Romans 6:3-4, 8-11", "Matthew 10:37-42"),
  entry("ordinary_14_A", "14th Sunday in Ordinary Time (Year A)", "Zechariah 9:9-10", "Psalm 145:1-2, 8-11, 13-14", "Romans 8:9, 11-13", "Matthew 11:25-30"),
  entry("ordinary_15_A", "15th Sunday in Ordinary Time (Year A)", "Isaiah 55:10-11", "Psalm 65:10-13", "Romans 8:18-23", "Matthew 13:1-23"),
  entry("ordinary_16_A", "16th Sunday in Ordinary Time (Year A)", "Wisdom 12:13, 16-19", "Psalm 86:5-6, 9-10, 15-16", "Romans 8:26-27", "Matthew 13:24-43"),
  entry("ordinary_17_A", "17th Sunday in Ordinary Time (Year A)", "1 Kings 3:5, 7-12", "Psalm 119:57, 72, 76-77, 127-130", "Romans 8:28-30", "Matthew 13:44-52"),
  entry("ordinary_18_A", "18th Sunday in Ordinary Time (Year A)", "Isaiah 55:1-3", "Psalm 145:8-9, 15-18", "Romans 8:35, 37-39", "Matthew 14:13-21"),
  entry("ordinary_19_A", "19th Sunday in Ordinary Time (Year A)", "1 Kings 19:9, 11-13", "Psalm 85:9-13", "Romans 9:1-5", "Matthew 14:22-33"),
  entry("ordinary_20_A", "20th Sunday in Ordinary Time (Year A)", "Isaiah 56:1, 6-7", "Psalm 67:2-3, 5-7", "Romans 11:13-15, 29-32", "Matthew 15:21-28"),
  entry("ordinary_21_A", "21st Sunday in Ordinary Time (Year A)", "Isaiah 22:19-23", "Psalm 138:1-3, 6, 8", "Romans 11:33-36", "Matthew 16:13-20"),
  entry("ordinary_22_A", "22nd Sunday in Ordinary Time (Year A)", "Jeremiah 20:7-9", "Psalm 63:2-6, 8-9", "Romans 12:1-2", "Matthew 16:21-27"),
  entry("ordinary_23_A", "23rd Sunday in Ordinary Time (Year A)", "Ezekiel 33:7-9", "Psalm 95:1-2, 6-9", "Romans 13:8-10", "Matthew 18:15-20"),
  entry("ordinary_24_A", "24th Sunday in Ordinary Time (Year A)", "Sirach 27:25-30", "Psalm 103:1-4, 9-12", "Romans 14:7-9", "Matthew 18:21-35"),
  entry("ordinary_25_A", "25th Sunday in Ordinary Time (Year A)", "Isaiah 55:6-9", "Psalm 145:2-3, 8-9, 17-18", "Philippians 1:20-24, 27", "Matthew 20:1-16"),
  entry("ordinary_26_A", "26th Sunday in Ordinary Time (Year A)", "Ezekiel 18:25-28", "Psalm 25:4-9", "Philippians 2:1-11", "Matthew 21:28-32"),
  entry("ordinary_27_A", "27th Sunday in Ordinary Time (Year A)", "Isaiah 25:6-10", "Psalm 80:8, 11-15, 18-19", "Philippians 4:6-9", "Matthew 21:33-43"),
  entry("ordinary_28_A", "28th Sunday in Ordinary Time (Year A)", "Isaiah 25:6-10", "Psalm 23:1-6", "Philippians 4:12-14, 19-20", "Matthew 22:1-14"),
  entry("ordinary_29_A", "29th Sunday in Ordinary Time (Year A)", "Isaiah 45:1, 4-6", "Psalm 96:1, 3-5, 7-10", "1 Thessalonians 1:1-5", "Matthew 22:15-21"),
  entry("ordinary_30_A", "30th Sunday in Ordinary Time (Year A)", "Exodus 22:20-26", "Psalm 18:2-4, 47, 50", "1 Thessalonians 1:5-10", "Matthew 22:34-40"),
  entry("ordinary_31_A", "31st Sunday in Ordinary Time (Year A)", "Malachi 1:11-14", "Psalm 131:1-3", "1 Thessalonians 2:7-9, 13", "Matthew 23:1-12"),
  entry("ordinary_32_A", "32nd Sunday in Ordinary Time (Year A)", "Wisdom 6:12-16", "Psalm 63:2-8", "1 Thessalonians 4:13-18", "Matthew 25:1-13"),
  entry("ordinary_33_A", "33rd Sunday in Ordinary Time (Year A)", "Proverbs 31:10-13, 19-20, 30-31", "Psalm 128:1-5", "1 Thessalonians 5:1-6", "Matthew 25:14-30"),

  // =========================================================================
  // ORDINARY TIME SUNDAYS 2–33 (YEAR B)
  // =========================================================================
  entry("ordinary_2_B", "2nd Sunday in Ordinary Time (Year B)", "1 Samuel 3:3-10, 19", "Psalm 40:2, 4, 7-10", "1 Corinthians 6:13-15, 17-20", "John 1:35-42"),
  entry("ordinary_3_B", "3rd Sunday in Ordinary Time (Year B)", "Jonah 3:1-5, 10", "Psalm 25:4-9", "1 Corinthians 7:29-31", "Mark 1:14-20"),
  entry("ordinary_4_B", "4th Sunday in Ordinary Time (Year B)", "Deuteronomy 18:15-20", "Psalm 95:1-2, 6-9", "1 Corinthians 7:32-35", "Mark 1:21-28"),
  entry("ordinary_5_B", "5th Sunday in Ordinary Time (Year B)", "Job 7:1-4, 6-7", "Psalm 147:1-6", "1 Corinthians 9:16-19, 22-23", "Mark 1:29-39"),
  entry("ordinary_6_B", "6th Sunday in Ordinary Time (Year B)", "Leviticus 13:1-2, 44-46", "Psalm 32:1-2, 5, 11", "1 Corinthians 10:31-11:1", "Mark 1:40-45"),
  entry("ordinary_7_B", "7th Sunday in Ordinary Time (Year B)", "Isaiah 43:18-19, 21-22, 24-25", "Psalm 41:1-4, 12-13", "2 Corinthians 1:18-22", "Mark 2:1-12"),
  entry("ordinary_8_B", "8th Sunday in Ordinary Time (Year B)", "Hosea 2:16-17, 21-22", "Psalm 103:1-4, 8, 10, 12-13", "2 Corinthians 3:1-6", "Mark 2:18-22"),
  entry("ordinary_9_B", "9th Sunday in Ordinary Time (Year B)", "Exodus 20:8-11", "Psalm 81:3-8, 10-11", "2 Corinthians 4:6-11", "Mark 2:23-3:6"),
  entry("ordinary_10_B", "10th Sunday in Ordinary Time (Year B)", "Genesis 3:9-15", "Psalm 130:1-8", "2 Corinthians 4:13-5:1", "Mark 3:20-35"),
  entry("ordinary_11_B", "11th Sunday in Ordinary Time (Year B)", "Ezekiel 17:22-24", "Psalm 92:1-2, 12-15", "2 Corinthians 5:6-10", "Mark 4:26-34"),
  entry("ordinary_12_B", "12th Sunday in Ordinary Time (Year B)", "Job 38:1, 8-11", "Psalm 107:23-26, 28-31", "2 Corinthians 5:14-17", "Mark 4:35-41"),
  entry("ordinary_13_B", "13th Sunday in Ordinary Time (Year B)", "Wisdom 1:13-15; 2:23-24", "Psalm 30:2, 4-6, 11-12", "2 Corinthians 8:7, 9, 13-15", "Mark 5:21-43"),
  entry("ordinary_14_B", "14th Sunday in Ordinary Time (Year B)", "Ezekiel 2:2-5", "Psalm 123:1-4", "2 Corinthians 12:7-10", "Mark 6:1-6"),
  entry("ordinary_15_B", "15th Sunday in Ordinary Time (Year B)", "Amos 7:12-15", "Psalm 85:9-13", "Ephesians 1:3-14", "Mark 6:7-13"),
  entry("ordinary_16_B", "16th Sunday in Ordinary Time (Year B)", "Jeremiah 23:1-6", "Psalm 23:1-6", "Ephesians 2:13-18", "Mark 6:30-34"),
  entry("ordinary_17_B", "17th Sunday in Ordinary Time (Year B)", "2 Kings 4:42-44", "Psalm 145:10-11, 15-18", "Ephesians 4:1-6", "John 6:1-15"),
  entry("ordinary_18_B", "18th Sunday in Ordinary Time (Year B)", "Exodus 16:2-4, 12-15", "Psalm 78:3-4, 23-25, 54", "Ephesians 4:17, 20-24", "John 6:24-35"),
  entry("ordinary_19_B", "19th Sunday in Ordinary Time (Year B)", "1 Kings 19:4-8", "Psalm 34:2-9", "Ephesians 4:30-5:2", "John 6:41-51"),
  entry("ordinary_20_B", "20th Sunday in Ordinary Time (Year B)", "Proverbs 9:1-6", "Psalm 34:2-7", "Ephesians 5:15-20", "John 6:51-58"),
  entry("ordinary_21_B", "21st Sunday in Ordinary Time (Year B)", "Joshua 24:1-2, 15-18", "Psalm 34:2-3, 16-21", "Ephesians 5:21-32", "John 6:60-69"),
  entry("ordinary_22_B", "22nd Sunday in Ordinary Time (Year B)", "Deuteronomy 4:1-2, 6-8", "Psalm 15:2-5", "James 1:17-18, 21-22, 27", "Mark 7:1-8, 14-15, 21-23"),
  entry("ordinary_23_B", "23rd Sunday in Ordinary Time (Year B)", "Isaiah 35:4-7", "Psalm 146:6-10", "James 2:1-5", "Mark 7:31-37"),
  entry("ordinary_24_B", "24th Sunday in Ordinary Time (Year B)", "Isaiah 50:5-9", "Psalm 116:1-6, 8-9", "James 2:14-18", "Mark 8:27-35"),
  entry("ordinary_25_B", "25th Sunday in Ordinary Time (Year B)", "Wisdom 2:12, 17-20", "Psalm 54:1-4, 7", "James 3:16-4:3", "Mark 9:30-37"),
  entry("ordinary_26_B", "26th Sunday in Ordinary Time (Year B)", "Numbers 11:25-29", "Psalm 19:8, 10, 12-14", "James 5:1-6", "Mark 9:38-43, 45, 47-48"),
  entry("ordinary_27_B", "27th Sunday in Ordinary Time (Year B)", "Genesis 2:18-24", "Psalm 128:1-6", "Hebrews 2:9-11", "Mark 10:2-16"),
  entry("ordinary_28_B", "28th Sunday in Ordinary Time (Year B)", "Wisdom 7:7-11", "Psalm 90:12-17", "Hebrews 4:12-13", "Mark 10:17-30"),
  entry("ordinary_29_B", "29th Sunday in Ordinary Time (Year B)", "Isaiah 53:10-11", "Psalm 33:4-5, 18-20, 22", "Hebrews 4:14-16", "Mark 10:35-45"),
  entry("ordinary_30_B", "30th Sunday in Ordinary Time (Year B)", "Jeremiah 31:7-9", "Psalm 126:1-6", "Hebrews 5:1-6", "Mark 10:46-52"),
  entry("ordinary_31_B", "31st Sunday in Ordinary Time (Year B)", "Deuteronomy 6:2-6", "Psalm 18:2-4, 47, 50", "Hebrews 7:23-28", "Mark 12:28-34"),
  entry("ordinary_32_B", "32nd Sunday in Ordinary Time (Year B)", "1 Kings 17:10-16", "Psalm 146:7-10", "Hebrews 9:24-28", "Mark 12:38-44"),
  entry("ordinary_33_B", "33rd Sunday in Ordinary Time (Year B)", "Daniel 12:1-3", "Psalm 16:5, 8-11", "Hebrews 10:11-14, 18", "Mark 13:24-32"),

  // =========================================================================
  // ORDINARY TIME SUNDAYS 2–33 (YEAR C)
  // =========================================================================
  entry("ordinary_2_C", "2nd Sunday in Ordinary Time (Year C)", "Isaiah 62:1-5", "Psalm 96:1-3, 7-10", "1 Corinthians 12:4-11", "John 2:1-11"),
  entry("ordinary_3_C", "3rd Sunday in Ordinary Time (Year C)", "Nehemiah 8:2-6, 8-10", "Psalm 19:8-10, 14", "1 Corinthians 12:12-30", "Luke 1:1-4; 4:14-21"),
  entry("ordinary_4_C", "4th Sunday in Ordinary Time (Year C)", "Jeremiah 1:4-5, 17-19", "Psalm 71:1-6, 15, 17", "1 Corinthians 12:31-13:13", "Luke 4:21-30"),
  entry("ordinary_5_C", "5th Sunday in Ordinary Time (Year C)", "Isaiah 6:1-8", "Psalm 138:1-5, 7-8", "1 Corinthians 15:1-11", "Luke 5:1-11"),
  entry("ordinary_6_C", "6th Sunday in Ordinary Time (Year C)", "Jeremiah 17:5-8", "Psalm 1:1-4, 6", "1 Corinthians 15:12, 16-20", "Luke 6:17, 20-26"),
  entry("ordinary_7_C", "7th Sunday in Ordinary Time (Year C)", "1 Samuel 26:2, 7-9, 12-13, 22-23", "Psalm 103:1-4, 8, 10, 12-13", "1 Corinthians 15:45-49", "Luke 6:27-38"),
  entry("ordinary_8_C", "8th Sunday in Ordinary Time (Year C)", "Sirach 27:4-7", "Psalm 92:1-2, 12-15", "1 Corinthians 15:54-58", "Luke 6:39-45"),
  entry("ordinary_9_C", "9th Sunday in Ordinary Time (Year C)", "1 Kings 8:41-43", "Psalm 117:1-2", "Galatians 1:1-2, 6-10", "Luke 7:1-10"),
  entry("ordinary_10_C", "10th Sunday in Ordinary Time (Year C)", "1 Kings 17:17-24", "Psalm 30:2, 4-6, 11-12", "Galatians 1:11-19", "Luke 7:11-17"),
  entry("ordinary_11_C", "11th Sunday in Ordinary Time (Year C)", "2 Samuel 12:7-10, 13", "Psalm 32:1-2, 5, 7, 11", "Galatians 2:16, 19-21", "Luke 7:36-8:3"),
  entry("ordinary_12_C", "12th Sunday in Ordinary Time (Year C)", "Zechariah 12:10-11", "Psalm 63:2-6, 8-9", "Galatians 3:26-29", "Luke 9:18-24"),
  entry("ordinary_13_C", "13th Sunday in Ordinary Time (Year C)", "1 Kings 19:16, 19-21", "Psalm 16:1-2, 5, 7-11", "Galatians 5:1, 13-18", "Luke 9:51-62"),
  entry("ordinary_14_C", "14th Sunday in Ordinary Time (Year C)", "Isaiah 66:10-14", "Psalm 66:1-7, 16, 20", "Galatians 6:14-18", "Luke 10:1-12, 17-20"),
  entry("ordinary_15_C", "15th Sunday in Ordinary Time (Year C)", "Deuteronomy 30:10-14", "Psalm 69:14, 17, 30-31, 33-34, 36", "Colossians 1:15-20", "Luke 10:25-37"),
  entry("ordinary_16_C", "16th Sunday in Ordinary Time (Year C)", "Genesis 18:1-10", "Psalm 15:2-5", "Colossians 1:24-28", "Luke 10:38-42"),
  entry("ordinary_17_C", "17th Sunday in Ordinary Time (Year C)", "Genesis 18:20-32", "Psalm 138:1-3, 6-8", "Colossians 2:12-14", "Luke 11:1-13"),
  entry("ordinary_18_C", "18th Sunday in Ordinary Time (Year C)", "Ecclesiastes 1:2; 2:21-23", "Psalm 90:3-6, 12-14, 17", "Colossians 3:1-5, 9-11", "Luke 12:13-21"),
  entry("ordinary_19_C", "19th Sunday in Ordinary Time (Year C)", "Wisdom 18:6-9", "Psalm 33:1, 12, 18-20, 22", "Hebrews 11:1-2, 8-19", "Luke 12:32-48"),
  entry("ordinary_20_C", "20th Sunday in Ordinary Time (Year C)", "Jeremiah 38:4-6, 8-10", "Psalm 40:2-4, 17", "Hebrews 12:1-4", "Luke 12:49-53"),
  entry("ordinary_21_C", "21st Sunday in Ordinary Time (Year C)", "Isaiah 66:18-21", "Psalm 117:1-2", "Hebrews 12:5-7, 11-13", "Luke 13:22-30"),
  entry("ordinary_22_C", "22nd Sunday in Ordinary Time (Year C)", "Sirach 3:17-18, 20, 28-29", "Psalm 68:4-7, 10-11", "Hebrews 12:18-19, 22-24", "Luke 14:1, 7-14"),
  entry("ordinary_23_C", "23rd Sunday in Ordinary Time (Year C)", "Wisdom 9:13-18", "Psalm 90:3-6, 12-14, 17", "Philemon 9-10, 12-17", "Luke 14:25-33"),
  entry("ordinary_24_C", "24th Sunday in Ordinary Time (Year C)", "Exodus 32:7-11, 13-14", "Psalm 51:3-4, 12-13, 17, 19", "1 Timothy 1:12-17", "Luke 15:1-32"),
  entry("ordinary_25_C", "25th Sunday in Ordinary Time (Year C)", "Amos 8:4-7", "Psalm 113:1-2, 4-8", "1 Timothy 2:1-8", "Luke 16:1-13"),
  entry("ordinary_26_C", "26th Sunday in Ordinary Time (Year C)", "Amos 6:1, 4-7", "Psalm 146:7-10", "1 Timothy 6:11-16", "Luke 16:19-31"),
  entry("ordinary_27_C", "27th Sunday in Ordinary Time (Year C)", "Habakkuk 1:2-3; 2:2-4", "Psalm 95:1-2, 6-9", "2 Timothy 1:6-8, 13-14", "Luke 17:5-10"),
  entry("ordinary_28_C", "28th Sunday in Ordinary Time (Year C)", "2 Kings 5:14-17", "Psalm 98:1-4", "2 Timothy 2:8-13", "Luke 17:11-19"),
  entry("ordinary_29_C", "29th Sunday in Ordinary Time (Year C)", "Exodus 17:8-13", "Psalm 121:1-8", "2 Timothy 3:14-4:2", "Luke 18:1-8"),
  entry("ordinary_30_C", "30th Sunday in Ordinary Time (Year C)", "Sirach 35:12-14, 16-18", "Psalm 34:2-3, 17-19", "2 Timothy 4:6-8, 16-18", "Luke 18:9-14"),
  entry("ordinary_31_C", "31st Sunday in Ordinary Time (Year C)", "Wisdom 11:22-12:2", "Psalm 145:1-2, 8-11, 13-14", "2 Thessalonians 1:11-2:2", "Luke 19:1-10"),
  entry("ordinary_32_C", "32nd Sunday in Ordinary Time (Year C)", "2 Maccabees 7:1-2, 9-14", "Psalm 17:1, 5-6, 8, 15", "2 Thessalonians 2:16-3:5", "Luke 20:27-38"),
  entry("ordinary_33_C", "33rd Sunday in Ordinary Time (Year C)", "Malachi 3:16-18", "Psalm 98:5-9", "2 Thessalonians 3:7-12", "Luke 21:5-19"),

  // =========================================================================
  // SEASONAL WEEKDAYS (EVERY DAY OF THE YEAR GUARANTEED!)
  // =========================================================================
  entry("weekday_advent_1", "Advent Weekday (Monday)", "Isaiah 2:1-5", "Psalm 122:1-9", undefined, "Matthew 8:5-11"),
  entry("weekday_advent_2", "Advent Weekday (Tuesday)", "Isaiah 11:1-10", "Psalm 72:1-2, 7-8, 12-13, 17", undefined, "Luke 10:21-24"),
  entry("weekday_advent_3", "Advent Weekday (Wednesday)", "Isaiah 25:6-10", "Psalm 23:1-6", undefined, "Matthew 15:29-37"),
  entry("weekday_advent_4", "Advent Weekday (Thursday)", "Isaiah 40:25-31", "Psalm 103:1-4, 8, 10", undefined, "Matthew 11:28-30"),
  entry("weekday_advent_5", "Advent Weekday (Friday)", "Isaiah 45:6-8, 18, 21-25", "Psalm 85:9-13", undefined, "Luke 7:18-23"),
  entry("weekday_advent_6", "Advent Weekday (Saturday)", "Isaiah 35:1-10", "Psalm 85:9-13", undefined, "Matthew 9:35-10:1, 5-8"),

  entry("weekday_christmas_1", "Christmas Weekday (Monday)", "1 John 2:3-11", "Psalm 96:1-3, 5-6", undefined, "Luke 2:22-35"),
  entry("weekday_christmas_2", "Christmas Weekday (Tuesday)", "1 John 2:12-17", "Psalm 96:7-10", undefined, "Luke 2:36-40"),
  entry("weekday_christmas_3", "Christmas Weekday (Wednesday)", "1 John 2:18-21", "Psalm 96:1-2, 11-13", undefined, "John 1:1-18"),
  entry("weekday_christmas_4", "Christmas Weekday (Thursday)", "1 John 2:22-28", "Psalm 98:1-4", undefined, "John 1:19-28"),
  entry("weekday_christmas_5", "Christmas Weekday (Friday)", "1 John 3:7-10", "Psalm 98:1, 7-9", undefined, "John 1:35-42"),
  entry("weekday_christmas_6", "Christmas Weekday (Saturday)", "1 John 3:11-21", "Psalm 100:1-5", undefined, "John 1:43-51"),

  entry("weekday_lent_1", "Lenten Weekday (Monday)", "Leviticus 19:1-2, 11-18", "Psalm 19:8-10, 14", undefined, "Matthew 25:31-46"),
  entry("weekday_lent_2", "Lenten Weekday (Tuesday)", "Isaiah 55:10-11", "Psalm 34:4-7, 16-19", undefined, "Matthew 6:7-15"),
  entry("weekday_lent_3", "Lenten Weekday (Wednesday)", "Jonah 3:1-10", "Psalm 51:3-4, 12-13, 18-19", undefined, "Luke 11:29-32"),
  entry("weekday_lent_4", "Lenten Weekday (Thursday)", "Deuteronomy 30:15-20", "Psalm 1:1-4, 6", undefined, "Luke 9:22-25"),
  entry("weekday_lent_5", "Lenten Weekday (Friday)", "Isaiah 58:1-9", "Psalm 51:3-6, 18-19", undefined, "Matthew 9:14-15"),
  entry("weekday_lent_6", "Lenten Weekday (Saturday)", "Isaiah 58:9-14", "Psalm 86:1-6", undefined, "Luke 5:27-32"),

  entry("weekday_holy_week_1", "Monday of Holy Week", "Isaiah 42:1-7", "Psalm 27:1-3, 13-14", undefined, "John 12:1-11"),
  entry("weekday_holy_week_2", "Tuesday of Holy Week", "Isaiah 49:1-6", "Psalm 71:1-6, 15, 17", undefined, "John 13:21-33, 36-38"),
  entry("weekday_holy_week_3", "Wednesday of Holy Week", "Isaiah 50:4-9", "Psalm 69:8-10, 21-22, 31, 33-34", undefined, "Matthew 26:14-25"),

  entry("weekday_easter_octave_1", "Monday within the Octave of Easter", "Acts 2:14, 22-33", "Psalm 16:1-2, 5, 7-11", undefined, "Matthew 28:8-15"),
  entry("weekday_easter_octave_2", "Tuesday within the Octave of Easter", "Acts 2:36-41", "Psalm 33:4-5, 18-20, 22", undefined, "John 20:11-18"),
  entry("weekday_easter_octave_3", "Wednesday within the Octave of Easter", "Acts 3:1-10", "Psalm 105:1-4, 6-9", undefined, "Luke 24:13-35"),
  entry("weekday_easter_octave_4", "Thursday within the Octave of Easter", "Acts 3:11-26", "Psalm 8:2, 5-9", undefined, "Luke 24:35-48"),
  entry("weekday_easter_octave_5", "Friday within the Octave of Easter", "Acts 4:1-12", "Psalm 118:1-2, 4, 22-27", undefined, "John 21:1-14"),
  entry("weekday_easter_octave_6", "Saturday within the Octave of Easter", "Acts 4:13-21", "Psalm 118:1, 14-21", undefined, "Mark 16:9-15"),

  entry("weekday_easter_1", "Easter Weekday (Monday)", "Acts 4:23-31", "Psalm 2:1-9", undefined, "John 3:1-8"),
  entry("weekday_easter_2", "Easter Weekday (Tuesday)", "Acts 4:32-37", "Psalm 93:1-2, 5", undefined, "John 3:7-15"),
  entry("weekday_easter_3", "Easter Weekday (Wednesday)", "Acts 5:17-26", "Psalm 34:2-9", undefined, "John 3:16-21"),
  entry("weekday_easter_4", "Easter Weekday (Thursday)", "Acts 5:27-33", "Psalm 34:2, 9, 17-20", undefined, "John 3:31-36"),
  entry("weekday_easter_5", "Easter Weekday (Friday)", "Acts 5:34-42", "Psalm 27:1, 4, 13-14", undefined, "John 6:1-15"),
  entry("weekday_easter_6", "Easter Weekday (Saturday)", "Acts 6:1-7", "Psalm 33:1-2, 4-5, 18-19", undefined, "John 6:16-21"),

  entry("weekday_ordinary_1", "Weekday in Ordinary Time (Monday)", "Hebrews 1:1-6", "Psalm 97:1-2, 6-7, 9", undefined, "Mark 1:14-20"),
  entry("weekday_ordinary_2", "Weekday in Ordinary Time (Tuesday)", "Hebrews 2:5-12", "Psalm 8:2, 5-9", undefined, "Mark 1:21-28"),
  entry("weekday_ordinary_3", "Weekday in Ordinary Time (Wednesday)", "Hebrews 2:14-18", "Psalm 105:1-4, 6-9", undefined, "Mark 1:29-39"),
  entry("weekday_ordinary_4", "Weekday in Ordinary Time (Thursday)", "Hebrews 3:7-14", "Psalm 95:6-11", undefined, "Mark 1:40-45"),
  entry("weekday_ordinary_5", "Weekday in Ordinary Time (Friday)", "Hebrews 4:1-5, 11", "Psalm 78:3-4, 6-8", undefined, "Mark 2:1-12"),
  entry("weekday_ordinary_6", "Weekday in Ordinary Time (Saturday)", "Hebrews 4:12-16", "Psalm 19:8-10, 14", undefined, "Mark 2:13-17"),
];

export const LECTIONARY_ENTRIES: Record<string, LectionaryEntry> =
  Object.fromEntries(ENTRIES_LIST);

/**
 * Resolves the LectionaryEntry for any LiturgicalDayInfo, with graceful seasonal fallback
 * so every day of the liturgical year returns authentic Catholic Scripture citations.
 */
export function getLectionaryForDay(day: LiturgicalDayInfo): LectionaryEntry {
  const exact = LECTIONARY_ENTRIES[day.lectionaryKey];
  if (exact) {
    return exact;
  }

  // Fallback by season and day of week
  const cycle = day.sundayCycle ?? "A";
  if (day.isSunday) {
    if (day.seasonId.includes("advent") || day.seasonId === "subara") {
      return LECTIONARY_ENTRIES[`advent_1_${cycle}`];
    }
    if (day.seasonId.includes("lent") || day.seasonId === "great_fast") {
      return LECTIONARY_ENTRIES[`lent_1_${cycle}`];
    }
    if (day.isEastertide) {
      return LECTIONARY_ENTRIES[`easter_2_${cycle}`];
    }
    return LECTIONARY_ENTRIES[`ordinary_2_${cycle}`];
  }

  // Weekday fallback using dateKey day-of-week hash (1..6)
  const parts = day.dateKey.split("-").map(Number);
  const dow =
    parts.length === 3
      ? new Date(parts[0], parts[1] - 1, parts[2], 12).getDay()
      : 1;
  const wd = dow === 0 ? 1 : dow;

  if (day.seasonId.includes("advent") || day.seasonId === "subara") {
    return LECTIONARY_ENTRIES[`weekday_advent_${wd}`];
  }
  if (
    day.seasonId.includes("christmas") ||
    day.seasonId === "nativity" ||
    day.seasonId === "glorious_birth"
  ) {
    return LECTIONARY_ENTRIES[`weekday_christmas_${wd}`];
  }
  if (
    day.seasonId.includes("lent") ||
    day.seasonId === "great_fast" ||
    day.seasonId === "passiontide"
  ) {
    return LECTIONARY_ENTRIES[`weekday_lent_${wd}`];
  }
  if (day.isEastertide) {
    return LECTIONARY_ENTRIES[`weekday_easter_${wd}`];
  }
  return LECTIONARY_ENTRIES[`weekday_ordinary_${wd}`];
}

/**
 * Builds the official USCCB Daily Readings URL for optional external Safari viewing.
 * Example: "2026-04-05" -> "https://bible.usccb.org/bible/readings/040526.cfm"
 */
export function getUsccbReadingsUrl(dateKey: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) {
    return "https://bible.usccb.org/daily-bible-reading";
  }
  const yy = match[1].slice(2);
  const mm = match[2];
  const dd = match[3];
  return `https://bible.usccb.org/bible/readings/${mm}${dd}${yy}.cfm`;
}
