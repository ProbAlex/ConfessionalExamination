import type {
  CalendarStyle,
  CommandmentNumbering,
  ConfessionCadenceDays,
  EasternParticularLaw,
  HolyDaysRegion,
  LiturgicalCalendarConfig,
  LiturgicalRiteId,
  PaschalionStyle,
  ReadingScale,
  ReminderTime,
  SettingsState,
  SpiritualityId,
  ThemeMode,
  VocationPackId,
} from "@/types";
import type {
  EffectiveTraditionProfile,
  IndulgenceWorkOption,
  TraditionId,
  TraditionProfile,
} from "@/traditions/types";
import { getRiteProfile } from "@/traditions/ritesCatalog";
import {
  SPIRITUALITY_OVERLAYS,
  getSpiritualityOverlay,
} from "@/traditions/spiritualities";
import { getRiteById } from "@/traditions/rites";
import { getPrayerById } from "@/traditions/prayers";

export const TRADITION_PROFILES: Record<TraditionId, TraditionProfile> = {
  catholic: {
    id: "catholic",
    name: "Catholic",
    shortName: "Catholic",
    subtitle: "Catechism of the Catholic Church · Latin & Eastern Catholic Rites",
    description:
      "Sacrament of Penance and Reconciliation in full communion with the Bishop of Rome, rooted in the Catechism of the Catholic Church, CIC 1983, CCEO 1990, the Precepts of the Church, and Catholic Indulgence tracking.",
    commandmentNumbering: "augustinian",
    defaultRiteVariantId: "order_of_penance_2023",
    defaultActOfContritionId: "catholic_contrition_traditional",
    features: {
      showIndulgences: true,
      showPreceptsOfChurch: true,
      showMortalVenialDiscernment: true,
      showEucharisticAbstentionNotice: true,
      showSinCountPicker: true,
      showAssignedPenanceTracker: true,
      showPerfectContritionGuide: true,
      showIgnatianDiscernment: true,
      showEnumerationFreedomBanner: false,
    },
    terminology: {
      sacramentName: "Sacrament of Penance & Reconciliation",
      shortSacramentName: "Confession",
      confessorTitle: "Priest",
      confessorAddress: "Father",
      boothLabel: "Confessional",
      penanceLabel: "Assigned Penance",
      penanceEmptyHint:
        "Record the prayers, almsgiving, or work of mercy assigned by the priest so you can complete it faithfully.",
      graveSinTerm: "Mortal Sin",
      lightSinTerm: "Venial Sin",
      eucharisticNoticeTitle: "Before Receiving Holy Communion",
      eucharisticNoticeBody:
        "Anyone conscious of a grave (mortal) sin must receive sacramental absolution before receiving Holy Communion (CCC 1385; CIC Can. 916; CCEO Can. 711). While awaiting Confession, you may unite yourself to Christ through an Act of Spiritual Communion and an Act of Perfect Contrition.",
      eucharisticNoticeRef: "CCC 1385, 1452; CIC Can. 916; CCEO Can. 711",
      specialExamenPackTitle: "Precepts & Capital Sins",
      specialExamenPackDescription:
        "The Five Precepts of the Church (CCC 2041–2043) and the Seven Capital Sins (CCC 1866).",
      journalExamenTitle: "Daily Ignatian Examen",
    },
    sinClassifications: [
      {
        key: "mortal",
        label: "Mortal Sin",
        shortLabel: "Mortal",
        description:
          "Grave matter committed with full knowledge and deliberate consent (CCC 1857). Confess by kind and approximate number (CCC 1456).",
        isGrave: true,
        tone: "danger",
        requiresCount: true,
      },
      {
        key: "venial",
        label: "Venial Sin",
        shortLabel: "Venial",
        description:
          "Wounds charity without destroying sanctifying grace. Helpful and healing to confess regularly (CCC 1458).",
        isGrave: false,
        tone: "warning",
        requiresCount: false,
      },
      {
        key: "unsure",
        label: "Unsure / Discern with Priest",
        shortLabel: "Unsure",
        description:
          "When uncertain about gravity or full consent, bring it humbly to the priest without scrupulosity.",
        isGrave: false,
        tone: "info",
        requiresCount: false,
      },
    ],
    defaultGraveSeverity: "mortal",
    defaultLightSeverity: "venial",
    defaultUncertainSeverity: "unsure",
    graveSeverityKeys: ["mortal"],
    authoritativeSources: [
      "Catechism of the Catholic Church (CCC §§1422–1498, 1735, 1854–1876, 2041–2557)",
      "Order of Penance (Revised English Edition, ICEL / USCCB, 2023)",
      "Code of Canon Law (CIC 1983, Canons 916, 919, 959–997, 1246–1253)",
      "Code of Canons of the Eastern Churches (CCEO 1990, Canons 711, 718–736)",
      "Enchiridion Indulgentiarum (Manual of Indulgences, 4th ed., 1999, Norms 18–20)",
    ],
    pastoralSummary:
      "Confession is Christ's tribunal of mercy, not a courtroom of fear. For a sin to be mortal, three conditions must be met simultaneously: grave matter, full knowledge, and deliberate consent (CCC 1857). When in doubt, trust God's mercy and speak honestly with your confessor.",
    recommendedCadenceDays: 30,
    mortalConditionsNote:
      "All three conditions are required simultaneously for mortal sin: (1) grave matter, (2) full knowledge of its sinfulness, and (3) deliberate consent of the will (CCC 1857). Habit, anxiety, fear, or psychological distress can lessen culpability (CCC 1735).",
  },
};

