import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import {
  EASTERN_EXEMPTIONS_SUMMARY,
  EXEMPTIONS_SUMMARY,
  STATIONS_INDULGENCE_METADATA,
  STATIONS_OF_THE_CROSS,
  buildChotkiSequence,
  buildDivineMercySequence,
  buildKidDecadeSequence,
  buildRosaryBeadSequence,
  buildStMichaelChapletSequence,
  computeEucharisticFastStatus,
  getAngelusOrReginaCaeli,
  getLiturgicalDay,
  getMarianAntiphon,
  getRecommendedRosaryMysterySet,
  getScripturePassage,
  makeLocalNoonDate,
} from "@/liturgy";
import {
  computeNextParishConfessionSlot,
  defaultSettings,
  formatJournalAsMarkdown,
} from "@/services/domain";
import {
  syncAllNotifications,
  type NotificationSyncSnapshot,
} from "@/services/notifications";
import { clearAllStorage, storageKeys } from "@/services/storage";
import type {
  AppNotificationGroup,
  EucharisticFastState,
  JournalEntry,
  JournalMode,
  ParishConfessionSlot,
  RosaryMysterySetId,
} from "@/types";

const mockSchedule = Notifications.scheduleNotificationAsync as jest.Mock;
const mockGetPermissions = Notifications.getPermissionsAsync as jest.Mock;
const mockRequestPermissions = Notifications.requestPermissionsAsync as jest.Mock;

