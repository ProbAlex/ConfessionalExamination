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
import { evaluateLatinHolyDay } from "@/liturgy/calendars/romanOrdinary";
import { resolveFastingRule } from "@/liturgy/fasting";
import { getSundayCycle, getWeekdayCycle } from "@/liturgy/lectionary/cycles";
import type {
  LiturgicalColor,
  LiturgicalDayInfo,
  LiturgicalRank,
} from "@/liturgy/types";
import type { LiturgicalCalendarConfig } from "@/types";

interface Fixed1962Feast {
  month: number;
  day: number;
  title: string;
  subtitle?: string;
  rank: "class_1" | "class_2" | "class_3";
  color: LiturgicalColor;
  lectionaryKey?: string;
  isTraditionalVigil?: boolean;
  kidSummary?: string;
}

const RANK_LABELS_1962: Record<LiturgicalRank, string> = {
  class_1: "1st Class Feast",
  class_2: "2nd Class Feast",
  class_3: "3rd Class Feast",
  class_4: "4th Class Feria",
  solemnity: "1st Class Feast",
  sunday: "Sunday",
  feast: "2nd Class Feast",
  commemoration: "Commemoration",
  memorial: "3rd Class Feast",
  optional_memorial: "Commemoration",
  feria: "4th Class Feria",
  great_feast: "1st Class Feast",
  polyeleos: "2nd Class Feast",
  simple: "Commemoration",
};

