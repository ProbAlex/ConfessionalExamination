import { useEffect, useState } from "react";
import { differenceInMinutes, intervalToDuration } from "date-fns";

import { storage, storageKeys } from "@/services/storage";
import type { ConfessionTimerState } from "@/types";

const getColorStatus = (days: number): ConfessionTimerState["colorStatus"] => {
  if (days < 30) {
    return "green";
  }

  if (days <= 60) {
    return "amber";
  }

  return "red";
};

export const useConfessionTimer = () => {
  const [state, setState] = useState<ConfessionTimerState>({
    days: 0,
    hours: 0,
    minutes: 0,
    colorStatus: "green",
    lastConfessionDate: null,
  });

  useEffect(() => {
    let mounted = true;

    const tick = async () => {
      const lastConfessionDate = await storage.get<string | null>(storageKeys.lastConfessionDate, null);

      if (!mounted) {
        return;
      }

      if (!lastConfessionDate) {
        setState((current) => ({ ...current, lastConfessionDate: null }));
        return;
      }

      const confessionDate = new Date(lastConfessionDate);
      const duration = intervalToDuration({ start: confessionDate, end: new Date() });
      const elapsedMinutes = Math.max(0, differenceInMinutes(new Date(), confessionDate));

      setState({
        days: duration.days ?? Math.floor(elapsedMinutes / (24 * 60)),
        hours: duration.hours ?? 0,
        minutes: duration.minutes ?? 0,
        colorStatus: getColorStatus(duration.days ?? Math.floor(elapsedMinutes / (24 * 60))),
        lastConfessionDate,
      });
    };

    void tick();
    const intervalId = setInterval(() => {
      void tick();
    }, 60_000);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return state;
};