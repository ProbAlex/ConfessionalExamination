import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, Platform, Text, type AppStateStatus } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { act, render, screen, waitFor } from "@testing-library/react-native";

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

import { AppLockGate } from "@/components/AppLockGate";
import { AppStoreProvider } from "@/context/AppStoreContext";
import { getAllQuestionsForTradition } from "@/data/examenCatalog";
import {
  DEFAULT_LITURGICAL_CALENDAR_CONFIG,
  buildComplineOrder,
  buildDivineMercySequence,
  buildRosaryBeadSequence,
  getLiturgicalDay,
  getLiturgyOrderForDay,
  getMarianAntiphon,
  getScripturePassage,
  getWeekdayCycle,
  isStBasilLiturgyDay,
  parseDateKey,
  resolveFastingRule,
} from "@/liturgy";
import {
  computeIndulgenceWindow,
  defaultSettings,
  formatSinSentence,
  isWithinIndulgenceWindow,
  resolveIndulgenceStatus,
} from "@/services/domain";
import { storage, storageKeys } from "@/services/storage";
import { ThemeProvider } from "@/theme";
import { RITE_LIST, RITE_PROFILES, RITE_VARIANTS, getTraditionProfile } from "@/traditions";
import type { LiturgicalRiteId, SinEntry } from "@/types";

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe("Audit Regression Verification — Critical, High, Theology & IP Fixes", () => {
  const originalPlatformOS = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, "OS", {
      value: originalPlatformOS,
      configurable: true,
      writable: true,
    });
  });

  it("[C4] omits Gloria on Advent, Lent, Palm Sunday, and Pre-Lent Sundays across Roman Ordinary, 1962, and Ordinariate", () => {
    const advent1 = parseDateKey("2025-11-30");
    const lent1 = parseDateKey("2026-02-22");
    const palmSunday = parseDateKey("2026-03-29");
    const septuagesima = parseDateKey("2026-02-01");

    for (const date of [advent1, lent1, palmSunday]) {
      for (const riteId of ["roman_ordinary", "roman_1962", "ordinariate_dw"] as const) {
        const day = getLiturgicalDay(date, riteId, DEFAULT_LITURGICAL_CALENDAR_CONFIG);
        const order = getLiturgyOrderForDay(day);
        const allText = order.sections
          .flatMap((s) => s.elements)
          .map((e) => `${e.title ?? ""} ${e.text}`)
          .join("\n");
        expect(allText).not.toMatch(/Gloria in excelsis Deo\b.*Glory to God in the highest/is);
        const gloriaEl = order.sections
          .flatMap((s) => s.elements)
          .find((e) => /gloria/i.test(e.title ?? "") && e.speaker !== "rubric");
        expect(gloriaEl).toBeUndefined();
      }
    }

    // Septuagesima 2026 in 1962 TLM & Ordinariate omits Gloria & Alleluia (1962 uses Tract)
    const day1962 = getLiturgicalDay(septuagesima, "roman_1962", DEFAULT_LITURGICAL_CALENDAR_CONFIG);
    const order1962 = getLiturgyOrderForDay(day1962);
    const ids1962 = order1962.sections.flatMap((s) => s.elements.map((e) => e.id));
    expect(ids1962).not.toContain("tlm-gloria");
    const gradOrTract = order1962.sections
      .flatMap((s) => s.elements)
      .find((e) => /tract/i.test(`${e.title ?? ""} ${e.text}`));
    expect(gradOrTract).toBeDefined();
  });

  it("[C5] renders Good Friday orders with ZERO Eucharistic Consecration across ALL 6 Catholic rites", () => {
    const westernGoodFriday = parseDateKey("2026-04-03");
    const allRites: LiturgicalRiteId[] = [
      "roman_ordinary",
      "roman_1962",
      "ordinariate_dw",
      "byzantine_catholic",
      "maronite",
      "syro_malabar",
    ];

    for (const riteId of allRites) {
      const day = getLiturgicalDay(westernGoodFriday, riteId, {
        ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
        paschalion: "gregorian",
      });
      const order = getLiturgyOrderForDay(day);
      expect(order.isSpecialDayOrder).toBe(true);
      const joined = order.sections
        .flatMap((s) => s.elements)
        .map((e) => `${e.title ?? ""} ${e.text} ${e.parallelText ?? ""}`)
        .join("\n");

      expect(joined).not.toContain("HOC EST ENIM CORPUS MEUM");
      const sectionIds = order.sections.map((s) => s.id.toLowerCase());
      expect(sectionIds.some((id) => id.includes("anaphora") || id.includes("canon"))).toBe(false);
      if (riteId === "syro_malabar") {
        expect(joined).toMatch(/does NOT celebrate the Holy Qurbana/i);
      }
      if (riteId === "byzantine_catholic") {
        expect(order.title).toMatch(/Great and Holy Friday/i);
        expect(joined).not.toMatch(/Liturgy of St\. John Chrysostom/i);
      }
    }
  });

  it("[H5] uses Menaion calendar dates for Julian Byzantine St. Basil & Nativity/Theophany seasons", () => {
    const julianConfig = {
      ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
      calendarStyle: "julian" as const,
      paschalion: "julian" as const,
    };

    // Julian Christmas Day = Gregorian 2026-01-07 (Menaion 12-25)
    const julianChristmas = getLiturgicalDay(
      parseDateKey("2026-01-07"),
      "byzantine_catholic",
      julianConfig,
    );
    expect(julianChristmas.menaionMonthDay).toBe("12-25");
    expect(julianChristmas.seasonId).toBe("nativity");
    expect(julianChristmas.isHolyDayOfObligation).toBe(true);

    // Julian Nativity Eve = Gregorian 2026-01-06 (Menaion 12-24 -> St. Basil!)
    const julianNativityEve = getLiturgicalDay(
      parseDateKey("2026-01-06"),
      "byzantine_catholic",
      julianConfig,
    );
    expect(julianNativityEve.menaionMonthDay).toBe("12-24");
    expect(isStBasilLiturgyDay(julianNativityEve)).toBe(true);

    // Gregorian 2026-01-02 (before Jan 6 Theophany) is NOT "after Theophany"
    const jan2Greg = getLiturgicalDay(
      parseDateKey("2026-01-02"),
      "byzantine_catholic",
      DEFAULT_LITURGICAL_CALENDAR_CONFIG,
    );
    expect(jan2Greg.seasonId).toBe("nativity");
    expect(jan2Greg.title).not.toMatch(/after Theophany/i);
  });

  it("[H6] does not allow non-Lord Saint feasts to override Ordinary Time Sundays", () => {
    // 2025-08-24 is 21st Sunday in Ordinary Time (NOT St. Bartholomew)
    const aug24 = getLiturgicalDay(
      parseDateKey("2025-08-24"),
      "roman_ordinary",
      DEFAULT_LITURGICAL_CALENDAR_CONFIG,
    );
    expect(aug24.title).toMatch(/21st Sunday in Ordinary Time/i);

    // 2025-09-21 is 25th Sunday in Ordinary Time (NOT St. Matthew)
    const sep21 = getLiturgicalDay(
      parseDateKey("2025-09-21"),
      "roman_ordinary",
      DEFAULT_LITURGICAL_CALENDAR_CONFIG,
    );
    expect(sep21.title).toMatch(/25th Sunday in Ordinary Time/i);
  });

  it("[K-P0 & K-P1] verifies PD devotions, zero CCEO Can. 736 miscitations, US non-Lenten Friday fasting, and Children's ICEL notice", () => {
    // Apostles' Creed uses pre-1931 PD "sitteth ... from thence He shall come"
    const rosarySteps = buildRosaryBeadSequence("joyful");
    const creedStep = rosarySteps.find((s) => s.type === "crucifix");
    expect(creedStep?.prayerText).toContain("sitteth at the right hand");
    expect(creedStep?.prayerText).not.toContain("from there He will come");

    // Divine Mercy closing prayer has zero 1987 Diary #950 verbatim overlap
    const dmSteps = buildDivineMercySequence();
    const dmClosing = dmSteps[dmSteps.length - 1];
    expect(dmClosing.prayerText).not.toContain("in whom mercy is endless and the treasury of compassion");

    // Alma Redemptoris Mater & Compline use pre-1931 PD English (zero ICEL 1975 phrases)
    const alma = getMarianAntiphon("alma_redemptoris");
    expect(alma.text).not.toContain("assist your people who have fallen yet strive to rise again");
    const ordDay = getLiturgicalDay(
      parseDateKey("2026-07-10"),
      "roman_ordinary",
      DEFAULT_LITURGICAL_CALENDAR_CONFIG,
    );
    const compline = buildComplineOrder(ordDay, "roman_ordinary");
    const complineJoined = compline.steps.map((s) => s.text).join("\n");
    expect(complineJoined).not.toContain("Protect us, Lord, as we stay awake");
    expect(complineJoined).not.toContain("May the all-powerful Lord grant us a restful night");
    expect(complineJoined).toContain("Save us, O Lord, waking");

    // Zero CCEO Can. 736 anywhere in RITE_PROFILES
    for (const rite of RITE_LIST) {
      expect(JSON.stringify(rite)).not.toContain("CCEO Can. 736");
    }

    // Children's First Confession rite carries ICEL 2023 copyrightNotice
    const kidRite = RITE_VARIANTS.find((r) => r.id === "catholic_children_first_confession");
    expect(kidRite?.copyrightNotice).toContain("ICEL");

    // US non-Lenten Friday is NOT marked isBindingObligation (1966 USCCB Pastoral Statement), while UK IS
    const usFriday = resolveFastingRule({
      date: parseDateKey("2026-07-10"),
      riteId: "roman_ordinary",
      calendarConfig: { ...DEFAULT_LITURGICAL_CALENDAR_CONFIG, holyDaysRegion: "US" },
      seasonId: "ordinary",
      isSolemnityOrGreatFeast: false,
    });
    expect(usFriday.level).toBe("friday_penance");
    expect(usFriday.isBindingObligation).toBe(false);

    const ukFriday = resolveFastingRule({
      date: parseDateKey("2026-07-10"),
      riteId: "roman_ordinary",
      calendarConfig: { ...DEFAULT_LITURGICAL_CALENDAR_CONFIG, holyDaysRegion: "UK" },
      seasonId: "ordinary",
      isSolemnityOrGreatFeast: false,
    });
    expect(ukFriday.isBindingObligation).toBe(true);
  });

  it("[M5, M6, M8, M10] verifies Kid Mode past participles, Day-20 indulgence consistency, Advent weekday cycle, and cross-chapter Bible ranges", () => {
    // M5: No Kid Mode question produces broken "I have did" / "I have was" / "I have took" / "I have forgot"
    const kidQuestions = getAllQuestionsForTradition(getTraditionProfile("catholic"), true);
    for (const q of kidQuestions) {
      const sampleSin: SinEntry = {
        id: q.id,
        category: "Kids",
        description: q.confessionPhrase,
        severity: "venial",
        count: 2,
        phraseStyle: q.phraseStyle ?? "countable",
        timestamp: "2026-05-01T12:00:00.000Z",
      };
      const sentence = formatSinSentence(sampleSin, true);
      expect(sentence).not.toMatch(/I have (did|was|took|forgot|threw|I )\b/i);
    }

    expect(
      formatSinSentence({
        id: "s1",
        category: "General",
        description: "I lied to my coworker",
        severity: "venial",
        count: 2,
        phraseStyle: "countable",
        timestamp: "2026-05-01T12:00:00.000Z",
      }),
    ).toBe("I lied to my coworker 2 times.");

    // M6: Day-20 indulgence window consistency
    const confessionIso = "2026-04-01T10:00:00.000Z";
    const day20Afternoon = new Date("2026-04-21T16:00:00.000Z");
    expect(isWithinIndulgenceWindow("2026-04-21", confessionIso)).toBe(true);
    expect(computeIndulgenceWindow(confessionIso, [], day20Afternoon).hasRecentConfession).toBe(true);
    expect(
      resolveIndulgenceStatus({
        date: "2026-05-10",
        eucharistReceived: false,
        prayerForPopeSaid: true,
        fullDetachment: true,
        hasLinkedConfession: false,
        existingRecords: [],
      }),
    ).toBe("partial");

    // M8: Weekday cycle switches on Advent 1 (Nov 30, 2025 -> Liturgical Year 2026 -> Year II)
    expect(getWeekdayCycle(parseDateKey("2025-11-29"))).toBe("I");
    expect(getWeekdayCycle(parseDateKey("2025-11-30"))).toBe("II");
    expect(getWeekdayCycle(parseDateKey("2025-12-15"))).toBe("II");

    // M10: Comma-separated continuation cross-chapter range (e.g. "Psalm 23:1-3, 6-24:2" or "Luke 1:76-79, 80-2:2")
    const cross = getScripturePassage("Luke 1:76-79, 80-2:2");
    expect(cross.isComplete).toBe(true);
    expect(cross.verses.some((v) => v.chapter === 1 && v.verse === 80)).toBe(true);
    expect(cross.verses.some((v) => v.chapter === 2 && v.verse === 2)).toBe(true);

    // Sanity check RITE_PROFILES Syro-Malabar & Maronite exist
    expect(RITE_PROFILES.syro_malabar.communion).toBe("catholic");
    expect(RITE_PROFILES.maronite.communion).toBe("catholic");
  });

  it("[C1] re-locks AppLockGate on iOS across background -> inactive -> active transition", async () => {
    Object.defineProperty(Platform, "OS", {
      value: "ios",
      configurable: true,
      writable: true,
    });
    await AsyncStorage.clear();
    await storage.set(storageKeys.settings, {
      ...defaultSettings,
      hasCompletedOnboarding: true,
      appLockEnabled: true,
      appLockGraceSeconds: 0,
    });

    const listeners: Array<(nextState: AppStateStatus) => void> = [];
    const addListenerSpy = jest
      .spyOn(AppState, "addEventListener")
      .mockImplementation((type, listener) => {
        if (type === "change") {
          listeners.push(listener);
        }
        return {
          remove: jest.fn(() => {
            const idx = listeners.indexOf(listener);
            if (idx >= 0) {
              listeners.splice(idx, 1);
            }
          }),
        };
      });

    const emitAppState = (nextState: AppStateStatus) => {
      for (const listener of [...listeners]) {
        listener(nextState);
      }
    };

    try {
      await render(
        <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
          <ThemeProvider themeMode="light" readingScale="standard" hasSerifFont={false}>
            <AppStoreProvider>
              <AppLockGate>
                <Text>Private Content</Text>
              </AppLockGate>
            </AppStoreProvider>
          </ThemeProvider>
        </SafeAreaProvider>,
      );

      // Initial mount authenticates automatically via mocked LocalAuthentication -> unlocked
      await waitFor(() => {
        expect(screen.getByText("Private Content")).toBeOnTheScreen();
      });

      // Mock subsequent auth to fail/cancel so we can observe lock gate re-engaging
      const LocalAuth = require("expo-local-authentication") as {
        authenticateAsync: jest.Mock;
      };
      LocalAuth.authenticateAsync.mockResolvedValueOnce({
        success: false,
        error: "user_cancel",
      });

      // Simulate real iOS transition: active -> inactive -> background -> inactive -> active
      await act(async () => {
        emitAppState("inactive");
        emitAppState("background");
        emitAppState("inactive");
        emitAppState("active");
      });

      await waitFor(() => {
        expect(screen.getByText("Confessitron is locked")).toBeOnTheScreen();
      });
    } finally {
      addListenerSpy.mockRestore();
    }
  });
});