const FIXED_1962_SANCTORAL: Fixed1962Feast[] = [
  {
    month: 1,
    day: 1,
    title: "Octave Day of the Nativity (Circumcision of the Lord)",
    subtitle: "In Octava Nativitatis Domini",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_mary_mother_of_god",
  },
  {
    month: 1,
    day: 6,
    title: "The Epiphany of Our Lord",
    subtitle: "In Epiphania Domini",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_epiphany",
  },
  {
    month: 1,
    day: 13,
    title: "Commemoration of the Baptism of Our Lord",
    rank: "class_2",
    color: "white",
    lectionaryKey: "feast_baptism_of_lord",
  },
  {
    month: 1,
    day: 25,
    title: "Conversion of St. Paul the Apostle",
    rank: "class_3",
    color: "white",
  },
  {
    month: 2,
    day: 2,
    title: "Purification of the Blessed Virgin Mary (Candlemas)",
    subtitle: "In Purificatione B.M.V.",
    rank: "class_2",
    color: "white",
    lectionaryKey: "feast_presentation",
  },
  {
    month: 2,
    day: 11,
    title: "Apparition of the Blessed Virgin Mary at Lourdes",
    rank: "class_3",
    color: "white",
  },
  {
    month: 2,
    day: 22,
    title: "The Chair of St. Peter the Apostle",
    rank: "class_2",
    color: "white",
  },
  {
    month: 2,
    day: 24,
    title: "St. Matthias, Apostle",
    rank: "class_2",
    color: "red",
  },
  {
    month: 3,
    day: 7,
    title: "St. Thomas Aquinas, Confessor and Doctor",
    rank: "class_3",
    color: "white",
  },
  {
    month: 3,
    day: 17,
    title: "St. Patrick, Bishop and Confessor",
    rank: "class_3",
    color: "white",
  },
  {
    month: 3,
    day: 19,
    title: "St. Joseph, Spouse of the Blessed Virgin Mary",
    subtitle: "Confessor & Patron of the Universal Church",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_st_joseph",
  },
  {
    month: 3,
    day: 25,
    title: "The Annunciation of the Blessed Virgin Mary",
    subtitle: "In Annuntiatione B.M.V.",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_annunciation",
  },
  {
    month: 4,
    day: 25,
    title: "St. Mark, Evangelist (Greater Litanies)",
    subtitle: "Greater Rogation Procession",
    rank: "class_2",
    color: "red",
  },
  {
    month: 5,
    day: 1,
    title: "St. Joseph the Workman, Spouse of the B.V.M.",
    rank: "class_1",
    color: "white",
  },
  {
    month: 5,
    day: 11,
    title: "Sts. Philip and James, Apostles",
    rank: "class_2",
    color: "red",
  },
  {
    month: 5,
    day: 31,
    title: "Queenship of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 6,
    day: 23,
    title: "Vigil of the Nativity of St. John the Baptist",
    rank: "class_2",
    color: "violet",
    isTraditionalVigil: true,
  },
  {
    month: 6,
    day: 24,
    title: "Nativity of St. John the Baptist",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_john_baptist",
  },
  {
    month: 6,
    day: 28,
    title: "Vigil of Sts. Peter and Paul, Apostles",
    rank: "class_2",
    color: "violet",
    isTraditionalVigil: true,
  },
  {
    month: 6,
    day: 29,
    title: "Sts. Peter and Paul, Apostles",
    rank: "class_1",
    color: "red",
    lectionaryKey: "solemnity_peter_paul",
  },
  {
    month: 7,
    day: 1,
    title: "The Most Precious Blood of Our Lord Jesus Christ",
    subtitle: "Pretiosissimi Sanguinis D.N.J.C.",
    rank: "class_1",
    color: "red",
  },
  {
    month: 7,
    day: 2,
    title: "Visitation of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 7,
    day: 25,
    title: "St. James the Greater, Apostle",
    rank: "class_2",
    color: "red",
  },
  {
    month: 7,
    day: 26,
    title: "St. Anne, Mother of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 8,
    day: 6,
    title: "The Transfiguration of Our Lord Jesus Christ",
    rank: "class_2",
    color: "white",
    lectionaryKey: "feast_transfiguration",
  },
  {
    month: 8,
    day: 9,
    title: "Vigil of St. Lawrence, Martyr",
    rank: "class_3",
    color: "violet",
    isTraditionalVigil: true,
  },
  {
    month: 8,
    day: 10,
    title: "St. Lawrence, Martyr",
    rank: "class_2",
    color: "red",
  },
  {
    month: 8,
    day: 14,
    title: "Vigil of the Assumption of the Blessed Virgin Mary",
    rank: "class_2",
    color: "violet",
    isTraditionalVigil: true,
  },
  {
    month: 8,
    day: 15,
    title: "The Assumption of the Blessed Virgin Mary",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_assumption",
  },
  {
    month: 8,
    day: 16,
    title: "St. Joachim, Father of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 8,
    day: 22,
    title: "The Immaculate Heart of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 8,
    day: 24,
    title: "St. Bartholomew, Apostle",
    rank: "class_2",
    color: "red",
  },
  {
    month: 9,
    day: 8,
    title: "Nativity of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 9,
    day: 14,
    title: "Exaltation of the Holy Cross",
    rank: "class_2",
    color: "red",
    lectionaryKey: "feast_exaltation_cross",
  },
  {
    month: 9,
    day: 15,
    title: "Seven Sorrows of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 9,
    day: 21,
    title: "St. Matthew, Apostle and Evangelist",
    rank: "class_2",
    color: "red",
  },
  {
    month: 9,
    day: 29,
    title: "Dedication of St. Michael the Archangel (Michaelmas)",
    rank: "class_1",
    color: "white",
  },
  {
    month: 10,
    day: 2,
    title: "The Holy Guardian Angels",
    rank: "class_3",
    color: "white",
  },
  {
    month: 10,
    day: 4,
    title: "St. Francis of Assisi, Confessor",
    rank: "class_3",
    color: "white",
  },
  {
    month: 10,
    day: 7,
    title: "Our Lady of the Most Holy Rosary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 10,
    day: 11,
    title: "The Maternity of the Blessed Virgin Mary",
    rank: "class_2",
    color: "white",
  },
  {
    month: 10,
    day: 18,
    title: "St. Luke, Evangelist",
    rank: "class_2",
    color: "red",
  },
  {
    month: 10,
    day: 28,
    title: "Sts. Simon and Jude, Apostles",
    rank: "class_2",
    color: "red",
  },
  {
    month: 11,
    day: 1,
    title: "Feast of All Saints",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_all_saints",
  },
  {
    month: 11,
    day: 2,
    title: "Commemoration of All the Faithful Departed (All Souls)",
    rank: "class_1",
    color: "black",
    lectionaryKey: "commemoration_all_souls",
  },
  {
    month: 11,
    day: 9,
    title: "Dedication of the Archbasilica of Our Most Holy Savior",
    rank: "class_2",
    color: "white",
    lectionaryKey: "feast_lateran_basilica",
  },
  {
    month: 11,
    day: 30,
    title: "St. Andrew, Apostle",
    rank: "class_2",
    color: "red",
  },
  {
    month: 12,
    day: 8,
    title: "The Immaculate Conception of the Blessed Virgin Mary",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_immaculate_conception",
  },
  {
    month: 12,
    day: 21,
    title: "St. Thomas, Apostle",
    rank: "class_2",
    color: "red",
  },
  {
    month: 12,
    day: 24,
    title: "Vigil of the Nativity of Our Lord (Christmas Eve)",
    rank: "class_1",
    color: "violet",
    isTraditionalVigil: true,
  },
  {
    month: 12,
    day: 25,
    title: "The Nativity of Our Lord Jesus Christ",
    rank: "class_1",
    color: "white",
    lectionaryKey: "solemnity_christmas",
  },
  {
    month: 12,
    day: 26,
    title: "St. Stephen, Protomartyr",
    rank: "class_2",
    color: "red",
  },
  {
    month: 12,
    day: 27,
    title: "St. John, Apostle and Evangelist",
    rank: "class_2",
    color: "white",
  },
  {
    month: 12,
    day: 28,
    title: "The Holy Innocents, Martyrs",
    rank: "class_2",
    color: "red",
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

/**
 * Computes the 4 seasonal Ember Day sets (Wed, Fri, Sat) for a given year under the 1962 Missal.
 */
function getEmberDayLabel(
  date: Date,
  easter: Date,
  advent1: Date,
): string | null {
  const diffEaster = diffCalendarDays(date, easter);
  // 1. Lenten Ember Days: Wed, Fri, Sat after 1st Sunday of Lent (Easter - 42)
  if (diffEaster === -39) return "Ember Wednesday in Lent";
  if (diffEaster === -37) return "Ember Friday in Lent";
  if (diffEaster === -36) return "Ember Saturday in Lent";

  // 2. Whitsun (Pentecost) Ember Days: Wed, Fri, Sat within Pentecost Octave (Easter + 49)
  if (diffEaster === 52) return "Ember Wednesday in Whitsun Week";
  if (diffEaster === 54) return "Ember Friday in Whitsun Week";
  if (diffEaster === 55) return "Ember Saturday in Whitsun Week";

  // 3. September (Michaelmas) Ember Days: Wed, Fri, Sat after the 3rd Sunday of September
  const sept1 = makeLocalNoonDate(date.getFullYear(), 9, 1);
  const sept1Dow = getDayOfWeek(sept1);
  const daysToFirstSunSept = (7 - sept1Dow) % 7;
  const thirdSunSept = addCalendarDays(sept1, daysToFirstSunSept + 14);
  const diffSept = diffCalendarDays(date, thirdSunSept);
  if (diffSept === 3) return "Ember Wednesday of September";
  if (diffSept === 5) return "Ember Friday of September";
  if (diffSept === 6) return "Ember Saturday of September";

  // 4. Advent Ember Days: Wed, Fri, Sat after 3rd Sunday of Advent (Gaudete)
  const gaudete = addCalendarDays(advent1, 14);
  const diffGaudete = diffCalendarDays(date, gaudete);
  if (diffGaudete === 3) return "Ember Wednesday of Advent";
  if (diffGaudete === 5) return "Ember Friday of Advent";
  if (diffGaudete === 6) return "Ember Saturday of Advent";

  return null;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Last Sunday of October = Feast of Christ the King (1962 calendar).
 */
function compute1962ChristTheKing(year: number): Date {
  for (let d = 31; d >= 25; d--) {
    const candidate = makeLocalNoonDate(year, 10, d);
    if (getDayOfWeek(candidate) === 0) {
      return candidate;
    }
  }
  return makeLocalNoonDate(year, 10, 31);
}

/**
 * Resolves transferred Class I feasts St. Joseph (Mar 19) and Annunciation (Mar 25)
 * per the 1960 Code of Rubrics #91:
 * - Impeded by Holy Week or the Easter Octave -> Monday after Low Sunday (Easter + 8).
 * - Impeded by a Class I Sunday of Lent/Passiontide -> Monday immediately following (Mar 20 / Mar 26).
 */
function computeTransferred1962Class1Feasts(year: number, easter: Date) {
  const palmSunday = addCalendarDays(easter, -7);
  const lowSunday = addCalendarDays(easter, 7);

  let annunciation = makeLocalNoonDate(year, 3, 25);
  if (
    diffCalendarDays(annunciation, palmSunday) >= 0 &&
    diffCalendarDays(annunciation, lowSunday) <= 0
  ) {
    annunciation = addCalendarDays(lowSunday, 1);
  } else if (getDayOfWeek(annunciation) === 0) {
    annunciation = addCalendarDays(annunciation, 1);
  }

  let stJoseph = makeLocalNoonDate(year, 3, 19);
  if (
    diffCalendarDays(stJoseph, palmSunday) >= 0 &&
    diffCalendarDays(stJoseph, lowSunday) <= 0
  ) {
    stJoseph = addCalendarDays(lowSunday, 1);
  } else if (getDayOfWeek(stJoseph) === 0) {
    const nextDay = addCalendarDays(stJoseph, 1);
    if (
      diffCalendarDays(nextDay, palmSunday) >= 0 &&
      diffCalendarDays(nextDay, lowSunday) <= 0
    ) {
      stJoseph = addCalendarDays(lowSunday, 1);
    } else {
      stJoseph = nextDay;
    }
  }

  // If both transfer to the Monday after Low Sunday, Annunciation (Feast of the Lord) takes Monday
  // and St. Joseph is observed on Tuesday.
  if (diffCalendarDays(stJoseph, annunciation) === 0) {
    stJoseph = addCalendarDays(annunciation, 1);
  }

  return { stJoseph, annunciation };
}

/**
 * Computes the complete Traditional Roman (1962 Missale Romanum) LiturgicalDayInfo.
 * Note: Binding obligations (Holy Days & fasting) strictly follow current CIC 1983 canon law.
 */
export function computeRoman1962Day(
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
  const septuagesima = addCalendarDays(easter, -63);
  const sexagesima = addCalendarDays(easter, -56);
  const quinquagesima = addCalendarDays(easter, -49);
  const ashWednesday = addCalendarDays(easter, -46);
  const passionSunday = addCalendarDays(easter, -14);
  const palmSunday = addCalendarDays(easter, -7);
  const ascensionThu = addCalendarDays(easter, 39);
  const pentecost = addCalendarDays(easter, 49);
  const trinitySunday = addCalendarDays(easter, 56);
  const corpusChristi = addCalendarDays(easter, 60);
  const sacredHeart = addCalendarDays(easter, 68);
  const epiphany = makeLocalNoonDate(year, 1, 6);
  const advent1 = computeFirstSundayOfAdvent(year);
  const christmas = makeLocalNoonDate(year, 12, 25);
  const presentationFeb2 = makeLocalNoonDate(year, 2, 2);
  const christTheKing1962 = compute1962ChristTheKing(year);

  const sundayCycle = getSundayCycle(date);
  const weekdayCycle = getWeekdayCycle(date);
  const { stJoseph, annunciation } = computeTransferred1962Class1Feasts(
    year,
    easter,
  );
  const marianAntiphonId = getMarianAntiphonForDate(
    date,
    easter,
    advent1,
    presentationFeb2,
    55, // 1962 Regina Caeli continues through Saturday in the Octave of Pentecost
  );

  const diffEaster = diffCalendarDays(date, easter);
  const isEastertide = diffEaster >= 0 && diffEaster <= 55; // Through Pentecost Octave in 1962
  const isPassiontide = diffEaster >= -14 && diffEaster <= -1;

  const emberLabel = getEmberDayLabel(date, easter, advent1);
  const isRogationDay =
    diffEaster === 36 || diffEaster === 37 || diffEaster === 38;
  const isAscensionVigil = diffEaster === 38;
  const isPentecostVigil = diffEaster === 48;

  let seasonId = "after_pentecost";
  let seasonName = "Time after Pentecost";
  let title = "";
  let subtitle: string | undefined;
  let rank: LiturgicalRank = isSunday ? "class_2" : "class_4";
  let color: LiturgicalColor = "green";
  let lectionaryKey = `weekday_ordinary_${dow || 1}`;
  let isAshWednesday = false;
  let isGoodFriday = false;
  let isTraditionalVigil = isAscensionVigil || isPentecostVigil;
  let feastCode: Parameters<typeof evaluateLatinHolyDay>[0]["feastCode"] =
    "none";
  const secondaryCelebrations: string[] = [];

  if (diffCalendarDays(date, christmas) >= 0) {
    seasonId = "christmas";
    seasonName = "Christmastide";
    color = "white";
    rank = "class_2";
    const octDay = diffCalendarDays(date, christmas) + 1;
    title = `${formatOrdinal(octDay)} Day within the Octave of Christmas`;
    lectionaryKey = `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, advent1) >= 0) {
    seasonId = "advent";
    seasonName = "Advent";
    color = "violet";
    const week = Math.floor(diffCalendarDays(date, advent1) / 7) + 1;
    if (isSunday) {
      rank = "class_1";
      color = week === 3 ? "rose" : "violet";
      title =
        week === 3
          ? "3rd Sunday of Advent (Gaudete Sunday)"
          : `${formatOrdinal(week)} Sunday of Advent`;
      lectionaryKey = `advent_${week}_${sundayCycle}`;
    } else {
      rank = emberLabel ? "class_2" : "class_3";
      title =
        emberLabel ??
        `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(week)} Week of Advent`;
      lectionaryKey = `weekday_advent_${dow}`;
    }
  } else if (diffCalendarDays(date, epiphany) < 0) {
    seasonId = "christmas";
    seasonName = "Christmastide";
    color = "white";
    rank = "class_4";
    title = `${WEEKDAY_NAMES[dow]} in Christmastide`;
    lectionaryKey = `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, septuagesima) < 0) {
    seasonId = "after_epiphany";
    seasonName = "Time after Epiphany";
    color = "green";
    const firstSunAfterEpiph = addCalendarDays(
      epiphany,
      7 - getDayOfWeek(epiphany),
    );
    if (diffCalendarDays(date, firstSunAfterEpiph) === 0) {
      title = "Feast of the Holy Family (1st Sunday after Epiphany)";
      rank = "class_2";
      color = "white";
      lectionaryKey = "feast_holy_family";
    } else if (diffCalendarDays(date, firstSunAfterEpiph) < 0) {
      color = "white";
      rank = "class_4";
      title = `${WEEKDAY_NAMES[dow]} after Epiphany`;
      lectionaryKey = `weekday_christmas_${dow || 1}`;
    } else {
      const sunNum =
        Math.floor(diffCalendarDays(date, firstSunAfterEpiph) / 7) + 1;
      if (isSunday) {
        rank = "class_2";
        title = `${formatOrdinal(sunNum)} Sunday after Epiphany`;
        lectionaryKey = `ordinary_${Math.min(6, Math.max(2, sunNum))}_${sundayCycle}`;
      } else {
        rank = "class_4";
        title = `${WEEKDAY_NAMES[dow]} after the ${formatOrdinal(sunNum)} Sunday after Epiphany`;
        lectionaryKey = `weekday_ordinary_${dow}`;
      }
    }
  } else if (diffCalendarDays(date, ashWednesday) < 0) {
    seasonId = "pre_lent";
    seasonName = "Septuagesimatide (Pre-Lent)";
    color = "violet";
    if (diffCalendarDays(date, septuagesima) === 0) {
      rank = "class_2";
      title = "Septuagesima Sunday";
      subtitle = "Alleluia suppressed; preparation for Lent begins";
      lectionaryKey = `ordinary_5_${sundayCycle}`;
    } else if (diffCalendarDays(date, sexagesima) === 0) {
      rank = "class_2";
      title = "Sexagesima Sunday";
      lectionaryKey = `ordinary_6_${sundayCycle}`;
    } else if (diffCalendarDays(date, quinquagesima) === 0) {
      rank = "class_2";
      title = "Quinquagesima Sunday";
      subtitle = "Sunday before Ash Wednesday";
      lectionaryKey = `ordinary_7_${sundayCycle}`;
    } else {
      rank = "class_4";
      const weekLabel =
        diffCalendarDays(date, quinquagesima) > 0
          ? "Quinquagesima"
          : diffCalendarDays(date, sexagesima) > 0
            ? "Sexagesima"
            : "Septuagesima";
      title = `${WEEKDAY_NAMES[dow]} after ${weekLabel} Sunday`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  } else if (diffEaster < -3) {
    seasonId = isPassiontide ? "passiontide" : "lent";
    seasonName = isPassiontide ? "Passiontide" : "Lent";
    color = "violet";
    const daysAfterAsh = diffCalendarDays(date, ashWednesday);

    if (daysAfterAsh === 0) {
      isAshWednesday = true;
      rank = "class_1";
      title = "Ash Wednesday (Feria IV Cinerum)";
      lectionaryKey = "lent_ash_wednesday";
    } else if (diffCalendarDays(date, passionSunday) === 0) {
      rank = "class_1";
      title = "Passion Sunday (1st Sunday of Passiontide)";
      subtitle = "Crosses and statues veiled; Judica me omitted";
      lectionaryKey = `lent_5_${sundayCycle}`;
    } else if (diffCalendarDays(date, palmSunday) === 0) {
      rank = "class_1";
      title = "2nd Sunday in Passiontide (Palm Sunday)";
      subtitle = "Blessing of Palms & Beginning of Holy Week";
      lectionaryKey = `palm_sunday_${sundayCycle}`;
    } else if (diffEaster > -7 && diffEaster < -3) {
      rank = "class_1";
      title = `${WEEKDAY_NAMES[dow]} in Holy Week`;
      lectionaryKey = `weekday_holy_week_${diffEaster + 7}`;
    } else if (daysAfterAsh < 4) {
      rank = "class_3";
      title = `${WEEKDAY_NAMES[dow]} after Ash Wednesday`;
      lectionaryKey = `weekday_lent_${dow}`;
    } else {
      const lentWeek = Math.floor((daysAfterAsh - 4) / 7) + 1;
      if (isSunday) {
        rank = "class_1";
        color = lentWeek === 4 ? "rose" : "violet";
        title =
          lentWeek === 4
            ? "4th Sunday of Lent (Laetare Sunday)"
            : `${formatOrdinal(lentWeek)} Sunday of Lent`;
        lectionaryKey = `lent_${lentWeek}_${sundayCycle}`;
      } else {
        rank = emberLabel ? "class_2" : "class_3";
        title =
          emberLabel ??
          `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(lentWeek)} Week of Lent`;
        lectionaryKey = `weekday_lent_${dow}`;
      }
    }
  } else if (diffEaster >= -3 && diffEaster <= -1) {
    seasonId = "triduum";
    seasonName = "Sacred Triduum (Passiontide)";
    rank = "class_1";
    if (diffEaster === -3) {
      title = "Maundy Thursday (Feria V in Cena Domini)";
      color = "white";
      lectionaryKey = "holy_thursday";
    } else if (diffEaster === -2) {
      isGoodFriday = true;
      title = "Good Friday (Feria VI in Parasceve)";
      subtitle = "Solemn Afternoon Liturgy of the Passion (Feria VI in Parasceve)";
      color = "black";
      lectionaryKey = "good_friday";
    } else {
      title = "Holy Saturday (Sabbato Sancto — Easter Vigil)";
      color = "violet";
      lectionaryKey = "easter_vigil";
    }
  } else if (diffEaster >= 0 && diffEaster <= 55) {
    seasonId = "easter";
    seasonName = diffEaster >= 49 ? "Octave of Pentecost" : "Paschaltide";
    color = diffEaster >= 49 ? "red" : "white";
    if (diffEaster === 0) {
      rank = "class_1";
      title = "Easter Sunday (Dominica Resurrectionis)";
      lectionaryKey = "easter_sunday";
    } else if (diffEaster >= 1 && diffEaster <= 6) {
      rank = "class_1";
      title = `${WEEKDAY_NAMES[dow]} within the Octave of Easter`;
      lectionaryKey = `weekday_easter_octave_${diffEaster}`;
    } else if (diffEaster === 7) {
      rank = "class_1";
      title = "Low Sunday (Dominica in Albis)";
      subtitle = "Octave Day of Easter";
      lectionaryKey = `easter_2_${sundayCycle}`;
    } else if (diffEaster === 39) {
      rank = "class_1";
      title = "Ascension of Our Lord Jesus Christ";
      feastCode = "ascension";
      lectionaryKey = `solemnity_ascension_${sundayCycle}`;
    } else if (diffEaster === 48) {
      rank = "class_1";
      color = "red";
      title = "Vigil of Pentecost";
      subtitle = "Traditional 1st Class Vigil";
      lectionaryKey = "solemnity_pentecost";
    } else if (diffEaster === 49) {
      rank = "class_1";
      color = "red";
      title = "Pentecost Sunday (Whitsunday)";
      lectionaryKey = "solemnity_pentecost";
    } else if (diffEaster > 49 && diffEaster <= 55) {
      rank = "class_1";
      color = "red";
      title =
        emberLabel ??
        `${WEEKDAY_NAMES[dow]} within the Octave of Pentecost`;
      lectionaryKey = `weekday_easter_${dow}`;
    } else {
      const easterSunNum = Math.floor(diffEaster / 7); // 2nd..5th Sunday after Easter
      if (isSunday) {
        rank = "class_2";
        title =
          diffEaster === 42
            ? "Sunday after the Ascension"
            : `${formatOrdinal(easterSunNum)} Sunday after Easter`;
        lectionaryKey = `easter_${easterSunNum + 1}_${sundayCycle}`;
      } else if (isRogationDay) {
        rank = isAscensionVigil ? "class_2" : "class_3";
        color = "violet";
        title = isAscensionVigil
          ? "Vigil of the Ascension (Rogation Wednesday)"
          : `Rogation ${WEEKDAY_NAMES[dow]} (Lesser Litanies)`;
        lectionaryKey = `weekday_easter_${dow}`;
      } else {
        rank = "class_4";
        title = `${WEEKDAY_NAMES[dow]} after the ${formatOrdinal(easterSunNum)} Sunday after Easter`;
        lectionaryKey = `weekday_easter_${dow}`;
      }
    }
  } else {
    // Time after Pentecost (Trinity Sunday through Saturday before Advent 1)
    seasonId = "after_pentecost";
    seasonName = "Time after Pentecost";
    color = "green";
    const weeksAfterPentecost = Math.floor((diffEaster - 49) / 7);

    if (diffCalendarDays(date, trinitySunday) === 0) {
      rank = "class_1";
      color = "white";
      title = "Trinity Sunday (1st Sunday after Pentecost)";
      lectionaryKey = `solemnity_trinity_${sundayCycle}`;
    } else if (diffCalendarDays(date, corpusChristi) === 0) {
      rank = "class_1";
      color = "white";
      title = "Feast of Corpus Christi";
      feastCode = "corpus_christi";
      lectionaryKey = `solemnity_corpus_christi_${sundayCycle}`;
    } else if (diffCalendarDays(date, sacredHeart) === 0) {
      rank = "class_1";
      color = "white";
      title = "Feast of the Most Sacred Heart of Jesus";
      lectionaryKey = `solemnity_sacred_heart_${sundayCycle}`;
    } else if (diffCalendarDays(date, christTheKing1962) === 0) {
      rank = "class_1";
      color = "white";
      title = "Feast of Our Lord Jesus Christ the King";
      subtitle = "Last Sunday of October (1962 Calendar)";
      lectionaryKey = `solemnity_christ_the_king_${sundayCycle}`;
    } else if (isSunday) {
      rank = "class_2";
      const isLastSunday = diffCalendarDays(advent1, date) === 7;
      title = isLastSunday
        ? `${formatOrdinal(weeksAfterPentecost)} and Last Sunday after Pentecost`
        : `${formatOrdinal(weeksAfterPentecost)} Sunday after Pentecost`;
      const ordMap = Math.min(33, Math.max(9, weeksAfterPentecost + 8));
      lectionaryKey = `ordinary_${ordMap}_${sundayCycle}`;
    } else {
      rank = emberLabel ? "class_2" : "class_4";
      color = emberLabel ? "violet" : "green";
      title =
        emberLabel ??
        `${WEEKDAY_NAMES[dow]} after the ${formatOrdinal(weeksAfterPentecost)} Sunday after Pentecost`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  }

  // Apply fixed 1962 Sanctoral Feasts (in leap years, Feb 24–28 shift +1 day so St. Matthias falls on Feb 25)
  const leapYear = isLeapYear(year);
  const fixed = FIXED_1962_SANCTORAL.find((f) => {
    if (f.month !== month) return false;
    const effectiveDay =
      leapYear && f.month === 2 && f.day >= 24 && f.day <= 28
        ? f.day + 1
        : f.day;
    return effectiveDay === day;
  });
  const isProtectedClass1Temporal =
    isAshWednesday ||
    seasonId === "triduum" ||
    (diffEaster >= -7 && diffEaster <= 7) ||
    diffEaster === 39 ||
    (diffEaster >= 48 && diffEaster <= 56) ||
    diffCalendarDays(date, corpusChristi) === 0 ||
    diffCalendarDays(date, sacredHeart) === 0 ||
    diffCalendarDays(date, christTheKing1962) === 0;

  const stJosephWasMoved = month === 3 && day === 19 && diffCalendarDays(date, stJoseph) !== 0;
  const annunciationWasMoved =
    month === 3 && day === 25 && diffCalendarDays(date, annunciation) !== 0;
  const isTransferredStJoseph =
    diffCalendarDays(date, stJoseph) === 0 && !(month === 3 && day === 19);
  const isTransferredAnnunciation =
    diffCalendarDays(date, annunciation) === 0 && !(month === 3 && day === 25);

  if (isTransferredStJoseph) {
    if (title) {
      secondaryCelebrations.push(title);
    }
    title = "St. Joseph, Spouse of the Blessed Virgin Mary";
    subtitle = "Transferred 1st Class Feast (1960 Code of Rubrics #91)";
    rank = "class_1";
    color = "white";
    lectionaryKey = "solemnity_st_joseph";
    feastCode = "st_joseph";
  } else if (isTransferredAnnunciation) {
    if (title) {
      secondaryCelebrations.push(title);
    }
    title = "The Annunciation of the Blessed Virgin Mary";
    subtitle = "Transferred 1st Class Feast (1960 Code of Rubrics #91)";
    rank = "class_1";
    color = "white";
    lectionaryKey = "solemnity_annunciation";
  } else if (
    fixed &&
    !isProtectedClass1Temporal &&
    !stJosephWasMoved &&
    !annunciationWasMoved
  ) {
    if (fixed.isTraditionalVigil) {
      isTraditionalVigil = true;
    }
    // Protect Class I Sundays of Advent, Lent, and Passiontide (Dec 8 Immaculate Conception takes precedence)
    const isClass1AdventOrLentSunday =
      isSunday &&
      rank === "class_1" &&
      (seasonId === "advent" ||
        seasonId === "lent" ||
        seasonId === "passiontide");
    const isImmaculateConception = month === 12 && day === 8;

    const fixedTakesPrecedence =
      (!isClass1AdventOrLentSunday || isImmaculateConception) &&
      (fixed.rank === "class_1" ||
        (fixed.rank === "class_2" && rank !== "class_1" && !isSunday) ||
        (fixed.rank === "class_3" && rank === "class_4"));

    if (fixedTakesPrecedence) {
      if (title) {
        secondaryCelebrations.push(title);
      }
      title = fixed.title;
      subtitle = fixed.subtitle;
      rank = fixed.rank;
      color = fixed.color;
      if (fixed.lectionaryKey) {
        lectionaryKey = fixed.lectionaryKey;
      }
    } else {
      secondaryCelebrations.push(fixed.title);
    }

    if (month === 1 && day === 1) feastCode = "mary_mother_of_god";
    if (month === 1 && day === 6) feastCode = "epiphany";
    if (month === 3 && day === 17) feastCode = "st_patrick";
    if (month === 3 && day === 19) feastCode = "st_joseph";
    if (month === 6 && day === 29) feastCode = "peter_paul";
    if (month === 8 && day === 15) feastCode = "assumption";
    if (month === 11 && day === 1) feastCode = "all_saints";
    if (month === 12 && day === 8) feastCode = "immaculate_conception";
    if (month === 12 && day === 25) feastCode = "christmas";
  }

  // Holy Days strictly aligned with CIC 1983 + regional Episcopal Conference!
  const holyDayInfo = evaluateLatinHolyDay({
    date,
    region: config.holyDaysRegion,
    feastCode,
  });

  const isTraditionalEmberOrVigil = Boolean(emberLabel) || isTraditionalVigil;
  const fasting = resolveFastingRule({
    date,
    riteId: "roman_1962",
    calendarConfig: config,
    seasonId,
    isSolemnityOrGreatFeast: rank === "class_1" && !isGoodFriday && !isSunday,
    isAshWednesday,
    isGoodFriday,
    isTraditionalEmberOrVigil,
  });

  return {
    dateKey,
    riteId: "roman_1962",
    seasonId,
    seasonName,
    title,
    subtitle,
    rank,
    rankLabel: RANK_LABELS_1962[rank],
    color,
    secondaryCelebrations:
      secondaryCelebrations.length > 0 ? secondaryCelebrations : undefined,
    isSunday,
    isHolyDayOfObligation: holyDayInfo.isHolyDayOfObligation,
    holyDayNote: holyDayInfo.holyDayNote,
    isVoluntaryTraditionalObservance:
      isTraditionalEmberOrVigil && !fasting.isBindingObligation,
    sundayCycle,
    weekdayCycle,
    fasting,
    lectionaryKey,
    marianAntiphonId,
    isEastertide,
    isPassiontide,
  };
}
