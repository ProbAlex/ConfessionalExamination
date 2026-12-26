import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import * as Brightness from "expo-brightness";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

export interface UseSanctuaryModeOptions {
  /** Unique tag for expo-keep-awake so nested screens never cancel each other prematurely. */
  tag: string;
  /** Whether to activate keep-awake while mounted. Defaults to true. */
  keepAwake?: boolean;
  /** Whether to dim screen brightness automatically on mount. Defaults to false. */
  autoDim?: boolean;
  /** Initial OLED pure-black mode state. Defaults to true. */
  initialOled?: boolean;
  /** Brightness level when dimmed (0..1). Defaults to 0.18. */
  dimLevel?: number;
}

export interface UseSanctuaryModeResult {
  isOled: boolean;
  setIsOled: (next: boolean) => void;
  toggleOled: () => void;
  isDimmed: boolean;
  toggleDimmer: () => Promise<void>;
  reduceMotionEnabled: boolean;
}

const DEFAULT_DIM_LEVEL = 0.18;

// Module-level ref-counted brightness controller so stacked Sanctuary screens
// capture original brightness once (0 -> 1) and restore only when the last
// dimmed consumer exits (1 -> 0).
const activeDimConsumers = new Set<symbol>();
let savedOriginalBrightness: number | null = null;
let brightnessOpQueue: Promise<void> = Promise.resolve();

function enqueueBrightnessOp(op: () => Promise<void>): Promise<void> {
  const next = brightnessOpQueue.catch(() => undefined).then(op);
  brightnessOpQueue = next;
  return next;
}

async function restoreSystemOrSavedBrightness(): Promise<void> {
  const original = savedOriginalBrightness;
  savedOriginalBrightness = null;

  try {
    if (
      Platform.OS === "android" &&
      typeof Brightness.restoreSystemBrightnessAsync === "function"
    ) {
      await Brightness.restoreSystemBrightnessAsync();
    } else if (original !== null) {
      await Brightness.setBrightnessAsync(original);
    }
  } catch {
    if (original !== null) {
      try {
        await Brightness.setBrightnessAsync(original);
      } catch {
        // Ignore unmount restore error
      }
    }
  }
}

function acquireDimConsumer(consumerId: symbol, level: number): Promise<boolean> {
  if (activeDimConsumers.has(consumerId)) {
    return Promise.resolve(true);
  }
  // Mark consumer active BEFORE any await so concurrent mounts/unmounts coordinate cleanly.
  activeDimConsumers.add(consumerId);

  return new Promise<boolean>((resolve) => {
    void enqueueBrightnessOp(async () => {
      if (!activeDimConsumers.has(consumerId)) {
        resolve(false);
        return;
      }

      try {
        const available =
          typeof Brightness.isAvailableAsync === "function"
            ? await Brightness.isAvailableAsync()
            : true;
        if (!available || !activeDimConsumers.has(consumerId)) {
          if (!available) {
            activeDimConsumers.delete(consumerId);
          }
          resolve(false);
          return;
        }

        if (savedOriginalBrightness === null) {
          const current = await Brightness.getBrightnessAsync();
          if (typeof current === "number" && current >= 0 && current <= 1) {
            savedOriginalBrightness = current;
          }
        }

        if (!activeDimConsumers.has(consumerId)) {
          if (activeDimConsumers.size === 0) {
            savedOriginalBrightness = null;
          }
          resolve(false);
          return;
        }

        await Brightness.setBrightnessAsync(level);

        if (!activeDimConsumers.has(consumerId)) {
          if (activeDimConsumers.size === 0) {
            await restoreSystemOrSavedBrightness();
          }
          resolve(false);
          return;
        }

        resolve(true);
      } catch {
        activeDimConsumers.delete(consumerId);
        if (activeDimConsumers.size === 0) {
          await restoreSystemOrSavedBrightness();
        }
        resolve(false);
      }
    });
  });
}