export const TRADITION_LIST: TraditionProfile[] = [TRADITION_PROFILES.catholic];

export const getTraditionProfile = (_id?: TraditionId): TraditionProfile =>
  TRADITION_PROFILES.catholic;

export const resolveEffectiveProfile = (
  settings: SettingsState,
): EffectiveTraditionProfile => {
  const rite = getRiteProfile(settings.riteId);
  const spirituality = getSpiritualityOverlay(settings.spiritualityId);
  const commandmentNumbering =
    settings.commandmentNumberingOverride ?? rite.commandmentNumbering;
  const calendarConfig: LiturgicalCalendarConfig = {
    ...rite.defaultCalendarConfig,
    ...settings.calendarConfig,
  };

  return {
    id: "catholic",
    communion: "catholic",
    riteId: rite.id,
    canonicalCode: rite.canonicalCode,
    rite,
    spirituality,
    calendarConfig,
    name: rite.name,
    shortName: rite.shortName,
    subtitle: rite.subtitle,
    description: rite.description,
    commandmentNumbering,
    defaultRiteVariantId: rite.defaultRiteVariantId,
    defaultActOfContritionId: rite.defaultActOfContritionId,
    features: {
      ...rite.features,
      showIndulgences: settings.showIndulgences,
      showIgnatianDiscernment: true,
      showEnumerationFreedomBanner: false,
    },
    terminology: rite.terminology,
    sinClassifications: rite.sinClassifications,
    defaultGraveSeverity: rite.defaultGraveSeverity,
    defaultLightSeverity: rite.defaultLightSeverity,
    defaultUncertainSeverity: rite.defaultUncertainSeverity,
    graveSeverityKeys: rite.graveSeverityKeys,
    authoritativeSources: rite.authoritativeSources,
    pastoralSummary: rite.pastoralSummary,
    recommendedCadenceDays: rite.recommendedCadenceDays,
    mortalConditionsNote: rite.mortalConditionsNote,
  };
};

// ─── Settings v3 Normalization & Legacy Migration ────────────────────────────

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const VALID_RITE_IDS: ReadonlySet<string> = new Set<LiturgicalRiteId>([
  "roman_ordinary",
  "roman_1962",
  "ordinariate_dw",
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
]);

const VALID_SPIRITUALITY_IDS: ReadonlySet<string> = new Set<SpiritualityId>(
  Object.keys(SPIRITUALITY_OVERLAYS) as SpiritualityId[],
);

