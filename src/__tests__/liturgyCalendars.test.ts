import {
  DEFAULT_LITURGICAL_CALENDAR_CONFIG,
  LECTIONARY_ENTRIES,
  ROSARY_MYSTERIES,
  STATIONS_OF_THE_CROSS,
  addCalendarDays,
  buildByzantineOrder,
  buildComplineOrder,
  buildRoman1962Order,
  buildRomanOrdinaryOrder,
  computeByzantineOctoechosTone,
  computeByzantinePascha,
  computeGregorianEaster,
  computeJulianEasterInGregorian,
  getLiturgicalDay,
  getLiturgicalMonth,
  getLiturgyOrderForDay,
  getScripturePassage,
  getSundayCycle,
  getWeekdayCycle,
  isStBasilLiturgyDay,
  makeLocalNoonDate,
  toDateKey,
} from "@/liturgy";
import type { LiturgicalCalendarConfig, LiturgicalRiteId } from "@/types";

const ALL_RITES: LiturgicalRiteId[] = [
  "roman_ordinary",
  "roman_1962",
  "ordinariate_dw",
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

describe("Paschal Computus (Gregorian & Julian) and Seasonal Dates", () => {
  it("computes Gregorian Easter accurately for 2025–2028", () => {
    expect(toDateKey(computeGregorianEaster(2025))).toBe("2025-04-20");
    expect(toDateKey(computeGregorianEaster(2026))).toBe("2026-04-05");
    expect(toDateKey(computeGregorianEaster(2027))).toBe("2027-03-28");
    expect(toDateKey(computeGregorianEaster(2028))).toBe("2028-04-16");
  });

  it("computes Julian Easter in the Gregorian calendar accurately for 2025–2028", () => {
    expect(toDateKey(computeJulianEasterInGregorian(2025))).toBe("2025-04-20");
    expect(toDateKey(computeJulianEasterInGregorian(2026))).toBe("2026-04-12");
    expect(toDateKey(computeJulianEasterInGregorian(2027))).toBe("2027-05-02");
    expect(toDateKey(computeJulianEasterInGregorian(2028))).toBe("2028-04-16");
  });

  it("computes Ash Wednesday 2026 (2026-02-18) for Roman Ordinary & 1962 and Septuagesima 2026 (2026-02-01)", () => {
    const ashWed = makeLocalNoonDate(2026, 2, 18);
    const romanAsh = getLiturgicalDay(ashWed, "roman_ordinary");
    const tlmAsh = getLiturgicalDay(ashWed, "roman_1962");

    expect(romanAsh.dateKey).toBe("2026-02-18");
    expect(romanAsh.title).toMatch(/Ash Wednesday/i);
    expect(romanAsh.fasting.isBindingObligation).toBe(true);
    expect(romanAsh.fasting.level).toBe("fast_and_abstinence");

    expect(tlmAsh.dateKey).toBe("2026-02-18");
    expect(tlmAsh.title).toMatch(/Ash Wednesday/i);
    expect(tlmAsh.fasting.isBindingObligation).toBe(true);

    // Septuagesima 2026 = Easter (2026-04-05) - 63 days = 2026-02-01
    const easter2026 = computeGregorianEaster(2026);
    const septuagesimaDate = addCalendarDays(easter2026, -63);
    expect(toDateKey(septuagesimaDate)).toBe("2026-02-01");

    const septDay = getLiturgicalDay(septuagesimaDate, "roman_1962");
    expect(septDay.title).toMatch(/Septuagesima/i);
    expect(septDay.color).toBe("violet");
  });

  it("computes Byzantine Clean Monday 2026 for both Gregorian (2026-02-16) and Julian (2026-02-23) Paschalions", () => {
    const gregConfig: LiturgicalCalendarConfig = {
      ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
      calendarStyle: "gregorian",
      paschalion: "gregorian",
      easternParticularLaw: "ruthenian_us",
    };
    const julianConfig: LiturgicalCalendarConfig = {
      ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
      calendarStyle: "gregorian",
      paschalion: "julian",
      easternParticularLaw: "ukrainian",
    };

    expect(toDateKey(computeByzantinePascha(2026, "gregorian"))).toBe("2026-04-05");
    expect(toDateKey(computeByzantinePascha(2026, "julian"))).toBe("2026-04-12");

    const cleanMonGreg = getLiturgicalDay(
      makeLocalNoonDate(2026, 2, 16),
      "byzantine_catholic",
      gregConfig,
    );
    expect(cleanMonGreg.title).toMatch(/Clean Monday/i);
    expect(cleanMonGreg.fasting.level).toBe("strict_fast");
    expect(cleanMonGreg.fasting.isBindingObligation).toBe(true);

    const cleanMonJulian = getLiturgicalDay(
      makeLocalNoonDate(2026, 2, 23),
      "byzantine_catholic",
      julianConfig,
    );
    expect(cleanMonJulian.title).toMatch(/Clean Monday/i);
    expect(cleanMonJulian.fasting.level).toBe("strict_fast");
    expect(cleanMonJulian.fasting.isBindingObligation).toBe(true);
  });

  it("computes Byzantine Octoechos Tone progression accurately from Thomas Sunday (+7) through +63", () => {
    for (const paschalion of ["gregorian", "julian"] as const) {
      const pascha = computeByzantinePascha(2026, paschalion);

      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 7), paschalion)).toBe(1); // Thomas Sunday
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 14), paschalion)).toBe(2);
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 21), paschalion)).toBe(3);
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 28), paschalion)).toBe(4);
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 35), paschalion)).toBe(5);
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 42), paschalion)).toBe(6);
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 49), paschalion)).toBe(7); // Pentecost
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 56), paschalion)).toBe(8); // All Saints
      expect(computeByzantineOctoechosTone(addCalendarDays(pascha, 63), paschalion)).toBe(1); // Wraps to Tone 1
    }
  });

  it("computes Advent Sunday Cycle (A/B/C) and Weekday Year (I/II) accurately", () => {
    expect(getSundayCycle(makeLocalNoonDate(2024, 12, 1))).toBe("C");
    expect(getSundayCycle(makeLocalNoonDate(2025, 11, 30))).toBe("A");
    expect(getSundayCycle(makeLocalNoonDate(2026, 11, 29))).toBe("B");

    expect(getWeekdayCycle(makeLocalNoonDate(2025, 6, 10))).toBe("I");
    expect(getWeekdayCycle(makeLocalNoonDate(2026, 6, 10))).toBe("II");
  });
});

