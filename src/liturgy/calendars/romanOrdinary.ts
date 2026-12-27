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
import type { HolyDaysRegion, LiturgicalCalendarConfig } from "@/types";

interface FixedCelebration {
  month: number;
  day: number;
  title: string;
  subtitle?: string;
  rank: LiturgicalRank;
  color: LiturgicalColor;
  lectionaryKey?: string;
  overridesOrdinarySunday?: boolean;
  kidSummary?: string;
}

const RANK_LABELS: Record<LiturgicalRank, string> = {
  solemnity: "Solemnity",
  sunday: "Sunday",
  feast: "Feast",
  commemoration: "Commemoration",
  memorial: "Obligatory Memorial",
  optional_memorial: "Optional Memorial",
  feria: "Feria",
  class_1: "1st Class Feast",
  class_2: "2nd Class Feast",
  class_3: "3rd Class Feast",
  class_4: "4th Class Feria",
  great_feast: "Great Feast",
  polyeleos: "Polyeleos Feast",
  simple: "Simple Commemoration",
};

const FIXED_SANCTORAL: FixedCelebration[] = [
  // January
  {
    month: 1,
    day: 1,
    title: "Mary, the Holy Mother of God",
    subtitle: "Octave Day of the Nativity of the Lord",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_mary_mother_of_god",
    kidSummary:
      "We begin the new year honoring Mary, the loving Mother of Jesus, and asking God to bless our families with peace.",
  },
  {
    month: 1,
    day: 2,
    title: "Sts. Basil the Great and Gregory Nazianzen",
    subtitle: "Bishops and Doctors of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 1,
    day: 3,
    title: "The Most Holy Name of Jesus",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 1,
    day: 4,
    title: "St. Elizabeth Ann Seton",
    subtitle: "Religious (US Memorial)",
    rank: "memorial",
    color: "white",
  },
  {
    month: 1,
    day: 5,
    title: "St. John Neumann",
    subtitle: "Bishop (US Memorial)",
    rank: "memorial",
    color: "white",
  },
  {
    month: 1,
    day: 17,
    title: "St. Anthony, Abbot",
    rank: "memorial",
    color: "white",
  },
  {
    month: 1,
    day: 20,
    title: "St. Fabian, Pope & Martyr; St. Sebastian, Martyr",
    subtitle: "Optional Memorials",
    rank: "optional_memorial",
    color: "red",
  },
  {
    month: 1,
    day: 21,
    title: "St. Agnes, Virgin and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 1,
    day: 24,
    title: "St. Francis de Sales",
    subtitle: "Bishop and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 1,
    day: 25,
    title: "Conversion of St. Paul the Apostle",
    rank: "feast",
    color: "white",
  },
  {
    month: 1,
    day: 26,
    title: "Sts. Timothy and Titus",
    subtitle: "Bishops",
    rank: "memorial",
    color: "white",
  },
  {
    month: 1,
    day: 28,
    title: "St. Thomas Aquinas",
    subtitle: "Priest and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 1,
    day: 31,
    title: "St. John Bosco",
    subtitle: "Priest and Educator of Youth",
    rank: "memorial",
    color: "white",
  },

  // February
  {
    month: 2,
    day: 2,
    title: "The Presentation of the Lord",
    subtitle: "Candlemas",
    rank: "feast",
    color: "white",
    lectionaryKey: "feast_presentation",
    overridesOrdinarySunday: true,
    kidSummary:
      "Mary and Joseph bring Baby Jesus to the Temple, where Simeon calls Jesus the Light of the whole world.",
  },
  {
    month: 2,
    day: 3,
    title: "St. Blaise, Bishop and Martyr",
    subtitle: "Traditional Blessing of Throats",
    rank: "optional_memorial",
    color: "red",
  },
  {
    month: 2,
    day: 5,
    title: "St. Agatha, Virgin and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 2,
    day: 6,
    title: "St. Paul Miki and Companions",
    subtitle: "Martyrs",
    rank: "memorial",
    color: "red",
  },
  {
    month: 2,
    day: 10,
    title: "St. Scholastica, Virgin",
    rank: "memorial",
    color: "white",
  },
  {
    month: 2,
    day: 11,
    title: "Our Lady of Lourdes",
    subtitle: "World Day of the Sick",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 2,
    day: 14,
    title: "Sts. Cyril and Methodius",
    subtitle: "Apostles to the Slavs",
    rank: "memorial",
    color: "white",
  },
  {
    month: 2,
    day: 22,
    title: "The Chair of St. Peter the Apostle",
    rank: "feast",
    color: "white",
  },
  {
    month: 2,
    day: 23,
    title: "St. Polycarp, Bishop and Martyr",
    rank: "memorial",
    color: "red",
  },

  // March
  {
    month: 3,
    day: 7,
    title: "Sts. Perpetua and Felicity",
    subtitle: "Martyrs",
    rank: "memorial",
    color: "red",
  },
  {
    month: 3,
    day: 17,
    title: "St. Patrick, Bishop",
    subtitle: "Patron of Ireland",
    rank: "optional_memorial",
    color: "white",
    kidSummary:
      "St. Patrick taught the people of Ireland about the Holy Trinity—One God in Three Persons—using a shamrock!",
  },
  {
    month: 3,
    day: 19,
    title: "St. Joseph, Spouse of the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_st_joseph",
    kidSummary:
      "Today we honor St. Joseph, the strong and gentle foster-father of Jesus who worked hard and protected the Holy Family.",
  },
  {
    month: 3,
    day: 25,
    title: "The Annunciation of the Lord",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_annunciation",
    kidSummary:
      "The Angel Gabriel visits Mary to ask if she will be the Mother of Jesus, and Mary joyfully says 'Yes' to God!",
  },

  // April
  {
    month: 4,
    day: 23,
    title: "St. George, Martyr",
    rank: "optional_memorial",
    color: "red",
  },
  {
    month: 4,
    day: 25,
    title: "St. Mark, Evangelist",
    rank: "feast",
    color: "red",
  },
  {
    month: 4,
    day: 29,
    title: "St. Catherine of Siena",
    subtitle: "Virgin and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },

  // May
  {
    month: 5,
    day: 1,
    title: "St. Joseph the Worker",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 5,
    day: 2,
    title: "St. Athanasius",
    subtitle: "Bishop and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 5,
    day: 3,
    title: "Sts. Philip and James, Apostles",
    rank: "feast",
    color: "red",
  },
  {
    month: 5,
    day: 13,
    title: "Our Lady of Fatima",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 5,
    day: 14,
    title: "St. Matthias, Apostle",
    rank: "feast",
    color: "red",
  },
  {
    month: 5,
    day: 26,
    title: "St. Philip Neri, Priest",
    rank: "memorial",
    color: "white",
  },
  {
    month: 5,
    day: 31,
    title: "The Visitation of the Blessed Virgin Mary",
    rank: "feast",
    color: "white",
  },

  // June
  {
    month: 6,
    day: 1,
    title: "St. Justin, Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 6,
    day: 3,
    title: "St. Charles Lwanga and Companions",
    subtitle: "Martyrs",
    rank: "memorial",
    color: "red",
  },
  {
    month: 6,
    day: 5,
    title: "St. Boniface, Bishop and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 6,
    day: 11,
    title: "St. Barnabas, Apostle",
    rank: "memorial",
    color: "red",
  },
  {
    month: 6,
    day: 13,
    title: "St. Anthony of Padua",
    subtitle: "Priest and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 6,
    day: 21,
    title: "St. Aloysius Gonzaga, Religious",
    rank: "memorial",
    color: "white",
  },
  {
    month: 6,
    day: 22,
    title: "Sts. John Fisher and Thomas More",
    subtitle: "Martyrs",
    rank: "optional_memorial",
    color: "red",
  },
  {
    month: 6,
    day: 24,
    title: "The Nativity of St. John the Baptist",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_john_baptist",
  },
  {
    month: 6,
    day: 28,
    title: "St. Irenaeus",
    subtitle: "Bishop, Martyr, and Doctor of the Church",
    rank: "memorial",
    color: "red",
  },
  {
    month: 6,
    day: 29,
    title: "Sts. Peter and Paul, Apostles",
    rank: "solemnity",
    color: "red",
    lectionaryKey: "solemnity_peter_paul",
    kidSummary:
      "We celebrate St. Peter and St. Paul, two brave Apostles who spread Jesus' Good News all the way to Rome.",
  },

  // July
  {
    month: 7,
    day: 3,
    title: "St. Thomas, Apostle",
    rank: "feast",
    color: "red",
  },
  {
    month: 7,
    day: 11,
    title: "St. Benedict, Abbot",
    rank: "memorial",
    color: "white",
  },
  {
    month: 7,
    day: 14,
    title: "St. Kateri Tekakwitha, Virgin",
    subtitle: "US Memorial",
    rank: "memorial",
    color: "white",
  },
  {
    month: 7,
    day: 15,
    title: "St. Bonaventure",
    subtitle: "Bishop and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 7,
    day: 16,
    title: "Our Lady of Mount Carmel",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 7,
    day: 22,
    title: "St. Mary Magdalene",
    subtitle: "Apostle to the Apostles",
    rank: "feast",
    color: "white",
  },
  {
    month: 7,
    day: 25,
    title: "St. James, Apostle",
    rank: "feast",
    color: "red",
  },
  {
    month: 7,
    day: 26,
    title: "Sts. Joachim and Anne",
    subtitle: "Parents of the Blessed Virgin Mary",
    rank: "memorial",
    color: "white",
  },
  {
    month: 7,
    day: 29,
    title: "Sts. Martha, Mary, and Lazarus",
    rank: "memorial",
    color: "white",
  },
  {
    month: 7,
    day: 31,
    title: "St. Ignatius of Loyola, Priest",
    rank: "memorial",
    color: "white",
  },

  // August
  {
    month: 8,
    day: 1,
    title: "St. Alphonsus Liguori",
    subtitle: "Bishop and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 4,
    title: "St. John Vianney, Priest",
    subtitle: "Patron of Parish Priests and Confessors",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 6,
    title: "The Transfiguration of the Lord",
    rank: "feast",
    color: "white",
    lectionaryKey: "feast_transfiguration",
    overridesOrdinarySunday: true,
    kidSummary:
      "On a high mountain, Jesus shines brighter than the sun so His friends can see His glory as the Son of God.",
  },
  {
    month: 8,
    day: 8,
    title: "St. Dominic, Priest",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 10,
    title: "St. Lawrence, Deacon and Martyr",
    rank: "feast",
    color: "red",
  },
  {
    month: 8,
    day: 11,
    title: "St. Clare, Virgin",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 14,
    title: "St. Maximilian Kolbe",
    subtitle: "Priest and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 8,
    day: 15,
    title: "The Assumption of the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_assumption",
    kidSummary:
      "Today we celebrate Jesus bringing His Mother Mary body and soul into Heaven to be with Him forever!",
  },
  {
    month: 8,
    day: 20,
    title: "St. Bernard, Abbot and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 21,
    title: "St. Pius X, Pope",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 22,
    title: "The Queenship of the Blessed Virgin Mary",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 24,
    title: "St. Bartholomew, Apostle",
    rank: "feast",
    color: "red",
  },
  {
    month: 8,
    day: 27,
    title: "St. Monica",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 28,
    title: "St. Augustine",
    subtitle: "Bishop and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 8,
    day: 29,
    title: "The Passion of St. John the Baptist",
    rank: "memorial",
    color: "red",
  },

  // September
  {
    month: 9,
    day: 3,
    title: "St. Gregory the Great",
    subtitle: "Pope and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 9,
    day: 8,
    title: "The Nativity of the Blessed Virgin Mary",
    rank: "feast",
    color: "white",
  },
  {
    month: 9,
    day: 13,
    title: "St. John Chrysostom",
    subtitle: "Bishop and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 9,
    day: 14,
    title: "The Exaltation of the Holy Cross",
    rank: "feast",
    color: "red",
    lectionaryKey: "feast_exaltation_cross",
    overridesOrdinarySunday: true,
  },
  {
    month: 9,
    day: 15,
    title: "Our Lady of Sorrows",
    rank: "memorial",
    color: "white",
  },
  {
    month: 9,
    day: 21,
    title: "St. Matthew, Apostle and Evangelist",
    rank: "feast",
    color: "red",
  },
  {
    month: 9,
    day: 23,
    title: "St. Pius of Pietrelcina (Padre Pio)",
    subtitle: "Priest and Confessor",
    rank: "memorial",
    color: "white",
  },
  {
    month: 9,
    day: 27,
    title: "St. Vincent de Paul, Priest",
    rank: "memorial",
    color: "white",
  },
  {
    month: 9,
    day: 29,
    title: "Sts. Michael, Gabriel, and Raphael, Archangels",
    rank: "feast",
    color: "white",
    kidSummary:
      "We thank God for His mighty Archangels—Michael who protects us, Gabriel who brings God's messages, and Raphael who heals.",
  },
  {
    month: 9,
    day: 30,
    title: "St. Jerome, Priest and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },

  // October
  {
    month: 10,
    day: 1,
    title: "St. Thérèse of the Child Jesus",
    subtitle: "Virgin and Doctor of the Church",
    rank: "memorial",
    color: "white",
    kidSummary:
      "St. Thérèse teaches the 'Little Way': doing small acts of kindness every day with great love for Jesus.",
  },
  {
    month: 10,
    day: 2,
    title: "The Holy Guardian Angels",
    rank: "memorial",
    color: "white",
    kidSummary:
      "God gives each of us a Guardian Angel to watch over us, guide us, and keep us close to Jesus!",
  },
  {
    month: 10,
    day: 4,
    title: "St. Francis of Assisi",
    rank: "memorial",
    color: "white",
    kidSummary:
      "St. Francis loved Jesus, the poor, and all of God's creation—reminding us to be instruments of God's peace.",
  },
  {
    month: 10,
    day: 5,
    title: "St. Faustina Kowalska, Virgin",
    subtitle: "Apostle of Divine Mercy",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 10,
    day: 7,
    title: "Our Lady of the Rosary",
    rank: "memorial",
    color: "white",
  },
  {
    month: 10,
    day: 9,
    title: "St. John Henry Newman, Priest",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 10,
    day: 15,
    title: "St. Teresa of Jesus (Ávila)",
    subtitle: "Virgin and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 10,
    day: 17,
    title: "St. Ignatius of Antioch",
    subtitle: "Bishop and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 10,
    day: 18,
    title: "St. Luke, Evangelist",
    rank: "feast",
    color: "red",
  },
  {
    month: 10,
    day: 22,
    title: "St. John Paul II, Pope",
    rank: "optional_memorial",
    color: "white",
  },
  {
    month: 10,
    day: 28,
    title: "Sts. Simon and Jude, Apostles",
    rank: "feast",
    color: "red",
  },

  // November
  {
    month: 11,
    day: 1,
    title: "All Saints",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_all_saints",
    kidSummary:
      "Today we celebrate all the holy friends of Jesus in Heaven—and remember that God calls each of us to become a saint too!",
  },
  {
    month: 11,
    day: 2,
    title: "The Commemoration of All the Faithful Departed (All Souls' Day)",
    rank: "commemoration",
    color: "violet",
    lectionaryKey: "commemoration_all_souls",
    overridesOrdinarySunday: true,
  },
  {
    month: 11,
    day: 4,
    title: "St. Charles Borromeo, Bishop",
    rank: "memorial",
    color: "white",
  },
  {
    month: 11,
    day: 9,
    title: "The Dedication of the Lateran Basilica",
    rank: "feast",
    color: "white",
    lectionaryKey: "feast_lateran_basilica",
    overridesOrdinarySunday: true,
  },
  {
    month: 11,
    day: 10,
    title: "St. Leo the Great",
    subtitle: "Pope and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 11,
    day: 11,
    title: "St. Martin of Tours, Bishop",
    rank: "memorial",
    color: "white",
  },
  {
    month: 11,
    day: 12,
    title: "St. Josaphat, Bishop and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 11,
    day: 17,
    title: "St. Elizabeth of Hungary, Religious",
    rank: "memorial",
    color: "white",
  },
  {
    month: 11,
    day: 21,
    title: "The Presentation of the Blessed Virgin Mary",
    rank: "memorial",
    color: "white",
  },
  {
    month: 11,
    day: 22,
    title: "St. Cecilia, Virgin and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 11,
    day: 30,
    title: "St. Andrew, Apostle",
    rank: "feast",
    color: "red",
  },

  // December
  {
    month: 12,
    day: 3,
    title: "St. Francis Xavier, Priest",
    rank: "memorial",
    color: "white",
  },
  {
    month: 12,
    day: 6,
    title: "St. Nicholas, Bishop",
    rank: "optional_memorial",
    color: "white",
    kidSummary:
      "St. Nicholas was a generous bishop who secretly gave gifts to families in need out of love for Jesus!",
  },
  {
    month: 12,
    day: 7,
    title: "St. Ambrose, Bishop and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 12,
    day: 8,
    title: "The Immaculate Conception of the Blessed Virgin Mary",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_immaculate_conception",
    kidSummary:
      "From the very first moment of her life, God kept Mary completely free from sin so she could be the pure Mother of Jesus.",
  },
  {
    month: 12,
    day: 12,
    title: "Our Lady of Guadalupe",
    subtitle: "Patroness of the Americas",
    rank: "feast",
    color: "white",
    lectionaryKey: "feast_guadalupe",
  },
  {
    month: 12,
    day: 13,
    title: "St. Lucy, Virgin and Martyr",
    rank: "memorial",
    color: "red",
  },
  {
    month: 12,
    day: 14,
    title: "St. John of the Cross",
    subtitle: "Priest and Doctor of the Church",
    rank: "memorial",
    color: "white",
  },
  {
    month: 12,
    day: 25,
    title: "The Nativity of the Lord (Christmas)",
    rank: "solemnity",
    color: "white",
    lectionaryKey: "solemnity_christmas",
    kidSummary:
      "Merry Christmas! Jesus, the Son of God, is born in Bethlehem to bring light, joy, and salvation to the world.",
  },
  {
    month: 12,
    day: 26,
    title: "St. Stephen, the First Martyr",
    rank: "feast",
    color: "red",
  },
  {
    month: 12,
    day: 27,
    title: "St. John, Apostle and Evangelist",
    rank: "feast",
    color: "white",
  },
  {
    month: 12,
    day: 28,
    title: "The Holy Innocents, Martyrs",
    rank: "feast",
    color: "red",
  },
  {
    month: 12,
    day: 29,
    title: "St. Thomas Becket, Bishop and Martyr",
    rank: "optional_memorial",
    color: "red",
  },
  {
    month: 12,
    day: 31,
    title: "St. Sylvester I, Pope",
    rank: "optional_memorial",
    color: "white",
  },
];

function findFixedCelebration(
  month: number,
  day: number,
): FixedCelebration | undefined {
  return FIXED_SANCTORAL.find((f) => f.month === month && f.day === day);
}

/**
 * Computes Epiphany date for a given year & region.
 * In US, CA, AU: transferred to the Sunday between Jan 2 and Jan 8 inclusive.
 * In UK, IE, UNIVERSAL: Jan 6.
 */
export function computeEpiphanyDate(
  year: number,
  region: HolyDaysRegion,
): Date {
  const transferToSunday = region === "US" || region === "CA" || region === "AU";
  if (!transferToSunday) {
    return makeLocalNoonDate(year, 1, 6);
  }
  for (let day = 2; day <= 8; day++) {
    const candidate = makeLocalNoonDate(year, 1, day);
    if (getDayOfWeek(candidate) === 0) {
      return candidate;
    }
  }
  return makeLocalNoonDate(year, 1, 6);
}

/**
 * Computes Baptism of the Lord date:
 * - Normally the Sunday after Epiphany.
 * - If Epiphany is transferred to Sunday Jan 7 or Jan 8, Baptism of the Lord is celebrated on the following Monday.
 */
export function computeBaptismOfTheLordDate(
  year: number,
  region: HolyDaysRegion,
): Date {
  const epiphany = computeEpiphanyDate(year, region);
  const transferToSunday = region === "US" || region === "CA" || region === "AU";
  if (transferToSunday && epiphany.getDate() >= 7) {
    return addCalendarDays(epiphany, 1);
  }
  // Next Sunday strictly after Epiphany
  const dow = getDayOfWeek(epiphany);
  const daysToNextSunday = dow === 0 ? 7 : 7 - dow;
  return addCalendarDays(epiphany, daysToNextSunday);
}

/**
 * Computes Holy Family date: Sunday within Christmas Octave (Dec 26..31), or Dec 30 if Christmas is Sunday.
 */
function computeHolyFamilyDate(year: number): Date {
  for (let day = 26; day <= 31; day++) {
    const candidate = makeLocalNoonDate(year, 12, day);
    if (getDayOfWeek(candidate) === 0) {
      return candidate;
    }
  }
  return makeLocalNoonDate(year, 12, 30);
}

/**
 * Resolves transferred Solemnity dates for St. Joseph, Annunciation, and Immaculate Conception.
 */
function computeTransferredSolemnities(year: number, easter: Date) {
  const palmSunday = addCalendarDays(easter, -7);
  const easter2 = addCalendarDays(easter, 7);

  // St. Joseph (Mar 19)
  let stJoseph = makeLocalNoonDate(year, 3, 19);
  if (
    diffCalendarDays(stJoseph, palmSunday) >= 0 &&
    diffCalendarDays(stJoseph, easter) <= 0
  ) {
    // Falls in Holy Week -> transferred to Saturday before Palm Sunday
    stJoseph = addCalendarDays(palmSunday, -1);
  } else if (getDayOfWeek(stJoseph) === 0) {
    // Falls on a Sunday of Lent -> Monday Mar 20
    stJoseph = addCalendarDays(stJoseph, 1);
  }

  // Annunciation (Mar 25)
  let annunciation = makeLocalNoonDate(year, 3, 25);
  if (
    diffCalendarDays(annunciation, palmSunday) >= 0 &&
    diffCalendarDays(annunciation, easter2) <= 0
  ) {
    // Falls in Holy Week or Easter Octave -> Monday after 2nd Sunday of Easter
    annunciation = addCalendarDays(easter2, 1);
  } else if (getDayOfWeek(annunciation) === 0) {
    // Falls on a Sunday of Lent -> Monday Mar 26
    annunciation = addCalendarDays(annunciation, 1);
  }

  // Immaculate Conception (Dec 8)
  let immaculateConception = makeLocalNoonDate(year, 12, 8);
  const immaculateWasSunday = getDayOfWeek(immaculateConception) === 0;
  if (immaculateWasSunday) {
    immaculateConception = makeLocalNoonDate(year, 12, 9);
  }

  return { stJoseph, annunciation, immaculateConception, immaculateWasSunday };
}

/**
 * Evaluates regional Holy Day of Obligation status under CIC Can. 1246 and Episcopal Conference norms.
 */
export function evaluateLatinHolyDay(params: {
  date: Date;
  region: HolyDaysRegion;
  feastCode:
    | "mary_mother_of_god"
    | "epiphany"
    | "st_patrick"
    | "st_joseph"
    | "ascension"
    | "corpus_christi"
    | "peter_paul"
    | "assumption"
    | "all_saints"
    | "immaculate_conception"
    | "christmas"
    | "none";
  immaculateWasTransferred?: boolean;
}): { isHolyDayOfObligation: boolean; holyDayNote?: string } {
  const { date, region, feastCode, immaculateWasTransferred } = params;
  const dow = getDayOfWeek(date);
  const isSatOrMon = dow === 6 || dow === 1;

  if (feastCode === "none") {
    return { isHolyDayOfObligation: false };
  }

  if (feastCode === "christmas") {
    return {
      isHolyDayOfObligation: true,
      holyDayNote: "Universal Holy Day of Obligation (CIC Can. 1246 §1).",
    };
  }

  if (region === "UNIVERSAL") {
    const universalSet = new Set([
      "mary_mother_of_god",
      "epiphany",
      "st_joseph",
      "ascension",
      "corpus_christi",
      "peter_paul",
      "assumption",
      "all_saints",
      "immaculate_conception",
      "christmas",
    ]);
    if (universalSet.has(feastCode)) {
      return {
        isHolyDayOfObligation: true,
        holyDayNote:
          "One of the 10 universal Holy Days of Obligation in CIC Can. 1246 §1 (subject to Episcopal Conference adaptations).",
      };
    }
    return { isHolyDayOfObligation: false };
  }

  if (region === "US") {
    if (
      feastCode === "mary_mother_of_god" ||
      feastCode === "assumption" ||
      feastCode === "all_saints"
    ) {
      if (isSatOrMon) {
        return {
          isHolyDayOfObligation: false,
          holyDayNote:
            "USCCB norm (1991): because this Solemnity falls on a Saturday or Monday, the obligation to attend Mass is lifted in the United States, though Mass is warmly encouraged.",
        };
      }
      return {
        isHolyDayOfObligation: true,
        holyDayNote: "Holy Day of Obligation in the United States (USCCB).",
      };
    }
    if (feastCode === "immaculate_conception") {
      return {
        isHolyDayOfObligation: true,
        holyDayNote: immaculateWasTransferred
          ? "Patronal Feast of the United States: transferred to Monday Dec 9 when Dec 8 is a Sunday of Advent; Mass obligation applies (USCCB / Dicastery for Legislative Texts)."
          : "Patronal Feast of the United States—always a Holy Day of Obligation in the US.",
      };
    }
    if (feastCode === "ascension") {
      return {
        isHolyDayOfObligation: dow !== 0,
        holyDayNote:
          dow === 0
            ? "Transferred to the 7th Sunday of Easter in most US provinces (Sunday is already the Lord's Day of obligation). The Provinces of Boston, Hartford, New York, Omaha, and Philadelphia observe Ascension Thursday as a Holy Day of Obligation."
            : "Observed as a Holy Day of Obligation in the US Provinces of Boston, Hartford, New York, Omaha, and Philadelphia; transferred to Sunday in other US provinces.",
      };
    }
    return { isHolyDayOfObligation: false };
  }

  if (region === "CA") {
    if (feastCode === "mary_mother_of_god") {
      return {
        isHolyDayOfObligation: true,
        holyDayNote: "Holy Day of Obligation in Canada (CCCB).",
      };
    }
    return { isHolyDayOfObligation: false };
  }

  if (region === "UK") {
    if (
      feastCode === "epiphany" ||
      feastCode === "ascension" ||
      feastCode === "peter_paul" ||
      feastCode === "assumption" ||
      feastCode === "all_saints"
    ) {
      return {
        isHolyDayOfObligation: true,
        holyDayNote:
          "Holy Day of Obligation in England & Wales (Bishops' Conference of England & Wales).",
      };
    }
    return { isHolyDayOfObligation: false };
  }

  if (region === "AU") {
    if (feastCode === "assumption") {
      return {
        isHolyDayOfObligation: true,
        holyDayNote: "Holy Day of Obligation in Australia (ACBC).",
      };
    }
    return { isHolyDayOfObligation: false };
  }

  if (region === "IE") {
    if (
      feastCode === "epiphany" ||
      feastCode === "st_patrick" ||
      feastCode === "assumption" ||
      feastCode === "all_saints" ||
      feastCode === "immaculate_conception"
    ) {
      return {
        isHolyDayOfObligation: true,
        holyDayNote:
          "Holy Day of Obligation in Ireland (Irish Catholic Bishops' Conference).",
      };
    }
    return { isHolyDayOfObligation: false };
  }

  return { isHolyDayOfObligation: false };
}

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
 * Computes the complete Roman Ordinary Form (1969/2002 General Roman Calendar) LiturgicalDayInfo.
 */
export function computeRomanOrdinaryDay(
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
  const region = config.holyDaysRegion;

  const easter = computeGregorianEaster(year);
  const ashWednesday = addCalendarDays(easter, -46);
  const palmSunday = addCalendarDays(easter, -7);
  const holyThursday = addCalendarDays(easter, -3);
  const goodFriday = addCalendarDays(easter, -2);
  const holySaturday = addCalendarDays(easter, -1);
  const divineMercy = addCalendarDays(easter, 7);
  const ascensionThu = addCalendarDays(easter, 39);
  const ascensionTransferredToSunday =
    region === "US" || region === "CA" || region === "AU" || region === "IE";
  const ascensionDate = ascensionTransferredToSunday
    ? addCalendarDays(easter, 42)
    : ascensionThu;
  const pentecost = addCalendarDays(easter, 49);
  const trinitySunday = addCalendarDays(easter, 56);
  const corpusChristiTransferredToSunday =
    region === "US" ||
    region === "CA" ||
    region === "UK" ||
    region === "AU" ||
    region === "IE";
  const corpusChristiDate = corpusChristiTransferredToSunday
    ? addCalendarDays(easter, 63)
    : addCalendarDays(easter, 60);
  const sacredHeart = addCalendarDays(easter, 68);
  const immaculateHeart = addCalendarDays(easter, 69);

  const epiphanyDate = computeEpiphanyDate(year, region);
  const baptismDate = computeBaptismOfTheLordDate(year, region);
  const holyFamilyDate = computeHolyFamilyDate(year);
  const advent1 = computeFirstSundayOfAdvent(year);
  const christTheKing = addCalendarDays(advent1, -7);
  const christmas = makeLocalNoonDate(year, 12, 25);
  const presentationFeb2 = makeLocalNoonDate(year, 2, 2);

  const { stJoseph, annunciation, immaculateConception, immaculateWasSunday } =
    computeTransferredSolemnities(year, easter);

  const sundayCycle = getSundayCycle(date);
  const weekdayCycle = getWeekdayCycle(date);
  const marianAntiphonId = getMarianAntiphonForDate(
    date,
    easter,
    advent1,
    presentationFeb2,
  );

  const diffEaster = diffCalendarDays(date, easter);
  const isEastertide = diffEaster >= 0 && diffEaster <= 49;

  // Base season determination
  let seasonId = "ordinary_time";
  let seasonName = "Ordinary Time";
  let title = "";
  let subtitle: string | undefined;
  let rank: LiturgicalRank = isSunday ? "sunday" : "feria";
  let color: LiturgicalColor = "green";
  let lectionaryKey = `weekday_ordinary_${dow || 1}`;
  let kidSummary: string | undefined;
  let isAshWednesday = false;
  let isGoodFriday = false;
  let feastCode: Parameters<typeof evaluateLatinHolyDay>[0]["feastCode"] =
    "none";
  const secondaryCelebrations: string[] = [];

  // Determine base temporal season and day
  if (diffCalendarDays(date, christmas) >= 0) {
    seasonId = "christmas";
    seasonName = "Christmas Time";
    color = "white";
    rank = "feria";
    const octaveDay = diffCalendarDays(date, christmas) + 1;
    title = `${formatOrdinal(octaveDay)} Day within the Octave of the Nativity`;
    lectionaryKey = `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, advent1) >= 0) {
    seasonId = "advent";
    seasonName = "Advent";
    color = "violet";
    const weekNum = Math.floor(diffCalendarDays(date, advent1) / 7) + 1;
    if (isSunday) {
      rank = "sunday";
      if (weekNum === 3) {
        color = "rose";
        title = "3rd Sunday of Advent (Gaudete Sunday)";
        subtitle = "Rejoice! The Lord is near.";
        kidSummary =
          "Today we light the pink candle on the Advent wreath because Jesus' birthday is almost here—rejoice!";
      } else {
        title = `${formatOrdinal(weekNum)} Sunday of Advent`;
        kidSummary = `Week ${weekNum} of Advent: we prepare our hearts with prayer and kindness for Jesus' coming at Christmas.`;
      }
      lectionaryKey = `advent_${weekNum}_${sundayCycle}`;
    } else {
      rank = "feria";
      if (month === 12 && day >= 17 && day <= 24) {
        title = `December ${day} — Late Advent Weekday (O Antiphons)`;
        subtitle =
          day === 24
            ? "Christmas Eve — Vigil of the Nativity"
            : `O Antiphon Day ${day - 16} of 7`;
      } else {
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(weekNum)} Week of Advent`;
      }
      lectionaryKey = `weekday_advent_${dow}`;
    }
  } else if (diffCalendarDays(date, baptismDate) <= 0) {
    seasonId = "christmas";
    seasonName = "Christmas Time";
    color = "white";
    rank = "feria";
    const diffEpiph = diffCalendarDays(date, epiphanyDate);
    if (diffEpiph < 0) {
      title = `Christmas Weekday (Before Epiphany)`;
    } else {
      title = `${WEEKDAY_NAMES[dow]} after Epiphany`;
    }
    lectionaryKey = `weekday_christmas_${dow || 1}`;
  } else if (diffCalendarDays(date, ashWednesday) >= 0 && diffEaster < -3) {
    seasonId = "lent";
    seasonName = "Lent";
    color = "violet";
    const daysAfterAsh = diffCalendarDays(date, ashWednesday);
    if (daysAfterAsh === 0) {
      isAshWednesday = true;
      title = "Ash Wednesday";
      subtitle = "Beginning of the Season of Lent";
      rank = "feria";
      lectionaryKey = "lent_ash_wednesday";
      kidSummary =
        "On Ash Wednesday we receive ashes on our forehead to remember to turn back to God through prayer, fasting, and helping others.";
    } else if (diffEaster === -7) {
      title = "Palm Sunday of the Passion of the Lord";
      subtitle = "Beginning of Holy Week";
      rank = "sunday";
      color = "red";
      lectionaryKey = `palm_sunday_${sundayCycle}`;
      kidSummary =
        "We wave palm branches to welcome Jesus into Jerusalem as our King, and walk with Him into Holy Week.";
    } else if (diffEaster > -7 && diffEaster < -3) {
      const hwIndex = diffEaster + 7; // 1=Mon, 2=Tue, 3=Wed
      title = `${WEEKDAY_NAMES[dow]} of Holy Week`;
      subtitle = hwIndex === 3 ? "Spy Wednesday" : "Holy Week";
      rank = "feria";
      lectionaryKey = `weekday_holy_week_${hwIndex}`;
    } else if (daysAfterAsh < 4) {
      title = `${WEEKDAY_NAMES[dow]} after Ash Wednesday`;
      rank = "feria";
      lectionaryKey = `weekday_lent_${dow}`;
    } else {
      const lentWeek = Math.floor((daysAfterAsh - 4) / 7) + 1;
      if (isSunday) {
        rank = "sunday";
        if (lentWeek === 4) {
          color = "rose";
          title = "4th Sunday of Lent (Laetare Sunday)";
          subtitle = "Rejoice, Jerusalem!";
          kidSummary =
            "Halfway through Lent! We wear rose/pink today to rejoice because Easter and God's mercy are near.";
        } else {
          title = `${formatOrdinal(lentWeek)} Sunday of Lent`;
          kidSummary = `Week ${lentWeek} of Lent: we walk closely with Jesus through prayer, kindness, and saying sorry when we do wrong.`;
        }
        lectionaryKey = `lent_${lentWeek}_${sundayCycle}`;
      } else {
        rank = "feria";
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(lentWeek)} Week of Lent`;
        lectionaryKey = `weekday_lent_${dow}`;
      }
    }
  } else if (diffEaster >= -3 && diffEaster <= -1) {
    seasonId = "triduum";
    seasonName = "Sacred Paschal Triduum";
    if (diffEaster === -3) {
      title = "Holy Thursday — Evening Mass of the Lord's Supper";
      subtitle = "Institution of the Eucharist and Priesthood";
      rank = "solemnity";
      color = "white";
      lectionaryKey = "holy_thursday";
      kidSummary =
        "At the Last Supper, Jesus washed His friends' feet and gave us the greatest gift: His Body and Blood in the Eucharist.";
    } else if (diffEaster === -2) {
      isGoodFriday = true;
      title = "Good Friday of the Passion of the Lord";
      subtitle = "Veneration of the Cross & Universal Fast";
      rank = "solemnity";
      color = "red";
      lectionaryKey = "good_friday";
      kidSummary =
        "Today we remember how much Jesus loves us—He gave His life on the Cross to save us from sin.";
    } else {
      title = "Holy Saturday — The Easter Vigil in the Holy Night";
      subtitle = "Waiting in quiet hope at the Tomb";
      rank = "solemnity";
      color = "violet";
      lectionaryKey = "easter_vigil";
      kidSummary =
        "We wait quietly by Jesus' tomb until tonight, when the new Easter fire lights the dark and Christ rises!";
    }
  } else if (diffEaster >= 0 && diffEaster <= 49) {
    seasonId = "easter";
    seasonName = "Easter Time";
    color = "white";
    if (diffEaster === 0) {
      title = "Easter Sunday of the Resurrection of the Lord";
      subtitle = "Alleluia! Christ is Risen!";
      rank = "solemnity";
      lectionaryKey = "easter_sunday";
      kidSummary =
        "Alleluia! Jesus is alive! Today is the happiest day of the whole year because Jesus conquered sin and death forever!";
    } else if (diffEaster >= 1 && diffEaster <= 6) {
      title = `${WEEKDAY_NAMES[dow]} within the Octave of Easter`;
      subtitle = "Easter Octave Solemnity";
      rank = "solemnity";
      lectionaryKey = `weekday_easter_octave_${diffEaster}`;
    } else if (diffEaster === 7) {
      title = "2nd Sunday of Easter (Divine Mercy Sunday)";
      subtitle = "Octave Day of Easter";
      rank = "sunday";
      lectionaryKey = `easter_2_${sundayCycle}`;
      kidSummary =
        "On Divine Mercy Sunday we celebrate Jesus' endless love and forgiveness—Jesus, I trust in You!";
    } else if (diffEaster === 49) {
      title = "Pentecost Sunday";
      subtitle = "Descent of the Holy Spirit";
      rank = "solemnity";
      color = "red";
      lectionaryKey = "solemnity_pentecost";
      kidSummary =
        "Happy Birthday, Catholic Church! Jesus sends the Holy Spirit like tongues of fire to make us brave and loving.";
    } else {
      const easterWeek = Math.floor(diffEaster / 7) + 1;
      if (isSunday) {
        rank = "sunday";
        title = `${formatOrdinal(easterWeek)} Sunday of Easter`;
        lectionaryKey = `easter_${easterWeek}_${sundayCycle}`;
      } else {
        rank = "feria";
        title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(easterWeek)} Week of Easter`;
        lectionaryKey = `weekday_easter_${dow}`;
      }
    }
  } else {
    // Ordinary Time (Part I or Part II)
    seasonId = "ordinary_time";
    seasonName = "Ordinary Time";
    color = "green";

    let weekNum: number;
    if (diffCalendarDays(date, ashWednesday) < 0) {
      // Part I: Week 1 starts the day after Baptism of the Lord
      const mondayOfWeek1 =
        getDayOfWeek(baptismDate) === 0
          ? addCalendarDays(baptismDate, 1)
          : baptismDate; // if Baptism was Monday, Tuesday is still Week 1
      const daysSinceWeek1Start = Math.max(
        0,
        diffCalendarDays(date, mondayOfWeek1),
      );
      // Wait: Sunday after Week 1 is Week 2 Sunday!
      const sundayWeek2 = addCalendarDays(
        mondayOfWeek1,
        7 - getDayOfWeek(mondayOfWeek1),
      );
      if (diffCalendarDays(date, sundayWeek2) < 0) {
        weekNum = 1;
      } else {
        weekNum =
          2 + Math.floor(diffCalendarDays(date, sundayWeek2) / 7);
      }
      void daysSinceWeek1Start;
    } else {
      // Part II: Count backwards from Christ the King (Week 34)
      const diffToCtk = diffCalendarDays(christTheKing, date);
      if (diffToCtk <= 0) {
        weekNum = 34;
      } else {
        weekNum = Math.max(1, 34 - Math.ceil(diffToCtk / 7));
      }
    }

    if (diffCalendarDays(date, christTheKing) === 0) {
      title = "Our Lord Jesus Christ, King of the Universe";
      subtitle = "34th and Last Sunday in Ordinary Time";
      rank = "solemnity";
      color = "white";
      lectionaryKey = `solemnity_christ_the_king_${sundayCycle}`;
      kidSummary =
        "Today we crown Jesus as King of our hearts and the whole universe—a King who rules with love and mercy.";
    } else if (isSunday) {
      rank = "sunday";
      title = `${formatOrdinal(weekNum)} Sunday in Ordinary Time`;
      const clampedWeek = Math.min(33, Math.max(2, weekNum));
      lectionaryKey = `ordinary_${clampedWeek}_${sundayCycle}`;
    } else {
      rank = "feria";
      title = `${WEEKDAY_NAMES[dow]} of the ${formatOrdinal(weekNum)} Week in Ordinary Time`;
      lectionaryKey = `weekday_ordinary_${dow}`;
    }
  }

  // Apply movable Solemnities & Feasts of the Lord that override Sundays/weekdays
  if (diffCalendarDays(date, epiphanyDate) === 0) {
    seasonId = "christmas";
    seasonName = "Christmas Time";
    title = "The Epiphany of the Lord";
    subtitle = "Manifestation of Christ to the Nations";
    rank = "solemnity";
    color = "white";
    lectionaryKey = "solemnity_epiphany";
    feastCode = "epiphany";
    kidSummary =
      "The Wise Men follow a bright star from far away to adore Baby Jesus and bring Him gold, frankincense, and myrrh!";
  } else if (diffCalendarDays(date, baptismDate) === 0) {
    seasonId = "christmas";
    seasonName = "Christmas Time";
    title = "The Baptism of the Lord";
    subtitle = "Conclusion of Christmas Time";
    rank = "feast";
    color = "white";
    lectionaryKey = "feast_baptism_of_lord";
    kidSummary =
      "Jesus is baptized in the Jordan River, and God the Father says from Heaven: 'This is my beloved Son!'";
  } else if (diffCalendarDays(date, holyFamilyDate) === 0) {
    seasonId = "christmas";
    seasonName = "Christmas Time";
    title = "The Holy Family of Jesus, Mary, and Joseph";
    rank = "feast";
    color = "white";
    lectionaryKey = "feast_holy_family";
    kidSummary =
      "We pray for our own families today, asking Jesus, Mary, and Joseph to fill our home with love and patience.";
  } else if (diffCalendarDays(date, ascensionDate) === 0) {
    title = "The Ascension of the Lord";
    subtitle = ascensionTransferredToSunday
      ? "Transferred to the 7th Sunday of Easter"
      : "40th Day of Easter";
    rank = "solemnity";
    color = "white";
    lectionaryKey = `solemnity_ascension_${sundayCycle}`;
    feastCode = "ascension";
    kidSummary =
      "Jesus rises into Heaven to prepare a place for us, and promises to stay with us always!";
  } else if (
    ascensionTransferredToSunday &&
    diffCalendarDays(date, ascensionThu) === 0
  ) {
    secondaryCelebrations.push(
      "Traditional Ascension Thursday (observed in US Provinces of Boston, Hartford, New York, Omaha & Philadelphia)",
    );
  } else if (diffCalendarDays(date, trinitySunday) === 0) {
    title = "The Most Holy Trinity";
    subtitle = "One God in Three Divine Persons";
    rank = "solemnity";
    color = "white";
    lectionaryKey = `solemnity_trinity_${sundayCycle}`;
    kidSummary =
      "We praise the Father, the Son, and the Holy Spirit—One God who is pure Love!";
  } else if (diffCalendarDays(date, corpusChristiDate) === 0) {
    title = "The Most Holy Body and Blood of Christ (Corpus Christi)";
    rank = "solemnity";
    color = "white";
    lectionaryKey = `solemnity_corpus_christi_${sundayCycle}`;
    feastCode = "corpus_christi";
    kidSummary =
      "Today we thank Jesus for giving Himself to us really and truly in the Holy Eucharist!";
  } else if (diffCalendarDays(date, sacredHeart) === 0) {
    title = "The Most Sacred Heart of Jesus";
    rank = "solemnity";
    color = "white";
    lectionaryKey = `solemnity_sacred_heart_${sundayCycle}`;
    kidSummary =
      "Jesus' Heart burns with love for you and forgives every sin when we come to Him with a sorry heart.";
  } else if (diffCalendarDays(date, immaculateHeart) === 0) {
    secondaryCelebrations.push(title);
    title = "The Immaculate Heart of the Blessed Virgin Mary";
    rank = "memorial";
    color = "white";
  } else if (diffCalendarDays(date, addCalendarDays(pentecost, 1)) === 0) {
    secondaryCelebrations.push(title);
    title = "The Blessed Virgin Mary, Mother of the Church";
    rank = "memorial";
    color = "white";
  }

  // Handle transferred major Solemnities (St. Joseph, Annunciation, Immaculate Conception)
  if (diffCalendarDays(date, stJoseph) === 0) {
    title = "St. Joseph, Spouse of the Blessed Virgin Mary";
    subtitle =
      month === 3 && day !== 19 ? "Transferred Solemnity" : undefined;
    rank = "solemnity";
    color = "white";
    lectionaryKey = "solemnity_st_joseph";
    feastCode = "st_joseph";
    kidSummary =
      "Today we honor St. Joseph, the strong and gentle foster-father of Jesus who worked hard and protected the Holy Family.";
  } else if (diffCalendarDays(date, annunciation) === 0) {
    title = "The Annunciation of the Lord";
    subtitle =
      month === 3 && day !== 25 ? "Transferred Solemnity" : undefined;
    rank = "solemnity";
    color = "white";
    lectionaryKey = "solemnity_annunciation";
    kidSummary =
      "The Angel Gabriel visits Mary to ask if she will be the Mother of Jesus, and Mary joyfully says 'Yes' to God!";
  } else if (diffCalendarDays(date, immaculateConception) === 0) {
    title = "The Immaculate Conception of the Blessed Virgin Mary";
    subtitle = immaculateWasSunday
      ? "Transferred from Sunday of Advent"
      : undefined;
    rank = "solemnity";
    color = "white";
    lectionaryKey = "solemnity_immaculate_conception";
    feastCode = "immaculate_conception";
    kidSummary =
      "From the very first moment of her life, God kept Mary completely free from sin so she could be the pure Mother of Jesus.";
  } else {
    // Apply fixed Sanctoral celebrations according to Table of Liturgical Days precedence
    const fixed = findFixedCelebration(month, day);
    const isProtectedTemporal =
      isAshWednesday ||
      seasonId === "triduum" ||
      (diffEaster >= -7 && diffEaster <= 7) || // Holy Week & Easter Octave
      diffCalendarDays(date, epiphanyDate) === 0 ||
      diffCalendarDays(date, baptismDate) === 0 ||
      diffCalendarDays(date, holyFamilyDate) === 0 ||
      diffCalendarDays(date, ascensionDate) === 0 ||
      diffCalendarDays(date, pentecost) === 0 ||
      diffCalendarDays(date, trinitySunday) === 0 ||
      diffCalendarDays(date, corpusChristiDate) === 0 ||
      diffCalendarDays(date, sacredHeart) === 0 ||
      diffCalendarDays(date, christTheKing) === 0;

    // Skip original un-transferred date of St. Joseph / Annunciation / Immaculate Conception if it was moved
    const wasMovedAway =
      (month === 3 && day === 19 && diffCalendarDays(date, stJoseph) !== 0) ||
      (month === 3 &&
        day === 25 &&
        diffCalendarDays(date, annunciation) !== 0) ||
      (month === 12 &&
        day === 8 &&
        diffCalendarDays(date, immaculateConception) !== 0);

    if (fixed && !isProtectedTemporal && !wasMovedAway) {
      const isPrivilegedSeasonSunday =
        isSunday &&
        (seasonId === "advent" ||
          seasonId === "lent" ||
          seasonId === "easter");
      const isOrdinarySunday = isSunday && seasonId === "ordinary_time";
      const isLentWeekday =
        !isSunday &&
        seasonId === "lent" &&
        diffCalendarDays(date, ashWednesday) > 0;
      const isLateAdventWeekday =
        !isSunday && seasonId === "advent" && month === 12 && day >= 17;

      const fixedOverrides =
        (fixed.rank === "solemnity" && !isPrivilegedSeasonSunday) ||
        (fixed.rank === "feast" &&
          !isPrivilegedSeasonSunday &&
          (!isOrdinarySunday || fixed.overridesOrdinarySunday === true)) || // Feasts of the Lord override Ordinary Sundays
        (fixed.rank === "commemoration" &&
          !isPrivilegedSeasonSunday &&
          fixed.overridesOrdinarySunday === true) || // All Souls' Day overrides Ordinary Time Sundays & weekdays (UNLY Table #3)
        ((fixed.rank === "memorial" || fixed.rank === "optional_memorial") &&
          !isSunday &&
          !isLentWeekday &&
          !isLateAdventWeekday);

      if (fixedOverrides) {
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
        if (fixed.kidSummary) {
          kidSummary = fixed.kidSummary;
        }
      } else {
        secondaryCelebrations.push(fixed.title);
      }

      // Check fixed Holy Day codes
      if (month === 1 && day === 1) feastCode = "mary_mother_of_god";
      if (month === 3 && day === 17) feastCode = "st_patrick";
      if (month === 6 && day === 29) feastCode = "peter_paul";
      if (month === 8 && day === 15) feastCode = "assumption";
      if (month === 11 && day === 1) feastCode = "all_saints";
      if (month === 12 && day === 25) feastCode = "christmas";
    }
  }

  const holyDayInfo = evaluateLatinHolyDay({
    date,
    region,
    feastCode,
    immaculateWasTransferred:
      feastCode === "immaculate_conception" && immaculateWasSunday,
  });

  // Sunday itself is always a day of obligation under CIC Can. 1246 §1,
  // while isHolyDayOfObligation distinguishes non-Sunday Holy Days (or major obligatory feasts like Christmas/Ascension).
  const isSolemnity = rank === "solemnity";

  const fasting = resolveFastingRule({
    date,
    riteId: "roman_ordinary",
    calendarConfig: config,
    seasonId,
    isSolemnityOrGreatFeast: isSolemnity && !isGoodFriday && !isSunday,
    isAshWednesday,
    isGoodFriday,
  });

  return {
    dateKey,
    riteId: "roman_ordinary",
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
    isHolyDayOfObligation: holyDayInfo.isHolyDayOfObligation,
    holyDayNote: holyDayInfo.holyDayNote,
    isVoluntaryTraditionalObservance: false,
    sundayCycle,
    weekdayCycle,
    fasting,
    lectionaryKey,
    marianAntiphonId,
    isEastertide,
    kidSummary,
  };
}