const VALID_HOLY_DAYS_REGIONS: ReadonlySet<string> = new Set<HolyDaysRegion>([
  "US",
  "CA",
  "UK",
  "AU",
  "IE",
  "UNIVERSAL",
]);

const VALID_CALENDAR_STYLES: ReadonlySet<string> = new Set<CalendarStyle>([
  "gregorian",
  "revised_julian",
  "julian",
]);

const VALID_PASCHALION_STYLES: ReadonlySet<string> = new Set<PaschalionStyle>([
  "gregorian",
  "julian",
]);

const VALID_EASTERN_LAWS: ReadonlySet<string> = new Set<EasternParticularLaw>([
  "ruthenian_us",
  "ukrainian",
  "melkite",
  "maronite_us",
  "syro_malabar_us",
  "universal_cceo",
]);

const VALID_VOCATION_IDS: ReadonlySet<string> = new Set<VocationPackId>([
  "general",
  "children",
  "teen_student",
  "single",
  "married",
  "parent",
  "clergy_religious",
]);

const VALID_THEME_MODES: ReadonlySet<string> = new Set<ThemeMode>([
  "system",
  "light",
  "dark",
  "oled",
]);

const VALID_READING_SCALES: ReadonlySet<string> = new Set<ReadingScale>([
  "standard",
  "large",
  "extra_large",
]);

const VALID_CADENCE_DAYS: ReadonlySet<number> = new Set<ConfessionCadenceDays>([
  14, 30, 45, 60, 365,
]);

const VALID_FAST_MINUTES: ReadonlySet<number> = new Set<60 | 180 | 360>([
  60, 180, 360,
]);

const VALID_GRACE_SECONDS: ReadonlySet<number> = new Set<0 | 60 | 300>([
  0, 60, 300,
]);

const LEGACY_RITE_VARIANT_MAP: Record<string, string> = {
  orthodox_slavic: "byzantine_catholic_slavic",
  orthodox_greek: "byzantine_catholic_greek",
  anglican_bcp_form_1: "ordinariate_reconciliation",
  anglican_bcp_form_2: "ordinariate_reconciliation",
  lutheran_small_catechism: "order_of_penance_2023",
  lutheran_lsb: "order_of_penance_2023",
};

const LEGACY_CONTRITION_MAP: Record<string, string> = {
  orthodox_jesus_prayer: "byzantine_catholic_repentance",
  anglican_contrition: "ordinariate_contrition_pd",
  lutheran_psalm51_contrition: "catholic_contrition_traditional",
};

const normalizeReminderTime = (
  value: unknown,
  fallback: ReminderTime,
): ReminderTime => {
  if (!isRecord(value)) {
    return fallback;
  }
  const hour =
    typeof value.hour === "number" &&
    Number.isInteger(value.hour) &&
    value.hour >= 0 &&
    value.hour <= 23
      ? value.hour
      : fallback.hour;
  const minute =
    typeof value.minute === "number" &&
    Number.isInteger(value.minute) &&
    value.minute >= 0 &&
    value.minute <= 59
      ? value.minute
      : fallback.minute;
  return { hour, minute };
};

