import {
  addCalendarDays,
  computeFirstSundayOfAdvent,
  computeGregorianEaster,
  computeJulianEasterInGregorian,
  diffCalendarDays,
  formatOrdinal,
  getDayOfWeek,
  getMarianAntiphonForDate,
  gregorianToJulian,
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

interface ByzantineMenaionFeast {
  month: number;
  day: number;
  title: string;
  subtitle?: string;
  rank: "great_feast" | "polyeleos" | "simple";
  color: LiturgicalColor;
  isUniversalCceoHolyDay?: boolean;
  lectionaryKey?: string;
  kidSummary?: string;
}

const BYZANTINE_RANK_LABELS: Record<LiturgicalRank, string> = {
  great_feast: "Great Feast",
  polyeleos: "Polyeleos Feast",
  simple: "Simple Commemoration",
  solemnity: "Feast of Feasts",
  sunday: "Sunday",
  feast: "Major Feast",
  commemoration: "Commemoration",
  memorial: "Commemoration",
  optional_memorial: "Commemoration",
  feria: "Feria",
  class_1: "Great Feast",
  class_2: "Polyeleos Feast",
  class_3: "Simple Commemoration",
  class_4: "Feria",
};

const MENAION_FEASTS: ByzantineMenaionFeast[] = [
  {
    month: 1,
    day: 1,
    title: "Circumcision of Our Lord & St. Basil the Great",
    subtitle: "Divine Liturgy of St. Basil",
    rank: "polyeleos",
    color: "white",
    lectionaryKey: "solemnity_mary_mother_of_god",
  },
  {
    month: 1,
    day: 6,
    title: "The Holy Theophany of Our Lord Jesus Christ",
    subtitle: "Great Blessing of Water (One of the 12 Great Feasts)",
    rank: "great_feast",
    color: "white",
    isUniversalCceoHolyDay: true,
    lectionaryKey: "solemnity_epiphany",
    kidSummary:
      "At the Jordan River, Jesus is baptized and the Holy Trinity—Father, Son, and Holy Spirit—is revealed to the world!",
  },
  {
    month: 1,
    day: 30,
    title: "The Three Holy Hierarchs",
    subtitle: "Sts. Basil the Great, Gregory the Theologian & John Chrysostom",
    rank: "polyeleos",
    color: "white",
  },
  {
    month: 2,
    day: 2,
    title: "The Encounter of Our Lord in the Temple",
    subtitle: "One of the 12 Great Feasts",
    rank: "great_feast",
    color: "white",
    lectionaryKey: "feast_presentation",
  },
  {
    month: 3,
    day: 25,
    title: "The Annunciation of the Most Holy Theotokos",
    subtitle: "One of the 12 Great Feasts",
    rank: "great_feast",
    color: "white",
    lectionaryKey: "solemnity_annunciation",
    kidSummary:
      "The Archangel Gabriel announces that Mary will become the Theotokos—the Mother of God!",
  },
  {
    month: 4,
    day: 23,
    title: "Holy Great Martyr George the Trophy-Bearer",
    rank: "polyeleos",
    color: "red",
  },
  {
    month: 5,
    day: 11,
    title: "Sts. Cyril and Methodius, Equal to the Apostles",
    subtitle: "Teachers of the Slavs",
    rank: "polyeleos",
    color: "white",
  },
  {
    month: 6,
    day: 24,
    title: "Nativity of the Glorious Prophet and Forerunner John the Baptist",
    rank: "polyeleos",
    color: "white",
    lectionaryKey: "solemnity_john_baptist",
  },
  {
    month: 6,
    day: 29,
    title: "The Holy, Glorious, and All-Praised Apostles Peter and Paul",
    subtitle: "Princes of the Apostles",
    rank: "polyeleos",
    color: "red",
    isUniversalCceoHolyDay: true,
    lectionaryKey: "solemnity_peter_paul",
  },
  {
    month: 7,
    day: 20,
    title: "The Holy Glorious Prophet Elijah",
    rank: "polyeleos",
    color: "red",
  },
  {
    month: 8,
    day: 6,
    title: "The Holy Transfiguration of Our Lord Jesus Christ",
    subtitle: "One of the 12 Great Feasts (Blessing of Fruit)",
    rank: "great_feast",
    color: "white",
    lectionaryKey: "feast_transfiguration",
  },
  {
    month: 8,
    day: 15,
    title: "The Dormition of Our Most Holy Lady the Theotokos",
    subtitle: "One of the 12 Great Feasts (Blessing of Flowers & Herbs)",
    rank: "great_feast",
    color: "white",
    isUniversalCceoHolyDay: true,
    lectionaryKey: "solemnity_assumption",
    kidSummary:
      "We celebrate Mary falling asleep in peace and being lifted up into Heaven by her Son, Jesus!",
  },
  {
    month: 8,
    day: 29,
    title: "Beheading of the Holy Prophet and Forerunner John the Baptist",
    rank: "polyeleos",
    color: "red",
  },
  {
    month: 9,
    day: 1,
    title: "Beginning of the Ecclesiastical New Year (Indiction)",
    rank: "polyeleos",
    color: "white",
  },
  {
    month: 9,
    day: 8,
    title: "Nativity of the Most Holy Theotokos",
    subtitle: "One of the 12 Great Feasts",
    rank: "great_feast",
    color: "white",
  },
  {
    month: 9,
    day: 14,
    title: "Universal Exaltation of the Precious and Life-Giving Cross",
    subtitle: "One of the 12 Great Feasts",
    rank: "great_feast",
    color: "red",
    lectionaryKey: "feast_exaltation_cross",
  },
  {
    month: 10,
    day: 1,
    title: "Protection of the Most Holy Theotokos (Pokrov)",
    rank: "polyeleos",
    color: "white",
  },
  {
    month: 10,
    day: 26,
    title: "Holy Great Martyr Demetrius of Thessalonica",
    rank: "polyeleos",
    color: "red",
  },
  {
    month: 10,
    day: 31,
    title: "Blessed Hieromartyr Theodore Romzha",
    subtitle: "Bishop of Mukachevo & Martyr (Byzantine Catholic)",
    rank: "polyeleos",
    color: "red",
  },
  {
    month: 11,
    day: 8,
    title: "Synaxis of the Archangel Michael and All Bodiless Powers",
    rank: "polyeleos",
    color: "white",
  },
  {
    month: 11,
    day: 12,
    title: "Holy Hieromartyr Josaphat, Archbishop of Polotsk",
    subtitle: "Martyr for Christian Unity (Byzantine Catholic)",
    rank: "polyeleos",
    color: "red",
  },
  {
    month: 11,
    day: 13,
    title: "Our Holy Father John Chrysostom",
    subtitle: "Archbishop of Constantinople",
    rank: "polyeleos",
    color: "white",
  },
  {
    month: 11,
    day: 21,
    title: "Entrance of the Most Holy Theotokos into the Temple",
    subtitle: "One of the 12 Great Feasts",
    rank: "great_feast",
    color: "white",
  },
  {
    month: 11,
    day: 30,
    title: "Holy and All-Praised Apostle Andrew, the First-Called",
    rank: "polyeleos",
    color: "red",
  },
  {
    month: 12,
    day: 6,
    title: "Our Holy Father Nicholas the Wonderworker",
    subtitle: "Archbishop of Myra in Lycia",
    rank: "polyeleos",
    color: "white",
    kidSummary:
      "St. Nicholas the Wonderworker loved the poor and showed the kindness of Christ to families in need!",
  },
  {
    month: 12,
    day: 9,
    title: "Conception of the Most Holy Theotokos by St. Anne",
    rank: "polyeleos",
    color: "white",
    lectionaryKey: "solemnity_immaculate_conception",
  },
  {
    month: 12,
    day: 25,
    title: "The Nativity in the Flesh of Our Lord, God, and Savior Jesus Christ",
    subtitle: "One of the 12 Great Feasts",
    rank: "great_feast",
    color: "white",
    isUniversalCceoHolyDay: true,
    lectionaryKey: "solemnity_christmas",
    kidSummary:
      "Christ is born! Glorify Him! Today we rejoice that the Son of God came to Bethlehem to save us.",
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
 * Computes the Byzantine Pascha date for a given civil year according to the chosen Paschalion.
 */
export function computeByzantinePascha(
  year: number,
  paschalion: "gregorian" | "julian",
): Date {
  return paschalion === "julian"
    ? computeJulianEasterInGregorian(year)
    : computeGregorianEaster(year);
}

/**
 * Computes the authentic Byzantine Octoechos Tone (1..8) for a given date.
 * - Pascha Sunday = Tone 1; Bright Week cycles daily (1, 2, 3, 4, 5, 6, 8).
 * - Thomas Sunday (Pascha + 7) = Tone 1, advancing +1 each Sunday mod 8:
 *   Thomas (+7)=1, Myrrhbearers (+14)=2, Paralytic (+21)=3, Samaritan (+28)=4,
 *   Blind Man (+35)=5, Fathers (+42)=6, Pentecost (+49)=7 (festal proper),
 *   All Saints (+56)=8, 2nd Sun after Pentecost (+63)=1, continuing until Palm Sunday.
 */
export function computeByzantineOctoechosTone(
  date: Date,
  paschalion: "gregorian" | "julian",
): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 {
  const year = date.getFullYear();
  let pascha = computeByzantinePascha(year, paschalion);
  if (diffCalendarDays(date, pascha) < 0) {
    pascha = computeByzantinePascha(year - 1, paschalion);
  }
  const diff = diffCalendarDays(date, pascha);
  if (diff === 0) return 1;
  if (diff >= 1 && diff <= 6) {
    const brightTones: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8> = [
      1, 2, 3, 4, 5, 6, 8,
    ];
    return brightTones[diff] ?? 1;
  }
  const weeksSinceThomas = Math.floor((diff - 7) / 7);
  return (((weeksSinceThomas % 8) + 8) % 8 + 1) as
    | 1
    | 2
    | 3
    | 4
    | 5
    | 6
    | 7
    | 8;
}

/**
 * Computes the complete Byzantine Catholic (Ruthenian / Ukrainian / Melkite) LiturgicalDayInfo.
 * Supports independent calendarStyle (Gregorian/Revised Julian vs Julian) and Paschalion (Gregorian vs Julian).
 */
export function computeByzantineDay(
  inputDate: Date,
  config: LiturgicalCalendarConfig,
): LiturgicalDayInfo {
  const date = normalizeToLocalNoon(inputDate);
  const year = date.getFullYear();
  const dow = getDayOfWeek(date);
  const isSunday = dow === 0;
  const dateKey = toDateKey(date);

  const paschalion = config.paschalion;
  const isJulianFixed = config.calendarStyle === "julian";
  const fixedDateParts = isJulianFixed
    ? gregorianToJulian(date)
    : { year, month: date.getMonth() + 1, day: date.getDate() };
  const fMonth = fixedDateParts.month;
  const fDay = fixedDateParts.day;
  const menaionMonthDay = `${String(fMonth).padStart(2, "0")}-${String(fDay).padStart(2, "0")}`;

  const pascha = computeByzantinePascha(year, paschalion);
  const diffPascha = diffCalendarDays(date, pascha);
  const octoechosTone = computeByzantineOctoechosTone(date, paschalion);
  const isEastertide = diffPascha >= 0 && diffPascha <= 49;

  const advent1Greg = computeFirstSundayOfAdvent(year);
  const presentationFeb2 = makeLocalNoonDate(year, 2, 2);
  const marianAntiphonId = getMarianAntiphonForDate(
    date,
    pascha,
    advent1Greg,
    presentationFeb2,
  );
  const sundayCycle = getSundayCycle(date);
  const weekdayCycle = getWeekdayCycle(date);

  let seasonId = "after_pentecost";
  let seasonName = "After Pentecost";
  let title = "";
  let subtitle: string | undefined;
  let rank: LiturgicalRank = isSunday ? "polyeleos" : "feria";
  let color: LiturgicalColor = isSunday ? "white" : "green";
  let lectionaryKey = `weekday_ordinary_${dow || 1}`;
  let isHolyDayOfObligation = false;
  let holyDayNote: string | undefined;
  let kidSummary: string | undefined;
  const secondaryCelebrations: string[] = [];

  let isByzantineFastPeriod:
    | "great_lent"
    | "apostles"
    | "dormition"
    | "nativity"
    | "none" = "none";
  let isByzantineFastFreeWeek = false;
  let isByzantineCheesefareWeek = false;
  let isByzantineCleanMonday = false;
  let isGoodFriday = false;

  // Fast-free fixed period: Christmastide (Dec 25..Jan 4 on chosen Menaion calendar)
  if (
    (fMonth === 12 && fDay >= 25) ||
    (fMonth === 1 && fDay <= 4)
  ) {
    isByzantineFastFreeWeek = true;
    seasonId = "nativity";
    seasonName = "Nativity & Theophany Season";
    color = "white";
  }

  // Fixed fasting periods (Dormition Aug 1-14, Nativity Nov 15-Dec 24)
  if (fMonth === 8 && fDay >= 1 && fDay <= 14) {
    isByzantineFastPeriod = "dormition";
  } else if (
    (fMonth === 11 && fDay >= 15) ||
    (fMonth === 12 && fDay <= 24)
  ) {
    isByzantineFastPeriod = "nativity";
    seasonId = "nativity_fast";
    seasonName = "Nativity Fast (Philip's Fast)";
    color = "violet";
  }

  // Movable Triodion / Great Fast / Holy Week / Pascha / Pentecostarion
  if (diffPascha >= -70 && diffPascha <= -49) {
    seasonId = "triodion";
    seasonName = "Pre-Lent (Triodion)";
    color = "violet";
    if (diffPascha === -70) {
      title = "Sunday of the Publican and the Pharisee";
      subtitle = "Beginning of the Triodion (Fast-Free Week follows)";
      rank = "polyeleos";
      lectionaryKey = `ordinary_30_C`;
    } else if (diffPascha >= -69 && diffPascha <= -64) {
      isByzantineFastFreeWeek = true;
      title = `${WEEKDAY_NAMES[dow]} after Publican and Pharisee (Fast-Free)`;
      rank = "feria";
    } else if (diffPascha === -63) {
      title = "Sunday of the Prodigal Son";
      rank = "polyeleos";
      lectionaryKey = `lent_4_C`;
    } else if (diffPascha === -56) {
      title = "Meatfare Sunday (Sunday of the Last Judgment)";
      subtitle = "Final day for meat before Great Lent";
      rank = "polyeleos";
      lectionaryKey = `solemnity_christ_the_king_A`;
    } else if (diffPascha >= -55 && diffPascha <= -50) {
      isByzantineCheesefareWeek = true;
      title = `${WEEKDAY_NAMES[dow]} of Cheesefare Week (Butter Week)`;
      subtitle = "No meat; dairy, eggs & fish permitted";
      rank = "feria";
    } else if (diffPascha === -49) {
      isByzantineCheesefareWeek = true;
      title = "Cheesefare Sunday (Forgiveness Sunday)";
      subtitle = "Expulsion of Adam from Paradise & Forgiveness Vespers";
      rank = "polyeleos";
      lectionaryKey = `lent_ash_wednesday`;
    } else {
      title = `${WEEKDAY_NAMES[dow]} of the Triodion`;
      rank = "feria";
    }
  } else if (diffPascha >= -48 && diffPascha <= -8) {
    seasonId = "great_lent";
    seasonName = "The Great Fast (Great Lent)";
    color = "violet";
    isByzantineFastPeriod = "great_lent";

    if (diffPascha === -48) {
      isByzantineCleanMonday = true;
      title = "Clean Monday (Pure Monday)";
      subtitle = "First Day of the Great Fast — Strict Fast";
      rank = "feria";
      lectionaryKey = "lent_ash_wednesday";
      kidSummary =
        "Today begins the Great Fast! We ask God to help us pray more, share with others, and prepare our hearts for Pascha.";
    } else if (diffPascha === -42) {
      title = "1st Sunday of the Great Fast (Sunday of Orthodoxy)";
      rank = "polyeleos";
      lectionaryKey = `lent_1_${sundayCycle}`;
    } else if (diffPascha === -35) {
      title = "2nd Sunday of the Great Fast (St. Gregory Palamas)";
      rank = "polyeleos";
      lectionaryKey = `lent_2_${sundayCycle}`;
    } else if (diffPascha === -28) {
      title = "3rd Sunday of the Great Fast (Veneration of the Holy Cross)";
      rank = "polyeleos";
      color = "red";
      lectionaryKey = `feast_exaltation_cross`;
    } else if (diffPascha === -21) {
      title = "4th Sunday of the Great Fast (St. John Climacus)";
      rank = "polyeleos";
      lectionaryKey = `lent_4_${sundayCycle}`;
    } else if (diffPascha === -14) {
      title = "5th Sunday of the Great Fast (St. Mary of Egypt)";
      rank = "polyeleos";
      lectionaryKey = `lent_5_${sundayCycle}`;
    } else if (diffPascha === -8) {
      title = "Lazarus Saturday";
      subtitle = "Raising of Four-Day-Dead Lazarus";
      rank = "polyeleos";
      color = "white";
      lectionaryKey = `lent_5_A`;
    } else {
      const lentWeek = Math.floor((diffPascha + 48) / 7) + 1;
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(lentWeek)} Week of the Great Fast`;
      rank = "feria";
      lectionaryKey = `weekday_lent_${dow || 1}`;
    }
  } else if (diffPascha >= -7 && diffPascha <= -1) {
    seasonId = "holy_week";
    seasonName = "Great and Holy Week";
    isByzantineFastPeriod = "great_lent";
    color = "violet";

    if (diffPascha === -7) {
      title = "Palm Sunday (Entry of Our Lord into Jerusalem)";
      subtitle = "One of the 12 Great Feasts (Blessing of Pussy Willows & Palms)";
      rank = "great_feast";
      color = "green";
      lectionaryKey = `palm_sunday_${sundayCycle}`;
      kidSummary =
        "Hosanna! We hold blessed willow branches and palms to welcome Jesus our King into Jerusalem!";
    } else if (diffPascha === -3) {
      title = "Great and Holy Thursday";
      subtitle = "Mystical Supper & Twelve Passion Gospels";
      rank = "feast";
      color = "red";
      lectionaryKey = "holy_thursday";
    } else if (diffPascha === -2) {
      isGoodFriday = true;
      title = "Great and Holy Friday";
      subtitle = "Burial of Our Lord (Plashchanytsia) — Strict Fast";
      rank = "feast";
      color = "red";
      lectionaryKey = "good_friday";
    } else if (diffPascha === -1) {
      title = "Great and Holy Saturday";
      subtitle = "Christ Rests in the Tomb & Descends into Hades";
      rank = "feast";
      color = "white";
      lectionaryKey = "easter_vigil";
    } else {
      title = `Great and Holy ${WEEKDAY_NAMES[dow]}`;
      rank = "feria";
      lectionaryKey = `weekday_holy_week_${diffPascha + 7}`;
    }
  } else if (diffPascha >= 0 && diffPascha <= 56) {
    seasonId = diffPascha <= 6 ? "pascha" : "pentecostarion";
    seasonName =
      diffPascha <= 6 ? "Bright Week (Pascha)" : "Pentecostarion (Paschal Season)";
    color = "white";

    if (diffPascha === 0) {
      title = "Pascha — The Glorious Resurrection of Our Lord Jesus Christ";
      subtitle = "Christ is Risen! Indeed He is Risen! (Feast of Feasts)";
      rank = "solemnity";
      lectionaryKey = "easter_sunday";
      kidSummary =
        "Christ is Risen! Indeed He is Risen! Today is the Feast of Feasts—Jesus conquered death forever!";
    } else if (diffPascha >= 1 && diffPascha <= 6) {
      isByzantineFastFreeWeek = true;
      title = `Bright ${WEEKDAY_NAMES[dow]} (Fast-Free Week)`;
      subtitle = "Octave of Pascha — Royal Doors remain open";
      rank = "great_feast";
      lectionaryKey = `weekday_easter_octave_${diffPascha}`;
    } else if (diffPascha === 7) {
      title = "Thomas Sunday (Antipascha)";
      subtitle = `Octoechos Tone ${octoechosTone}`;
      rank = "polyeleos";
      lectionaryKey = `easter_2_${sundayCycle}`;
    } else if (diffPascha === 14) {
      title = "Sunday of the Myrrh-Bearing Women";
      subtitle = `Octoechos Tone ${octoechosTone}`;
      rank = "polyeleos";
      lectionaryKey = `easter_3_${sundayCycle}`;
    } else if (diffPascha === 21) {
      title = "Sunday of the Paralytic";
      subtitle = `Octoechos Tone ${octoechosTone}`;
      rank = "polyeleos";
      lectionaryKey = `easter_4_${sundayCycle}`;
    } else if (diffPascha === 28) {
      title = "Sunday of the Samaritan Woman";
      subtitle = `Octoechos Tone ${octoechosTone}`;
      rank = "polyeleos";
      lectionaryKey = `lent_3_A`;
    } else if (diffPascha === 35) {
      title = "Sunday of the Man Born Blind";
      subtitle = `Octoechos Tone ${octoechosTone}`;
      rank = "polyeleos";
      lectionaryKey = `lent_4_A`;
    } else if (diffPascha === 39) {
      title = "The Ascension of Our Lord, God, and Savior Jesus Christ";
      subtitle = "One of the 12 Great Feasts";
      rank = "great_feast";
      isHolyDayOfObligation = true;
      holyDayNote =
        "One of the 5 universal Eastern Catholic Holy Days of Obligation (CCEO Can. 880 §3).";
      lectionaryKey = `solemnity_ascension_${sundayCycle}`;
    } else if (diffPascha === 42) {
      title = "Sunday of the Holy Fathers of the First Ecumenical Council";
      subtitle = `Octoechos Tone ${octoechosTone}`;
      rank = "polyeleos";
      lectionaryKey = `easter_7_${sundayCycle}`;
    } else if (diffPascha === 49) {
      title = "Pentecost Sunday (Descent of the Holy Spirit)";
      subtitle = "One of the 12 Great Feasts (Kneeling Prayers of Vespers)";
      rank = "great_feast";
      color = "green";
      lectionaryKey = "solemnity_pentecost";
    } else if (diffPascha >= 50 && diffPascha <= 55) {
      isByzantineFastFreeWeek = true;
      color = "green";
      title =
        diffPascha === 50
          ? "Monday of the Holy Spirit (Fast-Free Week)"
          : `${WEEKDAY_NAMES[dow]} of Pentecost Week (Fast-Free)`;
      rank = diffPascha === 50 ? "polyeleos" : "feria";
      lectionaryKey = `weekday_easter_${dow}`;
    } else if (diffPascha === 56) {
      title = "Sunday of All Saints";
      subtitle = `1st Sunday after Pentecost · Octoechos Tone ${octoechosTone}`;
      rank = "polyeleos";
      lectionaryKey = "solemnity_all_saints";
    } else {
      const paschaWeek = Math.floor(diffPascha / 7) + 1;
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(paschaWeek)} Week of Pascha`;
      rank = "feria";
      lectionaryKey = `weekday_easter_${dow}`;
    }
  } else {
    // Ordinary time after Pentecost (or before Triodion)
    if (diffPascha > 56) {
      if (fMonth === 12 && fDay === 24) {
        seasonId = "nativity_fast";
        seasonName = "Nativity Fast (Philip's Fast)";
        color = "violet";
        rank = "polyeleos";
        title = "Paramony (Eve) of the Nativity of Our Lord";
        subtitle = isJulianFixed
          ? "Julian Calendar (12/24 O.S.) · Royal Hours & Vesperal Liturgy of St. Basil"
          : "Royal Hours & Vesperal Liturgy of St. Basil";
        lectionaryKey = "weekday_advent_6";
      } else if (fMonth === 12 && fDay === 25) {
        // Preserve Nativity Day (set by early block; Menaion assigns full Great Feast title)
        seasonId = "nativity";
        seasonName = "Nativity of the Lord";
        color = "white";
      } else if (fMonth === 12 && fDay >= 26) {
        seasonId = "nativity";
        seasonName = "Nativity of the Lord (Octave)";
        color = "white";
        if (isSunday) {
          rank = "polyeleos";
          title = "Sunday after the Nativity of the Lord";
          subtitle =
            "Afterfeast of Nativity · Commemoration of Joseph, David & James";
          lectionaryKey = "feast_holy_family";
        } else {
          rank = "feria";
          title = `${WEEKDAY_NAMES[dow]} of the Afterfeast of the Nativity`;
          subtitle = "Fast-Free Period";
          lectionaryKey = `weekday_christmas_${dow || 1}`;
        }
      } else {
        const weeksAfterPentecost = Math.floor((diffPascha - 49) / 7);
        // Apostles' Fast: Monday after All Saints (Pascha + 57) through June 28 (Menaion date)
        if (fMonth < 6 || (fMonth === 6 && fDay <= 28)) {
          isByzantineFastPeriod = "apostles";
          seasonId = "apostles_fast";
          seasonName = "Apostles' Fast";
        } else if (isByzantineFastPeriod === "dormition") {
          seasonId = "dormition_fast";
          seasonName = "Dormition Fast";
        }

        if (isSunday) {
          rank = "polyeleos";
          title = `${formatOrdinal(weeksAfterPentecost)} Sunday after Pentecost`;
          subtitle = `Octoechos Tone ${octoechosTone}`;
          const ordWeek = Math.min(33, Math.max(9, weeksAfterPentecost + 7));
          lectionaryKey = `ordinary_${ordWeek}_${sundayCycle}`;
        } else {
          rank = "feria";
          title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(weeksAfterPentecost)} Week after Pentecost`;
          subtitle = `Tone ${octoechosTone}`;
          lectionaryKey = `weekday_ordinary_${dow}`;
        }
      }
    } else {
      // Before Triodion (diffPascha < -70) — handle both Gregorian and Julian Menaion rollover
      if (fMonth === 12 && fDay <= 24) {
        // Julian Dec 19–24 falls in early Gregorian January: preserve Nativity Fast!
        seasonId = "nativity_fast";
        seasonName = "Nativity Fast (Philip's Fast)";
        color = "violet";
        if (fDay === 24) {
          rank = "polyeleos";
          title = "Paramony (Eve) of the Nativity of Our Lord";
          subtitle = isJulianFixed
            ? "Julian Calendar (12/24 O.S.) · Royal Hours & Vesperal Liturgy of St. Basil"
            : "Royal Hours & Vesperal Liturgy of St. Basil";
          lectionaryKey = "weekday_advent_6";
        } else if (isSunday) {
          rank = "polyeleos";
          title = "Sunday of the Holy Fathers (Before the Nativity)";
          subtitle = `Octoechos Tone ${octoechosTone}`;
          lectionaryKey = `advent_4_${sundayCycle}`;
        } else {
          rank = "feria";
          title = `${WEEKDAY_NAMES[dow]} of the Nativity Fast`;
          subtitle = `Forefeast of the Nativity · Tone ${octoechosTone}`;
          lectionaryKey = `weekday_advent_${dow}`;
        }
      } else if (fMonth === 12 && fDay === 25) {
        // Julian Dec 25 falls on Jan 7 Gregorian: preserve Nativity Day!
        seasonId = "nativity";
        seasonName = "Nativity of the Lord";
        color = "white";
      } else if (fMonth === 12 && fDay >= 26) {
        // Julian Dec 26–31 falls in Jan 8–13 Gregorian: Afterfeast of Nativity!
        seasonId = "nativity";
        seasonName = "Nativity of the Lord (Octave)";
        color = "white";
        if (isSunday) {
          rank = "polyeleos";
          title = "Sunday after the Nativity of the Lord";
          subtitle =
            "Afterfeast of Nativity · Commemoration of Joseph, David & James";
          lectionaryKey = "feast_holy_family";
        } else {
          rank = "feria";
          title = `${WEEKDAY_NAMES[dow]} of the Afterfeast of the Nativity`;
          subtitle = "Fast-Free Period";
          lectionaryKey = `weekday_christmas_${dow || 1}`;
        }
      } else if (fMonth === 1 && fDay <= 5) {
        // Forefeast of Theophany / Afterfeast of Nativity (never "after Theophany" before Jan 6)
        seasonId = "nativity";
        seasonName =
          fDay === 5
            ? "Forefeast of Theophany (Eve)"
            : "Nativity & Forefeast of Theophany";
        color = fDay === 5 ? "violet" : "white";
        if (fDay === 5) {
          rank = "polyeleos";
          title = "Paramony (Eve) of the Holy Theophany";
          subtitle = isJulianFixed
            ? "Julian Calendar (1/5 O.S.) · Royal Hours & Vesperal Liturgy of St. Basil"
            : "Forefeast of Theophany · Royal Hours & Vesperal Liturgy of St. Basil";
          lectionaryKey = "weekday_christmas_5";
        } else if (isSunday) {
          rank = "polyeleos";
          title = "Sunday before Theophany";
          subtitle = `Forefeast of Theophany · Octoechos Tone ${octoechosTone}`;
          lectionaryKey = `ordinary_2_${sundayCycle}`;
        } else {
          rank = "feria";
          title = `${WEEKDAY_NAMES[dow]} of the Forefeast of Theophany`;
          subtitle = `Afterfeast of the Nativity · Tone ${octoechosTone}`;
          lectionaryKey = `weekday_christmas_${dow || 1}`;
        }
      } else if (fMonth === 1 && fDay >= 6 && fDay <= 14) {
        seasonId = "theophany";
        seasonName = "Theophany Season";
        color = "white";
        if (isSunday) {
          rank = "polyeleos";
          title = "Sunday after Theophany";
          subtitle = `Octoechos Tone ${octoechosTone}`;
          lectionaryKey = `ordinary_3_${sundayCycle}`;
        } else {
          rank = "feria";
          title = `${WEEKDAY_NAMES[dow]} of the Afterfeast of Theophany`;
          subtitle = `Tone ${octoechosTone}`;
          lectionaryKey = `weekday_ordinary_${dow}`;
        }
      } else {
        seasonId = "after_theophany";
        seasonName = "Season after Theophany";
        if (isSunday) {
          rank = "polyeleos";
          title = "Sunday after Theophany";
          subtitle = `Octoechos Tone ${octoechosTone}`;
          lectionaryKey = `ordinary_3_${sundayCycle}`;
        } else {
          rank = "feria";
          title = `${WEEKDAY_NAMES[dow]} after Theophany`;
          subtitle = `Tone ${octoechosTone}`;
          lectionaryKey = `weekday_ordinary_${dow}`;
        }
      }
    }
  }

  // Apply Menaion fixed feasts (respecting Julian vs Gregorian/Revised Julian calendarStyle!)
  const menaion = MENAION_FEASTS.find(
    (m) => m.month === fMonth && m.day === fDay,
  );
  if (menaion) {
    const isPaschalCore = diffPascha >= -3 && diffPascha <= 0;
    if (!isPaschalCore && (menaion.rank === "great_feast" || !isSunday)) {
      if (title) {
        secondaryCelebrations.push(title);
      }
      title = menaion.title;
      subtitle = isJulianFixed
        ? `${menaion.subtitle ? `${menaion.subtitle} · ` : ""}Julian Calendar (${fMonth}/${fDay} O.S.)`
        : menaion.subtitle;
      rank = menaion.rank;
      color = menaion.color;
      if (menaion.lectionaryKey) {
        lectionaryKey = menaion.lectionaryKey;
      }
      if (menaion.kidSummary) {
        kidSummary = menaion.kidSummary;
      }
    } else {
      secondaryCelebrations.push(menaion.title);
    }

    if (menaion.isUniversalCceoHolyDay) {
      isHolyDayOfObligation = true;
      holyDayNote =
        "One of the 5 universal Eastern Catholic Holy Days of Obligation (CCEO Can. 880 §3; check your eparchy's particular law for any local additions).";
    }
  }

  // Byzantine Paramony Eve strict fast (Dec 24 / Jan 5) transfers to the preceding Friday
  // when Dec 24 or Jan 5 falls on Saturday or Sunday.
  const isWeekdayParamony =
    ((fMonth === 12 && fDay === 24) || (fMonth === 1 && fDay === 5)) &&
    dow !== 0 &&
    dow !== 6;
  const isTransferredFridayParamony =
    dow === 5 &&
    ((fMonth === 12 && (fDay === 22 || fDay === 23)) ||
      (fMonth === 1 && (fDay === 3 || fDay === 4)));
  const isByzantineParamonyEve = isWeekdayParamony || isTransferredFridayParamony;
  const byzantineParamonyKind: "nativity" | "theophany" =
    fMonth === 1 ? "theophany" : "nativity";

  const fasting = resolveFastingRule({
    date,
    riteId: "byzantine_catholic",
    calendarConfig: config,
    seasonId,
    isSolemnityOrGreatFeast:
      (rank === "great_feast" || rank === "solemnity") &&
      !(diffPascha >= -6 && diffPascha <= -1),
    isGoodFriday,
    isByzantineFastPeriod,
    isByzantineFastFreeWeek,
    isByzantineCheesefareWeek,
    isByzantineCleanMonday,
    isByzantineParamonyEve,
    byzantineParamonyKind,
  });

  return {
    dateKey,
    riteId: "byzantine_catholic",
    seasonId,
    seasonName,
    title,
    subtitle,
    rank,
    rankLabel: BYZANTINE_RANK_LABELS[rank],
    color,
    secondaryCelebrations:
      secondaryCelebrations.length > 0 ? secondaryCelebrations : undefined,
    isSunday,
    isHolyDayOfObligation,
    holyDayNote,
    isVoluntaryTraditionalObservance: false,
    sundayCycle,
    weekdayCycle,
    octoechosTone,
    fasting,
    lectionaryKey,
    marianAntiphonId,
    isEastertide,
    menaionMonthDay,
    kidSummary,
  };
}