describe("Rosary, Chaplets, Chotki & Kid Decade Bead Sequences", () => {
  it("builds exact 59-bead Holy Rosary sequences (6 Our Fathers + 53 Hail Marys) for all 4 mystery sets", () => {
    const sets: RosaryMysterySetId[] = ["joyful", "luminous", "sorrowful", "glorious"];

    for (const set of sets) {
      const steps = buildRosaryBeadSequence(set);
      const ourFathers = steps.filter((s) => s.type === "our_father");
      const hailMarys = steps.filter((s) => s.type === "hail_mary");
      const gloryBes = steps.filter((s) => s.type === "glory_be");
      const crucifix = steps.filter((s) => s.type === "crucifix");
      const closing = steps.filter((s) => s.type === "closing");

      expect(ourFathers).toHaveLength(6);
      expect(hailMarys).toHaveLength(53);
      expect(ourFathers.length + hailMarys.length).toBe(59);
      expect(gloryBes).toHaveLength(6);
      expect(crucifix).toHaveLength(1);
      expect(closing).toHaveLength(1);
      expect(steps).toHaveLength(67);

      // Every step has sequential index
      steps.forEach((step, idx) => {
        expect(step.index).toBe(idx);
      });
    }
  });

  it("auto-selects 20-mystery and 15-mystery Rosary sets accurately by day of week and season", () => {
    // 2026-06-08 is Monday, 09 Tue, 10 Wed, 11 Thu, 12 Fri, 13 Sat, 14 Sun
    const mon = makeLocalNoonDate(2026, 6, 8);
    const tue = makeLocalNoonDate(2026, 6, 9);
    const wed = makeLocalNoonDate(2026, 6, 10);
    const thu = makeLocalNoonDate(2026, 6, 11);
    const fri = makeLocalNoonDate(2026, 6, 12);
    const sat = makeLocalNoonDate(2026, 6, 13);
    const sun = makeLocalNoonDate(2026, 6, 14);

    // Standard 20-mystery cycle
    expect(getRecommendedRosaryMysterySet(mon, "ordinary", false)).toBe("joyful");
    expect(getRecommendedRosaryMysterySet(tue, "ordinary", false)).toBe("sorrowful");
    expect(getRecommendedRosaryMysterySet(wed, "ordinary", false)).toBe("glorious");
    expect(getRecommendedRosaryMysterySet(thu, "ordinary", false)).toBe("luminous");
    expect(getRecommendedRosaryMysterySet(fri, "ordinary", false)).toBe("sorrowful");
    expect(getRecommendedRosaryMysterySet(sat, "ordinary", false)).toBe("joyful");

    // Traditional 15-mystery cycle (Thu=Joyful, Sat=Glorious)
    expect(getRecommendedRosaryMysterySet(mon, "ordinary", true)).toBe("joyful");
    expect(getRecommendedRosaryMysterySet(tue, "ordinary", true)).toBe("sorrowful");
    expect(getRecommendedRosaryMysterySet(wed, "ordinary", true)).toBe("glorious");
    expect(getRecommendedRosaryMysterySet(thu, "ordinary", true)).toBe("joyful");
    expect(getRecommendedRosaryMysterySet(fri, "ordinary", true)).toBe("sorrowful");
    expect(getRecommendedRosaryMysterySet(sat, "ordinary", true)).toBe("glorious");

    // Seasonal Sundays (both cycles)
    for (const traditional of [false, true]) {
      expect(getRecommendedRosaryMysterySet(sun, "advent", traditional)).toBe("joyful");
      expect(getRecommendedRosaryMysterySet(sun, "christmas", traditional)).toBe("joyful");
      expect(getRecommendedRosaryMysterySet(sun, "lent", traditional)).toBe("sorrowful");
      expect(getRecommendedRosaryMysterySet(sun, "great_lent", traditional)).toBe("sorrowful");
      expect(getRecommendedRosaryMysterySet(sun, "easter", traditional)).toBe("glorious");
      expect(getRecommendedRosaryMysterySet(sun, "ordinary", traditional)).toBe("glorious");
    }
  });

  it("builds complete Divine Mercy Chaplet and St. Michael Chaplet sequences", () => {
    const dm = buildDivineMercySequence();
    expect(dm.filter((s) => s.type === "eternal_father")).toHaveLength(5);
    expect(dm.filter((s) => s.type === "sorrowful_passion")).toHaveLength(50);
    expect(dm.filter((s) => s.type === "holy_god")).toHaveLength(3);
    expect(dm[dm.length - 1].type).toBe("closing");

    const stm = buildStMichaelChapletSequence();
    expect(stm.filter((s) => s.type === "salutation")).toHaveLength(9);
    expect(stm.filter((s) => s.type === "hail_mary")).toHaveLength(27);
    expect(stm.filter((s) => s.type === "our_father")).toHaveLength(4);
    expect(stm[stm.length - 1].type).toBe("closing");
  });

  it("builds Byzantine Chotki (33/50/100/free) with knots & dividers and Kid 1-Decade Rosary", () => {
    const c33 = buildChotkiSequence(33);
    expect(c33.filter((s) => s.type === "chotki_knot")).toHaveLength(33);
    expect(c33.filter((s) => s.type === "chotki_divider")).toHaveLength(3); // after 10, 20, 30

    const c50 = buildChotkiSequence(50);
    expect(c50.filter((s) => s.type === "chotki_knot")).toHaveLength(50);
    expect(c50.filter((s) => s.type === "chotki_divider")).toHaveLength(4); // after 10, 20, 30, 40

    const c100 = buildChotkiSequence(100);
    expect(c100.filter((s) => s.type === "chotki_knot")).toHaveLength(100);
    expect(c100.filter((s) => s.type === "chotki_divider")).toHaveLength(3); // after 25, 50, 75

    const cFree = buildChotkiSequence(0);
    expect(cFree.filter((s) => s.type === "chotki_knot")).toHaveLength(100);
    expect(cFree.filter((s) => s.type === "chotki_divider")).toHaveLength(3);
    expect(cFree[0].rubric).toMatch(/open-count/i);

    const kid = buildKidDecadeSequence("joyful", 0);
    expect(kid.filter((s) => s.type === "mystery")).toHaveLength(1);
    expect(kid.filter((s) => s.type === "our_father")).toHaveLength(1);
    expect(kid.filter((s) => s.type === "hail_mary")).toHaveLength(10);
    expect(kid.filter((s) => s.type === "glory_be")).toHaveLength(1);
  });
});

