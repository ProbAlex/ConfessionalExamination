import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  act,
  render,
  renderHook,
  screen,
  userEvent,
  waitFor,
} from "@testing-library/react-native";

jest.mock("lucide-react-native", () => {
  const ReactActual = require("react") as typeof import("react");
  const { View } = require("react-native") as typeof import("react-native");
  return new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        if (prop === "__esModule") {
          return true;
        }
        return function MockLucideIcon() {
          return ReactActual.createElement(View, null);
        };
      },
    },
  );
});

import { AppStoreProvider, useAppStore } from "@/context/AppStoreContext";
import { getLiturgicalDay } from "@/liturgy/calendars";
import {
  CHAPLET_CATALOG,
  buildChapletSequence,
  type ChapletDefinition,
} from "@/liturgy/chapletsCatalog";
import {
  buildBackwardEucharisticFast,
  computeEucharisticFastStatus,
} from "@/liturgy/fasting";
import {
  CANONICAL_HOUR_META,
  buildCanonicalHourOrder,
} from "@/liturgy/hours";
import { getScripturePassage } from "@/liturgy/lectionary/bible";
import { DailyOfficeScreen } from "@/screens/Pray/DailyOfficeScreen";
import { FastingCompanionScreen } from "@/screens/Pray/FastingCompanionScreen";
import { IndulgencesScreen } from "@/screens/Today/IndulgencesScreen";
import { defaultSettings } from "@/services/domain";
import {
  MAX_SCHEDULED_NOTIFICATIONS,
  syncAllNotifications,
  type NotificationSyncSnapshot,
} from "@/services/notifications";
import { clearAllStorage, storage, storageKeys } from "@/services/storage";
import { ThemeProvider } from "@/theme";
import { PRAYERS, getPrayersForRite } from "@/traditions/prayers";
import type {
  BookmarkedDevotion,
  CanonicalHourId,
  EucharisticFastState,
  LiturgicalRiteId,
  ParishConfessionSlot,
  RosaryMysterySetId,
  SettingsState,
} from "@/types";

