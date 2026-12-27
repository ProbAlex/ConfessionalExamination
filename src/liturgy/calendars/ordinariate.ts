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
import { computeRomanOrdinaryDay } from "@/liturgy/calendars/romanOrdinary";
import { resolveFastingRule } from "@/liturgy/fasting";
import type {
  LiturgicalColor,
  LiturgicalDayInfo,
  LiturgicalRank,
} from "@/liturgy/types";
import type { LiturgicalCalendarConfig } from "@/types";

interface OrdinariateProper {
  month: number;
  day: number;
  title: string;
  subtitle?: string;
  rank: LiturgicalRank;
  color: LiturgicalColor;
  kidSummary?: string;
}

/**
 * Proper feasts of the Personal Ordinariates (Our Lady of Walsingham, Chair of St. Peter, Our Lady of the Southern Cross).
 */
const ORDINARIATE_PROPERS: OrdinariateProper[] = [
  {
    month: 5,
    day: 4,
    title: "The English Martyrs",
    subtitle: "Feast of the Personal Ordinariate",
    rank: "feast",
    color: "red",
  },
  {
    month: 5,
    day: 25,
    title: "St. Bede the Venerable",
    subtitle: "Priest and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 5,
    day: 27,
    title: "St. Augustine of Canterbury, Bishop",
    subtitle: "Apostle to the English",
    rank: "feast",
    color: "white",
  },
  {
    month: 6,
    day: 22,
    title: "Sts. John Fisher, Bishop, and Thomas More, Martyrs",
    subtitle: "Feast in the Personal Ordinariates",
    rank: "feast",
    color: "red",
  },
  {
    month: 9,
    day: 24,
    title: "Our Lady of Walsingham",
    subtitle: "Solemnity / Patroness of the Personal Ordinariate",
    rank: "solemnity",
    color: "white",
    kidSummary:
      "We honor Mary under the title Our Lady of Walsingham, asking her to lead us closer to Jesus.",
  },
  {
    month: 10,
    day: 9,
    title: "St. John Henry Newman, Priest",
    subtitle: "Patron of the Personal Ordinariates",
    rank: "feast",
    color: "white",
  },
  {
    month: 10,
    day: 13,
    title: "St. Edward the Confessor",
    subtitle: "King and Confessor",
    rank: "memorial",
    color: "white",
  },
  {
    month: 12,
    day: 29,
    title: "St. Thomas Becket, Bishop and Martyr",
    subtitle: "Archbishop of Canterbury",
    rank: "feast",
    color: "red",
  },
];

const RANK_LABELS: Record<LiturgicalRank, string> = {
  solemnity: "Solemnity",
  sunday: "Sunday",
  feast: "Feast",
  commemoration: "Commemoration",
  memorial: "Obligatory Memorial",
  optional_memorial: "Optional Memorial",
  feria: "Feria",
  class_1: "Solemnity",
  class_2: "Feast",
  class_3: "Memorial",
  class_4: "Feria",
  great_feast: "Solemnity",
  polyeleos: "Feast",
  simple: "Memorial",
};

function getOrdinariateEmberDay(
  date: Date,
  easter: Date,
  advent1: Date,
): string | null {
  const diffEaster = diffCalendarDays(date, easter);
  if (diffEaster === -39) return "Ember Wednesday in Lent";
  if (diffEaster === -37) return "Ember Friday in Lent";
  if (diffEaster === -36) return "Ember Saturday in Lent";

  if (diffEaster === 52) return "Ember Wednesday in Whitsun Week";
  if (diffEaster === 54) return "Ember Friday in Whitsun Week";
  if (diffEaster === 55) return "Ember Saturday in Whitsun Week";

  // September Ember Days: Wed, Fri, Sat after the 3rd Sunday of September (1962 Code of Rubrics)
  const sept1 = makeLocalNoonDate(date.getFullYear(), 9, 1);
  const sept1Dow = getDayOfWeek(sept1);
  const daysToFirstSunSept = (7 - sept1Dow) % 7;
  const thirdSunSept = addCalendarDays(sept1, daysToFirstSunSept + 14);
  const diffSept = diffCalendarDays(date, thirdSunSept);
  if (diffSept === 3) return "Ember Wednesday of September";
  if (diffSept === 5) return "Ember Friday of September";
  if (diffSept === 6) return "Ember Saturday of September";

  const gaudete = addCalendarDays(advent1, 14);
  const diffGaudete = diffCalendarDays(date, gaudete);
  if (diffGaudete === 3) return "Ember Wednesday of Advent";
  if (diffGaudete === 5) return "Ember Friday of Advent";
  if (diffGaudete === 6) return "Ember Saturday of Advent";

  return null;
}

/**
 * Computes the Personal Ordinariate (Divine Worship: The Missal) LiturgicalDayInfo.
 * Preserves the Anglican patrimonial liturgical calendar (Pre-Lent Septuagesima–Quinquagesima,
 * Sundays after Trinity, Ember & Rogation Days, and Ordinariate proper feasts) in full
 * Catholic communion under CIC 1983.
 */