describe("Angelus / Regina Caeli, Seasonal Marian Antiphons & 14 Stations of the Cross", () => {
  it("switches Angelus ↔ Regina Caeli seasonally and exposes all 4 Seasonal Marian Antiphons", () => {
    const lentDay = getLiturgicalDay(makeLocalNoonDate(2026, 3, 10), "roman_ordinary");
    const easterDay = getLiturgicalDay(makeLocalNoonDate(2026, 4, 15), "roman_ordinary");
    const adventDay = getLiturgicalDay(makeLocalNoonDate(2026, 12, 10), "roman_ordinary");
    const ordDay = getLiturgicalDay(makeLocalNoonDate(2026, 8, 10), "roman_ordinary");

    expect(lentDay.isEastertide).toBe(false);
    expect(easterDay.isEastertide).toBe(true);

    const angelus = getAngelusOrReginaCaeli(lentDay.isEastertide);
    const regina = getAngelusOrReginaCaeli(easterDay.isEastertide);
    expect(angelus.id).toBe("angelus");
    expect(angelus.title).toContain("Angelus");
    expect(regina.id).toBe("regina_caeli");
    expect(regina.title).toContain("Regina Caeli");

    // All 4 Seasonal Marian Antiphons
    expect(adventDay.marianAntiphonId).toBe("alma_redemptoris");
    expect(lentDay.marianAntiphonId).toBe("ave_regina");
    expect(easterDay.marianAntiphonId).toBe("regina_caeli");
    expect(ordDay.marianAntiphonId).toBe("salve_regina");

    expect(getMarianAntiphon("alma_redemptoris").title).toBe("Alma Redemptoris Mater");
    expect(getMarianAntiphon("ave_regina").title).toBe("Ave Regina Caelorum");
    expect(getMarianAntiphon("regina_caeli").title).toBe("Regina Caeli");
    expect(getMarianAntiphon("salve_regina").title).toBe("Salve Regina");
  });

  it("provides all 14 Stations of the Cross with resolving WEB-CE citations and Grant 13 §2 metadata", () => {
    expect(STATIONS_OF_THE_CROSS).toHaveLength(14);
    expect(STATIONS_INDULGENCE_METADATA.grantRef).toContain("Grant 13 §2");
    expect(STATIONS_INDULGENCE_METADATA.type).toBe("plenary");

    STATIONS_OF_THE_CROSS.forEach((station, idx) => {
      expect(station.number).toBe(idx + 1);
      expect(station.title.length).toBeGreaterThan(0);
      expect(station.meditation.length).toBeGreaterThan(20);
      expect(station.prayer.length).toBeGreaterThan(20);
      expect(station.stabatMaterLatin.length).toBeGreaterThan(10);
      expect(station.stabatMaterEnglish.length).toBeGreaterThan(10);

      const passage = getScripturePassage(station.scriptureCitation);
      expect(passage.verses.length).toBeGreaterThan(0);
    });
  });
});

