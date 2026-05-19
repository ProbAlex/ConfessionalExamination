import { useEffect, useState } from "react";

import { indulgenceWindowDays } from "@/data/examenBank";
import { storage, storageKeys } from "@/services/storage";
import { getRemainingTime } from "@/utils/time";
import type { IndulgenceTimerState } from "@/types";

const emptyState: IndulgenceTimerState = {
  days: 0,
  hours: 0,
  minutes: 0,
  expiresAt: null,
  expired: true,
};

export const useIndulgenceTimer = () => {
  const [state, setState] = useState<IndulgenceTimerState>(emptyState);

  useEffect(() => {
    let mounted = true;

    const tick = async () => {
      const lastConfessionDate = await storage.get<string | null>(storageKeys.lastConfessionDate, null);

      if (!mounted) {
        return;
      }

      if (!lastConfessionDate) {
        setState(emptyState);
        return;
      }

      const deadline = new Date(lastConfessionDate);
      deadline.setDate(deadline.getDate() + indulgenceWindowDays);
      const remaining = getRemainingTime(deadline);

      setState({
        days: remaining.days,
        hours: remaining.hours,
        minutes: remaining.minutes,
        expiresAt: remaining.expiresAt,
        expired: remaining.expired,
      });
    };

    void tick();
    const intervalId = setInterval(() => void tick(), 60_000);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return state;
};