describe("Canonical Rules, 1962 Voluntary Observances, CCEO Holy Days & 5-Year Sweep", () => {
  it("marks Roman 1962 Ember Days and Traditional Vigils as voluntary traditional observances (never binding or Holy Days)", () => {
    const tlmConfig: LiturgicalCalendarConfig = {
      ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
      showVoluntaryTraditionalFasts: true,
    };

    // Non-Friday Ember Days and Vigils
    const voluntaryDates = [
      makeLocalNoonDate(2026, 2, 25), // Lent Ember Wednesday
      makeLocalNoonDate(2026, 2, 28), // Lent Ember Saturday
      makeLocalNoonDate(2026, 6, 23), // Vigil of St. John the Baptist (Tuesday)
      makeLocalNoonDate(2025, 8, 14), // Vigil of the Assumption (Thursday)
      makeLocalNoonDate(2026, 12, 24), // Vigil of Christmas (Thursday)
    ];

    for (const date of voluntaryDates) {
      const day = getLiturgicalDay(date, "roman_1962", tlmConfig);
      expect(day.isVoluntaryTraditionalObservance).toBe(true);
      expect(day.fasting.isBindingObligation).toBe(false);
      expect(day.isHolyDayOfObligation).toBe(false);
    }

    // Across an entire year (2026), EVERY day marked isVoluntaryTraditionalObservance must obey CIC 1983
    for (let month = 0; month < 12; month++) {
      const days = getLiturgicalMonth(2026, month, "roman_1962", tlmConfig);
      for (const day of days) {
        if (day.isVoluntaryTraditionalObservance) {
          expect(day.fasting.isBindingObligation).toBe(false);
          expect(day.isHolyDayOfObligation).toBe(false);
        }
      }
    }
  });

  it("enforces Byzantine CCEO Can. 880 §3 5 universal Holy Days and NEVER marks Ash Wednesday as a Byzantine Holy Day", () => {
    const byzConfig: LiturgicalCalendarConfig = {
      ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
      calendarStyle: "gregorian",
      paschalion: "gregorian",
      easternParticularLaw: "ruthenian_us",
    };

    const pascha2026 = computeByzantinePascha(2026, "gregorian");
    const ascension2026 = addCalendarDays(pascha2026, 39);

    const fiveUniversalDates = [
      makeLocalNoonDate(2026, 1, 6), // Theophany
      ascension2026, // Ascension (Pascha + 39)
      makeLocalNoonDate(2026, 6, 29), // Sts. Peter & Paul
      makeLocalNoonDate(2026, 8, 15), // Dormition
      makeLocalNoonDate(2026, 12, 25), // Nativity
    ];

    for (const d of fiveUniversalDates) {
      const info = getLiturgicalDay(d, "byzantine_catholic", byzConfig);
      expect(info.isHolyDayOfObligation).toBe(true);
      expect(info.holyDayNote).toContain("CCEO Can. 880");
    }

    // Ash Wednesday (Latin) must NEVER be a Byzantine Holy Day of Obligation
    const latinAshWed = getLiturgicalDay(
      makeLocalNoonDate(2026, 2, 18),
      "byzantine_catholic",
      byzConfig,
    );
    expect(latinAshWed.isHolyDayOfObligation).toBe(false);
    expect(latinAshWed.title).not.toMatch(/Ash Wednesday/i);
  });

  it("completes a 5-year daily zero-crash sweep (2025–2029) across ALL 6 Catholic rites", () => {
    for (const riteId of ALL_RITES) {
      let dayCount = 0;
      for (let year = 2025; year <= 2029; year++) {
        for (let month = 0; month < 12; month++) {
          const days = getLiturgicalMonth(year, month, riteId);
          for (const day of days) {
            dayCount++;
            expect(day.riteId).toBe(riteId);
            expect(day.dateKey).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(day.title.trim().length).toBeGreaterThan(0);
            expect(day.seasonName.trim().length).toBeGreaterThan(0);
            expect(day.fasting.exemptionsNote.trim().length).toBeGreaterThan(0);
          }
        }
      }
      // 2025..2029 includes leap year 2028 => 365*4 + 366 = 1826 days
      expect(dayCount).toBe(1826);
    }
  });
});

