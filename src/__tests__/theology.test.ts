import {
  buildExamenCategories,
  findExamenQuestionById,
  getAllQuestionsForTradition,
} from "@/data/examenCatalog";
import { defaultSettings } from "@/services/domain";
import {
  RITE_LIST,
  RITE_PROFILES,
  SPIRITUALITY_LIST,
  TRADITION_LIST,
  TRADITION_PROFILES,
  getActOfContritionVariants,
  getActOfContritionVariantsForRite,
  getDefaultRiteForRite,
  getDefaultRiteForTradition,
  getPrayerById,
  getRiteById,
  getRitesForRite,
  getRitesForTradition,
  getTraditionProfile,
  resolveEffectiveProfile,
} from "@/traditions";
import type {
  ExamenPresetId,
  LiturgicalRiteId,
  SpiritualityId,
  VocationPackId,
} from "@/traditions/types";

const ALL_RITES: LiturgicalRiteId[] = [
  "roman_ordinary",
  "roman_1962",
  "ordinariate_dw",
  "byzantine_catholic",
  "maronite",
  "syro_malabar",
];

const ALL_CHARISMS: Exclude<SpiritualityId, "none">[] = [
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

function makeProfile(
  riteId: LiturgicalRiteId,
  spiritualityId: SpiritualityId = "none",
) {
  return resolveEffectiveProfile({
    ...defaultSettings,
    riteId,
    spiritualityId,
  });
}

describe("100% Catholic Communion, Profiles & Feature Flags", () => {
  it("exposes strictly Catholic tradition only (ZERO non-Catholic traditions)", () => {
    expect(TRADITION_LIST.map((t) => t.id)).toEqual(["catholic"]);
    expect(Object.keys(TRADITION_PROFILES)).toEqual(["catholic"]);
    expect(getTraditionProfile("catholic").id).toBe("catholic");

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
  });

  it("exposes all 6 Catholic rites with showEnumerationFreedomBanner === false and CCC moral theology", () => {
    expect(RITE_LIST.map((r) => r.id)).toEqual(ALL_RITES);
    expect(SPIRITUALITY_LIST).toHaveLength(8);

    for (const rite of RITE_LIST) {
      expect(rite.communion).toBe("catholic");
      expect(rite.features.showEnumerationFreedomBanner).toBe(false);
      expect(rite.features.showMortalVenialDiscernment).toBe(true);
      expect(rite.features.showPreceptsOfChurch).toBe(true);
      expect(rite.features.showEucharisticAbstentionNotice).toBe(true);
      expect(rite.features.showSinCountPicker).toBe(true);
      expect(rite.features.showAssignedPenanceTracker).toBe(true);
      expect(rite.features.showPerfectContritionGuide).toBe(true);
      expect(rite.features.supportsIndulgences).toBe(true);
      expect(rite.terminology.enumerationBannerText).toBeUndefined();

      const effective = makeProfile(rite.id, "ignatian");
      expect(effective.features.showEnumerationFreedomBanner).toBe(false);
    }
  });

  it("ensures Catholic tradition and every rite have valid default confession rites and Acts of Contrition", () => {
    const catholicDefaultRite = getDefaultRiteForTradition("catholic");
    expect(catholicDefaultRite.id).toBe("order_of_penance_2023");
    expect(getRitesForTradition("catholic").length).toBeGreaterThanOrEqual(6);
    expect(getActOfContritionVariants("catholic").length).toBeGreaterThanOrEqual(4);

    for (const riteId of ALL_RITES) {
      const riteProfile = RITE_PROFILES[riteId];
      const defaultRite = getDefaultRiteForRite(riteId);
      expect(defaultRite.id).toBe(riteProfile.defaultRiteVariantId);
      expect(getRitesForRite(riteId).length).toBeGreaterThanOrEqual(2);

      const defaultContrition = getPrayerById(riteProfile.defaultActOfContritionId);
      expect(defaultContrition).toBeDefined();
      expect(defaultContrition?.traditions).toContain("catholic");
      expect(getActOfContritionVariantsForRite(riteId).length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("Augustinian vs. Septuagint/Philonic Decalogue Mapping (CCC §2066) & Zero Duplicate IDs", () => {
  it("maps Augustinian 10 Commandments correctly for Roman Ordinary Form", () => {
    const profile = makeProfile("roman_ordinary");
    expect(profile.commandmentNumbering).toBe("augustinian");

    const categories = buildExamenCategories(profile, "full", ["general"], false);
    const decalogue = categories.filter((c) => c.id.startsWith("cmd-aug-"));

    expect(decalogue).toHaveLength(10);

    // 1st combines worship of God + idolatry/occult
    const firstIds = decalogue[0].questions.map((q) => q.id);
    expect(firstIds).toContain("1-1");
    expect(firstIds).toContain("1-6");

    // 2nd = God's Name, 3rd = Lord's Day, 5th = Human Life, 6th = Chastity
    expect(decalogue[1].questions.map((q) => q.id)).toContain("2-1");
    expect(decalogue[2].questions.map((q) => q.id)).toContain("3-1");
    expect(decalogue[4].questions.map((q) => q.id)).toContain("5-1");
    expect(decalogue[5].questions.map((q) => q.id)).toContain("6-1");

    // 9th = Coveting Neighbor's Spouse, 10th = Coveting Neighbor's Goods
    expect(decalogue[8].questions.map((q) => q.id)).toContain("9-1");
    expect(decalogue[8].questions.map((q) => q.id)).not.toContain("10-1");
    expect(decalogue[9].questions.map((q) => q.id)).toContain("10-1");
    expect(decalogue[9].questions.map((q) => q.id)).not.toContain("9-1");
  });

  it("maps Septuagint/Philonic 10 Commandments correctly for Byzantine Catholic (CCC §2066)", () => {
    const profile = makeProfile("byzantine_catholic");
    expect(profile.commandmentNumbering).toBe("septuagint_philonic");

    const categories = buildExamenCategories(profile, "full", ["general"], false);
    const decalogue = categories.filter((c) => c.id.startsWith("cmd-sep-"));

    expect(decalogue).toHaveLength(10);

    // 1st = No other gods; 2nd = Idolatry/Occult
    expect(decalogue[0].questions.map((q) => q.id)).toContain("1-1");
    expect(decalogue[0].questions.map((q) => q.id)).not.toContain("1-6");
    expect(decalogue[1].questions.map((q) => q.id)).toContain("1-6");

    // 3rd = God's Name, 4th = Sabbath/Lord's Day, 6th = Murder, 7th = Adultery
    expect(decalogue[2].questions.map((q) => q.id)).toContain("2-1");
    expect(decalogue[3].questions.map((q) => q.id)).toContain("3-1");
    expect(decalogue[5].questions.map((q) => q.id)).toContain("5-1");
    expect(decalogue[6].questions.map((q) => q.id)).toContain("6-1");

    // 10th combines coveting neighbor's spouse + neighbor's goods
    const tenthIds = decalogue[9].questions.map((q) => q.id);
    expect(tenthIds).toContain("9-1");
    expect(tenthIds).toContain("10-1");
  });

  it("contains zero duplicate question IDs across every Catholic rite, preset, and adult/kid mode", () => {
    for (const riteId of ALL_RITES) {
      const profile = makeProfile(riteId, "ignatian");

      for (const kidMode of [false, true]) {
        const allQuestions = getAllQuestionsForTradition(profile, kidMode);
        const ids = allQuestions.map((q) => q.id);
        expect(ids.length).toBeGreaterThan(0);
        expect(new Set(ids).size).toBe(ids.length);
      }

      for (const preset of ALL_PRESETS) {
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
  });
});

describe("Kid Mode Safety Boundary", () => {
  const ADULT_FORBIDDEN_REGEX =
    /\b(adultery|fornication|masturbation|pornography|contraception|sterilization|lust|lustful|prostitution|same-sex|cohabitated|sexual|abortion|euthanasia|suicide|suicidal|self-harm|ivf|embryos|satanism|ouija)\b/i;

  it("strictly excludes all adult 6th/9th Commandment and adult content across all 6 rites and presets", () => {
    for (const riteId of ALL_RITES) {
      const profile = makeProfile(riteId, "ignatian");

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

  it("uses rite-appropriate liturgical terminology in Kid Mode (Mass vs Divine Liturgy vs Holy Qurbana)", () => {
    const romanKids = getAllQuestionsForTradition(makeProfile("roman_ordinary"), true);
    const byzantineKids = getAllQuestionsForTradition(makeProfile("byzantine_catholic"), true);
    const maroniteKids = getAllQuestionsForTradition(makeProfile("maronite"), true);
    const syroKids = getAllQuestionsForTradition(makeProfile("syro_malabar"), true);

    expect(romanKids.find((q) => q.id === "kid-4")?.questionText).toMatch(/Mass/i);
    expect(byzantineKids.find((q) => q.id === "kid-4")?.questionText).toMatch(
      /Divine Liturgy/i,
    );
    expect(maroniteKids.find((q) => q.id === "kid-4")?.questionText).toMatch(
      /Qurbono/i,
    );
    expect(syroKids.find((q) => q.id === "kid-4")?.questionText).toMatch(
      /Holy Qurbana/i,
    );
  });
});

describe("Key Catechism (CCC), Rite Packs & 7 Charism Examination Packs", () => {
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

  it("includes all Latin Five Precepts of the Church in canonical order (cp-1..cp-5) plus legacy 3-11 alias", () => {
    const special = buildExamenCategories(
      makeProfile("roman_ordinary"),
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

  it("includes all Seven Capital Sins (cap-1..cap-7) all set to context_dependent citing CCC 1866", () => {
    const special = buildExamenCategories(
      makeProfile("roman_ordinary"),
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

  it("includes Eastern Catholic Precepts (ecp-1..ecp-5) and Eight Principal Passions (ep-1..ep-8) for Eastern Catholic rites", () => {
    for (const easternRite of ["byzantine_catholic", "maronite", "syro_malabar"] as const) {
      const special = buildExamenCategories(
        makeProfile(easternRite),
        "tradition_special",
        ["general"],
        false,
      );

      const ePrecepts = special.find((c) => c.id === "eastern-precepts-of-church");
      expect(ePrecepts).toBeDefined();
      expect(ePrecepts?.questions.map((q) => q.id)).toEqual([
        "ecp-1",
        "ecp-2",
        "ecp-3",
        "ecp-4",
        "ecp-5",
      ]);
      for (const q of ePrecepts?.questions ?? []) {
        expect(q.cccRef).toContain("CCEO");
        expect(q.cccRef).toContain("CCC");
      }

      const passions = special.find((c) => c.id === "eastern-eight-passions");
      expect(passions).toBeDefined();
      expect(passions?.questions).toHaveLength(8);
      expect(passions?.questions.map((q) => q.id)).toEqual([
        "ep-1",
        "ep-2",
        "ep-3",
        "ep-4",
        "ep-5",
        "ep-6",
        "ep-7",
        "ep-8",
      ]);
    }

    // Legacy orth-passion-1..8 aliases resolve cleanly to ep-1..ep-8
    for (let i = 1; i <= 8; i++) {
      expect(findExamenQuestionById(`orth-passion-${i}`)?.id).toBe(`ep-${i}`);
    }
  });

  it("includes the 1962 Traditional moral categories pack (roman-1962-traditional) for Roman 1962 rite", () => {
    const special1962 = buildExamenCategories(
      makeProfile("roman_1962"),
      "tradition_special",
      ["general"],
      false,
    );

    expect(special1962.map((c) => c.id)).toEqual([
      "precepts-of-church",
      "capital-sins",
      "roman-1962-traditional",
    ]);

    const tradPack = special1962.find((c) => c.id === "roman-1962-traditional");
    expect(tradPack).toBeDefined();
    expect(tradPack?.questions.map((q) => q.id)).toEqual([
      "trad-acc-1",
      "trad-acc-2",
      "trad-acc-3",
      "trad-hs-1",
      "trad-hs-2",
      "trad-cry-1",
      "trad-cry-2",
      "trad-cry-3",
      "trad-cry-4",
    ]);
    for (const q of tradPack?.questions ?? []) {
      expect(q.cccRef).toContain("CCC");
    }
  });

  it("provides all 7 Catholic Charism examination packs with authentic CCC references", () => {
    for (const charism of ALL_CHARISMS) {
      const profile = makeProfile("roman_ordinary", charism);
      const packs = buildExamenCategories(profile, "charism_special", ["general"], false);
      const charismPack = packs.find((c) => c.id === `charism-${charism}`);

      expect(charismPack).toBeDefined();
      expect(charismPack?.questions.length).toBeGreaterThanOrEqual(5);
      for (const q of charismPack?.questions ?? []) {
        expect(q.cccRef).toContain("CCC");
        expect(q.spiritualities).toContain(charism);
      }
    }

    // Standard ("none") returns empty charism_special
    expect(
      buildExamenCategories(makeProfile("roman_ordinary", "none"), "charism_special", ["general"], false),
    ).toEqual([]);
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
