import { useCallback, useEffect, useRef, useState } from "react";
import { differenceInMinutes, intervalToDuration } from "date-fns";
import { useFocusEffect } from "@react-navigation/native";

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
  const mountedRef = useRef(true);

  const tick = useCallback(async () => {
    const lastConfessionDate = await storage.get<string | null>(storageKeys.lastConfessionDate, null);

    if (!mountedRef.current) {
      return;
    }

    if (!lastConfessionDate) {
      setState({ days: 0, hours: 0, minutes: 0, colorStatus: "green", lastConfessionDate: null });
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
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void tick();
    const intervalId = setInterval(() => {
      void tick();
    }, 60_000);

    return () => {
      mountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [tick]);

  useFocusEffect(
    useCallback(() => {
      void tick();
    }, [tick]),
  );

  return state;
};