describe("Eucharistic Fast Timer, Parish Confession Slots & 8-Mode Markdown Journal", () => {
  it("computes Eucharistic fast status accurately for null, active, halfway, and complete states with exemptions text", () => {
    expect(EXEMPTIONS_SUMMARY).toMatch(/elderly|ill|pregnant|exempt|excused/i);
    expect(EASTERN_EXEMPTIONS_SUMMARY).toMatch(/elderly|sick|pregnant|excused/i);

    const idle = computeEucharisticFastStatus(null);
    expect(idle.active).toBe(false);
    expect(idle.isComplete).toBe(false);
    expect(idle.progressRatio).toBe(0);
    expect(idle.canonicalNote).toContain("CIC Can. 919");
    expect(idle.canonicalNote).toMatch(/exempt/i);

    const start = new Date("2026-06-07T09:00:00.000Z");
    const target = new Date("2026-06-07T10:00:00.000Z");
    const fast: EucharisticFastState = {
      fastStartAt: start.toISOString(),
      startedAt: start.toISOString(),
      durationMinutes: 60,
      targetCommunionAt: target.toISOString(),
      notifyOnComplete: true,
    };

    const atStart = computeEucharisticFastStatus(fast, start);
    expect(atStart.active).toBe(true);
    expect(atStart.isComplete).toBe(false);
    expect(atStart.remainingMinutes).toBe(60);
    expect(atStart.remainingSeconds).toBe(0);
    expect(atStart.progressRatio).toBeCloseTo(0, 4);

    const halfway = computeEucharisticFastStatus(fast, new Date("2026-06-07T09:30:00.000Z"));
    expect(halfway.active).toBe(true);
    expect(halfway.isComplete).toBe(false);
    expect(halfway.remainingMinutes).toBe(30);
    expect(halfway.remainingSeconds).toBe(0);
    expect(halfway.progressRatio).toBeCloseTo(0.5, 4);

    const complete = computeEucharisticFastStatus(fast, new Date("2026-06-07T10:05:00.000Z"));
    expect(complete.active).toBe(true);
    expect(complete.isComplete).toBe(true);
    expect(complete.remainingMinutes).toBe(0);
    expect(complete.remainingSeconds).toBe(0);
    expect(complete.progressRatio).toBe(1);
  });

  it("computes next parish confession slot across same-day, next-week wrap, and multiple slots", () => {
    // Thursday May 14, 2026 at 14:00 (dayOfWeek = 4)
    const thu2pm = new Date(2026, 4, 14, 14, 0, 0);
    const slots: ParishConfessionSlot[] = [
      {
        id: "thu_evening",
        parishName: "St. Joseph",
        dayOfWeek: 4,
        startHour: 17,
        startMinute: 0,
        endHour: 18,
        endMinute: 0,
        reminderEnabled: true,
      },
      {
        id: "sat_afternoon",
        parishName: "Cathedral",
        dayOfWeek: 6,
        startHour: 15,
        startMinute: 30,
        endHour: 16,
        endMinute: 30,
        reminderEnabled: true,
      },
    ];

    // Upcoming same-day slot
    const sameDay = computeNextParishConfessionSlot(slots, thu2pm);
    expect(sameDay?.slot.id).toBe("thu_evening");
    expect(sameDay?.nextDate.getDate()).toBe(14);

    // After Thu 5:00 PM -> picks Saturday slot
    const thu6pm = new Date(2026, 4, 14, 18, 0, 0);
    const nextMulti = computeNextParishConfessionSlot(slots, thu6pm);
    expect(nextMulti?.slot.id).toBe("sat_afternoon");
    expect(nextMulti?.nextDate.getDate()).toBe(16);

    // Next-week wrap for single slot already passed
    const wrapped = computeNextParishConfessionSlot([slots[0]], thu6pm);
    expect(wrapped?.slot.id).toBe("thu_evening");
    expect(wrapped?.nextDate.getDate()).toBe(21);
  });

  it("formats ALL 8 Catholic JournalModes cleanly with ZERO raw JSON artifacts", () => {
    const allModes: JournalMode[] = [
      "examen",
      "ignatian_discernment",
      "spiritual_direction",
      "lectio_divina",
      "mental_prayer",
      "particular_examen",
      "salesian_bouquet",
      "nepsis_watchfulness",
    ];

    const entries: JournalEntry[] = allModes.map((mode, idx) => ({
      id: `entry_${mode}`,
      date: `2026-06-${String(1 + idx).padStart(2, "0")}T20:00:00.000Z`,
      mode,
      mood: idx % 2 === 0 ? "consolation" : "neutral",
      sections: {
        note: `Reflection for ${mode}.`,
      },
    }));

    const md = formatJournalAsMarkdown(entries);
    expect(md).toContain("Daily Ignatian Examen");
    expect(md).toContain("Ignatian Discernment");
    expect(md).toContain("Spiritual Direction");
    expect(md).toContain("Lectio Divina");
    expect(md).toContain("Carmelite Mental Prayer");
    expect(md).toContain("Particular Examen");
    expect(md).toContain("Salesian Spiritual Bouquet");
    expect(md).toContain("Evening Watchfulness (Nepsis)");
    expect(md).not.toMatch(/\{"|"\}/);
    expect(md).not.toContain('"sections"');
  });
});