function releaseDimConsumer(consumerId: symbol): Promise<void> {
  if (!activeDimConsumers.has(consumerId)) {
    return Promise.resolve();
  }
  activeDimConsumers.delete(consumerId);
  if (activeDimConsumers.size > 0) {
    return Promise.resolve();
  }

  return enqueueBrightnessOp(async () => {
    if (activeDimConsumers.size === 0) {
      await restoreSystemOrSavedBrightness();
    }
  });
}

/**
 * Shared Sanctuary Mode hook for Booth Mode, Mass/Liturgy Pew Mode,
 * Eyes-Closed Prayer Companion, and Lectio Divina silent timer.
 * Manages keep-awake, pure-black OLED toggle, and ref-counted reversible screen dimming
 * with guaranteed brightness restoration when the last dimmed consumer unmounts.
 */
export function useSanctuaryMode({
  tag,
  keepAwake = true,
  autoDim = false,
  initialOled = true,
  dimLevel = DEFAULT_DIM_LEVEL,
}: UseSanctuaryModeOptions): UseSanctuaryModeResult {
  const [isOled, setIsOled] = useState(initialOled);
  const [isDimmed, setIsDimmed] = useState(false);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);

  const consumerIdRef = useRef<symbol>(Symbol(`sanctuary_${tag}`));
  const initialAutoDimRef = useRef(autoDim);
  const dimLevelRef = useRef(dimLevel);
  const mountedRef = useRef(true);

  useEffect(() => {
    dimLevelRef.current = dimLevel;
  }, [dimLevel]);

  // Respect OS Reduce Motion accessibility preference
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) {
          setReduceMotionEnabled(Boolean(enabled));
        }
      })
      .catch(() => undefined);

    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled) => {
        setReduceMotionEnabled(Boolean(enabled));
      },
    );

    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  // Keep screen awake while active, cleaning up if unmounted mid-activation
  useEffect(() => {
    if (!keepAwake || Platform.OS === "web") {
      return;
    }

    let active = true;
    const enable = async () => {
      try {
        if (active) {
          await activateKeepAwakeAsync(tag);
          if (!active) {
            try {
              void deactivateKeepAwake(tag).catch(() => undefined);
            } catch {
              // Ignore cleanup errors
            }
          }
        }
      } catch {
        // Safe no-op on unsupported platforms
      }
    };
    void enable();

    return () => {
      active = false;
      try {
        void deactivateKeepAwake(tag).catch(() => undefined);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [keepAwake, tag]);

  // Auto-dim on mount if requested, and ALWAYS release our ref-counted claim on unmount
  useEffect(() => {
    mountedRef.current = true;
    const consumerId = consumerIdRef.current;

    if (Platform.OS !== "web" && initialAutoDimRef.current) {
      void acquireDimConsumer(consumerId, dimLevelRef.current).then((didDim) => {
        if (mountedRef.current && didDim) {
          setIsDimmed(true);
        } else if (!mountedRef.current && didDim) {
          void releaseDimConsumer(consumerId);
        }
      });
    }

    return () => {
      mountedRef.current = false;
      if (Platform.OS !== "web") {
        void releaseDimConsumer(consumerId);
      }
    };
  }, []);

  const toggleOled = useCallback(() => {
    setIsOled((prev) => !prev);
  }, []);

  const toggleDimmer = useCallback(async () => {
    if (Platform.OS === "web") {
      setIsDimmed((prev) => !prev);
      return;
    }

    const consumerId = consumerIdRef.current;
    if (isDimmed) {
      await releaseDimConsumer(consumerId);
      if (mountedRef.current) {
        setIsDimmed(false);
      }
    } else {
      const didDim = await acquireDimConsumer(consumerId, dimLevelRef.current);
      if (mountedRef.current) {
        setIsDimmed(didDim);
      } else if (didDim) {
        await releaseDimConsumer(consumerId);
      }
    }
  }, [isDimmed]);

  return {
    isOled,
    setIsOled,
    toggleOled,
    isDimmed,
    toggleDimmer,
    reduceMotionEnabled,
  };
}