export function computeOrdinariateDay(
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

  // Start from the Roman Ordinary base (preserving CIC 1983 Holy Days, Lectionary Cycles, & Sanctoral)
  const base = computeRomanOrdinaryDay(date, config);
  const easter = computeGregorianEaster(year);
  const septuagesima = addCalendarDays(easter, -63);
  const sexagesima = addCalendarDays(easter, -56);
  const quinquagesima = addCalendarDays(easter, -49);
  const ashWednesday = addCalendarDays(easter, -46);
  const trinitySunday = addCalendarDays(easter, 56);
  const advent1 = computeFirstSundayOfAdvent(year);
  const christTheKing = addCalendarDays(advent1, -7);
  const presentationFeb2 = makeLocalNoonDate(year, 2, 2);

  const diffEaster = diffCalendarDays(date, easter);
  const emberLabel = getOrdinariateEmberDay(date, easter, advent1);
  const isRogationDay =
    diffEaster === 36 || diffEaster === 37 || diffEaster === 38;

  let {
    seasonId,
    seasonName,
    title,
    subtitle,
    rank,
    color,
    lectionaryKey,
    kidSummary,
  } = base;
  const secondaryCelebrations = base.secondaryCelebrations
    ? [...base.secondaryCelebrations]
    : [];

  // 1. Pre-Lent (Septuagesima, Sexagesima, Quinquagesima)
  if (
    diffCalendarDays(date, septuagesima) >= 0 &&
    diffCalendarDays(date, ashWednesday) < 0
  ) {
    seasonId = "pre_lent";
    seasonName = "Pre-Lent (Gesimatide)";
    if (diffCalendarDays(date, septuagesima) === 0) {
      title = "Septuagesima Sunday";
      subtitle = "Third Sunday before Lent (Divine Worship)";
      color = "violet";
    } else if (diffCalendarDays(date, sexagesima) === 0) {
      title = "Sexagesima Sunday";
      subtitle = "Second Sunday before Lent (Divine Worship)";
      color = "violet";
    } else if (diffCalendarDays(date, quinquagesima) === 0) {
      title = "Quinquagesima Sunday";
      subtitle = "Sunday next before Lent (Divine Worship)";
      color = "violet";
    } else if (rank === "feria") {
      color = "violet";
    }
  }

  // 2. Sundays after Trinity (Divine Worship retains Trinitytide numbering!)
  if (
    diffCalendarDays(date, trinitySunday) > 0 &&
    diffCalendarDays(date, christTheKing) < 0 &&
    seasonId === "ordinary_time"
  ) {
    seasonId = "trinitytide";
    seasonName = "Time after Trinity";
    const weeksAfterTrinity = Math.floor(
      diffCalendarDays(date, trinitySunday) / 7,
    );
    if (
      isSunday &&
      (rank === "sunday" || rank === "solemnity") &&
      title.includes("Ordinary Time")
    ) {
      title = `${formatOrdinal(weeksAfterTrinity)} Sunday after Trinity`;
      subtitle = base.title;
    } else if (rank === "feria" && title.includes("Ordinary Time")) {
      const weekdayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      title = `${weekdayNames[dow]} after the ${formatOrdinal(weeksAfterTrinity)} Sunday after Trinity`;
    }
  }

  // 3. Passiontide (5th Sunday of Lent / Passion Sunday through Holy Saturday)
  const isPassiontide = diffEaster >= -14 && diffEaster <= -1;
  if (diffEaster === -14) {
    title = "Passion Sunday (5th Sunday in Lent)";
    subtitle = "Beginning of Passiontide";
  }

  // 4. Ember Days & Rogation Days
  if (emberLabel) {
    secondaryCelebrations.unshift(emberLabel);
    if (rank === "feria") {
      title = emberLabel;
      subtitle = "Patrimonial Ember Day (Voluntary Devotion under CIC 1983)";
      color = "violet";
    }
  } else if (isRogationDay) {
    const rogNames: Record<number, string> = {
      36: "Rogation Monday",
      37: "Rogation Tuesday",
      38: "Rogation Wednesday",
    };
    const rogTitle = rogNames[diffEaster];
    secondaryCelebrations.unshift(rogTitle);
    if (rank === "feria") {
      title = rogTitle;
      subtitle = "Days of Prayer for Creation and the Harvest";
      color = "violet";
    }
  }

  // 5. Ordinariate Proper Feasts
  const proper = ORDINARIATE_PROPERS.find(
    (p) => p.month === month && p.day === day,
  );
  if (proper) {
    const isMajorTemporal =
      seasonId === "triduum" ||
      (diffEaster >= -7 && diffEaster <= 7) ||
      (isSunday &&
        (seasonId === "advent" ||
          seasonId === "lent" ||
          seasonId === "easter"));

    if (
      !isMajorTemporal &&
      (proper.rank === "solemnity" ||
        (proper.rank === "feast" && !isSunday) ||
        !isSunday)
    ) {
      if (title !== proper.title) {
        secondaryCelebrations.push(title);
      }
      title = proper.title;
      subtitle = proper.subtitle;
      rank = proper.rank;
      color = proper.color;
      if (proper.kidSummary) {
        kidSummary = proper.kidSummary;
      }
    } else {
      secondaryCelebrations.push(proper.title);
    }
  }

  const isTraditionalEmberOrVigil = Boolean(emberLabel);
  const fasting = resolveFastingRule({
    date,
    riteId: "ordinariate_dw",
    calendarConfig: config,
    seasonId,
    isSolemnityOrGreatFeast:
      rank === "solemnity" && diffEaster !== -2 && !isSunday,
    isAshWednesday: diffEaster === -46,
    isGoodFriday: diffEaster === -2,
    isTraditionalEmberOrVigil,
  });

  return {
    dateKey,
    riteId: "ordinariate_dw",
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
    isHolyDayOfObligation: base.isHolyDayOfObligation,
    holyDayNote: base.holyDayNote,
    isVoluntaryTraditionalObservance:
      isTraditionalEmberOrVigil && !fasting.isBindingObligation,
    sundayCycle: base.sundayCycle,
    weekdayCycle: base.weekdayCycle,
    fasting,
    lectionaryKey,
    marianAntiphonId: getMarianAntiphonForDate(
      date,
      easter,
      advent1,
      presentationFeb2,
    ),
    isEastertide: base.isEastertide,
    isPassiontide,
    kidSummary,
  };
}
