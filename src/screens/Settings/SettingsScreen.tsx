import { useEffect, useLayoutEffect, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";

import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { clearAllAppData, formatReminderTime, loadJournalEntries, loadSettings, saveSettings } from "@/services/domain";
import { cancelAllScheduledNotifications, cancelAllMortalSinReminders, cancelDailyExamenReminder, cancelConfessionReminders, scheduleDailyExamenReminder, scheduleConfessionReminders } from "@/services/notifications";
import { storage, storageKeys } from "@/services/storage";
import { colors, radii, spacing } from "@/theme/colors";
import type { SettingsState } from "@/types";

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [deleteText, setDeleteText] = useState("");

  useEffect(() => {
    void loadSettings().then(setSettings);
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.headerClose}>
          <Ionicons name="close" size={24} color={colors.burgundy} />
        </Pressable>
      ),
    });
  }, [navigation]);

  const update = async (next: SettingsState) => {
    setSettings(next);
    await saveSettings(next);
    const lastConfessionDate = await storage.get<string | null>(storageKeys.lastConfessionDate, null);

    if ((next.confession30DayReminder || next.confession60DayReminder) && lastConfessionDate) {
      await scheduleConfessionReminders(new Date(lastConfessionDate));
    } else {
      await cancelConfessionReminders();
    }

    if (!next.mortalSinReminders) {
      await cancelAllMortalSinReminders();
    }

    if (next.dailyExamenReminder) {
      await scheduleDailyExamenReminder(next.dailyExamenTime);
    } else {
      await cancelDailyExamenReminder();
    }
  };

  const exportJournal = async () => {
    const entries = await loadJournalEntries();
    const content = entries.map((entry) => `${new Date(entry.date).toLocaleString()}\n${entry.content}\n`).join("\n---\n");

    if (Platform.OS === "web") {
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "confessio-journal.txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return;
    }

    const path = `${FileSystem.documentDirectory ?? ""}confessio-journal.txt`;
    await FileSystem.writeAsStringAsync(path, content, { encoding: FileSystem.EncodingType.UTF8 });
    await Sharing.shareAsync(path);
  };

  const clearAll = async () => {
    if (deleteText.trim() !== "DELETE") {
      Alert.alert("Type DELETE to confirm");
      return;
    }

    await cancelAllScheduledNotifications();
    await clearAllAppData();
    setDeleteText("");
    Alert.alert("All data cleared");
  };

  if (!settings) {
    return <Screen><Text>Loading…</Text></Screen>;
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification settings</Text>
          <SettingRow label="30-day confession reminder" value={settings.confession30DayReminder} onValueChange={(value) => void update({ ...settings, confession30DayReminder: value })} />
          <SettingRow label="60-day confession reminder" value={settings.confession60DayReminder} onValueChange={(value) => void update({ ...settings, confession60DayReminder: value })} />
          <SettingRow label="Mortal sin reminders" value={settings.mortalSinReminders} onValueChange={(value) => void update({ ...settings, mortalSinReminders: value })} />
          <SettingRow label={`Daily Examen reminder (${formatReminderTime(settings.dailyExamenTime)})`} value={settings.dailyExamenReminder} onValueChange={(value) => void update({ ...settings, dailyExamenReminder: value })} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Clear all data</Text>
          <TextInput style={styles.input} value={deleteText} onChangeText={setDeleteText} placeholder='Type DELETE to confirm' placeholderTextColor={colors.muted} />
          <PrimaryButton label="Clear All Data" onPress={() => void clearAll()} tone="destructive" />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Export Journal</Text>
          <PrimaryButton label="Export as .txt" onPress={() => void exportJournal()} tone="secondary" />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.body}>A Catholic sacramental companion. All data is stored only on this device and is never transmitted.</Text>
          <Text style={styles.body}>No login. No account. No sync.</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

type SettingRowProps = {
  label: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
};

const SettingRow = ({ label, value, onValueChange }: SettingRowProps) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Switch value={value} onValueChange={onValueChange} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: 60,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  body: {
    color: colors.text,
    lineHeight: 22,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  rowLabel: {
    flex: 1,
    color: colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    color: colors.text,
  },
  headerClose: {
    paddingHorizontal: spacing.sm,
  },
});