const ALL_RITES: ReadonlyArray<LiturgicalRiteId> = [
  "roman_ordinary",
  "roman_1962",
  "ordinariate_dw",
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

const EASTERN_RITES: ReadonlyArray<LiturgicalRiteId> = [
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

function TestProviders({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
      <ThemeProvider themeMode="light" readingScale="standard" hasSerifFont={false}>
        <AppStoreProvider>{children}</AppStoreProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function makeSnapshot(
  settingsOverrides: Partial<SettingsState> = {},
  overrides: Partial<Omit<NotificationSyncSnapshot, "settings">> = {},
): NotificationSyncSnapshot {
  return {
    settings: {
      ...defaultSettings,
      ...settingsOverrides,
    },
    lastConfessionDate: new Date().toISOString(),
    hasUnresolvedGraveSin: false,
    hasPendingPenance: false,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// 1. Backwards Eucharistic Fast (src/liturgy/fasting.ts)
// ---------------------------------------------------------------------------

describe("v3.1 — Backwards Eucharistic Fast", () => {
  it("computes fastStartAt = targetCommunionAt - durationMinutes for 60m, 180m, 360m", () => {
    const targetCommunion = new Date("2026-06-14T15:45:00.000Z");

    for (const durationMinutes of [60, 180, 360] as const) {
      const fast = buildBackwardEucharisticFast({
        targetCommunionAt: targetCommunion,
        durationMinutes,
        plannedMassAt: new Date("2026-06-14T15:00:00.000Z"),
      });

      const expectedStartMs = targetCommunion.getTime() - durationMinutes * 60_000;
      expect(new Date(fast.fastStartAt).getTime()).toBe(expectedStartMs);
      expect(fast.startedAt).toBe(fast.fastStartAt);
      expect(fast.durationMinutes).toBe(durationMinutes);
      expect(fast.mode).toBe("plan_for_mass");
      expect(fast.notifyBeforeFastStarts).toBe(true);
      expect(fast.notifyOnFastStart).toBe(true);
      expect(fast.notifyOnComplete).toBe(true);
    }
  });

  it("transitions cleanly: inactive -> before_fast -> fasting -> complete", () => {
    const inactive = computeEucharisticFastStatus(null);
    expect(inactive.phase).toBe("inactive");
    expect(inactive.active).toBe(false);
    expect(inactive.progressRatio).toBe(0);

    const targetCommunion = new Date("2026-06-14T11:00:00.000Z");
    const fast = buildBackwardEucharisticFast({
      targetCommunionAt: targetCommunion,
      durationMinutes: 60,
    });
    // fastStartAt = 10:00:00Z, targetCommunionAt = 11:00:00Z

    const beforeFast = computeEucharisticFastStatus(
      fast,
      new Date("2026-06-14T09:15:00.000Z"),
    );
    expect(beforeFast.phase).toBe("before_fast");
    expect(beforeFast.active).toBe(true);
    expect(beforeFast.isComplete).toBe(false);
    expect(beforeFast.minutesUntilFastStarts).toBe(45);
    expect(beforeFast.progressRatio).toBe(0);
    expect(beforeFast.headline).toMatch(/^Fast begins in /);

    const midFast = computeEucharisticFastStatus(
      fast,
      new Date("2026-06-14T10:30:00.000Z"),
    );
    expect(midFast.phase).toBe("fasting");
    expect(midFast.active).toBe(true);
    expect(midFast.isComplete).toBe(false);
    expect(midFast.progressRatio).toBeGreaterThan(0);
    expect(midFast.progressRatio).toBeLessThan(1);
    expect(midFast.progressRatio).toBeCloseTo(0.5, 4);
    expect(midFast.headline).toMatch(/^Fasting now · /);

    const complete = computeEucharisticFastStatus(
      fast,
      new Date("2026-06-14T11:00:00.000Z"),
    );
    expect(complete.phase).toBe("complete");
    expect(complete.active).toBe(true);
    expect(complete.isComplete).toBe(true);
    expect(complete.progressRatio).toBe(1);
  });

  it("supports legacy v3.0 EucharisticFastState objects where startedAt matches fastStartAt", () => {
    const startIso = "2026-06-14T10:00:00.000Z";
    const legacy = {
      startedAt: startIso,
      fastStartAt: startIso,
      durationMinutes: 60,
      targetCommunionAt: "2026-06-14T11:00:00.000Z",
      notifyOnComplete: true,
    } as EucharisticFastState;

    // Even if fastStartAt were missing at runtime from old AsyncStorage data
    const runtimeLegacyWithoutField = {
      startedAt: startIso,
      durationMinutes: 60,
      targetCommunionAt: "2026-06-14T11:00:00.000Z",
      notifyOnComplete: true,
    } as unknown as EucharisticFastState;

    const statusA = computeEucharisticFastStatus(
      legacy,
      new Date("2026-06-14T10:15:00.000Z"),
    );
    const statusB = computeEucharisticFastStatus(
      runtimeLegacyWithoutField,
      new Date("2026-06-14T10:15:00.000Z"),
    );
    expect(statusA.phase).toBe("fasting");
    expect(statusA.progressRatio).toBeCloseTo(0.25, 4);
    expect(statusB.phase).toBe("fasting");
    expect(statusB.progressRatio).toBeCloseTo(0.25, 4);
  });
});

// ---------------------------------------------------------------------------
// 2. 19 Chaplets & 76+ Prayers
// ---------------------------------------------------------------------------

describe("v3.1 — 19 Chaplets Catalog & 76+ Prayers", () => {
  it("contains 19 unique chaplets (18 adult + kid_decade) and builds valid sequences for every mode", () => {
    expect(CHAPLET_CATALOG).toHaveLength(19);
    const ids = CHAPLET_CATALOG.map((c: ChapletDefinition) => c.id);
    expect(new Set(ids).size).toBe(19);

    const adultEntries = CHAPLET_CATALOG.filter((c) => !c.isKidOnly);
    const kidEntries = CHAPLET_CATALOG.filter((c) => c.isKidOnly);
    expect(adultEntries).toHaveLength(18);
    expect(kidEntries.map((c) => c.id)).toEqual(["kid_decade"]);

    for (const entry of CHAPLET_CATALOG) {
      const steps = buildChapletSequence(entry.id);
      expect(steps.length).toBeGreaterThan(0);
    }

    const mysterySets: RosaryMysterySetId[] = [
      "joyful",
      "sorrowful",
      "glorious",
      "luminous",
    ];
    for (const mysterySet of mysterySets) {
      const rosarySteps = buildChapletSequence("rosary", { mysterySet });
      expect(rosarySteps.length).toBeGreaterThan(50);
    }

    for (const chotkiTarget of [33, 50, 100, 0] as const) {
      const chotkiSteps = buildChapletSequence("chotki", { chotkiTarget });
      expect(chotkiSteps.length).toBeGreaterThan(0);
    }
  });

  it("contains >= 76 unique prayers and unlocks roman_1962_st_michael & roman_1962_memorare for roman_ordinary", () => {
    expect(PRAYERS.length).toBeGreaterThanOrEqual(76);
    const prayerIds = PRAYERS.map((p) => p.id);
    expect(new Set(prayerIds).size).toBe(PRAYERS.length);

    const ordinaryIds = new Set(
      getPrayersForRite("roman_ordinary").map((p) => p.id),
    );
    expect(ordinaryIds.has("roman_1962_st_michael")).toBe(true);
    expect(ordinaryIds.has("roman_1962_memorare")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. All 6 Canonical Hours + Separated Angelus
// ---------------------------------------------------------------------------

describe("v3.1 — All 6 Canonical Hours + Separated Angelus", () => {
  it("separates the 6 Canonical Hours from Angelus Marian devotion in CANONICAL_HOUR_META", () => {
    const canonicalIds = CANONICAL_HOUR_META.filter((m) => !m.isMarianDevotion).map(
      (m) => m.id,
    );
    const marianIds = CANONICAL_HOUR_META.filter((m) => m.isMarianDevotion).map(
      (m) => m.id,
    );
    expect(canonicalIds).toEqual([
      "lauds",
      "terce",
      "sext",
      "none",
      "vespers",
      "compline",
    ]);
    expect(marianIds).toEqual(["angelus"]);
  });

  it("builds every hour across all 6 Catholic rites, all 7 Compline weekdays, and verifies Eastern rubrics", () => {
    const ordinaryDay = getLiturgicalDay(
      new Date(2026, 5, 10, 12, 0, 0), // Wed June 10, 2026 (Ordinary Time)
      "roman_ordinary",
    );
    const easterMonday = getLiturgicalDay(
      new Date(2026, 3, 6, 12, 0, 0), // Easter Monday 2026
      "roman_ordinary",
    );

    const hourIds: CanonicalHourId[] = [
      "lauds",
      "terce",
      "sext",
      "none",
      "vespers",
      "compline",
      "angelus",
    ];

    const romanAntiphonRegex =
      /Salve Regina|Alma Redemptoris|Ave Regina Caelorum|Regina Caeli/i;

    for (const riteId of ALL_RITES) {
      const riteDay = getLiturgicalDay(new Date(2026, 5, 10, 12, 0, 0), riteId);
      for (const hourId of hourIds) {
        const order = buildCanonicalHourOrder(hourId, riteDay, riteId);
        expect(order.steps.length).toBeGreaterThan(0);

        if (hourId === "compline" && EASTERN_RITES.includes(riteId)) {
          const combined = [
            order.title,
            order.marianAntiphon?.title ?? "",
            order.marianAntiphon?.text ?? "",
            ...order.steps.map((s) => `${s.title} ${s.text}`),
          ].join("\n");
          expect(combined).not.toMatch(romanAntiphonRegex);

          if (riteId === "syro_malabar") {
            expect(order.traditionalName).toMatch(/Suba'a/i);
          }
        }
      }

      // All 7 days of the week for Compline (Sun 2026-06-07 .. Sat 2026-06-13)
      for (let d = 7; d <= 13; d += 1) {
        const weekDay = getLiturgicalDay(new Date(2026, 5, d, 12, 0, 0), riteId);
        const compline = buildCanonicalHourOrder("compline", weekDay, riteId);
        expect(compline.steps.length).toBeGreaterThan(0);
      }
    }

    // Angelus switches to Regina Caeli during Eastertide and back in Ordinary Time
    const easterAngelus = buildCanonicalHourOrder(
      "angelus",
      easterMonday,
      "roman_ordinary",
    );
    expect(easterAngelus.title).toMatch(/Regina Caeli/i);

    const ordinaryAngelus = buildCanonicalHourOrder(
      "angelus",
      ordinaryDay,
      "roman_ordinary",
    );
    expect(ordinaryAngelus.title).toMatch(/Angelus/i);
    expect(ordinaryAngelus.title).not.toMatch(/Regina Caeli/i);
  });

  it("resolves every Scripture citation emitted by hours.ts offline via getScripturePassage", () => {
    const citations = new Set<string>();
    const hourIds: CanonicalHourId[] = [
      "lauds",
      "terce",
      "sext",
      "none",
      "vespers",
      "compline",
      "angelus",
    ];
    for (const riteId of ["roman_ordinary", "byzantine_catholic"] as const) {
      for (let d = 7; d <= 13; d += 1) {
        const day = getLiturgicalDay(new Date(2026, 5, d, 12, 0, 0), riteId);
        for (const hourId of hourIds) {
          const order = buildCanonicalHourOrder(hourId, day, riteId);
          for (const step of order.steps) {
            if (step.scriptureCitation) {
              citations.add(step.scriptureCitation);
            }
          }
        }
      }
    }

    expect(citations.size).toBeGreaterThan(10);
    for (const citation of citations) {
      const passage = getScripturePassage(citation);
      expect(passage.verses.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// 4. Calendar & Fasting Fixes
// ---------------------------------------------------------------------------

describe("v3.1 — Calendar & Fasting Accuracy Fixes", () => {
  it("excludes fish on Byzantine Great Thursday (2026-04-02) & Great Saturday (2026-04-04)", () => {
    const byzConfig = {
      ...defaultSettings.calendarConfig,
      paschalion: "gregorian" as const,
      calendarStyle: "gregorian" as const,
    };

    const greatThursday = getLiturgicalDay(
      new Date(2026, 3, 2, 12, 0, 0),
      "byzantine_catholic",
      byzConfig,
    );
    const greatSaturday = getLiturgicalDay(
      new Date(2026, 3, 4, 12, 0, 0),
      "byzantine_catholic",
      byzConfig,
    );

    expect(greatThursday.fasting.level).not.toBe("dairy_or_fish_allowed");
    expect(greatThursday.fasting.level).toBe("wine_and_oil");
    expect(greatThursday.fasting.label).toMatch(/No Fish/i);

    expect(greatSaturday.fasting.level).not.toBe("dairy_or_fish_allowed");
    expect(greatSaturday.fasting.level).toBe("wine_and_oil");
    expect(greatSaturday.fasting.label).toMatch(/No Fish/i);
  });

  it("marks Byzantine Nativity Paramony (Dec 24) & Theophany Paramony (Jan 5) as strict_fast", () => {
    const byzConfig = {
      ...defaultSettings.calendarConfig,
      calendarStyle: "gregorian" as const,
      paschalion: "gregorian" as const,
    };
    const nativityEve = getLiturgicalDay(
      new Date(2026, 11, 24, 12, 0, 0),
      "byzantine_catholic",
      byzConfig,
    );
    const theophanyEve = getLiturgicalDay(
      new Date(2026, 0, 5, 12, 0, 0),
      "byzantine_catholic",
      byzConfig,
    );
    expect(nativityEve.fasting.level).toBe("strict_fast");
    expect(theophanyEve.fasting.level).toBe("strict_fast");
  });

  it("sets Ordinary Time Sunday rank='sunday' and All Souls (Nov 2) rank='commemoration'", () => {
    const otSunday = getLiturgicalDay(
      new Date(2026, 5, 14, 12, 0, 0), // 11th Sunday in Ordinary Time
      "roman_ordinary",
    );
    expect(otSunday.rank).toBe("sunday");

    const allSouls = getLiturgicalDay(
      new Date(2026, 10, 2, 12, 0, 0), // Nov 2, 2026
      "roman_ordinary",
    );
    expect(allSouls.rank).toBe("commemoration");
  });

  it("places 1962 September Ember Days in 2025 on Sept 24, 26, 27", () => {
    for (const dayNum of [24, 26, 27]) {
      const day = getLiturgicalDay(
        new Date(2025, 8, dayNum, 12, 0, 0),
        "roman_1962",
      );
      const text = `${day.title} ${day.subtitle ?? ""}`;
      expect(text).toMatch(/Ember/i);
    }
    const priorWeekWed = getLiturgicalDay(
      new Date(2025, 8, 17, 12, 0, 0),
      "roman_1962",
    );
    expect(`${priorWeekWed.title} ${priorWeekWed.subtitle ?? ""}`).not.toMatch(
      /Ember/i,
    );
  });

  it("keeps 1962 Regina Caeli through Saturday of Pentecost Octave (Easter + 55)", () => {
    // 2026 Easter = April 5. Easter + 55 = May 30, 2026 (Sat in Octave of Pentecost).
    const pentecostSat = getLiturgicalDay(
      new Date(2026, 4, 30, 12, 0, 0),
      "roman_1962",
    );
    expect(pentecostSat.marianAntiphonId).toBe("regina_caeli");
    expect(pentecostSat.isEastertide).toBe(true);

    // Trinity Sunday (Easter + 56 = May 31, 2026) switches back to Salve Regina.
    const trinitySunday = getLiturgicalDay(
      new Date(2026, 4, 31, 12, 0, 0),
      "roman_1962",
    );
    expect(trinitySunday.marianAntiphonId).toBe("salve_regina");
    expect(trinitySunday.isEastertide).toBe(false);
  });

  it("does NOT falsely claim '(and Scotland)' in the England & Wales (UK) Friday note", () => {
    const friday = getLiturgicalDay(
      new Date(2026, 5, 19, 12, 0, 0), // Ordinary Time Friday (June 12, 2026 is Sacred Heart!)
      "roman_ordinary",
      { ...defaultSettings.calendarConfig, holyDaysRegion: "UK" },
    );
    expect(friday.fasting.regionalNote).toBeDefined();
    expect(friday.fasting.regionalNote).not.toMatch(/Scotland/i);
  });
});

// ---------------------------------------------------------------------------
// 5. All 15 Notification Groups & iOS 54-Cap
// ---------------------------------------------------------------------------

describe("v3.1 — All 15 Notification Groups & iOS 54-Cap", () => {
  const mockSchedule = Notifications.scheduleNotificationAsync as jest.Mock;
  const mockGetPermissions = Notifications.getPermissionsAsync as jest.Mock;
  let idCounter = 0;
  let hadWeekly = false;
  let originalWeekly: string | undefined;

  beforeAll(() => {
    const triggerTypes = Notifications.SchedulableTriggerInputTypes as Record<
      string,
      string | undefined
    >;
    hadWeekly = "WEEKLY" in triggerTypes;
    originalWeekly = triggerTypes.WEEKLY;
    triggerTypes.WEEKLY = "weekly";
  });

  afterAll(() => {
    const triggerTypes = Notifications.SchedulableTriggerInputTypes as Record<
      string,
      string | undefined
    >;
    if (!hadWeekly) {
      delete triggerTypes.WEEKLY;
    } else if (originalWeekly !== undefined) {
      triggerTypes.WEEKLY = originalWeekly;
    }
  });

  beforeEach(async () => {
    jest.useRealTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
    idCounter = 0;
    mockGetPermissions.mockResolvedValue({ status: "granted" });
    mockSchedule.mockImplementation(async () => `notif-${++idCounter}`);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("schedules 3 Angelus bells and switches copy to Regina Caeli during Eastertide (non-discreet)", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-04-06T12:00:00.000Z")); // Easter Monday 2026

    await syncAllNotifications(
      makeSnapshot({
        discreetNotifications: false,
        angelusBells: {
          enabled: true,
          morning: { enabled: true, time: { hour: 6, minute: 0 } },
          noon: { enabled: true, time: { hour: 12, minute: 0 } },
          evening: { enabled: true, time: { hour: 18, minute: 0 } },
        },
      }),
    );

    const angelusCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "angelus_bells",
    );
    expect(angelusCalls).toHaveLength(3);
    for (const [arg] of angelusCalls) {
      expect(arg.content.title).toMatch(/Regina Caeli/i);
      expect(arg.trigger.type).toBe("daily");
    }

    // Ordinary Time reverts to The Angelus
    mockSchedule.mockClear();
    jest.setSystemTime(new Date("2026-06-10T12:00:00.000Z"));
    await syncAllNotifications(
      makeSnapshot({
        discreetNotifications: false,
        angelusBells: {
          enabled: true,
          morning: { enabled: true, time: { hour: 6, minute: 0 } },
          noon: { enabled: true, time: { hour: 12, minute: 0 } },
          evening: { enabled: true, time: { hour: 18, minute: 0 } },
        },
      }),
    );
    const ordinaryAngelusCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "angelus_bells",
    );
    expect(ordinaryAngelusCalls).toHaveLength(3);
    for (const [arg] of ordinaryAngelusCalls) {
      expect(arg.content.title).toMatch(/Angelus/i);
      expect(arg.content.title).not.toMatch(/Regina Caeli/i);
    }
  });

  it("adapts fasting_calendar (21-day window) by rite/region and holy_days (60-day window) without PII", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-07-01T12:00:00.000Z")); // Ordinary Time

    // US Ordinary Time without voluntary reminders -> no binding fasting days in July
    await syncAllNotifications(
      makeSnapshot({
        riteId: "roman_ordinary",
        calendarConfig: { ...defaultSettings.calendarConfig, holyDaysRegion: "US" },
        fastingReminderEnabled: true,
        includeVoluntaryFastingReminders: false,
      }),
    );
    const usFasting = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "fasting_calendar",
    );
    expect(usFasting).toHaveLength(0);

    // UK Ordinary Time -> Fridays are binding abstinence!
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot({
        riteId: "roman_ordinary",
        calendarConfig: { ...defaultSettings.calendarConfig, holyDaysRegion: "UK" },
        fastingReminderEnabled: true,
        fastingReminderEveEnabled: false,
        includeVoluntaryFastingReminders: false,
      }),
    );
    const ukFasting = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "fasting_calendar",
    );
    expect(ukFasting.length).toBeGreaterThanOrEqual(2);

    // Byzantine -> Wed/Fri fasts in July within 21 days
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot({
        riteId: "byzantine_catholic",
        fastingReminderEnabled: true,
        fastingReminderEveEnabled: false,
        includeVoluntaryFastingReminders: true,
      }),
    );
    const byzFasting = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "fasting_calendar",
    );
    expect(byzFasting.length).toBeGreaterThan(ukFasting.length);

    // Holy Days 60-day window from Nov 1 -> includes Immaculate Conception (2026-12-08, Tue) & Christmas (2026-12-25)
    // (Note: Aug 15, 2026 falls on a Saturday, so USCCB abrogates the obligation that year!)
    mockSchedule.mockClear();
    jest.setSystemTime(new Date("2026-11-01T12:00:00.000Z"));
    await syncAllNotifications(
      makeSnapshot({
        riteId: "roman_ordinary",
        calendarConfig: { ...defaultSettings.calendarConfig, holyDaysRegion: "US" },
        holyDayReminderEnabled: true,
        holyDayReminderEveEnabled: true,
      }),
    );
    const holyDayCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "holy_days",
    );
    expect(holyDayCalls.length).toBeGreaterThanOrEqual(2);
    expect(
      holyDayCalls.some(([arg]) => arg.content?.data?.dateKey === "2026-12-08"),
    ).toBe(true);
    expect(
      holyDayCalls.some(([arg]) => arg.content?.data?.dateKey === "2026-12-25"),
    ).toBe(true);
  });

  it("schedules 3 alerts for future backward Eucharistic fast and skips past timestamps", async () => {
    const now = Date.now();
    // Future: fast starts in 30 min -> heads-up (now+15m), start (now+30m), complete (now+90m)
    const futureFast = buildBackwardEucharisticFast({
      targetCommunionAt: new Date(now + 90 * 60_000),
      durationMinutes: 60,
    });

    await syncAllNotifications(makeSnapshot({}, { eucharisticFast: futureFast }));
    const futureCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "eucharistic_fast",
    );
    expect(futureCalls).toHaveLength(3);
    expect(futureCalls.map(([arg]) => arg.content?.data?.variant).sort()).toEqual([
      "before_start",
      "complete",
      "start",
    ]);

    // Partially elapsed: fast started 10 min ago -> only "complete" alert remains future
    mockSchedule.mockClear();
    const activeFast = buildBackwardEucharisticFast({
      targetCommunionAt: new Date(now + 50 * 60_000),
      durationMinutes: 60,
    });
    await syncAllNotifications(makeSnapshot({}, { eucharisticFast: activeFast }));
    const activeCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "eucharistic_fast",
    );
    expect(activeCalls).toHaveLength(1);
    expect(activeCalls[0][0].content.data.variant).toBe("complete");
  });

  it("schedules bookmarked devotions (daily/weekly/monthly) and parish Confession & Mass WEEKLY slots", async () => {
    const bookmarks: BookmarkedDevotion[] = [
      {
        id: "bm_daily",
        kind: "chaplet",
        targetId: "divine_mercy",
        title: "Secret Grandma Name Mercy Chaplet",
        createdAt: new Date().toISOString(),
        schedule: { enabled: true, frequency: "daily", time: { hour: 15, minute: 0 } },
      },
      {
        id: "bm_weekly",
        kind: "stations",
        targetId: "stations",
        title: "Private Intention Stations",
        createdAt: new Date().toISOString(),
        schedule: {
          enabled: true,
          frequency: "weekly",
          weekdays: [5], // Friday -> Expo weekday 6
          time: { hour: 18, minute: 0 },
        },
      },
      {
        id: "bm_monthly",
        kind: "prayer",
        targetId: "st_michael",
        title: "Personal Monthly Prayer",
        createdAt: new Date().toISOString(),
        schedule: {
          enabled: true,
          frequency: "monthly",
          dayOfMonth: 15,
          time: { hour: 8, minute: 0 },
        },
      },
    ];

    const parishSchedules: ParishConfessionSlot[] = [
      {
        id: "slot_conf",
        kind: "confession",
        parishName: "St. Jude SECRET PARISH 99",
        dayOfWeek: 6, // Saturday
        startHour: 15,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        reminderEnabled: true,
        reminderLeadMinutes: 30,
      },
      {
        id: "slot_mass",
        kind: "mass",
        parishName: "Our Lady CONFIDENTIAL BASILICA",
        dayOfWeek: 0, // Sunday
        startHour: 9,
        startMinute: 30,
        endHour: 10,
        endMinute: 30,
        reminderEnabled: true,
        reminderLeadMinutes: 60,
      },
    ];

    await syncAllNotifications(
      makeSnapshot(
        { discreetNotifications: false },
        { bookmarkedDevotions: bookmarks, parishSchedules },
      ),
    );

    const bmCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "bookmarked_devotions",
    );
    // 1 daily + 1 weekly + 2 rolling monthly occurrences so monthly reminders don't expire after 1 fire
    expect(bmCalls).toHaveLength(4);
    expect(bmCalls[0][0].trigger.type).toBe("daily");
    expect(bmCalls[1][0].trigger.type).toBe("weekly");
    expect(bmCalls[1][0].trigger.weekday).toBe(6); // jsDay 5 + 1
    expect(bmCalls[2][0].trigger.type).toBe("date");
    expect(bmCalls[3][0].trigger.type).toBe("date");

    const parishCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "parish_confession",
    );
    expect(parishCalls).toHaveLength(2);
    expect(parishCalls[0][0].trigger.type).toBe("weekly");
    expect(parishCalls[0][0].trigger.hour).toBe(14);
    expect(parishCalls[0][0].trigger.minute).toBe(30);
    expect(parishCalls[1][0].trigger.type).toBe("weekly");
    expect(parishCalls[1][0].trigger.hour).toBe(8);
    expect(parishCalls[1][0].trigger.minute).toBe(30);

    // Zero PII leak in any notification title or body
    for (const [arg] of mockSchedule.mock.calls) {
      const text = `${arg.content?.title ?? ""} ${arg.content?.body ?? ""}`;
      expect(text).not.toMatch(/Grandma|SECRET PARISH|CONFIDENTIAL BASILICA|Private Intention/i);
    }

    // Discreet mode Mass reminder still routes cleanly to pray_fasting (never confess)
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot(
        { discreetNotifications: true },
        { parishSchedules: [parishSchedules[1]] },
      ),
    );
    const discreetMassCall = mockSchedule.mock.calls.find(
      ([arg]) => arg.content?.data?.group === "parish_confession",
    );
    expect(discreetMassCall).toBeDefined();
    expect(discreetMassCall?.[0].content.data.target).toBe("pray_fasting");

    // Kid Mode suppresses adult bookmarks, novenas, confession cadence, and grave-sin alerts
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot(
        {
          kidModeEnabled: true,
          confessionReminderEnabled: true,
          graveSinReminderEnabled: true,
          fastingReminderEnabled: true,
          holyDayReminderEnabled: true,
        },
        {
          lastConfessionDate: new Date().toISOString(),
          hasUnresolvedGraveSin: true,
          hasActiveNovenaReminder: true,
          bookmarkedDevotions: bookmarks,
          parishSchedules,
        },
      ),
    );
    const kidGroups = new Set(
      mockSchedule.mock.calls.map(([arg]) => arg.content?.data?.group),
    );
    expect(kidGroups.has("bookmarked_devotions")).toBe(false);
    expect(kidGroups.has("novena")).toBe(false);
    expect(kidGroups.has("confession")).toBe(false);
    expect(kidGroups.has("grave_sin")).toBe(false);
    expect(kidGroups.has("fasting_calendar")).toBe(false);
    expect(kidGroups.has("holy_days")).toBe(false);
    expect(kidGroups.has("angelus_bells")).toBe(false);
    expect(kidGroups.has("daily_office")).toBe(false);
  });

  it("schedules distinct DAILY triggers for multiple active novenas with different reminder times", async () => {
    await syncAllNotifications(
      makeSnapshot(
        { discreetNotifications: false },
        {
          hasActiveNovenaReminder: true,
          novenaReminderTimes: [
            { hour: 7, minute: 0 },
            { hour: 20, minute: 30 },
          ],
        },
      ),
    );

    const novenaCalls = mockSchedule.mock.calls.filter(
      ([arg]) => arg.content?.data?.group === "novena",
    );
    expect(novenaCalls).toHaveLength(2);
    expect(novenaCalls.map(([arg]) => `${arg.trigger.hour}:${arg.trigger.minute}`)).toEqual([
      "7:0",
      "20:30",
    ]);
  });

  it("enforces MAX_SCHEDULED_NOTIFICATIONS (54) cap and zero PII even when EVERY group + many bookmarks are enabled", async () => {
    const manyBookmarks: BookmarkedDevotion[] = Array.from({ length: 40 }, (_, i) => ({
      id: `bm_${i}`,
      kind: "prayer" as const,
      targetId: `prayer_${i}`,
      title: `SecretUserName_${i} Private Sin ${i}`,
      createdAt: new Date().toISOString(),
      schedule: { enabled: true, frequency: "daily" as const, time: { hour: 8, minute: i } },
    }));

    const now = new Date();
    const fast = buildBackwardEucharisticFast({
      targetCommunionAt: new Date(now.getTime() + 120 * 60_000),
      durationMinutes: 60,
    });

    await syncAllNotifications(
      makeSnapshot(
        {
          discreetNotifications: false,
          dailyExamenReminder: true,
          confessionReminderEnabled: true,
          graveSinReminderEnabled: true,
          penanceReminderEnabled: true,
          dailyOfficeReminderEnabled: true,
          angelusBells: {
            enabled: true,
            morning: { enabled: true, time: { hour: 6, minute: 0 } },
            noon: { enabled: true, time: { hour: 12, minute: 0 } },
            evening: { enabled: true, time: { hour: 18, minute: 0 } },
          },
          fastingReminderEnabled: true,
          fastingReminderEveEnabled: true,
          includeVoluntaryFastingReminders: true,
          holyDayReminderEnabled: true,
          holyDayReminderEveEnabled: true,
          firstFridayReminderEnabled: true,
          firstSaturdayReminderEnabled: true,
          sundayVigilReminderEnabled: true,
          sundayMorningReminderEnabled: true,
          riteId: "byzantine_catholic",
        },
        {
          lastConfessionDate: now.toISOString(),
          hasUnresolvedGraveSin: true,
          hasPendingPenance: true,
          eucharisticFast: fast,
          hasActiveNovenaReminder: true,
          bookmarkedDevotions: manyBookmarks,
          parishSchedules: [
            {
              id: "s1",
              kind: "confession",
              parishName: "CONFIDENTIAL_PARISH_ALPHA",
              dayOfWeek: 6,
              startHour: 15,
              startMinute: 0,
              endHour: 16,
              endMinute: 0,
              reminderEnabled: true,
            },
          ],
        },
      ),
    );

    expect(mockSchedule.mock.calls.length).toBeLessThanOrEqual(
      MAX_SCHEDULED_NOTIFICATIONS,
    );
    expect(mockSchedule.mock.calls.length).toBe(MAX_SCHEDULED_NOTIFICATIONS);

    for (const [arg] of mockSchedule.mock.calls) {
      const text = `${arg.content?.title ?? ""} ${arg.content?.body ?? ""}`;
      expect(text).not.toMatch(/SecretUserName|Private Sin|CONFIDENTIAL_PARISH_ALPHA/i);
    }
  });
});

// ---------------------------------------------------------------------------
// 6. Store Persistence, Bookmarks & Wipe
// ---------------------------------------------------------------------------

describe("v3.1 — Store Persistence, Bookmarks & Wipe", () => {
  beforeEach(async () => {
    jest.useRealTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("persists backward fast, bookmarks, per-mode chaplet sessions, stations, lectio, novena toggle, and wipes all 4 new keys", async () => {
    const { result } = await renderHook(() => useAppStore(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <AppStoreProvider>{children}</AppStoreProvider>
      ),
    });

    await waitFor(() => {
      expect(result.current.isHydrated).toBe(true);
    });

    // Backward Eucharistic fast + alert toggle
    await act(async () => {
      await result.current.planBackwardEucharisticFast({
        targetCommunionAt: new Date(Date.now() + 120 * 60_000),
        durationMinutes: 60,
        notifyBeforeFastStarts: true,
        notifyOnFastStart: true,
        notifyOnComplete: true,
      });
    });
    expect(result.current.eucharisticFast?.mode).toBe("plan_for_mass");

    await act(async () => {
      await result.current.updateEucharisticFastAlerts({ notifyOnFastStart: false });
    });
    expect(result.current.eucharisticFast?.notifyOnFastStart).toBe(false);

    // Bookmarks: save & toggle
    await act(async () => {
      await result.current.saveBookmarkedDevotion({
        kind: "chaplet",
        targetId: "divine_mercy",
        title: "Divine Mercy Chaplet",
      });
    });
    expect(result.current.bookmarkedDevotions).toHaveLength(1);
    expect(result.current.isDevotionBookmarked("chaplet", "divine_mercy")).toBe(true);

    await act(async () => {
      await result.current.toggleBookmarkDevotion({
        kind: "chaplet",
        targetId: "divine_mercy",
        title: "Divine Mercy Chaplet",
      });
    });
    expect(result.current.bookmarkedDevotions).toHaveLength(0);

    // Save one bookmark again so wipe test checks it
    await act(async () => {
      await result.current.saveBookmarkedDevotion({
        kind: "prayer",
        targetId: "anima_christi",
        title: "Anima Christi",
      });
    });

    // Per-mode prayer sessions keep independent bead indices
    await act(async () => {
      await result.current.savePrayerSession({
        mode: "rosary",
        mysterySet: "joyful",
        beadIndex: 14,
        updatedAt: new Date().toISOString(),
      });
      await result.current.savePrayerSession({
        mode: "divine_mercy",
        beadIndex: 27,
        updatedAt: new Date().toISOString(),
      });
    });
    expect(result.current.prayerSessionsByMode.rosary?.beadIndex).toBe(14);
    expect(result.current.prayerSessionsByMode.divine_mercy?.beadIndex).toBe(27);

    // Stations & Lectio Draft
    await act(async () => {
      await result.current.setStationsIndex(7);
      await result.current.saveLectioDraft({
        dateKey: "2026-06-14",
        highlightedVerseKeys: ["John 14:27"],
        meditatio: "Peace be with you",
        oratio: "Lord, increase my faith",
        actio: "Speak gently today",
        updatedAt: new Date().toISOString(),
      });
    });
    expect(result.current.stationsIndex).toBe(7);
    expect(result.current.lectioDraft?.meditatio).toBe("Peace be with you");

    // Novena toggle day on/off
    let novenaId = "";
    await act(async () => {
      const novena = await result.current.startNovena("st_jude", "St. Jude Novena");
      novenaId = novena.id;
    });
    await act(async () => {
      await result.current.toggleNovenaDay(novenaId, 3);
    });
    expect(
      result.current.novenas.find((n) => n.id === novenaId)?.completedDays,
    ).toContain(3);
    await act(async () => {
      await result.current.toggleNovenaDay(novenaId, 3);
    });
    expect(
      result.current.novenas.find((n) => n.id === novenaId)?.completedDays,
    ).not.toContain(3);

    // Full wipe clears all 4 new keys in AsyncStorage
    await act(async () => {
      await result.current.clearAllAppData();
    });

    expect(await AsyncStorage.getItem(storageKeys.prayerSessionsByMode)).toBeNull();
    expect(await AsyncStorage.getItem(storageKeys.bookmarkedDevotions)).toBeNull();
    expect(await AsyncStorage.getItem(storageKeys.stationsIndex)).toBeNull();
    expect(await AsyncStorage.getItem(storageKeys.lectioDraft)).toBeNull();
    expect(result.current.bookmarkedDevotions).toHaveLength(0);
    expect(result.current.prayerSessionsByMode).toEqual({});
    expect(result.current.stationsIndex).toBe(0);
    expect(result.current.lectioDraft).toBeNull();
  });

  it("saveBookmarkedDevotion clears an existing reminder when schedule is explicitly undefined (Bookmark Only)", async () => {
    const { result } = await renderHook(() => useAppStore(), { wrapper: TestProviders });
    await waitFor(() => expect(result.current.isHydrated).toBe(true));

    // Create bookmark WITH a daily reminder
    await act(async () => {
      await result.current.saveBookmarkedDevotion({
        kind: "prayer",
        targetId: "st_michael",
        title: "St. Michael Prayer",
        schedule: { enabled: true, frequency: "daily", time: { hour: 8, minute: 0 } },
      });
    });
    expect(result.current.bookmarkedDevotions[0].schedule?.enabled).toBe(true);

    // Explicitly turn reminder OFF while keeping the bookmark
    await act(async () => {
      await result.current.saveBookmarkedDevotion({
        kind: "prayer",
        targetId: "st_michael",
        title: "St. Michael Prayer",
        schedule: undefined,
      });
    });
    expect(result.current.bookmarkedDevotions).toHaveLength(1);
    expect(result.current.bookmarkedDevotions[0].schedule).toBeUndefined();
  });

  it("clearAllStorage() directly removes all 4 new v3.1 storage keys", async () => {
    await storage.set(storageKeys.prayerSessionsByMode, { rosary: { stepIndex: 5 } });
    await storage.set(storageKeys.bookmarkedDevotions, [{ id: "bm_1" }]);
    await storage.set(storageKeys.stationsIndex, 9);
    await storage.set(storageKeys.lectioDraft, { dateKey: "2026-06-14" });

    await clearAllStorage();

    expect(await AsyncStorage.getItem(storageKeys.prayerSessionsByMode)).toBeNull();
    expect(await AsyncStorage.getItem(storageKeys.bookmarkedDevotions)).toBeNull();
    expect(await AsyncStorage.getItem(storageKeys.stationsIndex)).toBeNull();
    expect(await AsyncStorage.getItem(storageKeys.lectioDraft)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 7. Key v3.1 RNTL v14 Screen Renders
// ---------------------------------------------------------------------------

describe("v3.1 — Key Screen Renders (RNTL v14)", () => {
  beforeEach(async () => {
    jest.useRealTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("FastingCompanionScreen renders 'Plan for Mass' planner and updates 'BEGIN FASTING AT' live", async () => {
    const user = userEvent.setup();
    const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
    const route = {
      key: "FastingCompanion-1",
      name: "FastingCompanion",
      params: undefined,
    } as never;

    await render(
      <FastingCompanionScreen navigation={navigation} route={route} />,
      { wrapper: TestProviders },
    );

    expect(await screen.findByText("Plan for Mass")).toBeOnTheScreen();
    expect(screen.getByText("BEGIN FASTING AT")).toBeOnTheScreen();

    // Tap "3 hrs (1957 trad.)" duration pill and verify BEGIN FASTING AT preview updates live
    const timeRegex = /^(Today|Tomorrow), \d{1,2}:\d{2} [AP]M$/;
    const beforeTimes = screen.getAllByText(timeRegex);
    const initialBeginFastAt = beforeTimes[0].props.children;
    const threeHrButton = screen.getByText("3 hrs", { exact: false });
    await user.press(threeHrButton);

    await waitFor(() => {
      const updatedTimes = screen.getAllByText(timeRegex);
      expect(updatedTimes[0].props.children).not.toBe(initialBeginFastAt);
    });
  });

  it("DailyOfficeScreen renders all 6 Canonical Hours separately from The Angelus / Regina Caeli", async () => {
    const navigation = {
      navigate: jest.fn(),
      goBack: jest.fn(),
      setOptions: jest.fn(),
    } as never;
    const route = {
      key: "DailyOffice-1",
      name: "DailyOffice",
      params: undefined,
    } as never;

    await render(
      <DailyOfficeScreen navigation={navigation} route={route} />,
      { wrapper: TestProviders },
    );

    for (const label of ["Lauds", "Terce", "Sext", "None", "Vespers", "Compline"]) {
      expect(
        await screen.findByRole("tab", { name: new RegExp(label, "i") }),
      ).toBeOnTheScreen();
    }
    expect(screen.getByText(/Angelus|Regina Caeli/i)).toBeOnTheScreen();
  });

  it("IndulgencesScreen starts with all 3 usual conditions UNCHECKED by default (Norm 20 §4)", async () => {
    const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
    const route = {
      key: "Indulgences-1",
      name: "Indulgences",
      params: undefined,
    } as never;

    await render(
      <IndulgencesScreen navigation={navigation} route={route} />,
      { wrapper: TestProviders },
    );

    const eucharist = await screen.findByRole("checkbox", {
      name: "Eucharistic Communion received",
    });
    const pope = screen.getByRole("checkbox", {
      name: "Prayers for the Pope's intentions",
    });
    const detachment = screen.getByRole("checkbox", {
      name: "Full detachment from all sin, even venial",
    });

    expect(eucharist).not.toBeChecked();
    expect(pope).not.toBeChecked();
    expect(detachment).not.toBeChecked();
  });
});