describe("All 8 Notification Groups & Complete clearAllStorage() Wipe", () => {
  const originalOS = Platform.OS;

  beforeEach(async () => {
    Object.defineProperty(Platform, "OS", { value: "ios", configurable: true, writable: true });
    jest.clearAllMocks();
    await AsyncStorage.clear();
    mockGetPermissions.mockResolvedValue({ status: "granted" });
    let c = 0;
    mockSchedule.mockImplementation(async () => `id-${++c}`);
  });

  afterAll(() => {
    Object.defineProperty(Platform, "OS", { value: originalOS, configurable: true, writable: true });
  });

  it("schedules all 8 notification groups without leaking sensitive text, using DAILY/future DATE triggers only", async () => {
    const now = new Date();
    const futureDow = ((now.getDay() + 3) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
    const snapshot: NotificationSyncSnapshot = {
      settings: {
        ...defaultSettings,
        discreetNotifications: true,
        dailyExamenReminder: true,
        confessionReminderEnabled: true,
        graveSinReminderEnabled: true,
        penanceReminderEnabled: true,
        dailyOfficeReminderEnabled: true,
      },
      lastConfessionDate: now.toISOString(),
      hasUnresolvedGraveSin: true,
      hasPendingPenance: true,
      eucharisticFast: {
        fastStartAt: now.toISOString(),
        startedAt: now.toISOString(),
        durationMinutes: 60,
        targetCommunionAt: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
        notifyOnComplete: true,
      },
      parishSchedules: [
        {
          id: "slot_1",
          parishName: "Private Parish Name XYZ",
          dayOfWeek: futureDow,
          startHour: 14,
          startMinute: 0,
          endHour: 15,
          endMinute: 0,
          reminderEnabled: true,
        },
      ],
      hasActiveNovenaReminder: true,
    };

    await syncAllNotifications(snapshot);

    const groups = new Set<AppNotificationGroup>(
      mockSchedule.mock.calls.map(([req]) => req.content.data.group as AppNotificationGroup),
    );
    expect(Array.from(groups).sort()).toEqual([
      "confession",
      "daily_examen",
      "daily_office",
      "eucharistic_fast",
      "grave_sin",
      "novena",
      "parish_confession",
      "penance",
    ]);

    for (const [req] of mockSchedule.mock.calls) {
      const combined = `${req.content.title} ${req.content.body}`;
      expect(combined).not.toContain("Private Parish Name XYZ");
      expect(combined).not.toMatch(/confession|penance|mortal|venial|novena|eucharistic/i);
      expect([
        Notifications.SchedulableTriggerInputTypes.DAILY,
        Notifications.SchedulableTriggerInputTypes.WEEKLY,
        Notifications.SchedulableTriggerInputTypes.DATE,
      ]).toContain(req.trigger.type);
      if (req.trigger.type === Notifications.SchedulableTriggerInputTypes.DATE) {
        expect(req.trigger.date.getTime()).toBeGreaterThan(Date.now());
      }
    }

    expect(mockRequestPermissions).not.toHaveBeenCalled();
  });

  it("wipes EVERY single key in storageKeys via clearAllStorage()", async () => {
    const keys = Object.values(storageKeys);
    for (const key of keys) {
      await AsyncStorage.setItem(key, JSON.stringify("seeded-value"));
    }

    await clearAllStorage();

    for (const key of keys) {
      expect(await AsyncStorage.getItem(key)).toBeNull();
    }
  });
});
