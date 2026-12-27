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

import { CalmAnchorModal } from "@/components/CalmAnchorModal";
import { AppStoreProvider, useAppStore } from "@/context/AppStoreContext";
import { PrayHubScreen, type PrayHubScreenProps } from "@/screens/Pray/PrayHubScreen";
import { StationsOfTheCrossScreen } from "@/screens/Pray/StationsOfTheCrossScreen";
import { defaultSettings } from "@/services/domain";
import { clearKidModePin } from "@/services/security";
import { storage, storageKeys } from "@/services/storage";
import { ThemeProvider } from "@/theme";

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

describe("AppStoreProvider v3 Devotional Lifecycle", () => {
  beforeEach(async () => {
    jest.useRealTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await clearKidModePin();
  });

  it("persists prayerSession, eucharisticFast, virtueFocus, parishSchedules, prayerIntentions, novenas, customMissalNotes and resets ALL on clearAllAppData()", async () => {
    const { result } = await renderHook(() => useAppStore(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <AppStoreProvider>{children}</AppStoreProvider>
      ),
    });

    await waitFor(() => {
      expect(result.current.isHydrated).toBe(true);
    });

    // 1. savePrayerSession
    await act(async () => {
      await result.current.savePrayerSession({
        mode: "rosary",
        mysterySet: "joyful",
        beadIndex: 18,
        updatedAt: "2026-06-10T18:00:00.000Z",
      });
    });
    expect(result.current.prayerSession?.mode).toBe("rosary");
    expect(result.current.prayerSession?.beadIndex).toBe(18);

    // 2. startEucharisticFast
    await act(async () => {
      await result.current.startEucharisticFast(60, false);
    });
    expect(result.current.eucharisticFast).not.toBeNull();
    expect(result.current.eucharisticFast?.durationMinutes).toBe(60);

    // 3. setActiveVirtue + logVirtueCheckIn
    await act(async () => {
      await result.current.setActiveVirtue("humility_pride", "Accept small interruptions with peace");
      await result.current.logVirtueCheckIn("practiced_with_grace", "Kept calm at work");
    });
    expect(result.current.virtueFocus?.activeVirtueId).toBe("humility_pride");
    expect(result.current.virtueFocus?.checkIns).toHaveLength(1);
    expect(result.current.virtueFocus?.checkIns[0].outcome).toBe("practiced_with_grace");

    // 4. saveParishSlot
    await act(async () => {
      await result.current.saveParishSlot({
        parishName: "St. Jude Parish",
        dayOfWeek: 6,
        startHour: 15,
        startMinute: 30,
        endHour: 16,
        endMinute: 30,
        reminderEnabled: false,
      });
    });
    expect(result.current.parishSchedules).toHaveLength(1);
    expect(result.current.parishSchedules[0].parishName).toBe("St. Jude Parish");

    // 5. addPrayerIntention
    await act(async () => {
      await result.current.addPrayerIntention("Grandmother Maria", "deceased", "Eternal rest");
    });
    expect(result.current.prayerIntentions).toHaveLength(1);
    expect(result.current.prayerIntentions[0].name).toBe("Grandmother Maria");
    expect(result.current.prayerIntentions[0].category).toBe("deceased");

    // 6. startNovena + markNovenaDayComplete
    let novenaId = "";
    await act(async () => {
      const novena = await result.current.startNovena(
        "st_joseph",
        "Novena to St. Joseph",
        "Peace for family",
        false,
      );
      novenaId = novena.id;
    });
    expect(result.current.novenas).toHaveLength(1);
    expect(result.current.novenas[0].currentDay).toBe(1);

    await act(async () => {
      await result.current.markNovenaDayComplete(novenaId, 1);
    });
    expect(result.current.novenas[0].completedDays).toContain(1);
    expect(result.current.novenas[0].currentDay).toBe(2);

    // 7. saveCustomMissalNote
    await act(async () => {
      await result.current.saveCustomMissalNote(
        "roman_ordinary",
        "ro-communion",
        "Pray Anima Christi silently after Communion",
      );
    });
    expect(result.current.customMissalNotes).toHaveLength(1);
    expect(result.current.customMissalNotes[0].text).toContain("Anima Christi");

    // Verify clearAllAppData resets EVERY v3 state field & storage key cleanly
    const cancelAllMock = Notifications.cancelAllScheduledNotificationsAsync as jest.Mock;
    cancelAllMock.mockClear();

    await act(async () => {
      await result.current.clearAllAppData();
    });

    expect(cancelAllMock).toHaveBeenCalledTimes(1);
    expect(result.current.prayerSession).toBeNull();
    expect(result.current.eucharisticFast).toBeNull();
    expect(result.current.virtueFocus).toBeNull();
    expect(result.current.parishSchedules).toEqual([]);
    expect(result.current.prayerIntentions).toEqual([]);
    expect(result.current.novenas).toEqual([]);
    expect(result.current.customMissalNotes).toEqual([]);
    expect(await storage.get(storageKeys.prayerSession, null)).toBeNull();
    expect(await storage.get(storageKeys.eucharisticFast, null)).toBeNull();
    expect(await storage.get(storageKeys.virtueFocus, null)).toBeNull();
    expect(await storage.get(storageKeys.parishSchedules, [])).toEqual([]);
    expect(await storage.get(storageKeys.prayerIntentions, [])).toEqual([]);
    expect(await storage.get(storageKeys.novenas, [])).toEqual([]);
    expect(await storage.get(storageKeys.customMissalNotes, [])).toEqual([]);
  });
});

