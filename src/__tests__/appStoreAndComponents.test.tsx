import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Linking } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { act, render, renderHook, screen, userEvent, waitFor } from "@testing-library/react-native";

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

import { MortalDiscernmentModal } from "@/components/MortalDiscernmentModal";
import { PinPromptModal } from "@/components/PinPromptModal";
import { UndoSnackbar } from "@/components/UndoSnackbar";
import { AppStoreProvider, useAppStore } from "@/context/AppStoreContext";
import { findExamenQuestionById } from "@/data/examenCatalog";
import { defaultSettings } from "@/services/domain";
import { clearKidModePin, setKidModePin } from "@/services/security";
import { storage, storageKeys } from "@/services/storage";
import { ThemeProvider } from "@/theme";
import type { SinEntry } from "@/types";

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

describe("AppStoreProvider Lifecycle", () => {
  beforeEach(async () => {
    jest.useRealTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await clearKidModePin();
  });

  it("handles addSin, idempotent addSinsBatch, atomic recordConfession + Undo, and clearAllAppData", async () => {
    const { result } = await renderHook(() => useAppStore(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <AppStoreProvider>{children}</AppStoreProvider>
      ),
    });

    await waitFor(() => {
      expect(result.current.isHydrated).toBe(true);
    });

    // 1. addSin increments duplicate countable sin and tracks grave alert for mortal sin
    await act(async () => {
      await result.current.addSin({
        category: "Eighth Commandment",
        description: "spread gossip",
        severity: "venial",
        count: 1,
        phraseStyle: "countable",
        questionId: "8-3",
      });
      await result.current.addSin({
        category: "Eighth Commandment",
        description: "spread gossip",
        severity: "venial",
        count: 2,
        phraseStyle: "countable",
        questionId: "8-3",
      });
      await result.current.addSin({
        category: "Third Commandment",
        description: "missed Sunday Mass without serious reason",
        severity: "mortal",
        count: 1,
        phraseStyle: "countable",
        questionId: "3-1",
      });
    });

    expect(result.current.sinList).toHaveLength(2);
    const gossip = result.current.sinList.find((s) => s.questionId === "8-3");
    expect(gossip?.count).toBe(3);
    expect(result.current.hasUnresolvedGraveSin).toBe(true);
    expect(result.current.graveSinEvents.some((e) => !e.resolved)).toBe(true);

    // 2. Idempotent addSinsBatch replaces by questionId without duplicating or double-counting
    const batchPayload = [
      {
        category: "Eighth Commandment",
        description: "spread gossip",
        severity: "venial" as const,
        count: 4,
        phraseStyle: "countable" as const,
        questionId: "8-3",
      },
      {
        category: "Second Commandment",
        description: "used God's name in vain",
        severity: "venial" as const,
        count: 2,
        phraseStyle: "countable" as const,
        questionId: "2-1",
      },
    ];

    await act(async () => {
      await result.current.addSinsBatch(batchPayload);
      await result.current.addSinsBatch(batchPayload);
    });

    expect(result.current.sinList).toHaveLength(3);
    expect(result.current.sinList.find((s) => s.questionId === "8-3")?.count).toBe(4);
    expect(result.current.sinList.find((s) => s.questionId === "2-1")?.count).toBe(2);

    // Downgrading a mortal sin via addSinsBatch resolves its grave alert; re-marking restores it
    await act(async () => {
      await result.current.addSinsBatch([
        {
          category: "Third Commandment",
          description: "missed Sunday Mass without serious reason",
          severity: "venial",
          count: 1,
          phraseStyle: "countable",
          questionId: "3-1",
        },
      ]);
    });
    expect(result.current.hasUnresolvedGraveSin).toBe(false);

    await act(async () => {
      await result.current.addSinsBatch([
        {
          category: "Third Commandment",
          description: "missed Sunday Mass without serious reason",
          severity: "mortal",
          count: 1,
          phraseStyle: "countable",
          questionId: "3-1",
        },
      ]);
    });
    expect(result.current.hasUnresolvedGraveSin).toBe(true);

    // Seed an Examen draft + a pending_confession indulgence before recording Confession
    await act(async () => {
      await result.current.saveExamenDraft({
        updatedAt: "2026-05-10T10:00:00.000Z",
        presetId: "quick",
        responses: { "8-3": { questionId: "8-3", severity: "venial", count: 4 } },
      });
      await result.current.addIndulgenceRecord({
        date: "2026-05-10",
        workTitle: "Sacred Scripture Reading (30 Minutes)",
        appliedTo: "self",
        eucharistReceived: true,
        prayerForPopeSaid: true,
        fullDetachment: true,
      });
    });

    expect(result.current.indulgenceRecords[0].status).toBe("pending_confession");
    expect(result.current.examenDraft).not.toBeNull();

    // 3. Atomic recordConfession separates absolution from pending penance + upgrades pending indulgence
    const confessionDate = "2026-05-12T16:30:00.000Z";
    let undoConfession: (() => Promise<void>) | undefined;

    await act(async () => {
      const res = await result.current.recordConfession({
        date: confessionDate,
        penanceDescription: "Pray one decade of the Rosary",
        counselNotes: "Practice daily night prayer",
      });
      undoConfession = res.undo;
    });

    expect(result.current.lastConfessionDate).toBe(confessionDate);
    expect(result.current.sinList).toHaveLength(0);
    expect(result.current.hasUnresolvedGraveSin).toBe(false);
    expect(result.current.graveSinEvents.every((e) => e.resolved)).toBe(true);
    expect(result.current.examenDraft).toBeNull();
    expect(result.current.confessionHistory).toHaveLength(1);
    expect(result.current.confessionHistory[0].sinCount).toBe(3);
    expect(result.current.confessionHistory[0].hadGraveMatter).toBe(true);

    // Penance is tracked independently from absolution
    expect(result.current.penances).toHaveLength(1);
    expect(result.current.penances[0].description).toBe("Pray one decade of the Rosary");
    expect(result.current.penances[0].completed).toBe(false);
    expect(result.current.hasPendingPenance).toBe(true);
    expect(result.current.confessionHistory[0].penanceId).toBe(result.current.penances[0].id);

    // Pending indulgence within 20 days upgraded to plenary
    expect(result.current.indulgenceRecords[0].status).toBe("plenary");
    expect(result.current.indulgenceRecords[0].confessionDateLinked).toBe(confessionDate);

    // Undo restores everything atomically in both memory and AsyncStorage (and is idempotent)
    await act(async () => {
      await undoConfession?.();
      await undoConfession?.();
    });

    expect(result.current.lastConfessionDate).toBeNull();
    expect(result.current.sinList).toHaveLength(3);
    expect(result.current.hasUnresolvedGraveSin).toBe(true);
    expect(result.current.penances).toHaveLength(0);
    expect(result.current.hasPendingPenance).toBe(false);
    expect(result.current.confessionHistory).toHaveLength(0);
    expect(result.current.indulgenceRecords[0].status).toBe("pending_confession");
    expect(result.current.examenDraft).not.toBeNull();
    expect(await storage.get<SinEntry[]>(storageKeys.sinList, [])).toHaveLength(3);

    // Record confession again and complete the penance separately
    await act(async () => {
      await result.current.recordConfession({
        date: confessionDate,
        penanceDescription: "Pray Psalm 51",
      });
    });
    const penanceId = result.current.penances[0].id;
    await act(async () => {
      await result.current.togglePenanceComplete(penanceId);
    });
    expect(result.current.penances[0].completed).toBe(true);
    expect(result.current.hasPendingPenance).toBe(false);

    // Absolution can also be recorded cleanly without noting a penance yet
    const secondConfessionDate = "2026-05-20T18:00:00.000Z";
    await act(async () => {
      await result.current.recordConfession({ date: secondConfessionDate });
    });
    expect(result.current.lastConfessionDate).toBe(secondConfessionDate);
    expect(result.current.confessionHistory).toHaveLength(2);
    expect(result.current.confessionHistory[0].penanceId).toBeUndefined();
    expect(result.current.penances).toHaveLength(1);

    // 4. clearAllAppData wipes memory, storage, PIN, and cancels all notifications
    await setKidModePin("4829");
    await act(async () => {
      await result.current.setHabitualSinsNote("Impatience in traffic");
      await result.current.updateSettings({
        riteId: "byzantine_catholic",
        spiritualityId: "hesychast",
        dailyExamenReminder: true,
      });
    });

    const cancelAllMock = Notifications.cancelAllScheduledNotificationsAsync as jest.Mock;
    cancelAllMock.mockClear();

    await act(async () => {
      await result.current.clearAllAppData();
    });

    expect(cancelAllMock).toHaveBeenCalledTimes(1);
    expect(result.current.lastConfessionDate).toBeNull();
    expect(result.current.sinList).toEqual([]);
    expect(result.current.penances).toEqual([]);
    expect(result.current.confessionHistory).toEqual([]);
    expect(result.current.indulgenceRecords).toEqual([]);
    expect(result.current.habitualSinsNote).toBe("");
    expect(result.current.settings).toEqual(defaultSettings);
    expect(result.current.toast).toBeNull();
    expect(await storage.get<string | null>(storageKeys.lastConfessionDate, null)).toBeNull();
  });
});