describe("Pew Mode Liturgy Orders (All 6 Catholic Rites)", () => {
  it("builds non-empty sections cleanly for all 6 rites", () => {
    const sunday = makeLocalNoonDate(2026, 7, 12);
    for (const riteId of ALL_RITES) {
      const day = getLiturgicalDay(sunday, riteId);
      const order = getLiturgyOrderForDay(day);
      expect(order.riteId).toBe(riteId);
      expect(order.title.length).toBeGreaterThan(0);
      expect(order.sections.length).toBeGreaterThan(0);
      for (const section of order.sections) {
        expect(section.elements.length).toBeGreaterThan(0);
      }
    }
  });

  it("applies the Good Friday no-consecration rubric in the Roman Ordinary Form", () => {
    const goodFriday = getLiturgicalDay(makeLocalNoonDate(2026, 4, 3), "roman_ordinary");
    const order = buildRomanOrdinaryOrder(goodFriday);
    const allElements = order.sections.flatMap((s) => s.elements);

    const noMassRubric = allElements.find((el) => el.id === "gf-rubric-no-mass");
    expect(noMassRubric).toBeDefined();
    expect(noMassRubric?.title).toMatch(/No Eucharistic Consecration/i);
    expect(noMassRubric?.text).toMatch(/does not celebrate the Eucharistic Sacrifice/i);
  });

  it("suppresses Psalm 42 (Iudica me) during 1962 Passiontide and toggles 1962 Leonine Prayers ON/OFF", () => {
    // Passion Sunday 2026 = Easter (Apr 5) - 14 days = March 22, 2026
    const passionSunday = getLiturgicalDay(makeLocalNoonDate(2026, 3, 22), "roman_1962");
    expect(passionSunday.isPassiontide).toBe(true);

    const passionOrder = buildRoman1962Order(passionSunday, {
      showLeoninePrayers1962: true,
    });
    const passionIds = passionOrder.sections.flatMap((s) => s.elements.map((e) => e.id));
    expect(passionIds).toContain("tlm-iudica-omitted-passiontide");
    expect(passionIds).not.toContain("tlm-psalm-42");
    expect(passionOrder.sections.some((s) => s.id === "tlm-leonine")).toBe(true);

    // Ordinary Sunday outside Passiontide includes Iudica me, and respects Leonine toggle OFF
    const ordinarySunday = getLiturgicalDay(makeLocalNoonDate(2026, 7, 12), "roman_1962");
    expect(ordinarySunday.isPassiontide).toBe(false);

    const ordOrderNoLeonine = buildRoman1962Order(ordinarySunday, {
      showLeoninePrayers1962: false,
    });
    const ordIds = ordOrderNoLeonine.sections.flatMap((s) => s.elements.map((e) => e.id));
    expect(ordIds).toContain("tlm-psalm-42");
    expect(ordIds).not.toContain("tlm-iudica-omitted-passiontide");
    expect(ordOrderNoLeonine.sections.some((s) => s.id === "tlm-leonine")).toBe(false);
  });

  it("auto-switches Byzantine Catholic Divine Liturgy to St. Basil on Lenten Sundays and January 1", () => {
    const byzConfig: LiturgicalCalendarConfig = {
      ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
      calendarStyle: "gregorian",
      paschalion: "gregorian",
    };

    // Jan 1 (Feast of St. Basil)
    const jan1 = getLiturgicalDay(makeLocalNoonDate(2026, 1, 1), "byzantine_catholic", byzConfig);
    expect(isStBasilLiturgyDay(jan1)).toBe(true);
    expect(buildByzantineOrder(jan1).title).toMatch(/Basil the Great/i);

    // All 5 Sundays of Great Lent 2026 (Pascha Apr 5 -> -42, -35, -28, -21, -14)
    const pascha2026 = computeByzantinePascha(2026, "gregorian");
    for (const offset of [-42, -35, -28, -21, -14]) {
      const lentSun = getLiturgicalDay(
        addCalendarDays(pascha2026, offset),
        "byzantine_catholic",
        byzConfig,
      );
      expect(isStBasilLiturgyDay(lentSun)).toBe(true);
      expect(buildByzantineOrder(lentSun).title).toMatch(/Basil the Great/i);
    }

    // Ordinary Sunday after Pentecost uses St. John Chrysostom
    const ordSun = getLiturgicalDay(makeLocalNoonDate(2026, 7, 12), "byzantine_catholic", byzConfig);
    expect(isStBasilLiturgyDay(ordSun)).toBe(false);
    expect(buildByzantineOrder(ordSun).title).toMatch(/John Chrysostom/i);
  });
});