const normalizeCalendarConfig = (
  raw: unknown,
  defaults: LiturgicalCalendarConfig,
): LiturgicalCalendarConfig => {
  if (!isRecord(raw)) {
    return { ...defaults };
  }
  const holyDaysRegion: HolyDaysRegion =
    typeof raw.holyDaysRegion === "string" &&
    VALID_HOLY_DAYS_REGIONS.has(raw.holyDaysRegion)
      ? (raw.holyDaysRegion as HolyDaysRegion)
      : defaults.holyDaysRegion;
  const calendarStyle: CalendarStyle =
    typeof raw.calendarStyle === "string" &&
    VALID_CALENDAR_STYLES.has(raw.calendarStyle)
      ? (raw.calendarStyle as CalendarStyle)
      : defaults.calendarStyle;
  const paschalion: PaschalionStyle =
    typeof raw.paschalion === "string" &&
    VALID_PASCHALION_STYLES.has(raw.paschalion)
      ? (raw.paschalion as PaschalionStyle)
      : defaults.paschalion;
  const showVoluntaryTraditionalFasts =
    typeof raw.showVoluntaryTraditionalFasts === "boolean"
      ? raw.showVoluntaryTraditionalFasts
      : defaults.showVoluntaryTraditionalFasts;
  const showParallelLiturgicalText =
    typeof raw.showParallelLiturgicalText === "boolean"
      ? raw.showParallelLiturgicalText
      : defaults.showParallelLiturgicalText;
  const easternParticularLaw: EasternParticularLaw | undefined =
    typeof raw.easternParticularLaw === "string" &&
    VALID_EASTERN_LAWS.has(raw.easternParticularLaw)
      ? (raw.easternParticularLaw as EasternParticularLaw)
      : defaults.easternParticularLaw;

  return {
    holyDaysRegion,
    calendarStyle,
    paschalion,
    showVoluntaryTraditionalFasts,
    showParallelLiturgicalText,
    ...(easternParticularLaw ? { easternParticularLaw } : {}),
  };
};

/**
 * Safely migrates persisted v1/v2/v3 settings into a strictly Catholic v3 SettingsState.
 * Maps legacy non-Catholic traditions to their closest authentic Catholic liturgical rite:
 * - "orthodox" -> "byzantine_catholic"
 * - "anglican" -> "ordinariate_dw"
 * - "lutheran" -> "roman_ordinary"
 */