describe("MortalDiscernmentModal", () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("walks through the 3-condition CCC 1857 checklist and emits chosen severity", async () => {
    const user = userEvent.setup();
    const onSelectSeverity = jest.fn();
    const onClose = jest.fn();
    const question = findExamenQuestionById("6-4");

    await render(
      <MortalDiscernmentModal
        visible
        question={question}
        onSelectSeverity={onSelectSeverity}
        onClose={onClose}
      />,
      { wrapper: TestProviders },
    );

    expect(screen.getByRole("header", { name: "Mortal Sin Discernment" })).toBeOnTheScreen();
    expect(screen.getByText("CCC 2352, 1735")).toBeOnTheScreen();
    // Non-crisis question must NOT show 988 card
    expect(screen.queryByText(/988 Suicide/i)).not.toBeOnTheScreen();

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(3);
    checkboxes.forEach((cb) => expect(cb).not.toBeChecked());

    expect(screen.getByText(/Fewer than three conditions are checked/i)).toBeOnTheScreen();

    // Check first two conditions -> still fewer than three
    await user.press(checkboxes[0]);
    await user.press(checkboxes[1]);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
    expect(screen.getByText(/Fewer than three conditions are checked/i)).toBeOnTheScreen();

    // Check third condition -> indicates mortal sin
    await user.press(checkboxes[2]);
    expect(checkboxes[2]).toBeChecked();
    expect(
      screen.getByText(/All three conditions are checked, which indicates mortal sin/i),
    ).toBeOnTheScreen();

    // Select Mortal Sin
    await user.press(screen.getByRole("button", { name: "Mark as Mortal Sin" }));
    expect(onSelectSeverity).toHaveBeenCalledWith("mortal");
    expect(onClose).toHaveBeenCalledTimes(1);

    // Also test Venial & Unsure actions
    await user.press(screen.getByRole("button", { name: "Mark as Venial" }));
    expect(onSelectSeverity).toHaveBeenLastCalledWith("venial");

    await user.press(screen.getByRole("button", { name: "Unsure — Ask Priest" }));
    expect(onSelectSeverity).toHaveBeenLastCalledWith("unsure");
  });

  it("displays the 988 crisis support card and opens helplines for crisis-sensitive question 5-11b", async () => {
    const user = userEvent.setup();
    const openUrlSpy = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const crisisQuestion = findExamenQuestionById("5-11b");

    await render(
      <MortalDiscernmentModal
        visible
        question={crisisQuestion}
        onSelectSeverity={jest.fn()}
        onClose={jest.fn()}
      />,
      { wrapper: TestProviders },
    );

    expect(screen.getByText("God Loves You — Support Is Available")).toBeOnTheScreen();

    const hotlineLink = screen.getByRole("link", {
      name: /Call or text 988 Suicide and Crisis Lifeline/i,
    });
    const worldwideLink = screen.getByRole("link", {
      name: /Find a local crisis helpline worldwide/i,
    });

    await user.press(hotlineLink);
    expect(openUrlSpy).toHaveBeenCalledWith("tel:988");

    await user.press(worldwideLink);
    expect(openUrlSpy).toHaveBeenCalledWith("https://findahelpline.com");

    openUrlSpy.mockRestore();
  });
});

