import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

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
  const mountedRef = useRef(true);

  const tick = useCallback(async () => {
    const lastConfessionDate = await storage.get<string | null>(storageKeys.lastConfessionDate, null);

    if (!mountedRef.current) {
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
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void tick();
    const intervalId = setInterval(() => void tick(), 60_000);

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