export const normalizeSettingsV3 = (
  raw: unknown,
  defaultSettingsBase: SettingsState,
): SettingsState => {
  if (!isRecord(raw)) {
    return {
      ...defaultSettingsBase,
      communion: "catholic",
      tradition: "catholic",
    };
  }

  const legacyTradition =
    typeof raw.tradition === "string" ? raw.tradition : undefined;
  const isLegacyNonCatholic =
    legacyTradition === "orthodox" ||
    legacyTradition === "anglican" ||
    legacyTradition === "lutheran";

  let riteId: LiturgicalRiteId = defaultSettingsBase.riteId;
  if (typeof raw.riteId === "string" && VALID_RITE_IDS.has(raw.riteId)) {
    riteId = raw.riteId as LiturgicalRiteId;
  } else if (legacyTradition === "orthodox") {
    riteId = "byzantine_catholic";
  } else if (legacyTradition === "anglican") {
    riteId = "ordinariate_dw";
  } else if (legacyTradition === "lutheran") {
    riteId = "roman_ordinary";
  }

  const rite = getRiteProfile(riteId);

  let spiritualityId: SpiritualityId = defaultSettingsBase.spiritualityId;
  if (
    typeof raw.spiritualityId === "string" &&
    VALID_SPIRITUALITY_IDS.has(raw.spiritualityId)
  ) {
    spiritualityId = raw.spiritualityId as SpiritualityId;
  } else if (legacyTradition === "orthodox") {
    spiritualityId = "hesychast";
  } else if (typeof raw.riteId !== "string") {
    spiritualityId = rite.defaultSpiritualityId;
  }

  const rawRiteVariantId =
    typeof raw.riteVariantId === "string" ? raw.riteVariantId : undefined;
  const mappedRiteVariantId = rawRiteVariantId
    ? (LEGACY_RITE_VARIANT_MAP[rawRiteVariantId] ?? rawRiteVariantId)
    : undefined;
  const riteVariantId =
    mappedRiteVariantId && getRiteById(mappedRiteVariantId)
      ? mappedRiteVariantId
      : rite.defaultRiteVariantId;

  const rawContritionId =
    typeof raw.actOfContritionId === "string"
      ? raw.actOfContritionId
      : undefined;
  const mappedContritionId = rawContritionId
    ? (LEGACY_CONTRITION_MAP[rawContritionId] ?? rawContritionId)
    : undefined;
  const actOfContritionId =
    mappedContritionId && getPrayerById(mappedContritionId)
      ? mappedContritionId
      : rite.defaultActOfContritionId;

  const commandmentNumberingOverride: CommandmentNumbering | null =
    raw.commandmentNumberingOverride === "augustinian" ||
    raw.commandmentNumberingOverride === "septuagint_philonic"
      ? raw.commandmentNumberingOverride
      : null;

  const calendarConfig = normalizeCalendarConfig(
    raw.calendarConfig,
    rite.defaultCalendarConfig,
  );

  const enabledVocations: VocationPackId[] = Array.isArray(raw.enabledVocations)
    ? (raw.enabledVocations.filter(
        (v): v is VocationPackId =>
          typeof v === "string" && VALID_VOCATION_IDS.has(v),
      ) as VocationPackId[])
    : [...defaultSettingsBase.enabledVocations];

  const showIndulgences = isLegacyNonCatholic
    ? rite.features.defaultShowIndulgences
    : typeof raw.showIndulgences === "boolean"
      ? raw.showIndulgences
      : rite.features.defaultShowIndulgences;

  const defaultExamenView: "checklist" | "cards" =
    raw.defaultExamenView === "checklist" || raw.defaultExamenView === "cards"
      ? raw.defaultExamenView
      : defaultSettingsBase.defaultExamenView;

  const eucharisticFastDurationMinutes: 60 | 180 | 360 =
    typeof raw.eucharisticFastDurationMinutes === "number" &&
    VALID_FAST_MINUTES.has(raw.eucharisticFastDurationMinutes)
      ? (raw.eucharisticFastDurationMinutes as 60 | 180 | 360)
      : rite.defaultEucharisticFastMinutes;

  const appLockGraceSeconds: 0 | 60 | 300 =
    typeof raw.appLockGraceSeconds === "number" &&
    VALID_GRACE_SECONDS.has(raw.appLockGraceSeconds)
      ? (raw.appLockGraceSeconds as 0 | 60 | 300)
      : defaultSettingsBase.appLockGraceSeconds;

  const confessionCadenceDays: ConfessionCadenceDays =
    typeof raw.confessionCadenceDays === "number" &&
    VALID_CADENCE_DAYS.has(raw.confessionCadenceDays)
      ? (raw.confessionCadenceDays as ConfessionCadenceDays)
      : defaultSettingsBase.confessionCadenceDays;

  const themeMode: ThemeMode =
    typeof raw.themeMode === "string" && VALID_THEME_MODES.has(raw.themeMode)
      ? (raw.themeMode as ThemeMode)
      : defaultSettingsBase.themeMode;

  const readingScale: ReadingScale =
    typeof raw.readingScale === "string" &&
    VALID_READING_SCALES.has(raw.readingScale)
      ? (raw.readingScale as ReadingScale)
      : defaultSettingsBase.readingScale;

  return {
    hasCompletedOnboarding:
      typeof raw.hasCompletedOnboarding === "boolean"
        ? raw.hasCompletedOnboarding
        : defaultSettingsBase.hasCompletedOnboarding,
    communion: "catholic",
    tradition: "catholic",
    riteId,
    calendarConfig,
    spiritualityId,
    commandmentNumberingOverride,
    riteVariantId,
    actOfContritionId,
    enabledVocations:
      enabledVocations.length > 0 ? enabledVocations : ["general"],
    kidModeEnabled:
      typeof raw.kidModeEnabled === "boolean"
        ? raw.kidModeEnabled
        : defaultSettingsBase.kidModeEnabled,
    hasKidModePin:
      typeof raw.hasKidModePin === "boolean"
        ? raw.hasKidModePin
        : defaultSettingsBase.hasKidModePin,
    showIndulgences,
    showGravityHints:
      typeof raw.showGravityHints === "boolean"
        ? raw.showGravityHints
        : defaultSettingsBase.showGravityHints,
    defaultExamenView,
    autoSaveExamenDraft:
      typeof raw.autoSaveExamenDraft === "boolean"
        ? raw.autoSaveExamenDraft
        : defaultSettingsBase.autoSaveExamenDraft,
    autoClearSinListOnConfession:
      typeof raw.autoClearSinListOnConfession === "boolean"
        ? raw.autoClearSinListOnConfession
        : defaultSettingsBase.autoClearSinListOnConfession,
    useTraditional15MysteryRosary:
      typeof raw.useTraditional15MysteryRosary === "boolean"
        ? raw.useTraditional15MysteryRosary
        : riteId === "roman_1962"
          ? true
          : defaultSettingsBase.useTraditional15MysteryRosary,
    showLeoninePrayers1962:
      typeof raw.showLeoninePrayers1962 === "boolean"
        ? raw.showLeoninePrayers1962
        : riteId === "roman_1962"
          ? true
          : defaultSettingsBase.showLeoninePrayers1962,
    eucharisticFastDurationMinutes,
    appLockEnabled:
      typeof raw.appLockEnabled === "boolean"
        ? raw.appLockEnabled
        : defaultSettingsBase.appLockEnabled,
    appLockGraceSeconds,
    hideInAppSwitcher:
      typeof raw.hideInAppSwitcher === "boolean"
        ? raw.hideInAppSwitcher
        : defaultSettingsBase.hideInAppSwitcher,
    preventScreenshots:
      typeof raw.preventScreenshots === "boolean"
        ? raw.preventScreenshots
        : defaultSettingsBase.preventScreenshots,
    discreetNotifications:
      typeof raw.discreetNotifications === "boolean"
        ? raw.discreetNotifications
        : defaultSettingsBase.discreetNotifications,
    confessionCadenceDays,
    confessionReminderEnabled:
      typeof raw.confessionReminderEnabled === "boolean"
        ? raw.confessionReminderEnabled
        : defaultSettingsBase.confessionReminderEnabled,
    graveSinReminderEnabled:
      typeof raw.graveSinReminderEnabled === "boolean"
        ? raw.graveSinReminderEnabled
        : defaultSettingsBase.graveSinReminderEnabled,
    dailyExamenReminder:
      typeof raw.dailyExamenReminder === "boolean"
        ? raw.dailyExamenReminder
        : defaultSettingsBase.dailyExamenReminder,
    dailyExamenTime: normalizeReminderTime(
      raw.dailyExamenTime,
      defaultSettingsBase.dailyExamenTime,
    ),
    penanceReminderEnabled:
      typeof raw.penanceReminderEnabled === "boolean"
        ? raw.penanceReminderEnabled
        : defaultSettingsBase.penanceReminderEnabled,
    dailyOfficeReminderEnabled:
      typeof raw.dailyOfficeReminderEnabled === "boolean"
        ? raw.dailyOfficeReminderEnabled
        : defaultSettingsBase.dailyOfficeReminderEnabled,
    dailyOfficeMorningTime: normalizeReminderTime(
      raw.dailyOfficeMorningTime,
      defaultSettingsBase.dailyOfficeMorningTime,
    ),
    dailyOfficeComplineTime: normalizeReminderTime(
      raw.dailyOfficeComplineTime,
      defaultSettingsBase.dailyOfficeComplineTime,
    ),
    angelusBells: (() => {
      const rawBells =
        raw.angelusBells && typeof raw.angelusBells === "object"
          ? (raw.angelusBells as Record<string, unknown>)
          : {};
      const normalizeSlot = (
        slotRaw: unknown,
        fallback: { enabled: boolean; time: { hour: number; minute: number } },
      ) => {
        const rec =
          slotRaw && typeof slotRaw === "object"
            ? (slotRaw as Record<string, unknown>)
            : {};
        return {
          enabled:
            typeof rec.enabled === "boolean" ? rec.enabled : fallback.enabled,
          time: normalizeReminderTime(rec.time, fallback.time),
        };
      };
      return {
        enabled:
          typeof rawBells.enabled === "boolean"
            ? rawBells.enabled
            : defaultSettingsBase.angelusBells.enabled,
        morning: normalizeSlot(
          rawBells.morning,
          defaultSettingsBase.angelusBells.morning,
        ),
        noon: normalizeSlot(
          rawBells.noon,
          defaultSettingsBase.angelusBells.noon,
        ),
        evening: normalizeSlot(
          rawBells.evening,
          defaultSettingsBase.angelusBells.evening,
        ),
      };
    })(),
    fastingReminderEnabled:
      typeof raw.fastingReminderEnabled === "boolean"
        ? raw.fastingReminderEnabled
        : defaultSettingsBase.fastingReminderEnabled,
    fastingReminderEveEnabled:
      typeof raw.fastingReminderEveEnabled === "boolean"
        ? raw.fastingReminderEveEnabled
        : defaultSettingsBase.fastingReminderEveEnabled,
    fastingReminderTime: normalizeReminderTime(
      raw.fastingReminderTime,
      defaultSettingsBase.fastingReminderTime,
    ),
    includeVoluntaryFastingReminders:
      typeof raw.includeVoluntaryFastingReminders === "boolean"
        ? raw.includeVoluntaryFastingReminders
        : defaultSettingsBase.includeVoluntaryFastingReminders,
    holyDayReminderEnabled:
      typeof raw.holyDayReminderEnabled === "boolean"
        ? raw.holyDayReminderEnabled
        : defaultSettingsBase.holyDayReminderEnabled,
    holyDayReminderEveEnabled:
      typeof raw.holyDayReminderEveEnabled === "boolean"
        ? raw.holyDayReminderEveEnabled
        : defaultSettingsBase.holyDayReminderEveEnabled,
    holyDayReminderTime: normalizeReminderTime(
      raw.holyDayReminderTime,
      defaultSettingsBase.holyDayReminderTime,
    ),
    firstFridayReminderEnabled:
      typeof raw.firstFridayReminderEnabled === "boolean"
        ? raw.firstFridayReminderEnabled
        : defaultSettingsBase.firstFridayReminderEnabled,
    firstSaturdayReminderEnabled:
      typeof raw.firstSaturdayReminderEnabled === "boolean"
        ? raw.firstSaturdayReminderEnabled
        : defaultSettingsBase.firstSaturdayReminderEnabled,
    sundayVigilReminderEnabled:
      typeof raw.sundayVigilReminderEnabled === "boolean"
        ? raw.sundayVigilReminderEnabled
        : defaultSettingsBase.sundayVigilReminderEnabled,
    sundayMorningReminderEnabled:
      typeof raw.sundayMorningReminderEnabled === "boolean"
        ? raw.sundayMorningReminderEnabled
        : defaultSettingsBase.sundayMorningReminderEnabled,
    themeMode,
    boothAlwaysOled:
      typeof raw.boothAlwaysOled === "boolean"
        ? raw.boothAlwaysOled
        : defaultSettingsBase.boothAlwaysOled,
    boothAutoDim:
      typeof raw.boothAutoDim === "boolean"
        ? raw.boothAutoDim
        : defaultSettingsBase.boothAutoDim,
    boothKeepAwake:
      typeof raw.boothKeepAwake === "boolean"
        ? raw.boothKeepAwake
        : defaultSettingsBase.boothKeepAwake,
    readingScale,
    hapticsEnabled:
      typeof raw.hapticsEnabled === "boolean"
        ? raw.hapticsEnabled
        : defaultSettingsBase.hapticsEnabled,
  };
};

