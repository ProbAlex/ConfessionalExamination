import {
  buildExamenCategories,
  findExamenQuestionById,
  getAllQuestionsForTradition,
} from "@/data/examenCatalog";
import { getActOfContritionVariants, getPrayerById } from "@/traditions/prayers";
import { TRADITION_LIST, TRADITION_PROFILES, getTraditionProfile } from "@/traditions/profiles";
import { getDefaultRiteForTradition, getRiteById, getRitesForTradition } from "@/traditions/rites";
import type { ExamenPresetId, TraditionId, VocationPackId } from "@/traditions/types";

const ALL_TRADITIONS: TraditionId[] = ["catholic", "orthodox", "anglican", "lutheran"];
const ALL_PRESETS: ExamenPresetId[] = [
  "quick",
  "full",
  "children",
  "vocation",
  "beatitudes",
  "tradition_special",
];
const ALL_ADULT_VOCATIONS: VocationPackId[] = [
  "general",
  "single",
  "married",
  "parent",
  "teen_student",
  "clergy_religious",
];

describe("Tradition Profiles & Feature Flags", () => {
  it("exposes all four traditions with accurate theological feature flags", () => {
    expect(TRADITION_LIST.map((t) => t.id)).toEqual([
      "catholic",
      "orthodox",
      "anglican",
      "lutheran",
    ]);

    expect(TRADITION_PROFILES.catholic.features).toEqual({
      showIndulgences: true,
      showPreceptsOfChurch: true,
      showMortalVenialDiscernment: true,
      showEucharisticAbstentionNotice: true,
      showSinCountPicker: true,
      showAssignedPenanceTracker: true,
      showPerfectContritionGuide: true,
      showIgnatianDiscernment: true,
      showEnumerationFreedomBanner: false,
    });

    expect(TRADITION_PROFILES.orthodox.features).toEqual({
      showIndulgences: false,
      showPreceptsOfChurch: false,
      showMortalVenialDiscernment: false,
      showEucharisticAbstentionNotice: true,
      showSinCountPicker: false,
      showAssignedPenanceTracker: true,
      showPerfectContritionGuide: false,
      showIgnatianDiscernment: false,
      showEnumerationFreedomBanner: false,
    });

    expect(TRADITION_PROFILES.anglican.features).toEqual({
      showIndulgences: false,
      showPreceptsOfChurch: false,
      showMortalVenialDiscernment: false,
      showEucharisticAbstentionNotice: false,
      showSinCountPicker: false,
      showAssignedPenanceTracker: true,
      showPerfectContritionGuide: false,
      showIgnatianDiscernment: true,
      showEnumerationFreedomBanner: true,
    });

    expect(TRADITION_PROFILES.lutheran.features).toEqual({
      showIndulgences: false,
      showPreceptsOfChurch: false,
      showMortalVenialDiscernment: false,
      showEucharisticAbstentionNotice: false,
      showSinCountPicker: false,
      showAssignedPenanceTracker: false,
      showPerfectContritionGuide: false,
      showIgnatianDiscernment: false,
      showEnumerationFreedomBanner: true,
    });
  });

  it("assigns correct Decalogue numbering and enumeration freedom banners per tradition", () => {
    expect(TRADITION_PROFILES.catholic.commandmentNumbering).toBe("augustinian");
    expect(TRADITION_PROFILES.lutheran.commandmentNumbering).toBe("augustinian");
    expect(TRADITION_PROFILES.orthodox.commandmentNumbering).toBe("septuagint_philonic");
    expect(TRADITION_PROFILES.anglican.commandmentNumbering).toBe("septuagint_philonic");

    expect(TRADITION_PROFILES.anglican.terminology.enumerationBannerText).toContain(
      "All may, some should, none must",
    );
    expect(TRADITION_PROFILES.lutheran.terminology.enumerationBannerText).toContain(
      "Augsburg Confession Art. XI",
    );
  });

  it("ensures every tradition has valid default rites and Acts of Contrition", () => {
    for (const tradition of ALL_TRADITIONS) {
      const profile = getTraditionProfile(tradition);
      const defaultRite = getDefaultRiteForTradition(tradition);
      expect(defaultRite.id).toBe(profile.defaultRiteVariantId);
      expect(getRitesForTradition(tradition).length).toBeGreaterThanOrEqual(2);

      const defaultContrition = getPrayerById(profile.defaultActOfContritionId);
      expect(defaultContrition).toBeDefined();
      expect(defaultContrition?.traditions).toContain(tradition);
      expect(getActOfContritionVariants(tradition).length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("Augustinian vs. Septuagint/Philonic Decalogue Mapping & Zero Duplicate IDs", () => {
  it("maps Augustinian 10 Commandments correctly for Catholic & Lutheran", () => {
    for (const tradition of ["catholic", "lutheran"] as const) {
      const profile = getTraditionProfile(tradition);
      const categories = buildExamenCategories(profile, "full", ["general"], false);
      const decalogue = categories.filter((c) => c.id.startsWith("cmd-aug-"));

      expect(decalogue).toHaveLength(10);

      // 1st combines worship of God + idolatry/occult
      const firstIds = decalogue[0].questions.map((q) => q.id);
      expect(firstIds).toContain("1-1");
      expect(firstIds).toContain("1-6");

      // 2nd = God's Name, 3rd = Lord's Day, 5th = Human Life, 6th = Chastity
      expect(decalogue[1].questions.map((q) => q.id)).toContain("2-1");
      expect(decalogue[2].questions.map((q) => q.id)).toContain(
        tradition === "catholic" ? "3-1" : "3-1b",
      );
      expect(decalogue[4].questions.map((q) => q.id)).toContain("5-1");
      expect(decalogue[5].questions.map((q) => q.id)).toContain("6-1");

      // 9th = Coveting Neighbor's Spouse, 10th = Coveting Neighbor's Goods
      expect(decalogue[8].questions.map((q) => q.id)).toContain("9-1");
      expect(decalogue[8].questions.map((q) => q.id)).not.toContain("10-1");
      expect(decalogue[9].questions.map((q) => q.id)).toContain("10-1");
      expect(decalogue[9].questions.map((q) => q.id)).not.toContain("9-1");
    }
  });

  it("maps Septuagint/Philonic 10 Commandments correctly for Orthodox & Anglican", () => {
    for (const tradition of ["orthodox", "anglican"] as const) {
      const profile = getTraditionProfile(tradition);
      const categories = buildExamenCategories(profile, "full", ["general"], false);
      const decalogue = categories.filter((c) => c.id.startsWith("cmd-sep-"));

      expect(decalogue).toHaveLength(10);

      // 1st = No other gods; 2nd = Idolatry/Occult
      expect(decalogue[0].questions.map((q) => q.id)).toContain("1-1");
      expect(decalogue[0].questions.map((q) => q.id)).not.toContain("1-6");
      expect(decalogue[1].questions.map((q) => q.id)).toContain("1-6");

      // 3rd = God's Name, 4th = Sabbath/Lord's Day, 6th = Murder, 7th = Adultery
      expect(decalogue[2].questions.map((q) => q.id)).toContain("2-1");
      expect(decalogue[3].questions.map((q) => q.id)).toContain("3-1b");
      expect(decalogue[5].questions.map((q) => q.id)).toContain("5-1");
      expect(decalogue[6].questions.map((q) => q.id)).toContain("6-1");

      // 10th combines coveting neighbor's spouse + neighbor's goods
      const tenthIds = decalogue[9].questions.map((q) => q.id);
      expect(tenthIds).toContain("9-1");
      expect(tenthIds).toContain("10-1");
    }
  });

  it("contains zero duplicate question IDs across every tradition, preset, and numbering schema", () => {
    for (const tradition of ALL_TRADITIONS) {
      const profile = getTraditionProfile(tradition);

      // Check full catalog for the tradition (adult and kidMode)
      for (const kidMode of [false, true]) {
        const allQuestions = getAllQuestionsForTradition(profile, kidMode);
        const ids = allQuestions.map((q) => q.id);
        expect(ids.length).toBeGreaterThan(0);
        expect(new Set(ids).size).toBe(ids.length);
      }

      // Check every preset individually
      for (const preset of ALL_PRESETS) {
        const categories = buildExamenCategories(profile, preset, ALL_ADULT_VOCATIONS, false);
        const ids = categories.flatMap((c) => c.questions.map((q) => q.id));
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
  });
});

describe("Kid Mode Safety Boundary", () => {
  const ADULT_FORBIDDEN_REGEX =
    /\b(adultery|fornication|masturbation|pornography|contraception|sterilization|lust|lustful|prostitution|same-sex|cohabitated|sexual|abortion|euthanasia|suicide|suicidal|self-harm|ivf|embryos|satanism|ouija)\b/i;

  it("strictly excludes all adult 6th/9th Commandment and adult content across all traditions and presets", () => {
    for (const tradition of ALL_TRADITIONS) {
      const profile = getTraditionProfile(tradition);

      for (const preset of ALL_PRESETS) {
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
            expect(q.topic).not.toBe("chastity_marriage");
            expect(q.topic).not.toBe("coveting_purity");
            expect(q.id).not.toMatch(/^(6|9)-/);

            const combinedText = [
              q.questionText,
              q.confessionPhrase,
              q.pastoralNote ?? "",
            ].join(" ");
            expect(combinedText).not.toMatch(ADULT_FORBIDDEN_REGEX);
          }
        }
      }

      const kidQuestions = getAllQuestionsForTradition(profile, true);
      expect(kidQuestions.length).toBeGreaterThanOrEqual(20);
      expect(kidQuestions.every((q) => q.id.startsWith("kid-"))).toBe(true);
    }
  });

  it("uses tradition-appropriate church terminology in Kid Mode", () => {
    const catholicKids = getAllQuestionsForTradition(TRADITION_PROFILES.catholic, true);
    const lutheranKids = getAllQuestionsForTradition(TRADITION_PROFILES.lutheran, true);

    expect(catholicKids.some((q) => q.id === "kid-4")).toBe(true);
    expect(catholicKids.some((q) => q.id === "kid-4b")).toBe(false);

    expect(lutheranKids.some((q) => q.id === "kid-4b")).toBe(true);
    expect(lutheranKids.some((q) => q.id === "kid-4")).toBe(false);
  });
});

describe("Key Catechism (CCC) & Pastoral Fixes", () => {
  it("marks 5-14 (deliberately wishing grave harm or death) as grave matter citing CCC 2303", () => {
    const q = findExamenQuestionById("5-14");
    expect(q).toBeDefined();
    expect(q?.matterGravity).toBe("grave");
    expect(q?.cccRef).toBe("CCC 2303");
  });

  it("marks 5-11b (self-harm / suicidal despair) as crisis-sensitive with 988 & CCC 1735/2282 pastoral note", () => {
    const q = findExamenQuestionById("5-11b");
    expect(q).toBeDefined();
    expect(q?.isCrisisSensitive).toBe(true);
    expect(q?.matterGravity).toBe("context_dependent");
    expect(q?.cccRef).toContain("CCC 1735");
    expect(q?.cccRef).toContain("2280");
    expect(q?.pastoralNote).toContain("988");
    expect(q?.pastoralNote).toContain("CCC 1735, 2282");
  });

  it("includes CCC 2352 & 1735 mitigating culpability pastoral note on 6-4", () => {
    const q = findExamenQuestionById("6-4");
    expect(q).toBeDefined();
    expect(q?.matterGravity).toBe("grave");
    expect(q?.cccRef).toContain("CCC 2352");
    expect(q?.cccRef).toContain("1735");
    expect(q?.pastoralNote).toContain("CCC 2352");
    expect(q?.pastoralNote).toMatch(/affective immaturity/i);
    expect(q?.pastoralNote).toMatch(/acquired habit/i);
    expect(q?.pastoralNote).toMatch(/culpability/i);
  });

  it("includes all Five Precepts of the Church in canonical order (1–5) plus legacy 3-11 alias", () => {
    const special = buildExamenCategories(
      TRADITION_PROFILES.catholic,
      "tradition_special",
      ["general"],
      false,
    );
    const precepts = special.find((c) => c.id === "precepts-of-church");
    expect(precepts).toBeDefined();
    expect(precepts?.questions.map((q) => q.id)).toEqual([
      "cp-1",
      "cp-2",
      "cp-3",
      "cp-4",
      "cp-5",
    ]);

    expect(precepts?.questions[0].questionText).toMatch(/^1st Precept:.*Mass/i);
    expect(precepts?.questions[1].questionText).toMatch(/^2nd Precept:.*confess.*once a year/i);
    expect(precepts?.questions[2].questionText).toMatch(/^3rd Precept:.*Holy Communion.*Easter/i);
    expect(precepts?.questions[3].questionText).toMatch(/^4th Precept:.*fasting and abstinence/i);
    expect(precepts?.questions[4].questionText).toMatch(/^5th Precept:.*material needs of the Church/i);

    // Legacy ID 3-11 aliases cleanly to cp-4
    expect(findExamenQuestionById("3-11")?.id).toBe("cp-4");
  });

  it("includes all Seven Capital Sins (exact 7) all set to context_dependent citing CCC 1866", () => {
    const special = buildExamenCategories(
      TRADITION_PROFILES.catholic,
      "tradition_special",
      ["general"],
      false,
    );
    const capitalSins = special.find((c) => c.id === "capital-sins");
    expect(capitalSins).toBeDefined();
    expect(capitalSins?.questions).toHaveLength(7);
    expect(capitalSins?.questions.map((q) => q.id)).toEqual([
      "cap-1",
      "cap-2",
      "cap-3",
      "cap-4",
      "cap-5",
      "cap-6",
      "cap-7",
    ]);

    const expectedVices = ["Pride", "Greed", "Lust", "Wrath", "Gluttony", "Envy", "Sloth"];
    capitalSins?.questions.forEach((q, idx) => {
      expect(q.questionText).toContain(expectedVices[idx]);
      expect(q.matterGravity).toBe("context_dependent");
      expect(q.cccRef).toContain("CCC 1866");
    });
  });

  it("provides tradition-specific examination packs for Orthodox, Anglican, and Lutheran", () => {
    const orthSpecial = buildExamenCategories(
      TRADITION_PROFILES.orthodox,
      "tradition_special",
      ["general"],
      false,
    );
    expect(orthSpecial[0].id).toBe("orthodox-eight-passions");
    expect(orthSpecial[0].questions).toHaveLength(8);

    const angSpecial = buildExamenCategories(
      TRADITION_PROFILES.anglican,
      "tradition_special",
      ["general"],
      false,
    );
    expect(angSpecial[0].id).toBe("anglican-baptismal-covenant");
    expect(angSpecial[0].questions).toHaveLength(8);

    const luthSpecial = buildExamenCategories(
      TRADITION_PROFILES.lutheran,
      "tradition_special",
      ["general"],
      false,
    );
    expect(luthSpecial[0].id).toBe("lutheran-haustafel");
    expect(luthSpecial[0].questions).toHaveLength(8);
  });
});

describe("2023 Order of Penance Absolution Text", () => {
  it("uses the 2023 revised English translation for Catholic absolution", () => {
    const rite = getRiteById("order_of_penance_2023");
    expect(rite).toBeDefined();
    expect(rite?.isDefault).toBe(true);
    expect(getDefaultRiteForTradition("catholic").id).toBe("order_of_penance_2023");

    const absolutionStep = rite?.steps.find((s) => s.id === "cath-2023-absolution");
    expect(absolutionStep).toBeDefined();
    expect(absolutionStep?.text).toContain("poured out the Holy Spirit");
    expect(absolutionStep?.text).toContain("may God grant you pardon and peace");
    expect(absolutionStep?.text).toContain(
      "AND I ABSOLVE YOU FROM YOUR SINS IN THE NAME OF THE FATHER, AND OF THE SON, + AND OF THE HOLY SPIRIT.",
    );

    // Ensure superseded 1973 translation phrases are NOT present
    expect(absolutionStep?.text).not.toContain("sent the Holy Spirit among us");
    expect(absolutionStep?.text).not.toContain("may God give you pardon and peace");
  });
});
