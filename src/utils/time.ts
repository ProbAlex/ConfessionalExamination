export type TimeParts = {
  days: number;
  hours: number;
  minutes: number;
  expired: boolean;
  expiresAt: string | null;
};

export const getRemainingTime = (expiresAt: Date | null): TimeParts => {
  if (!expiresAt) {
    return { days: 0, hours: 0, minutes: 0, expired: true, expiresAt: null };
  }

  const now = Date.now();
  const diffMs = expiresAt.getTime() - now;
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, expired: true, expiresAt: expiresAt.toISOString() };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  return { days, hours, minutes, expired: false, expiresAt: expiresAt.toISOString() };
};

export const formatRemainingTime = (parts: TimeParts) => {
  if (parts.expired) {
    return "Expired";
  }
  return `${parts.days}d ${parts.hours}h ${parts.minutes}m`;
};