/**
 * Standard plenary-indulgenced daily works from the Enchiridion Indulgentiarum (4th ed., 1999).
 * Usual conditions (Norm 20): sacramental confession (~20 days before/after), Eucharistic Communion,
 * prayer for the Pope's intentions, and complete detachment from all sin (otherwise partial).
 */
export const DAILY_INDULGENCE_WORKS: IndulgenceWorkOption[] = [
  {
    id: "eucharistic_adoration",
    title: "Eucharistic Adoration (30 Minutes)",
    description:
      "Devout adoration of the Most Blessed Sacrament for at least half an hour.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 7 §1, 1°",
    typicalDuration: "30 min",
  },
  {
    id: "sacred_scripture",
    title: "Sacred Scripture Reading (30 Minutes)",
    description:
      "Reading or listening to Sacred Scripture as spiritual reading with the veneration due to the Word of God for at least half an hour.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 30",
    typicalDuration: "30 min",
  },
  {
    id: "stations_of_cross",
    title: "Stations of the Cross",
    description:
      "Piously making the Way of the Cross before lawfully erected stations while meditating on the Passion and Death of the Lord.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 13 §2",
    typicalDuration: "20–30 min",
  },
  {
    id: "group_rosary",
    title: "Family, Group, or Church Rosary",
    description:
      "Reciting five decades of the Marian Rosary continuously in a church or oratory, or together in a family, religious community, or pious group, with meditation on the mysteries.",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 17 §1, 1°",
    typicalDuration: "20 min",
  },
  {
    id: "first_friday_sacred_heart",
    title: "Sacred Heart / First Friday Devotion",
    description:
      "Devout reparation to the Most Sacred Heart of Jesus (plenary for public recitation of the Act of Reparation 'Iesu dulcissime' on the Solemnity of the Sacred Heart; partial on other days).",
    enchiridionRef: "Enchiridion Indulgentiarum (1999), Grant 3",
    typicalDuration: "15–30 min",
  },
  {
    id: "custom_work",
    title: "Custom Indulgenced Work",
    description:
      "Another plenary-indulgenced work (e.g., cemetery visit Nov 1–8, Veni Creator on Jan 1 / Pentecost, Te Deum on Dec 31, Tantum Ergo on Holy Thursday, Urbi et Orbi blessing).",
    enchiridionRef: "Enchiridion Indulgentiarum (1999)",
    isCustom: true,
  },
];

