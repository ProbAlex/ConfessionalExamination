import {
  buildExamenCategories,
  getAllQuestionsForTradition,
} from "@/data/examenCatalog";
import { defaultSettings } from "@/services/domain";
import {
  RITE_LIST,
  RITE_PROFILES,
  SPIRITUALITY_LIST,
  getPrayerById,
  getRiteById,
  normalizeSettingsV3,
  resolveEffectiveProfile,
} from "@/traditions";
import type {
  ExamenPresetId,
  LiturgicalRiteId,
  SpiritualityId,
  VocationPackId,
} from "@/types";

const ALL_RITES: LiturgicalRiteId[] = [
  "roman_ordinary",
  "roman_1962",
  "ordinariate_dw",
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

const LATIN_RITES: LiturgicalRiteId[] = [
  "roman_ordinary",
  "roman_1962",
  "ordinariate_dw",
];

const EASTERN_RITES: LiturgicalRiteId[] = [
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

const ALL_SPIRITUALITIES: SpiritualityId[] = [
  "none",
  "ignatian",
  "benedictine",
  "carmelite",
  "dominican",
  "franciscan",
  "salesian",
  "hesychast",
];

const ALL_PRESETS: ExamenPresetId[] = [
  "quick",
  "full",
  "children",
  "vocation",
  "beatitudes",
  "tradition_special",
  "charism_special",
];

const ALL_ADULT_VOCATIONS: VocationPackId[] = [
  "general",
  "single",
  "married",
  "parent",
  "teen_student",
  "clergy_religious",
];

describe("Six Catholic Rites & Eight Spiritualities Matrix", () => {
  it("enforces Catholic communion, indulgences support, mortal/venial discernment, and zero enumeration freedom banner on all 6 rites", () => {
    expect(RITE_LIST).toHaveLength(6);

    for (const rite of RITE_LIST) {
      expect(rite.communion).toBe("catholic");
      expect(rite.features.supportsIndulgences).toBe(true);
      expect(rite.features.showMortalVenialDiscernment).toBe(true);
      expect(rite.features.showEnumerationFreedomBanner).toBe(false);
    }
  });

  it("defaults showIndulgences to true for Latin rites, false for Eastern Catholic rites, and respects user overrides", () => {
    for (const riteId of LATIN_RITES) {
      expect(RITE_PROFILES[riteId].canonicalCode).toBe("cic_1983");
      expect(RITE_PROFILES[riteId].features.defaultShowIndulgences).toBe(true);
    }

    for (const riteId of EASTERN_RITES) {
      expect(RITE_PROFILES[riteId].canonicalCode).toBe("cceo_1990");
      expect(RITE_PROFILES[riteId].features.defaultShowIndulgences).toBe(false);

      // Default normalized Eastern settings start with showIndulgences = false
      const defaultEastern = normalizeSettingsV3({ riteId }, defaultSettings);
      expect(defaultEastern.showIndulgences).toBe(false);
      expect(resolveEffectiveProfile(defaultEastern).features.showIndulgences).toBe(false);

      // Explicit user override settings.showIndulgences = true is respected!
      const overridden = resolveEffectiveProfile({
        ...defaultEastern,
        showIndulgences: true,
      });
      expect(overridden.features.showIndulgences).toBe(true);
      expect(overridden.features.supportsIndulgences).toBe(true);
    }
  });

  it("enforces Kid Mode safety invariant across EVERY 6 rites × 8 spiritualities × 7 presets combination", () => {
    const ADULT_FORBIDDEN_REGEX =
      /\b(adultery|fornication|masturbation|pornography|contraception|sterilization|lust|lustful|prostitution|same-sex|cohabitated|sexual|abortion|euthanasia|suicide|suicidal|self-harm|ivf|embryos|satanism|ouija)\b/i;

    let combinationsChecked = 0;

    for (const riteId of ALL_RITES) {
      for (const spiritualityId of ALL_SPIRITUALITIES) {
        const profile = resolveEffectiveProfile({
          ...defaultSettings,
          riteId,
          spiritualityId,
        });

        for (const preset of ALL_PRESETS) {
          combinationsChecked++;
          const categories = buildExamenCategories(
            profile,
            preset,
            ALL_ADULT_VOCATIONS,
            true,
          );
          expect(categories.length).toBeGreaterThan(0);

          for (const category of categories) {
            expect(category.id).toMatch(/^kids-/);
            for (const q of category.questions) {
              expect(q.id).toMatch(/^kid-/);
              expect(q.id).not.toMatch(/^(6|9)-/);
              const text = `${q.questionText} ${q.confessionPhrase} ${q.pastoralNote ?? ""}`;
              expect(text).not.toMatch(ADULT_FORBIDDEN_REGEX);
            }
          }
        }
      }
    }

    expect(combinationsChecked).toBe(6 * 8 * 7);
  });

  it("guarantees ZERO duplicate examen question IDs across EVERY 6 rites × 8 spiritualities × 7 presets combination", () => {
    let combinationsChecked = 0;

    for (const riteId of ALL_RITES) {
      for (const spiritualityId of ALL_SPIRITUALITIES) {
        const profile = resolveEffectiveProfile({
          ...defaultSettings,
          riteId,
          spiritualityId,
        });

        const allAdultIds = getAllQuestionsForTradition(profile, false).map((q) => q.id);
        expect(new Set(allAdultIds).size).toBe(allAdultIds.length);

        const allKidIds = getAllQuestionsForTradition(profile, true).map((q) => q.id);
        expect(new Set(allKidIds).size).toBe(allKidIds.length);

        for (const preset of ALL_PRESETS) {
          combinationsChecked++;
          const categories = buildExamenCategories(
            profile,
            preset,
            ALL_ADULT_VOCATIONS,
            false,
          );
          const ids = categories.flatMap((c) => c.questions.map((q) => q.id));
          expect(new Set(ids).size).toBe(ids.length);
        }
      }
    }

    expect(combinationsChecked).toBe(6 * 8 * 7);
  });

  it("resolves every spirituality's signaturePrayerId and every rite's defaultRiteVariantId & defaultActOfContritionId cleanly", () => {
    expect(SPIRITUALITY_LIST).toHaveLength(8);
    for (const spirituality of SPIRITUALITY_LIST) {
      const prayer = getPrayerById(spirituality.signaturePrayerId);
      expect(prayer).toBeDefined();
      expect(prayer?.text.trim().length).toBeGreaterThan(20);
    }

    for (const rite of RITE_LIST) {
      const riteVariant = getRiteById(rite.defaultRiteVariantId);
      expect(riteVariant).toBeDefined();
      expect(riteVariant?.steps.length).toBeGreaterThan(0);

      const contrition = getPrayerById(rite.defaultActOfContritionId);
      expect(contrition).toBeDefined();
      expect(contrition?.category).toBe("contrition");
    }
  });
});

describe("normalizeSettingsV3 Legacy Migration", () => {
  it("migrates legacy v2 traditions to their authentic Catholic rites, forces catholic communion, and preserves user overrides", () => {
    // 1. Legacy "orthodox" -> byzantine_catholic + hesychast
    const fromOrthodox = normalizeSettingsV3(
      {
        tradition: "orthodox",
        riteVariantId: "orthodox_slavic",
        actOfContritionId: "orthodox_jesus_prayer",
        confessionCadenceDays: 60,
        dailyExamenReminder: true,
        themeMode: "dark",
      },
      defaultSettings,
    );
    expect(fromOrthodox.communion).toBe("catholic");
    expect(fromOrthodox.tradition).toBe("catholic");
    expect(fromOrthodox.riteId).toBe("byzantine_catholic");
    expect(fromOrthodox.spiritualityId).toBe("hesychast");
    expect(fromOrthodox.riteVariantId).toBe("byzantine_catholic_slavic");
    expect(fromOrthodox.actOfContritionId).toBe("byzantine_catholic_repentance");
    expect(fromOrthodox.showIndulgences).toBe(false);
    expect(fromOrthodox.confessionCadenceDays).toBe(60);
    expect(fromOrthodox.dailyExamenReminder).toBe(true);
    expect(fromOrthodox.themeMode).toBe("dark");

    // 2. Legacy "anglican" -> ordinariate_dw
    const fromAnglican = normalizeSettingsV3(
      {
        tradition: "anglican",
        riteVariantId: "anglican_bcp_form_1",
        actOfContritionId: "anglican_contrition",
        readingScale: "large",
      },
      defaultSettings,
    );
    expect(fromAnglican.communion).toBe("catholic");
    expect(fromAnglican.tradition).toBe("catholic");
    expect(fromAnglican.riteId).toBe("ordinariate_dw");
    expect(fromAnglican.riteVariantId).toBe("ordinariate_reconciliation");
    expect(fromAnglican.actOfContritionId).toBe("ordinariate_contrition_pd");
    expect(fromAnglican.showIndulgences).toBe(true);
    expect(fromAnglican.readingScale).toBe("large");

    // 3. Legacy "lutheran" -> roman_ordinary
    const fromLutheran = normalizeSettingsV3(
      {
        tradition: "lutheran",
        riteVariantId: "lutheran_small_catechism",
        actOfContritionId: "lutheran_psalm51_contrition",
        hapticsEnabled: false,
      },
      defaultSettings,
    );
    expect(fromLutheran.communion).toBe("catholic");
    expect(fromLutheran.tradition).toBe("catholic");
    expect(fromLutheran.riteId).toBe("roman_ordinary");
    expect(fromLutheran.riteVariantId).toBe("order_of_penance_2023");
    expect(fromLutheran.actOfContritionId).toBe("catholic_contrition_traditional");
    expect(fromLutheran.hapticsEnabled).toBe(false);

    // 4. Legacy "catholic" -> roman_ordinary, preserving user overrides
    const fromCatholic = normalizeSettingsV3(
      {
        tradition: "catholic",
        hasCompletedOnboarding: true,
        showIndulgences: false,
        enabledVocations: ["married", "parent"],
        commandmentNumberingOverride: "septuagint_philonic",
        boothAlwaysOled: false,
      },
      defaultSettings,
    );
    expect(fromCatholic.communion).toBe("catholic");
    expect(fromCatholic.tradition).toBe("catholic");
    expect(fromCatholic.riteId).toBe("roman_ordinary");
    expect(fromCatholic.hasCompletedOnboarding).toBe(true);
    expect(fromCatholic.showIndulgences).toBe(false);
    expect(fromCatholic.enabledVocations).toEqual(["married", "parent"]);
    expect(fromCatholic.commandmentNumberingOverride).toBe("septuagint_philonic");
    expect(fromCatholic.boothAlwaysOled).toBe(false);
  });
});