describe("PinPromptModal", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("supports 2-step PIN creation with backspace and mismatch recovery", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    const onCancel = jest.fn();

    await render(
      <PinPromptModal
        visible
        mode="set"
        title="Set Parent PIN"
        subtitle="Choose a 4-digit PIN to protect Kid Mode."
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
      { wrapper: TestProviders },
    );

    expect(screen.getByText("Step 1 of 2")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Set Parent PIN" })).toBeOnTheScreen();

    const deleteBtn = screen.getByRole("button", { name: "Delete last digit" });
    expect(deleteBtn).toBeDisabled();

    // Enter 1, 9, backspace, then 2, 3, 4 -> advances to Step 2 with firstPin "1234"
    await user.press(screen.getByRole("button", { name: "1" }));
    await user.press(screen.getByRole("button", { name: "9" }));
    expect(screen.getByLabelText("2 of 4 digits entered")).toBeOnTheScreen();
    expect(deleteBtn).toBeEnabled();
    await user.press(deleteBtn);
    expect(screen.getByLabelText("1 of 4 digits entered")).toBeOnTheScreen();

    await user.press(screen.getByRole("button", { name: "2" }));
    await user.press(screen.getByRole("button", { name: "3" }));
    await user.press(screen.getByRole("button", { name: "4" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Step 2 of 2")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Confirm PIN" })).toBeOnTheScreen();

    // Enter mismatched PIN 9999 -> shows error and returns to Step 1
    for (const d of ["9", "9", "9", "9"]) {
      await user.press(screen.getByRole("button", { name: d }));
    }

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.getByText("PINs did not match. Enter your new 4-digit PIN again."),
    ).toBeOnTheScreen();
    expect(screen.getByText("Step 1 of 2")).toBeOnTheScreen();

    // Complete both steps with matching PIN 2580
    for (const d of ["2", "5", "8", "0"]) {
      await user.press(screen.getByRole("button", { name: d }));
    }
    expect(screen.getByText("Step 2 of 2")).toBeOnTheScreen();

    for (const d of ["2", "5", "8", "0"]) {
      await user.press(screen.getByRole("button", { name: d }));
    }

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("2580");
  });

  it("submits immediately in verify mode, displays external error, and handles cancel", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    const onCancel = jest.fn();

    await render(
      <PinPromptModal
        visible
        mode="verify"
        title="Enter Parent PIN"
        errorMessage="Incorrect PIN. Please try again."
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
      { wrapper: TestProviders },
    );

    expect(screen.queryByText("Step 1 of 2")).not.toBeOnTheScreen();
    expect(screen.getByText("Incorrect PIN. Please try again.")).toBeOnTheScreen();

    for (const d of ["4", "8", "2", "9"]) {
      await user.press(screen.getByRole("button", { name: d }));
    }

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("4829");

    await user.press(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("UndoSnackbar", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders message, invokes Undo and Dismiss callbacks, and hides when dismissed", async () => {
    const user = userEvent.setup();
    const onUndo = jest.fn();
    const onDismiss = jest.fn();

    await render(
      <UndoSnackbar
        visible
        message="Confession recorded"
        undoLabel="Undo"
        onUndo={onUndo}
        onDismiss={onDismiss}
      />,
      { wrapper: TestProviders },
    );

    expect(screen.getByText("Confession recorded")).toBeOnTheScreen();

    await user.press(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    await user.press(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    // Rerender with visible=false -> unmounts after exit animation
    await screen.rerender(
      <UndoSnackbar
        visible={false}
        message="Confession recorded"
        undoLabel="Undo"
        onUndo={onUndo}
        onDismiss={onDismiss}
      />,
    );

    await act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(screen.queryByText("Confession recorded")).not.toBeOnTheScreen();
  });

  it("omits the Undo button when onUndo is not provided and renders nothing when initially hidden", async () => {
    await render(
      <UndoSnackbar visible={false} message="Hidden toast" onDismiss={jest.fn()} />,
      { wrapper: TestProviders },
    );
    expect(screen.queryByText("Hidden toast")).not.toBeOnTheScreen();

    await screen.rerender(
      <UndoSnackbar visible message="Saved locally" onDismiss={jest.fn()} />,
    );
    expect(screen.getByText("Saved locally")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeOnTheScreen();
  });
});
