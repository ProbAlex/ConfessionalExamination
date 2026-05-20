import { useCallback, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { differenceInDays } from "date-fns";

import { Card } from "@/components/Card";
import { loadMortalSinEvents } from "@/services/domain";
import { colors } from "@/theme/colors";

export const MortalSinAlertCard = () => {
  const [message, setMessage] = useState<string | null>(null);

  // useFocusEffect fires every time the parent screen (Dashboard) gains focus,
  // so the card hides immediately after a confession clears the events.
  useFocusEffect(
    useCallback(() => {
      void loadMortalSinEvents().then((events) => {
        if (!events.length) {
          setMessage(null);
          return;
        }

        const earliest = events.reduce((current, event) => (event.committed_at < current.committed_at ? event : current));
        const days = differenceInDays(new Date(), new Date(earliest.committed_at));
        setMessage(`You have logged a mortal sin. Seek confession soon. ${days} day${days === 1 ? "" : "s"} since the earliest event.`);
      });
    }, []),
  );

  if (!message) {
    return null;
  }

  return (
    <Card accentColor={colors.red}>
      <Text style={styles.title}>⚠ Mortal Sin Alert</Text>
      <Text style={styles.text}>{message}</Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  title: {
    color: colors.red,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
  },
  text: {
    color: colors.text,
    lineHeight: 22,
    fontSize: 15,
  },
});