describe("Offline WEB-CE Bible Citation Integrity", () => {
  it("resolves EVERY citation in LECTIONARY_ENTRIES with verses.length > 0", () => {
    const entries = Object.values(LECTIONARY_ENTRIES);
    expect(entries.length).toBeGreaterThan(100);

    const unresolved: string[] = [];
    for (const item of entries) {
      const citations = [
        item.firstReading?.citation,
        item.responsorialPsalm?.citation,
        item.secondReading?.citation,
        item.gospel.citation,
      ].filter((c): c is string => Boolean(c));

      for (const citation of citations) {
        const passage = getScripturePassage(citation);
        if (passage.verses.length === 0) {
          unresolved.push(`${item.key}: ${citation}`);
        }
      }
    }

    expect(unresolved).toEqual([]);
  });

  it("resolves EVERY citation in ROSARY_MYSTERIES, STATIONS_OF_THE_CROSS, and buildComplineOrder with verses.length > 0", () => {
    // 1. All 20 Rosary Mysteries
    const allMysteries = Object.values(ROSARY_MYSTERIES).flat();
    expect(allMysteries).toHaveLength(20);
    for (const mystery of allMysteries) {
      const passage = getScripturePassage(mystery.scriptureCitation);
      expect(passage.verses.length).toBeGreaterThan(0);
    }

    // 2. All 14 Stations of the Cross
    expect(STATIONS_OF_THE_CROSS).toHaveLength(14);
    for (const station of STATIONS_OF_THE_CROSS) {
      const passage = getScripturePassage(station.scriptureCitation);
      expect(passage.verses.length).toBeGreaterThan(0);
    }

    // 3. Compline citations (Roman Sunday & Weekday + Byzantine Eastern Compline)
    const sampleDays = [
      { day: getLiturgicalDay(makeLocalNoonDate(2026, 7, 12), "roman_ordinary"), rite: "roman_ordinary" as const },
      { day: getLiturgicalDay(makeLocalNoonDate(2026, 7, 14), "roman_ordinary"), rite: "roman_ordinary" as const },
      { day: getLiturgicalDay(makeLocalNoonDate(2026, 7, 12), "byzantine_catholic"), rite: "byzantine_catholic" as const },
    ];

    let checkedComplineCitations = 0;
    for (const { day, rite } of sampleDays) {
      const compline = buildComplineOrder(day, rite);
      for (const step of compline.steps) {
        if (step.scriptureCitation) {
          checkedComplineCitations++;
          const passage = getScripturePassage(step.scriptureCitation);
          expect(passage.verses.length).toBeGreaterThan(0);
        }
      }
    }
    expect(checkedComplineCitations).toBeGreaterThanOrEqual(8);
  });
});
