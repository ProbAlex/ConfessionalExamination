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

interface SyroMalabarFeast {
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

const SYRO_MALABAR_FEASTS: SyroMalabarFeast[] = [
  {
    month: 1,
    day: 1,
    title: "Solemnity of Mary, Mother of God",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_mary_mother_of_god",
  },
  {
    month: 1,
    day: 3,
    title: "St. Kuriakose Elias Chavara, Priest",
    subtitle: "Co-founder of CMI & CMC (Syro-Malabar Saint)",
    rank: "feast",
    color: "white",
    kidSummary:
      "St. Kuriakose Elias Chavara built schools beside every church in Kerala and loved Jesus deeply in the Holy Qurbana!",
  },
  {
    month: 1,
    day: 6,
    title: "Denha — The Epiphany of Our Lord",
    subtitle: "Manifestation of the Holy Trinity (Pindikuthi Perunnal)",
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
    month: 3,
    day: 19,
    title: "St. Joseph, Spouse of the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_st_joseph",
  },
  {
    month: 3,
    day: 25,
    title: "Annunciation to the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_annunciation",
  },
  {
    month: 6,
    day: 8,
    title: "St. Mariam Thresia Chiramel, Virgin",
    subtitle: "Apostle of the Family (Syro-Malabar Saint)",
    rank: "feast",
    color: "white",
  },
  {
    month: 6,
    day: 29,
    title: "Sts. Peter and Paul, Apostles",
    rank: "solemnity",
    color: "red",
    isHolyDay: true,
    holyDayNote: "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).",
    lectionaryKey: "solemnity_peter_paul",
  },
  {
    month: 7,
    day: 3,
    title: "Dukhrana of St. Thomas the Apostle",
    subtitle: "Father of Faith of the St. Thomas Christians",
    rank: "solemnity",
    color: "red",
    isHolyDay: true,
    holyDayNote: "Major Patronal Solemnity of the Syro-Malabar Church (Synod Particular Law).",
    kidSummary:
      "Dukhrana celebrates St. Thomas the Apostle, who said 'My Lord and my God!' and brought the Gospel of Jesus to India!",
  },
  {
    month: 7,
    day: 28,
    title: "St. Alphonsa of the Immaculate Conception, Virgin",
    subtitle: "First Canonized Saint of India (Syro-Malabar)",
    rank: "feast",
    color: "white",
    kidSummary:
      "St. Alphonsa offered every small sacrifice with joy and love for Jesus in Bharananganam, India.",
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
    title: "Assumption of the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    isHolyDay: true,
    holyDayNote: "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).",
    lectionaryKey: "solemnity_assumption",
  },
  {
    month: 8,
    day: 29,
    title: "St. Euphrasia Eluvathingal (Praying Mother), Virgin",
    subtitle: "Syro-Malabar Carmelite Mystic",
    rank: "feast",
    color: "white",
  },
  {
    month: 9,
    day: 8,
    title: "Nativity of the Blessed Virgin Mary (Ettu Nombu Feast)",
    rank: "feast",
    color: "white",
  },
  {
    month: 9,
    day: 14,
    title: "Exaltation of the Holy Cross (Sleeba)",
    rank: "solemnity",
    color: "red",
    lectionaryKey: "feast_exaltation_cross",
  },
  {
    month: 11,
    day: 1,
    title: "All Saints",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_all_saints",
  },
  {
    month: 12,
    day: 8,
    title: "Immaculate Conception of the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_immaculate_conception",
  },
  {
    month: 12,
    day: 18,
    title: "Miracle of the Bleeding Cross of St. Thomas at Mylapore",
    rank: "feast",
    color: "red",
  },
  {
    month: 12,
    day: 25,
    title: "Yalda — The Nativity of Our Lord Jesus Christ",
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
 * Computes the complete Syro-Malabar Catholic (9-Season East Syriac Hudra) LiturgicalDayInfo:
 * 1. Annunciation (Subara)
 * 2. Nativity (Yalda)
 * 3. Epiphany (Denha)
 * 4. Great Fast (Sawma Rabba)
 * 5. Resurrection (Qyamta)
 * 6. Apostles (Slihe)
 * 7. Summer (Qaita)
 * 8. Elijah–Cross–Moses
 * 9. Dedication of the Church (Qudash Edta)
 */
export function computeSyroMalabarDay(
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
  const pethurthaSunday = addCalendarDays(easter, -49); // Entrance into Great Fast
  const cleanMonday = addCalendarDays(easter, -48); // First Day of Sawma Rabba
  const ninevehStart = addCalendarDays(cleanMonday, -21); // Mon 3 weeks before Great Fast
  const ascension = addCalendarDays(easter, 39);
  const pentecost = addCalendarDays(easter, 49);
  const summerStart = addCalendarDays(pentecost, 49); // After 7 weeks of Apostles (Slihe)
  const elijahStart = addCalendarDays(summerStart, 49); // After 7 weeks of Summer (Qaita)
  const subaraStart = computeFirstSundayOfAdvent(year); // 4 Sundays before Christmas
  const qudashEdtaStart = addCalendarDays(subaraStart, -28); // 4 Sundays of Dedication before Subara
  const christmas = makeLocalNoonDate(year, 12, 25);
  const epiphany = makeLocalNoonDate(year, 1, 6);
  const presentationFeb2 = makeLocalNoonDate(year, 2, 2);

  const sundayCycle = getSundayCycle(date);
  const weekdayCycle = getWeekdayCycle(date);
  const isEastertide = diffEaster >= 0 && diffEaster <= 49;

  let seasonId = "apostles";
  let seasonName = "Season of the Apostles (Slihe)";
  let title = "";
  let subtitle: string | undefined;
  let rank: LiturgicalRank = isSunday ? "sunday" : "feria";
  let color: LiturgicalColor = "green";
  let lectionaryKey = `weekday_ordinary_${dow || 1}`;
  let isHolyDayOfObligation = false;
  let holyDayNote: string | undefined;
  let kidSummary: string | undefined;
  let isSyroMalabarLent = false;
  let isSyroMalabarCleanMonday = false;
  let isGoodFriday = false;
  let isSyroMalabarTraditionalFast: "nativity" | "dormition" | "nineveh" | "none" =
    "none";
  const secondaryCelebrations: string[] = [];

  // Traditional fasting seasons
  if (month === 12 && day >= 1 && day <= 24) {
    isSyroMalabarTraditionalFast = "nativity";
  } else if (month === 8 && day >= 1 && day <= 14) {
    isSyroMalabarTraditionalFast = "dormition";
  } else if (
    diffCalendarDays(date, ninevehStart) >= 0 &&
    diffCalendarDays(date, ninevehStart) <= 2
  ) {
    isSyroMalabarTraditionalFast = "nineveh";
  }

  // 9 Hudra Seasons
  if (diffCalendarDays(date, christmas) >= 0) {
    seasonId = "nativity";
    seasonName = "Season of Nativity (Yalda)";
    color = "white";
    rank = isSunday ? "sunday" : "feria";
    title = isSunday
      ? "Sunday after Nativity (Yalda)"
      : `${WEEKDAY_NAMES[dow]} of the Season of Nativity`;
    lectionaryKey = isSunday
      ? "feast_holy_family"
      : `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, subaraStart) >= 0) {
    seasonId = "subara";
    seasonName = "Season of Annunciation (Subara)";
    color = "violet";
    const week = Math.floor(diffCalendarDays(date, subaraStart) / 7) + 1;
    if (isSunday) {
      rank = "sunday";
      title = `${formatOrdinal(week)} Sunday of Annunciation (Subara)`;
      lectionaryKey = `advent_${Math.min(4, week)}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Subara`;
      lectionaryKey = `weekday_advent_${dow}`;
    }
  } else if (diffCalendarDays(date, qudashEdtaStart) >= 0) {
    seasonId = "dedication";
    seasonName = "Season of the Dedication of the Church (Qudash Edta)";
    color = "white";
    const week = Math.floor(diffCalendarDays(date, qudashEdtaStart) / 7) + 1;
    if (isSunday) {
      rank = "sunday";
      title = `${formatOrdinal(week)} Sunday of the Dedication of the Church`;
      lectionaryKey =
        week === 1
          ? "feast_lateran_basilica"
          : `ordinary_${Math.min(33, 30 + week)}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Qudash Edta`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  } else if (diffCalendarDays(date, epiphany) < 0) {
    seasonId = "nativity";
    seasonName = "Season of Nativity (Yalda)";
    color = "white";
    rank = isSunday ? "sunday" : "feria";
    title = isSunday
      ? "2nd Sunday after Nativity"
      : `${WEEKDAY_NAMES[dow]} of the Season of Nativity`;
    lectionaryKey = isSunday
      ? "feast_holy_family"
      : `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, pethurthaSunday) < 0) {
    seasonId = "denha";
    seasonName = "Season of Epiphany (Denha)";
    color = "white";
    const week = Math.floor(diffCalendarDays(date, epiphany) / 7) + 1;
    if (isSyroMalabarTraditionalFast === "nineveh") {
      title = `${WEEKDAY_NAMES[dow]} of the Three-Day Fast of Nineveh (Moonnu Nombu)`;
      rank = "feria";
      color = "violet";
      lectionaryKey = `weekday_lent_${dow}`;
    } else if (isSunday) {
      rank = "sunday";
      title = `${formatOrdinal(week)} Sunday of Denha (Epiphany)`;
      lectionaryKey = `ordinary_${Math.min(7, Math.max(2, week + 1))}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Denha`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  } else if (diffEaster < 0) {
    seasonId = "great_fast";
    seasonName = "Season of the Great Fast (Sawma Rabba)";
    color = "violet";
    isSyroMalabarLent = diffCalendarDays(date, cleanMonday) >= 0;

    if (diffCalendarDays(date, pethurthaSunday) === 0) {
      title = "Pethurtha Sunday (Entrance into the Great Fast)";
      rank = "sunday";
      lectionaryKey = `lent_1_${sundayCycle}`;
    } else if (diffCalendarDays(date, cleanMonday) === 0) {
      isSyroMalabarCleanMonday = true;
      title = "Clean Monday (Beginning of Sawma Rabba)";
      subtitle = "50-Day Great Fast Begins (Vibuthi / Ash Monday)";
      rank = "feria";
      lectionaryKey = "lent_ash_wednesday";
    } else if (diffEaster === -7) {
      title = "Hosanna Sunday (Palm Sunday)";
      rank = "sunday";
      color = "red";
      lectionaryKey = `palm_sunday_${sundayCycle}`;
    } else if (diffEaster === -3) {
      title = "Pesaha Thursday (Holy Thursday)";
      subtitle = "Institution of the Holy Qurbana & Pesaha Appam";
      rank = "solemnity";
      color = "white";
      lectionaryKey = "holy_thursday";
    } else if (diffEaster === -2) {
      isGoodFriday = true;
      title = "Great Friday of the Passion (Hasha)";
      rank = "solemnity";
      color = "red";
      lectionaryKey = "good_friday";
    } else if (diffEaster === -1) {
      title = "Great Saturday of the Light";
      rank = "solemnity";
      color = "white";
      lectionaryKey = "easter_vigil";
    } else {
      const lentWeek = Math.floor(diffCalendarDays(date, cleanMonday) / 7) + 1;
      if (isSunday) {
        rank = "sunday";
        title = `${formatOrdinal(lentWeek + 1)} Sunday of the Great Fast`;
        lectionaryKey = `lent_${Math.min(5, Math.max(1, lentWeek))}_${sundayCycle}`;
      } else {
        rank = "feria";
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(lentWeek)} Week of Sawma Rabba`;
        lectionaryKey = `weekday_lent_${dow || 1}`;
      }
    }
  } else if (diffEaster >= 0 && diffEaster < 49) {
    seasonId = "resurrection";
    seasonName = "Season of the Resurrection (Qyamta)";
    color = "white";

    if (diffEaster === 0) {
      title = "Qyamta — Easter Sunday of the Resurrection";
      rank = "solemnity";
      lectionaryKey = "easter_sunday";
    } else if (diffEaster === 7) {
      title = "New Sunday (Puthu Njayar / St. Thomas Sunday)";
      rank = "sunday";
      lectionaryKey = `easter_2_${sundayCycle}`;
    } else if (diffCalendarDays(date, ascension) === 0) {
      title = "Sulaka — The Ascension of Our Lord";
      rank = "solemnity";
      isHolyDayOfObligation = true;
      holyDayNote =
        "Universal Eastern Catholic Holy Day of Obligation (CCEO Can. 880 §3).";
      lectionaryKey = `solemnity_ascension_${sundayCycle}`;
    } else {
      const week = Math.floor(diffEaster / 7) + 1;
      if (isSunday) {
        rank = "sunday";
        title = `${formatOrdinal(week)} Sunday of the Resurrection (Qyamta)`;
        lectionaryKey = `easter_${week}_${sundayCycle}`;
      } else {
        rank = "feria";
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Qyamta`;
        lectionaryKey = `weekday_easter_${dow}`;
      }
    }
  } else if (diffCalendarDays(date, summerStart) < 0) {
    seasonId = "apostles";
    seasonName = "Season of the Apostles (Slihe)";
    color = diffEaster === 49 ? "red" : "green";
    if (diffCalendarDays(date, pentecost) === 0) {
      title = "Pentecost Sunday (Descent of the Holy Spirit)";
      rank = "solemnity";
      lectionaryKey = "solemnity_pentecost";
    } else {
      const week = Math.floor((diffEaster - 49) / 7) + 1;
      if (isSunday) {
        rank = "sunday";
        title = `${formatOrdinal(week)} Sunday of the Apostles (Slihe)`;
        lectionaryKey = `ordinary_${Math.min(16, Math.max(9, week + 8))}_${sundayCycle}`;
      } else {
        rank = "feria";
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Slihe`;
        lectionaryKey = `weekday_ordinary_${dow}`;
      }
    }
  } else if (diffCalendarDays(date, elijahStart) < 0) {
    seasonId = "summer";
    seasonName = "Season of Summer (Qaita)";
    color = "green";
    const week = Math.floor(diffCalendarDays(date, summerStart) / 7) + 1;
    if (isSunday) {
      rank = "sunday";
      title = `${formatOrdinal(week)} Sunday of Summer (Qaita)`;
      lectionaryKey = `ordinary_${Math.min(23, Math.max(16, week + 15))}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Qaita`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  } else {
    seasonId = "elijah_cross_moses";
    seasonName = "Season of Elijah–Cross–Moses";
    color = "red";
    const week = Math.floor(diffCalendarDays(date, elijahStart) / 7) + 1;
    if (isSunday) {
      rank = "sunday";
      title = `${formatOrdinal(week)} Sunday of Elijah–Cross–Moses`;
      lectionaryKey = `ordinary_${Math.min(30, Math.max(23, week + 22))}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Elijah–Cross–Moses`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  }

  // Apply Syro-Malabar Fixed Feasts
  const fixed = SYRO_MALABAR_FEASTS.find(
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
    riteId: "syro_malabar",
    calendarConfig: config,
    seasonId,
    isSolemnityOrGreatFeast: rank === "solemnity" && !isGoodFriday,
    isGoodFriday,
    isSyroMalabarLent,
    isSyroMalabarCleanMonday,
    isSyroMalabarTraditionalFast,
  });

  return {
    dateKey,
    riteId: "syro_malabar",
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
      subaraStart,
      presentationFeb2,
    ),
    isEastertide,
    kidSummary,
  };
}