/**
 * 31 thoughtful, rotating daily examination prompts (one for each calendar day of the month).
 */
export const DAILY_EXAMEN_PROMPTS: string[] = [
  "Where did I notice God's quiet goodness today, and did I pause to thank Him?",
  "Whose burden could I have lightened today with a patient word or small kindness?",
  "Was my speech today truthful, gentle, and building others up — or sharp and hasty?",
  "What moment today drew me closest to peace, and what moment pulled me into restlessness?",
  "Did I guard my attention for prayer and the people in front of me, or lose it to distraction?",
  "How did I respond today when plans changed, traffic slowed, or someone tested my patience?",
  "Is there anyone I am silently resenting or avoiding whom God is inviting me to forgive?",
  "Did I act today to please God in secret, or mainly to be noticed and praised by others?",
  "Where did I resist a quiet prompting of grace today out of comfort or fear?",
  "Did I treat the people closest to me — family, spouse, housemates, friends — with the courtesy I show strangers?",
  "What did I worry about most today, and can I place it into God's hands tonight?",
  "Did I speak about anyone behind their back today in a way I would regret if they stood beside me?",
  "How generously did I use my time, energy, and resources for those in need?",
  "When temptation knocked today, did I step away quickly or linger near the edge?",
  "What small duty of my daily calling did I neglect or rush through carelessly today?",
  "Did I listen with real presence when someone spoke to me today?",
  "Where did pride make it hard for me to admit I was wrong or ask for help?",
  "Did I envy someone else's gifts, success, or ease instead of rejoicing for them?",
  "How did my choices around food, drink, rest, and screens serve my love of God and neighbor?",
  "Did I remember the poor, the lonely, or the suffering in my prayers or actions today?",
  "If someone watched my actions today without hearing my words, what would they learn about Christ?",
  "Where did I judge another person's motives hastily without knowing their struggles?",
  "Did I keep my promises today — even the small ones that seemed easy to forget?",
  "What consolation or quiet joy lingered in my heart today?",
  "Was there a moment of fear or shame when I held back from doing what I knew was right?",
  "Did I honor the dignity of every person I encountered today — online and in person?",
  "What habit is slowly shaping my heart right now, and is it leading me toward freedom or captivity?",
  "Have I been grateful for the ordinary blessings of my life, or quick to complain?",
  "Who needs my forgiveness, my apology, or my prayer before tomorrow begins?",
  "Did I seek God's will in my decisions today, or only ask Him to bless my own plans?",
  "As this month closes, what single grace do I most want to ask of the Lord for the days ahead?",
];