describe("CalmAnchorModal (RNTL v14)", () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders Adult CCC 2847 mode with breathing guide, Catholic aspiration prayers, and calm exits", async () => {
    const user = userEvent.setup();
    const goBack = jest.fn();
    const navigate = jest.fn();

    await render(
      <CalmAnchorModal
        navigation={{ goBack, navigate } as unknown as React.ComponentProps<typeof CalmAnchorModal>["navigation"]}
        route={{ key: "CalmAnchor-1", name: "CalmAnchor" } as React.ComponentProps<typeof CalmAnchorModal>["route"]}
      />,
      { wrapper: TestProviders },
    );

    expect(await screen.findByRole("header", { name: "Rest in God's Peace" })).toBeOnTheScreen();
    expect(screen.getByText("Take a slow breath. Temptation is not sin.")).toBeOnTheScreen();
    expect(screen.getByText(/CCC 2847/)).toBeOnTheScreen();
    expect(screen.getByText("Catholic Aspiration Prayers")).toBeOnTheScreen();

    // Pause breathing guide
    const pauseBtn = screen.getByRole("button", { name: "Pause breathing guide" });
    await user.press(pauseBtn);
    expect(screen.getByRole("button", { name: "Resume breathing guide" })).toBeOnTheScreen();

    // Log temptation moment calmly
    const logBtn = screen.getByRole("button", { name: "Log Temptation Time" });
    await user.press(logBtn);
    expect(await screen.findByText(/Temptation time logged calmly/i)).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Undo temptation log" })).toBeOnTheScreen();

    // Return in Peace invokes navigation.goBack
    await user.press(screen.getByRole("button", { name: "Return in Peace" }));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it("renders Kid Mode safe 3-breath variant without adult temptation controls", async () => {
    await AsyncStorage.setItem(
      storageKeys.settings,
      JSON.stringify({ ...defaultSettings, kidModeEnabled: true }),
    );

    const user = userEvent.setup();
    const goBack = jest.fn();
    const navigate = jest.fn();

    await render(
      <CalmAnchorModal
        navigation={{ goBack, navigate } as unknown as React.ComponentProps<typeof CalmAnchorModal>["navigation"]}
        route={{ key: "CalmAnchor-2", name: "CalmAnchor" } as React.ComponentProps<typeof CalmAnchorModal>["route"]}
      />,
      { wrapper: TestProviders },
    );

    expect(await screen.findByRole("header", { name: "Calm Down & Talk to Jesus" })).toBeOnTheScreen();
    expect(screen.getByText("3 Slow Breaths with Jesus")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Log Temptation Time" })).not.toBeOnTheScreen();

    // Tap through 3 calm breaths
    const breathBtn = screen.getByRole("button", { name: /Count calm breath/i });
    await user.press(breathBtn);
    await user.press(breathBtn);
    await user.press(breathBtn);
    expect(screen.getByText("3 Calm Breaths Done! Tap to count again")).toBeOnTheScreen();

    await user.press(screen.getByRole("button", { name: "I Feel Peaceful Now" }));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
});

describe("StationsOfTheCrossScreen (RNTL v14)", () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("navigates stations, reaches Station XIV, and presents the Grant 13 §2 indulgence CTA", async () => {
    const user = userEvent.setup();
    const navigate = jest.fn();

    await render(
      <StationsOfTheCrossScreen
        navigation={{ navigate } as unknown as React.ComponentProps<typeof StationsOfTheCrossScreen>["navigation"]}
        route={{ key: "Stations-1", name: "StationsOfTheCross" } as React.ComponentProps<typeof StationsOfTheCrossScreen>["route"]}
      />,
      { wrapper: TestProviders },
    );

    // Starts at Station I
    expect(await screen.findByText("Station I of XIV")).toBeOnTheScreen();
    expect(screen.getByText("Jesus Is Condemned to Death")).toBeOnTheScreen();

    // Advance to Station II
    await user.press(screen.getByRole("button", { name: "Station II" }));
    expect(screen.getByText("Station II of XIV")).toBeOnTheScreen();
    expect(screen.getByText("Jesus Takes Up His Cross")).toBeOnTheScreen();

    // Jump directly to Station XIV via the Roman numeral strip
    await user.press(
      screen.getByRole("button", { name: "Station XIV: Jesus Is Laid in the Tomb" }),
    );
    expect(screen.getByText("Station XIV of XIV")).toBeOnTheScreen();
    expect(screen.getByText("Jesus Is Laid in the Tomb")).toBeOnTheScreen();

    // Complete Stations -> shows completion card + Grant 13 §2 Plenary Indulgence CTA
    await user.press(screen.getByRole("button", { name: "Complete Stations" }));
    expect(screen.getByText("Way of the Cross Complete")).toBeOnTheScreen();

    const indulgenceCta = screen.getByRole("button", {
      name: "Record Stations of the Cross Indulgence (Grant 13 §2)",
    });
    expect(indulgenceCta).toBeOnTheScreen();

    await user.press(indulgenceCta);
    expect(navigate).toHaveBeenCalledWith("TodayTab", {
      screen: "Indulgences",
      params: { prefillWorkId: "stations_of_cross" },
    });
  });
});

describe("PrayHubScreen (RNTL v14)", () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("defaults to Pray (Devotions) and switches cleanly across Pray, Saved, and Liturgy segments in Adult Mode", async () => {
    const user = userEvent.setup();
    const navigate = jest.fn();

    await render(
      <PrayHubScreen
        navigation={{ navigate } as unknown as PrayHubScreenProps["navigation"]}
        route={{ key: "PrayHub-1", name: "PrayHub", params: undefined } as PrayHubScreenProps["route"]}
      />,
      { wrapper: TestProviders },
    );

    expect(await screen.findByRole("header", { name: "Pray" })).toBeOnTheScreen();

    const prayTab = screen.getByRole("tab", { name: "Pray" });
    const savedTab = screen.getByRole("tab", { name: /Saved/i });
    const liturgyTab = screen.getByRole("tab", { name: "Liturgy" });

    // Defaults directly to Pray (Devotions) so prayers, chaplets, and hours are immediately visible
    expect(prayTab).toBeSelected();
    expect(screen.getByText("Hours & Angelus")).toBeOnTheScreen();
    expect(screen.getByText("18 Chaplets & Rosary")).toBeOnTheScreen();
    expect(screen.getByText("Stations of the Cross")).toBeOnTheScreen();
    expect(screen.getByText("Lectio Divina")).toBeOnTheScreen();
    expect(screen.getByText("Prayers & Litanies")).toBeOnTheScreen();
    expect(screen.getByText("Intentions & Novenas")).toBeOnTheScreen();

    // Switch to Saved (Bookmarks & Reminders Manager)
    await user.press(savedTab);
    expect(savedTab).toBeSelected();
    expect(screen.getAllByText(/Angelus Bells/i).length).toBeGreaterThan(0);

    // Switch to Liturgy lens
    await user.press(liturgyTab);
    expect(liturgyTab).toBeSelected();
    expect(screen.getByRole("button", { name: "Follow Mass" })).toBeOnTheScreen();
    expect(screen.getByText("Today's Mass Readings")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Pray Lectio Divina" })).toBeOnTheScreen();
    expect(screen.getByText("Fasting & Eucharistic Fast")).toBeOnTheScreen();

    // Switch back to Pray lens
    await user.press(prayTab);
    expect(prayTab).toBeSelected();
    expect(screen.getByText("18 Chaplets & Rosary")).toBeOnTheScreen();
  });

  it("renders simplified Kid Mode cards without adult fasting or segmented Liturgy/Devotions clutter", async () => {
    await AsyncStorage.setItem(
      storageKeys.settings,
      JSON.stringify({ ...defaultSettings, kidModeEnabled: true }),
    );

    const user = userEvent.setup();
    const navigate = jest.fn();

    await render(
      <PrayHubScreen
        navigation={{ navigate } as unknown as PrayHubScreenProps["navigation"]}
        route={{ key: "PrayHub-2", name: "PrayHub", params: undefined } as PrayHubScreenProps["route"]}
      />,
      { wrapper: TestProviders },
    );

    expect(await screen.findByRole("header", { name: "Pray with Jesus" })).toBeOnTheScreen();
    expect(screen.getByText("Kids' 1-Decade Rosary")).toBeOnTheScreen();
    expect(screen.getByText("Bedtime Goodnight Examen")).toBeOnTheScreen();
    expect(screen.getByText("Prayers for Kids")).toBeOnTheScreen();
    expect(screen.queryByRole("tablist")).not.toBeOnTheScreen();

    await user.press(screen.getByLabelText("Kids' 1-Decade Rosary"));
    expect(navigate).toHaveBeenCalledWith("PrayerCompanion", {
      initialMode: "kid_decade",
    });
  });
});
