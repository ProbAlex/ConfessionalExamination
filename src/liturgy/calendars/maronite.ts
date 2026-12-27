import {
  addCalendarDays,
  computeFirstSundayOfAdvent,
  computeGregorianEaster,
  diffCalendarDays,
  formatOrdinal,
  getDayOfWeek,
  getMarianAntiphonForDate,
  makeLocalNoonDate,
  normalizeToLocalNoon,
  toDateKey,
} from "@/liturgy/calendars/computus";
import { resolveFastingRule } from "@/liturgy/fasting";
import { getSundayCycle, getWeekdayCycle } from "@/liturgy/lectionary/cycles";
import type {
  LiturgicalColor,
  LiturgicalDayInfo,
  LiturgicalRank,
} from "@/liturgy/types";
import type { LiturgicalCalendarConfig } from "@/types";

interface MaroniteFixedFeast {
  month: number;
  day: number;
  title: string;
  subtitle?: string;
  rank: LiturgicalRank;
  color: LiturgicalColor;
  isHolyDay?: boolean;
  holyDayNote?: string;
  lectionaryKey?: string;
  kidSummary?: string;
}

const MARONITE_FEASTS: MaroniteFixedFeast[] = [
  {
    month: 1,
    day: 1,
    title: "Circumcision of Our Lord & World Day of Peace",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_mary_mother_of_god",
  },
  {
    month: 1,
    day: 6,
    title: "The Glorious Epiphany (Denho)",
    subtitle: "Manifestation of the Holy Trinity at the Jordan",
    rank: "solemnity",
    color: "white",
    isHolyDay: true,
    holyDayNote: "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).",
    lectionaryKey: "solemnity_epiphany",
  },
  {
    month: 2,
    day: 2,
    title: "Presentation of Our Lord in the Temple",
    rank: "feast",
    color: "white",
    lectionaryKey: "feast_presentation",
  },
  {
    month: 2,
    day: 9,
    title: "St. Maron, Hermit and Abbot",
    subtitle: "Father of the Maronite Church",
    rank: "solemnity",
    color: "white",
    isHolyDay: true,
    holyDayNote: "Patronal Solemnity of the Maronite Church (Particular Law).",
    kidSummary:
      "St. Maron prayed under the open sky on a mountain in Syria and taught people to love God with all their hearts!",
  },
  {
    month: 3,
    day: 19,
    title: "St. Joseph, Spouse of the Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_st_joseph",
  },
  {
    month: 3,
    day: 23,
    title: "St. Rafqa (Rebecca) of Himlaya, Virgin",
    subtitle: "Maronite Saint of Redemptive Suffering",
    rank: "feast",
    color: "white",
  },
  {
    month: 3,
    day: 25,
    title: "The Annunciation to the Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_annunciation",
  },
  {
    month: 5,
    day: 1,
    title: "Our Lady of Lebanon",
    subtitle: "Queen and Patroness of Lebanon (First Sunday / May 1)",
    rank: "feast",
    color: "white",
  },
  {
    month: 6,
    day: 29,
    title: "Sts. Peter and Paul, Princes of the Apostles",
    rank: "solemnity",
    color: "red",
    isHolyDay: true,
    holyDayNote: "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).",
    lectionaryKey: "solemnity_peter_paul",
  },
  {
    month: 7,
    day: 24,
    title: "St. Charbel Makhlouf, Priest and Hermit",
    subtitle:
      "Miracle-Worker of Annaya (Maronite Solemnity; Eparchies also celebrate on the 3rd Sunday of July)",
    rank: "solemnity",
    color: "white",
    kidSummary:
      "St. Charbel lived quietly in the mountains of Lebanon, praying before Jesus in the Eucharist and helping many people be healed!",
  },
  {
    month: 8,
    day: 6,
    title: "The Transfiguration of Our Lord",
    rank: "feast",
    color: "white",
    lectionaryKey: "feast_transfiguration",
  },
  {
    month: 8,
    day: 15,
    title: "The Assumption of the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    isHolyDay: true,
    holyDayNote: "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).",
    lectionaryKey: "solemnity_assumption",
  },
  {
    month: 9,
    day: 14,
    title: "Exaltation of the Holy Cross",
    subtitle: "Opening of the Season of the Holy Cross",
    rank: "solemnity",
    color: "red",
    lectionaryKey: "feast_exaltation_cross",
  },
  {
    month: 11,
    day: 1,
    title: "Feast of All Saints",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_all_saints",
  },
  {
    month: 12,
    day: 8,
    title: "The Immaculate Conception of the Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_immaculate_conception",
  },
  {
    month: 12,
    day: 14,
    title: "St. Nimatullah Kassab Al-Hardini, Priest and Monk",
    subtitle: "Teacher of St. Charbel",
    rank: "feast",
    color: "white",
  },
  {
    month: 12,
    day: 25,
    title: "The Glorious Birth of Our Lord (Christmas)",
    rank: "solemnity",
    color: "white",
    isHolyDay: true,
    holyDayNote: "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).",
    lectionaryKey: "solemnity_christmas",
  },
];

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const RANK_LABELS: Record<LiturgicalRank, string> = {
  solemnity: "Solemnity",
  sunday: "Sunday",
  feast: "Feast",
  commemoration: "Commemoration",
  memorial: "Memorial",
  optional_memorial: "Commemoration",
  feria: "Weekday",
  class_1: "Solemnity",
  class_2: "Feast",
  class_3: "Memorial",
  class_4: "Weekday",
  great_feast: "Solemnity",
  polyeleos: "Feast",
  simple: "Memorial",
};

/**
 * Computes the Sunday of the Consecration of the Church (start of the Maronite liturgical year):
 * 8th Sunday before Christmas Day (i.e., 4 weeks before Roman Advent 1, around Nov 1–7).
 */
function computeMaroniteConsecrationSunday(year: number): Date {
  const advent1 = computeFirstSundayOfAdvent(year);
  // Maronite Season of Announcements (Suboro) has 6 Sundays before Christmas, preceded by
  // Consecration of the Church & Renewal of the Church (2 Sundays) = 8 Sundays before Dec 25!
  return addCalendarDays(advent1, -28);
}

/**
 * Computes the complete Maronite Catholic (7-Season West Syriac) LiturgicalDayInfo.
 */
export function computeMaroniteDay(
  inputDate: Date,
  config: LiturgicalCalendarConfig,
): LiturgicalDayInfo {
  const date = normalizeToLocalNoon(inputDate);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dow = getDayOfWeek(date);
  const isSunday = dow === 0;
  const dateKey = toDateKey(date);

  const easter = computeGregorianEaster(year);
  const diffEaster = diffCalendarDays(date, easter);
  const canaSunday = addCalendarDays(easter, -49); // Entrance into Great Lent (Miracle at Cana)
  const ashMonday = addCalendarDays(easter, -48); // Ash Monday (Blessing of Ashes in Maronite Church!)
  const ascension = addCalendarDays(easter, 39);
  const pentecost = addCalendarDays(easter, 49);
  const sept14 = makeLocalNoonDate(year, 9, 14);
  const consecrationSunday = computeMaroniteConsecrationSunday(year);
  const renewalSunday = addCalendarDays(consecrationSunday, 7);
  const suboroStart = addCalendarDays(consecrationSunday, 14);
  const christmas = makeLocalNoonDate(year, 12, 25);
  const epiphany = makeLocalNoonDate(year, 1, 6);
  const advent1 = computeFirstSundayOfAdvent(year);
  const presentationFeb2 = makeLocalNoonDate(year, 2, 2);

  const sundayCycle = getSundayCycle(date);
  const weekdayCycle = getWeekdayCycle(date);
  const isEastertide = diffEaster >= 0 && diffEaster <= 49;

  let seasonId = "pentecost";
  let seasonName = "Season of Pentecost";
  let title = "";
  let subtitle: string | undefined;
  let rank: LiturgicalRank = isSunday ? "sunday" : "feria";
  let color: LiturgicalColor = "green";
  let lectionaryKey = `weekday_ordinary_${dow || 1}`;
  let isHolyDayOfObligation = false;
  let holyDayNote: string | undefined;
  let kidSummary: string | undefined;
  let isMaroniteLent = false;
  let isMaroniteAshMonday = false;
  let isGoodFriday = false;
  const secondaryCelebrations: string[] = [];

  if (diffCalendarDays(date, christmas) >= 0) {
    seasonId = "glorious_birth";
    seasonName = "Season of the Glorious Birth";
    color = "white";
    rank = isSunday ? "sunday" : "feria";
    title = isSunday
      ? "Sunday after the Glorious Birth"
      : `${WEEKDAY_NAMES[dow]} of the Season of the Glorious Birth`;
    lectionaryKey = isSunday
      ? "feast_holy_family"
      : `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, suboroStart) >= 0) {
    seasonId = "suboro";
    seasonName = "Season of the Glorious Birth (Suboro / Announcements)";
    color = "white";
    const suboroWeek = Math.floor(diffCalendarDays(date, suboroStart) / 7) + 1;
    const suboroSundayTitles = [
      "Announcement to Zechariah",
      "Announcement to the Virgin Mary",
      "Visitation of the Virgin Mary to Elizabeth",
      "Birth of John the Baptist",
      "Revelation to Joseph",
      "Genealogy Sunday (Before the Birth)",
    ];
    if (isSunday) {
      rank = "sunday";
      title =
        suboroSundayTitles[suboroWeek - 1] ??
        `${formatOrdinal(suboroWeek)} Sunday of Announcements`;
      const advMap = Math.min(4, Math.max(1, suboroWeek - 2));
      lectionaryKey = `advent_${advMap}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(suboroWeek)} Week of Announcements`;
      lectionaryKey = `weekday_advent_${dow}`;
    }
  } else if (diffCalendarDays(date, consecrationSunday) >= 0) {
    seasonId = "consecration";
    seasonName = "Consecration & Renewal of the Church";
    color = "white";
    if (diffCalendarDays(date, consecrationSunday) === 0) {
      title = "Sunday of the Consecration of the Church";
      subtitle = "Beginning of the Maronite Liturgical Year";
      rank = "sunday";
      lectionaryKey = "feast_lateran_basilica";
    } else if (diffCalendarDays(date, renewalSunday) === 0) {
      title = "Sunday of the Renewal of the Church";
      rank = "sunday";
      lectionaryKey = `ordinary_32_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the Dedication of the Church`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  } else if (diffCalendarDays(date, epiphany) < 0) {
    seasonId = "glorious_birth";
    seasonName = "Season of the Glorious Birth";
    color = "white";
    rank = isSunday ? "sunday" : "feria";
    title = isSunday
      ? "Sunday of the Finding in the Temple"
      : `${WEEKDAY_NAMES[dow]} before Epiphany`;
    lectionaryKey = isSunday
      ? "feast_holy_family"
      : `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, canaSunday) < 0) {
    seasonId = "denho";
    seasonName = "Season of Epiphany (Denho)";
    color = "green";
    const weeksAfterEpiph =
      Math.floor(diffCalendarDays(date, epiphany) / 7) + 1;
    if (isSunday) {
      rank = "sunday";
      const daysBeforeCana = diffCalendarDays(canaSunday, date);
      if (daysBeforeCana === 21) {
        title = "Sunday of the Priests";
      } else if (daysBeforeCana === 14) {
        title = "Sunday of the Righteous and Just";
      } else if (daysBeforeCana === 7) {
        title = "Sunday of the Faithful Departed";
      } else {
        title = `${formatOrdinal(weeksAfterEpiph)} Sunday after Epiphany`;
      }
      lectionaryKey = `ordinary_${Math.min(7, Math.max(2, weeksAfterEpiph + 1))}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the Season of Epiphany`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  } else if (diffEaster < 0) {
    seasonId = "great_lent";
    seasonName = "Season of Great Lent";
    color = "violet";
    isMaroniteLent = diffCalendarDays(date, ashMonday) >= 0;

    if (diffCalendarDays(date, canaSunday) === 0) {
      title = "Cana Sunday (Entrance into Great Lent)";
      subtitle = "Miracle of the Wedding at Cana";
      rank = "sunday";
      color = "white";
      lectionaryKey = "ordinary_2_C";
    } else if (diffCalendarDays(date, ashMonday) === 0) {
      isMaroniteAshMonday = true;
      title = "Ash Monday (Beginning of the Great Fast)";
      subtitle = "Blessing and Imposition of Ashes (Maronite Tradition)";
      rank = "feria";
      lectionaryKey = "lent_ash_wednesday";
      kidSummary =
        "In the Maronite Church, Great Lent begins on Ash Monday! We receive ashes and start walking toward Easter with Jesus.";
    } else if (diffEaster === -42) {
      title = "Sunday of the Leper";
      rank = "sunday";
      lectionaryKey = `lent_1_${sundayCycle}`;
    } else if (diffEaster === -35) {
      title = "Sunday of the Hemorrhaging Woman";
      rank = "sunday";
      lectionaryKey = `lent_2_${sundayCycle}`;
    } else if (diffEaster === -28) {
      title = "Sunday of the Prodigal Son";
      rank = "sunday";
      lectionaryKey = "lent_4_C";
    } else if (diffEaster === -21) {
      title = "Sunday of the Paralytic";
      rank = "sunday";
      lectionaryKey = `lent_3_${sundayCycle}`;
    } else if (diffEaster === -14) {
      title = "Sunday of the Healing of the Blind Man (Bartimaeus)";
      rank = "sunday";
      lectionaryKey = "lent_4_A";
    } else if (diffEaster === -7) {
      title = "Hosanna Sunday (Palm Sunday)";
      rank = "sunday";
      color = "red";
      lectionaryKey = `palm_sunday_${sundayCycle}`;
    } else if (diffEaster === -3) {
      title = "Thursday of the Mysteries";
      subtitle = "Washing of the Feet & Institution of the Eucharist";
      rank = "solemnity";
      color = "white";
      lectionaryKey = "holy_thursday";
    } else if (diffEaster === -2) {
      isGoodFriday = true;
      title = "Great Friday of the Crucifixion";
      subtitle = "Signing of the Chalice & Adoration of the Cross";
      rank = "solemnity";
      color = "black";
      lectionaryKey = "good_friday";
    } else if (diffEaster === -1) {
      title = "Saturday of the Light";
      subtitle = "Prayer of Forgiveness & Vigil of the Resurrection";
      rank = "solemnity";
      color = "white";
      lectionaryKey = "easter_vigil";
    } else {
      const lentWeek = Math.floor(diffCalendarDays(date, ashMonday) / 7) + 1;
      title =
        diffEaster > -7
          ? `${WEEKDAY_NAMES[dow]} of Passion Week`
          : `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(lentWeek)} Week of Great Lent`;
      rank = "feria";
      lectionaryKey = `weekday_lent_${dow || 1}`;
    }
  } else if (diffEaster >= 0 && diffEaster < 49) {
    seasonId = "resurrection";
    seasonName = "Season of the Glorious Resurrection";
    color = "white";

    if (diffEaster === 0) {
      title = "Sunday of the Glorious Resurrection (Easter)";
      subtitle = "Al-Maseeh Qam! Haqqan Qam! (Christ is Risen!)";
      rank = "solemnity";
      lectionaryKey = "easter_sunday";
    } else if (diffCalendarDays(date, ascension) === 0) {
      title = "The Glorious Ascension of Our Lord";
      rank = "solemnity";
      isHolyDayOfObligation = true;
      holyDayNote =
        "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).";
      lectionaryKey = `solemnity_ascension_${sundayCycle}`;
    } else if (diffEaster === 7) {
      title = "New Sunday (2nd Sunday of the Resurrection)";
      rank = "sunday";
      lectionaryKey = `easter_2_${sundayCycle}`;
    } else {
      const resWeek = Math.floor(diffEaster / 7) + 1;
      if (isSunday) {
        rank = "sunday";
        title = `${formatOrdinal(resWeek)} Sunday of the Resurrection`;
        lectionaryKey = `easter_${resWeek}_${sundayCycle}`;
      } else {
        rank = "feria";
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(resWeek)} Week of Resurrection`;
        lectionaryKey = `weekday_easter_${dow}`;
      }
    }
  } else if (diffCalendarDays(date, sept14) < 0) {
    seasonId = "pentecost";
    seasonName = "Season of Pentecost";
    color = diffEaster === 49 ? "red" : "green";
    if (diffCalendarDays(date, pentecost) === 0) {
      title = "Pentecost Sunday";
      subtitle = "Descent of the Holy Spirit";
      rank = "solemnity";
      lectionaryKey = "solemnity_pentecost";
    } else if (diffEaster === 56) {
      title = "Sunday of the Most Holy Trinity";
      rank = "solemnity";
      color = "white";
      lectionaryKey = `solemnity_trinity_${sundayCycle}`;
    } else {
      const pentWeek = Math.floor((diffEaster - 49) / 7) + 1;
      if (isSunday) {
        rank = "sunday";
        title = `${formatOrdinal(pentWeek)} Sunday of Pentecost`;
        const ordWeek = Math.min(24, Math.max(9, pentWeek + 8));
        lectionaryKey = `ordinary_${ordWeek}_${sundayCycle}`;
      } else {
        rank = "feria";
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(pentWeek)} Week of Pentecost`;
        lectionaryKey = `weekday_ordinary_${dow}`;
      }
    }
  } else {
    seasonId = "holy_cross";
    seasonName = "Season of the Holy Cross";
    color = "red";
    const crossWeek = Math.floor(diffCalendarDays(date, sept14) / 7) + 1;
    if (isSunday) {
      rank = "sunday";
      title = `${formatOrdinal(crossWeek)} Sunday after the Holy Cross`;
      const ordWeek = Math.min(31, Math.max(24, crossWeek + 23));
      lectionaryKey = `ordinary_${ordWeek}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(crossWeek)} Week after the Holy Cross`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  }

  // Apply Maronite Fixed Feasts
  const fixed = MARONITE_FEASTS.find(
    (f) => f.month === month && f.day === day,
  );
  if (fixed) {
    const isTriduum = diffEaster >= -3 && diffEaster <= 0;
    if (!isTriduum && (fixed.rank === "solemnity" || !isSunday)) {
      if (title) secondaryCelebrations.push(title);
      title = fixed.title;
      subtitle = fixed.subtitle;
      rank = fixed.rank;
      color = fixed.color;
      if (fixed.lectionaryKey) lectionaryKey = fixed.lectionaryKey;
      if (fixed.kidSummary) kidSummary = fixed.kidSummary;
    } else {
      secondaryCelebrations.push(fixed.title);
    }

    if (fixed.isHolyDay) {
      isHolyDayOfObligation = true;
      holyDayNote = fixed.holyDayNote;
    }
  }

  const fasting = resolveFastingRule({
    date,
    riteId: "maronite",
    calendarConfig: config,
    seasonId,
    isSolemnityOrGreatFeast: rank === "solemnity" && !isGoodFriday,
    isGoodFriday,
    isMaroniteLent,
    isMaroniteAshMonday,
  });

  return {
    dateKey,
    riteId: "maronite",
    seasonId,
    seasonName,
    title,
    subtitle,
    rank,
    rankLabel: RANK_LABELS[rank],
    color,
    secondaryCelebrations:
      secondaryCelebrations.length > 0 ? secondaryCelebrations : undefined,
    isSunday,
    isHolyDayOfObligation,
    holyDayNote,
    isVoluntaryTraditionalObservance: false,
    sundayCycle,
    weekdayCycle,
    fasting,
    lectionaryKey,
    marianAntiphonId: getMarianAntiphonForDate(
      date,
      easter,
      advent1,
      presentationFeb2,
    ),
    isEastertide,
    kidSummary,
  };
}
