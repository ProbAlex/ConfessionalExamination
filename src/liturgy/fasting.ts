import { getDayOfWeek } from "@/liturgy/calendars/computus";
import type { FastingRuleInfo } from "@/liturgy/types";
import type {
  EucharisticFastState,
  HolyDaysRegion,
  LiturgicalCalendarConfig,
  LiturgicalRiteId,
} from "@/types";

export const EXEMPTIONS_SUMMARY =
  "Compassionate Church exemptions apply: in the Latin Church, abstinence from meat binds ages 14+ and fasting (one full meal plus two smaller meatless meals not equaling a full meal) binds ages 18 through 59 (CIC Can. 1252). Those who are ill, pregnant, nursing, frail, managing medical conditions (such as diabetes), recovering from disordered eating, performing heavy physical labor, or traveling are excused—substitute works of charity, mercy, or prayer.";

export const EASTERN_EXEMPTIONS_SUMMARY =
  "Eastern Catholic fasting is lived with pastoral mercy (economia) under CCEO Can. 882 and your eparchy's particular law. Children, the elderly, the sick, pregnant or nursing mothers, travelers, and those with medical or eating-disorder recovery needs are excused—consult your pastor or confessor and offer prayer and almsgiving in place of bodily fasting.";

export interface ResolveFastingParams {
  date: Date;
  riteId: LiturgicalRiteId;
  calendarConfig: LiturgicalCalendarConfig;
  seasonId: string;
  isSolemnityOrGreatFeast: boolean;
  isAshWednesday?: boolean;
  isGoodFriday?: boolean;
  isTraditionalEmberOrVigil?: boolean;
  isByzantineFastPeriod?:
    | "great_lent"
    | "apostles"
    | "dormition"
    | "nativity"
    | "none";
  isByzantineFastFreeWeek?: boolean;
  isByzantineCheesefareWeek?: boolean;
  isByzantineCleanMonday?: boolean;
  isByzantineParamonyEve?: boolean;
  byzantineParamonyKind?: "nativity" | "theophany";
  isMaroniteLent?: boolean;
  isMaroniteAshMonday?: boolean;
  isSyroMalabarLent?: boolean;
  isSyroMalabarCleanMonday?: boolean;
  isSyroMalabarTraditionalFast?: "nativity" | "dormition" | "nineveh" | "none";
}

function getFridayRegionalNote(region: HolyDaysRegion): string {
  switch (region) {
    case "UK":
      return "The Bishops' Conference of England & Wales restored Friday abstinence from meat in 2011 as the normative year-round Friday penance (CIC Can. 1251, 1253).";
    case "US":
      return "USCCB (1966 Pastoral Statement) recommends abstaining from meat on Fridays outside Lent, while permitting another voluntary act of penance, prayer, or charity (CIC Can. 1251, 1253).";
    case "CA":
      return "CCCB permits substituting another act of penance, charity, or piety for meat abstinence on Fridays outside Lent (CIC Can. 1251, 1253).";
    case "AU":
      return "ACBC permits abstaining from meat or observing another penitential work, prayer, or act of charity on Fridays outside Lent (CIC Can. 1251, 1253).";
    case "IE":
      return "Irish Bishops' Conference invites abstinence from meat or a chosen act of prayer, fasting, or charity on Fridays outside Lent (CIC Can. 1251, 1253).";
    default:
      return "Universal Latin law designates Fridays as days of penance—abstinence from meat or another observance specified by your Episcopal Conference (CIC Can. 1250–1253).";
  }
}

function resolveLatinFasting(params: ResolveFastingParams): FastingRuleInfo {
  const {
    date,
    calendarConfig,
    seasonId,
    isSolemnityOrGreatFeast,
    isAshWednesday,
    isGoodFriday,
    isTraditionalEmberOrVigil,
  } = params;
  const dow = getDayOfWeek(date);
  const isFriday = dow === 5;
  const isLentOrPassion =
    seasonId === "lent" || seasonId === "passiontide" || seasonId === "triduum";

  // 1. Universal binding Fast & Abstinence: Ash Wednesday & Good Friday (CIC Can. 1251)
  if (isAshWednesday || isGoodFriday) {
    const dayName = isAshWednesday ? "Ash Wednesday" : "Good Friday";
    return {
      level: "fast_and_abstinence",
      label: "Fast & Abstinence",
      summary: `${dayName} is a universal day of fasting (ages 18–59) and abstinence from meat (ages 14+) in the Latin Church.`,
      canonicalBasis: "CIC Can. 1251–1252; CCC 1434, 2043",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EXEMPTIONS_SUMMARY,
    };
  }

  // 2. Solemnities lift Friday abstinence (CIC Can. 1251)
  if (isSolemnityOrGreatFeast && !isGoodFriday) {
    return {
      level: "none",
      label: isFriday ? "Solemnity — No Abstinence" : "No Fasting Prescribed",
      summary: isFriday
        ? "Because today is a Solemnity (or Class I Feast), the Friday obligation of abstinence is lifted (CIC Can. 1251)."
        : "No obligatory fasting or abstinence today. Rejoice in the Lord's feast.",
      canonicalBasis: "CIC Can. 1251",
      isBindingObligation: false,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EXEMPTIONS_SUMMARY,
    };
  }

  // 3. Fridays of Lent: binding abstinence from meat (CIC Can. 1251)
  if (isFriday && isLentOrPassion) {
    const extraTrad =
      isTraditionalEmberOrVigil && calendarConfig.showVoluntaryTraditionalFasts
        ? " Also observed in traditional 1962 piety as a voluntary Ember/Vigil fast."
        : "";
    return {
      level: "abstinence",
      label: "Abstinence from Meat",
      summary: `Fridays of Lent are days of obligatory abstinence from meat for Latin Catholics aged 14 and older.${extraTrad}`,
      canonicalBasis: "CIC Can. 1251–1252; CCC 2043",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EXEMPTIONS_SUMMARY,
    };
  }

  // 4. Fridays outside Lent (non-Solemnity): Friday Penance (CIC Can. 1250–1253)
  if (isFriday) {
    const isUk = calendarConfig.holyDaysRegion === "UK";
    const tradAddon =
      isTraditionalEmberOrVigil && calendarConfig.showVoluntaryTraditionalFasts
        ? " Traditionally also observed voluntarily as a 1962 Ember or Vigil day."
        : "";
    return {
      level: "friday_penance",
      label: isUk ? "Friday Abstinence" : "Friday Penance",
      summary: isUk
        ? `Abstain from meat today in union with Christ's Passion (or perform another penitential act if genuinely unable).${tradAddon}`
        : `Observe Friday penance today—abstain from meat or offer another concrete work of prayer, self-denial, or charity.${tradAddon}`,
      canonicalBasis: "CIC Can. 1250–1253; CCC 1434, 2043",
      isBindingObligation: isUk || calendarConfig.holyDaysRegion === "UNIVERSAL",
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EXEMPTIONS_SUMMARY,
      regionalNote: getFridayRegionalNote(calendarConfig.holyDaysRegion),
    };
  }

  // 5. Traditional 1962 / Ordinariate Ember Days & Vigils (ALWAYS voluntary under CIC 1983!)
  if (isTraditionalEmberOrVigil) {
    return {
      level: "voluntary_devotion",
      label: "Traditional Fast (Voluntary)",
      summary:
        "Traditional Ember Day or Vigil fast honored in 1962/patrimonial devotion. Under current Latin canon law (CIC 1983 Can. 1251), this observance is completely voluntary and does not bind under pain of sin.",
      canonicalBasis: "Voluntary traditional devotion; CIC 1983 Can. 1249, 1251",
      isBindingObligation: false,
      isVoluntaryTraditionalObservance: true,
      exemptionsNote: EXEMPTIONS_SUMMARY,
    };
  }

  // 6. Holy Saturday (optional continuation of Paschal Fast — Sacrosanctum Concilium 110)
  if (seasonId === "triduum" && dow === 6) {
    return {
      level: "voluntary_devotion",
      label: "Paschal Fast (Recommended)",
      summary:
        "The Church warmly recommends continuing the Paschal Fast on Holy Saturday until the Easter Vigil, though it is not strictly binding under canon law (SC 110).",
      canonicalBasis: "Sacrosanctum Concilium 110; CIC Can. 1251",
      isBindingObligation: false,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EXEMPTIONS_SUMMARY,
    };
  }

  // 7. Weekdays of Lent (Mon–Thu, Sat): voluntary Lenten penance
  if (isLentOrPassion && dow !== 0) {
    return {
      level: "voluntary_devotion",
      label: "Lenten Penance (Voluntary)",
      summary:
        "A penitential weekday of Lent. While fasting and meat abstinence are not strictly binding today, the Church encourages voluntary prayer, fasting, and almsgiving.",
      canonicalBasis: "CIC Can. 1249–1250; CCC 1434",
      isBindingObligation: false,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EXEMPTIONS_SUMMARY,
    };
  }

  return {
    level: "none",
    label: "No Fasting Prescribed",
    summary:
      dow === 0
        ? "Sunday is the Lord's Day of Resurrection—no fasting is prescribed."
        : "No obligatory fasting or abstinence today.",
    canonicalBasis: "CIC Can. 1250–1251",
    isBindingObligation: false,
    isVoluntaryTraditionalObservance: false,
    exemptionsNote: EXEMPTIONS_SUMMARY,
  };
}

function resolveByzantineFasting(params: ResolveFastingParams): FastingRuleInfo {
  const {
    date,
    calendarConfig,
    seasonId,
    isSolemnityOrGreatFeast,
    isGoodFriday,
    isByzantineFastPeriod = "none",
    isByzantineFastFreeWeek = false,
    isByzantineCheesefareWeek = false,
    isByzantineCleanMonday = false,
    isByzantineParamonyEve = false,
    byzantineParamonyKind = "nativity",
  } = params;
  const dow = getDayOfWeek(date);
  const isWedOrFri = dow === 3 || dow === 5;
  const isWeekend = dow === 0 || dow === 6;
  const lawLabel =
    calendarConfig.easternParticularLaw === "ukrainian"
      ? "Ukrainian Greek Catholic Particular Law"
      : calendarConfig.easternParticularLaw === "melkite"
        ? "Melkite Greek Catholic Particular Law"
        : calendarConfig.easternParticularLaw === "ruthenian_us"
          ? "Ruthenian Metropolitan Church (US) Particular Law"
          : "CCEO Can. 882 & Eparchial Particular Law";

  if (isByzantineParamonyEve) {
    const eveName =
      byzantineParamonyKind === "theophany"
        ? "Paramony (Eve) of the Holy Theophany"
        : "Paramony (Eve) of the Nativity of Our Lord";
    return {
      level: "strict_fast",
      label: "Strict Fast (Paramony Eve)",
      summary: `${eveName} is a strict fast day in the Byzantine Catholic tradition, observed with the Royal Hours and the Vesperal Divine Liturgy of St. Basil.`,
      canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isByzantineFastFreeWeek) {
    return {
      level: "none",
      label: "Fast-Free Week",
      summary:
        "A joyful fast-free period in the Byzantine calendar—no fasting or abstinence is observed even on Wednesday and Friday.",
      canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
      isBindingObligation: false,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isByzantineCheesefareWeek) {
    return {
      level: "dairy_or_fish_allowed",
      label: "Cheesefare — No Meat",
      summary:
        "During Cheesefare Week (Butter Week), Byzantine Catholics abstain from meat while dairy, eggs, and fish remain permitted on all days in preparation for the Great Fast.",
      canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
      isBindingObligation: isWedOrFri,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isByzantineCleanMonday || isGoodFriday) {
    const dayTitle = isGoodFriday
      ? "Great and Holy Friday"
      : "Clean Monday (Pure Monday)";
    return {
      level: "strict_fast",
      label: "Strict Fast (No Meat or Dairy)",
      summary: `${dayTitle} is a day of strict fast and abstinence from meat and dairy products in Byzantine Catholic particular law.`,
      canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isByzantineFastPeriod === "great_lent") {
    // Only the 12 Great Feasts permit fish (including Palm Sunday, dow === 0).
    // Great Monday through Great Saturday NEVER permit fish.
    if (isSolemnityOrGreatFeast && !(seasonId === "holy_week" && dow !== 0)) {
      return {
        level: "dairy_or_fish_allowed",
        label: "Great Feast Mitigation (Fish, Wine & Oil)",
        summary:
          "Because a Great Feast falls during the Great Fast, fish, wine, and oil are permitted in joy while maintaining abstinence from meat.",
        canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
        isBindingObligation: false,
        isVoluntaryTraditionalObservance: false,
        exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
      };
    }
    if (seasonId === "holy_week" && dow === 4) {
      return {
        level: "wine_and_oil",
        label: "Great Thursday — Fast (Wine & Oil, No Fish)",
        summary:
          "Great and Holy Thursday is not among the 12 Great Feasts: meat, dairy, and fish remain excluded during Great Week, with traditional mitigation for wine and oil only (observe your eparchy's particular law).",
        canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
        isBindingObligation: false,
        isVoluntaryTraditionalObservance: false,
        exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
      };
    }
    if (seasonId === "holy_week" && dow === 6) {
      return {
        level: "wine_and_oil",
        label: "Great Saturday — Paschal Fast (No Fish)",
        summary:
          "Great and Holy Saturday keeps the solemn Great Week fast in expectation of Pascha (traditionally abstinence from meat, dairy, and fish; wine permitted after the Vesperal Liturgy of St. Basil).",
        canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
        isBindingObligation: false,
        isVoluntaryTraditionalObservance: false,
        exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
      };
    }
    if (isWeekend) {
      return {
        level: "wine_and_oil",
        label: "Great Fast Weekend (Wine & Oil)",
        summary:
          "Saturdays and Sundays of the Great Fast mitigate the strict fast (wine and oil allowed), while traditionally maintaining abstinence from meat and dairy.",
        canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
        isBindingObligation: false,
        isVoluntaryTraditionalObservance: false,
        exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
      };
    }
    return {
      level: isWedOrFri ? "strict_fast" : "abstinence",
      label: isWedOrFri
        ? "Great Fast — Abstinence (Wed/Fri)"
        : "Great Fast Weekday",
      summary: isWedOrFri
        ? "Wednesdays and Fridays of Great Lent carry obligatory abstinence from meat under Byzantine Catholic particular law (traditionally also abstaining from dairy, eggs, fish, wine, and oil)."
        : "Traditional weekday of the Great Fast: abstain from meat and dairy as able, observing your eparchy's particular law with pastoral wisdom (economia).",
      canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
      isBindingObligation: isWedOrFri,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (
    isByzantineFastPeriod === "apostles" ||
    isByzantineFastPeriod === "dormition" ||
    isByzantineFastPeriod === "nativity"
  ) {
    const fastNames = {
      apostles: "Apostles' Fast",
      dormition: "Dormition Fast",
      nativity: "Nativity Fast (Philip's Fast)",
    };
    const fastName = fastNames[isByzantineFastPeriod];
    if (isSolemnityOrGreatFeast || isWeekend) {
      return {
        level: "dairy_or_fish_allowed",
        label: `${fastName} (Fish, Wine & Oil)`,
        summary: `During the ${fastName}, weekends and Great Feasts traditionally allow fish, wine, and oil while honoring the penitential season.`,
        canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
        isBindingObligation: false,
        isVoluntaryTraditionalObservance: false,
        exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
      };
    }
    return {
      level: isWedOrFri ? "abstinence" : "wine_and_oil",
      label: isWedOrFri ? `${fastName} — Abstinence` : `${fastName} Weekday`,
      summary: isWedOrFri
        ? `Wednesday/Friday during the ${fastName}: abstain from meat in accordance with Byzantine particular law and traditional fasting.`
        : `Traditional weekday of the ${fastName} (observed according to eparchial particular law and spiritual direction).`,
      canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
      isBindingObligation: isWedOrFri,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  // Ordinary Wednesdays & Fridays
  if (isWedOrFri) {
    if (isSolemnityOrGreatFeast) {
      return {
        level: "dairy_or_fish_allowed",
        label: "Great Feast Mitigation",
        summary:
          "Because today is a Great Feast, the usual Wednesday/Friday fast is mitigated (fish, wine, and oil permitted or fast lifted per eparchial norm).",
        canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
        isBindingObligation: false,
        isVoluntaryTraditionalObservance: false,
        exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
      };
    }
    return {
      level: dow === 5 ? "abstinence" : "friday_penance",
      label: dow === 5 ? "Friday Abstinence" : "Wednesday Fast",
      summary:
        dow === 5
          ? "Fridays throughout the year commemorate the Lord's Crucifixion by abstaining from meat (or practicing equivalent penance per eparchial particular law)."
          : "Wednesdays commemorate the betrayal of Christ; Byzantine tradition observes abstinence from meat (per eparchial norm and pastoral economia).",
      canonicalBasis: `CCEO Can. 882; ${lawLabel}`,
      isBindingObligation: dow === 5,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  return {
    level: "none",
    label: "No Fasting Prescribed",
    summary:
      dow === 0
        ? "Sunday is the Day of the Resurrection—no fasting is prescribed."
        : "No fasting or abstinence prescribed today.",
    canonicalBasis: "CCEO Can. 882",
    isBindingObligation: false,
    isVoluntaryTraditionalObservance: false,
    exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
  };
}

function resolveMaroniteFasting(params: ResolveFastingParams): FastingRuleInfo {
  const {
    date,
    isSolemnityOrGreatFeast,
    isGoodFriday,
    isMaroniteLent = false,
    isMaroniteAshMonday = false,
    seasonId,
  } = params;
  const dow = getDayOfWeek(date);

  if (isMaroniteAshMonday || isGoodFriday) {
    const label = isGoodFriday ? "Great Friday" : "Ash Monday (Cana Monday)";
    return {
      level: "fast_and_abstinence",
      label: "Fast & Abstinence",
      summary: `${label} is a day of obligatory fasting (traditionally from midnight until noon) and abstinence from meat in Maronite Catholic particular law.`,
      canonicalBasis: "CCEO Can. 882; Maronite Particular Law",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isMaroniteLent && dow === 5) {
    return {
      level: "abstinence",
      label: "Abstinence from Meat",
      summary:
        "All Fridays of the Great Fast are days of obligatory abstinence from meat in the Maronite Church (alongside traditional fasting from midnight to noon).",
      canonicalBasis: "CCEO Can. 882; Maronite Particular Law",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isMaroniteLent && dow >= 1 && dow <= 4) {
    return {
      level: "voluntary_devotion",
      label: "Great Fast Weekday (Midnight–Noon)",
      summary:
        "Traditional Maronite Lenten discipline observes fasting from midnight until noon on weekdays (Monday–Friday), united with prayer and almsgiving.",
      canonicalBasis: "CCEO Can. 882; Maronite Particular Law",
      isBindingObligation: false,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (dow === 5 && !isSolemnityOrGreatFeast && seasonId !== "resurrection") {
    return {
      level: "friday_penance",
      label: "Friday Penance",
      summary:
        "Fridays outside Eastertide and major feasts are days of penance—abstinence from meat or another penitential work per Maronite particular law.",
      canonicalBasis: "CCEO Can. 882; Maronite Particular Law",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  return {
    level: "none",
    label: "No Fasting Prescribed",
    summary:
      dow === 0
        ? "Sunday is the joyful Day of the Resurrection—no fasting is prescribed."
        : "No obligatory fasting or abstinence today.",
    canonicalBasis: "CCEO Can. 882",
    isBindingObligation: false,
    isVoluntaryTraditionalObservance: false,
    exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
  };
}

function resolveSyroMalabarFasting(
  params: ResolveFastingParams,
): FastingRuleInfo {
  const {
    date,
    isSolemnityOrGreatFeast,
    isGoodFriday,
    isSyroMalabarLent = false,
    isSyroMalabarCleanMonday = false,
    isSyroMalabarTraditionalFast = "none",
    seasonId,
  } = params;
  const dow = getDayOfWeek(date);

  if (isSyroMalabarCleanMonday || isGoodFriday) {
    const label = isGoodFriday
      ? "Great Friday (Hasha)"
      : "Clean Monday (First Day of Sawma Rabba)";
    return {
      level: "fast_and_abstinence",
      label: "Fast & Abstinence",
      summary: `${label} is a day of obligatory fasting and abstinence from meat in the Syro-Malabar Church.`,
      canonicalBasis: "CCEO Can. 882; Syro-Malabar Particular Law",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isSyroMalabarLent && dow === 5) {
    return {
      level: "abstinence",
      label: "Abstinence from Meat",
      summary:
        "Fridays of the Great Fast (Sawma Rabba) are days of obligatory abstinence from meat in the Syro-Malabar Church.",
      canonicalBasis: "CCEO Can. 882; Syro-Malabar Particular Law",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isSyroMalabarLent && dow !== 0) {
    return {
      level: "voluntary_devotion",
      label: "Great Fast (Sawma Rabba)",
      summary:
        "Traditional 50-day Great Fast (Anpathu Nombu / Valiya Nombu): many Syro-Malabar faithful abstain from meat, fish, and luxuries throughout the season.",
      canonicalBasis: "CCEO Can. 882; Syro-Malabar Particular Law",
      isBindingObligation: false,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (isSyroMalabarTraditionalFast !== "none" && dow !== 0) {
    const fastNames = {
      nativity: "25-Day Nativity Fast (Irupathanchu Nombu)",
      dormition: "15-Day Assumption Fast (Pathinanchu Nombu)",
      nineveh: "Three-Day Fast of Nineveh (Moonnu Nombu)",
    };
    const fastLabel = fastNames[isSyroMalabarTraditionalFast];
    return {
      level: dow === 5 ? "abstinence" : "voluntary_devotion",
      label: fastLabel,
      summary: `Traditional Syro-Malabar season of prayer, repentance, and abstinence (${fastLabel}) observed according to Synod particular law.`,
      canonicalBasis: "CCEO Can. 882; Syro-Malabar Particular Law",
      isBindingObligation: dow === 5,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  if (dow === 5 && !isSolemnityOrGreatFeast && seasonId !== "resurrection") {
    return {
      level: "friday_penance",
      label: "Friday Abstinence / Penance",
      summary:
        "Fridays outside the Season of Resurrection and major feasts are observed with abstinence from meat or an act of penance.",
      canonicalBasis: "CCEO Can. 882; Syro-Malabar Particular Law",
      isBindingObligation: true,
      isVoluntaryTraditionalObservance: false,
      exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
    };
  }

  return {
    level: "none",
    label: "No Fasting Prescribed",
    summary:
      dow === 0
        ? "Sunday is the Lord's Day of Resurrection—no fasting is prescribed."
        : "No obligatory fasting or abstinence today.",
    canonicalBasis: "CCEO Can. 882",
    isBindingObligation: false,
    isVoluntaryTraditionalObservance: false,
    exemptionsNote: EASTERN_EXEMPTIONS_SUMMARY,
  };
}

/**
 * Resolves the authoritative Catholic fasting and abstinence rule for any date and rite.
 */
export function resolveFastingRule(
  params: ResolveFastingParams,
): FastingRuleInfo {
  switch (params.riteId) {
    case "byzantine_catholic":
      return resolveByzantineFasting(params);
    case "maronite":
      return resolveMaroniteFasting(params);
    case "syro_malabar":
      return resolveSyroMalabarFasting(params);
    case "roman_ordinary":
    case "roman_1962":
    case "ordinariate_dw":
    default:
      return resolveLatinFasting(params);
  }
}

export type EucharisticFastPhase =
  | "inactive"
  | "before_fast"
  | "fasting"
  | "complete";

export interface EucharisticFastStatus {
  phase: EucharisticFastPhase;
  active: boolean;
  isComplete: boolean;
  fastStartAt: string | null;
  targetCommunionAt: string | null;
  minutesUntilFastStarts: number;
  secondsUntilFastStarts: number;
  remainingMinutes: number;
  remainingSeconds: number;
  progressRatio: number;
  headline: string;
  canonicalNote: string;
}

export interface BuildBackwardEucharisticFastParams {
  targetCommunionAt: Date;
  durationMinutes: number;
  plannedMassAt?: Date;
  notifyBeforeFastStarts?: boolean;
  notifyOnFastStart?: boolean;
  notifyOnComplete?: boolean;
}

function formatFastDurationShort(totalSeconds: number): string {
  if (totalSeconds < 60) {
    return `${Math.max(1, totalSeconds)}s`;
  }
  const totalMinutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes}m`;
  }
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

/**
 * Builds a backward-planned Eucharistic fast from an expected Communion time.
 * Computes fastStartAt = targetCommunionAt - durationMinutes.
 */
export function buildBackwardEucharisticFast(
  params: BuildBackwardEucharisticFastParams,
): EucharisticFastState {
  const safeDurationMinutes = Math.max(1, Math.round(params.durationMinutes));
  const targetMs = params.targetCommunionAt.getTime();
  const fastStartAt = new Date(targetMs - safeDurationMinutes * 60_000);
  const fastStartIso = fastStartAt.toISOString();

  return {
    mode: "plan_for_mass",
    plannedMassAt: params.plannedMassAt?.toISOString(),
    fastStartAt: fastStartIso,
    startedAt: fastStartIso,
    durationMinutes: safeDurationMinutes,
    targetCommunionAt: params.targetCommunionAt.toISOString(),
    notifyBeforeFastStarts: params.notifyBeforeFastStarts ?? true,
    notifyOnFastStart: params.notifyOnFastStart ?? true,
    notifyOnComplete: params.notifyOnComplete ?? true,
  };
}

/**
 * Computes live Eucharistic fast progress in agreement with CIC Can. 919 and CCEO Can. 713.
 * Supports both backward-planned ("plan_for_mass") and forward ("start_now") fasts.
 */
export function computeEucharisticFastStatus(
  fast: EucharisticFastState | null,
  now: Date = new Date(),
): EucharisticFastStatus {
  const canonicalNote =
    "Latin Church law requires abstaining from food and drink—except water and medicine—for at least 1 hour before Holy Communion (CIC Can. 919 §1; the elderly, sick, and their caregivers are exempt under Can. 919 §3). Traditional 3-hour/midnight customs and Eastern Catholic particular law (CCEO Can. 713) are also supported.";

  if (!fast) {
    return {
      phase: "inactive",
      active: false,
      isComplete: false,
      fastStartAt: null,
      targetCommunionAt: null,
      minutesUntilFastStarts: 0,
      secondsUntilFastStarts: 0,
      remainingMinutes: 0,
      remainingSeconds: 0,
      progressRatio: 0,
      headline: "No Eucharistic fast scheduled",
      canonicalNote,
    };
  }

  const startIso = fast.fastStartAt || fast.startedAt;
  const startMs = new Date(startIso).getTime();
  const targetMs = new Date(fast.targetCommunionAt).getTime();
  const nowMs = now.getTime();

  if (Number.isNaN(startMs) || Number.isNaN(targetMs) || targetMs <= startMs) {
    return {
      phase: "inactive",
      active: false,
      isComplete: false,
      fastStartAt: null,
      targetCommunionAt: null,
      minutesUntilFastStarts: 0,
      secondsUntilFastStarts: 0,
      remainingMinutes: 0,
      remainingSeconds: 0,
      progressRatio: 0,
      headline: "No Eucharistic fast scheduled",
      canonicalNote,
    };
  }

  const totalMs = targetMs - startMs;

  if (nowMs < startMs) {
    const untilStartSecTotal = Math.ceil((startMs - nowMs) / 1000);
    const minutesUntilFastStarts = Math.floor(untilStartSecTotal / 60);
    const secondsUntilFastStarts = untilStartSecTotal % 60;
    const remainingSecTotal = Math.ceil((targetMs - nowMs) / 1000);
    const remainingMinutes = Math.floor(remainingSecTotal / 60);
    const remainingSeconds = remainingSecTotal % 60;

    return {
      phase: "before_fast",
      active: true,
      isComplete: false,
      fastStartAt: startIso,
      targetCommunionAt: fast.targetCommunionAt,
      minutesUntilFastStarts,
      secondsUntilFastStarts,
      remainingMinutes,
      remainingSeconds,
      progressRatio: 0,
      headline: `Fast begins in ${formatFastDurationShort(untilStartSecTotal)}`,
      canonicalNote,
    };
  }

  const remainingMs = Math.max(0, targetMs - nowMs);
  const isComplete = remainingMs === 0;

  if (isComplete) {
    return {
      phase: "complete",
      active: true,
      isComplete: true,
      fastStartAt: startIso,
      targetCommunionAt: fast.targetCommunionAt,
      minutesUntilFastStarts: 0,
      secondsUntilFastStarts: 0,
      remainingMinutes: 0,
      remainingSeconds: 0,
      progressRatio: 1,
      headline: "Fast complete — ready for Communion",
      canonicalNote,
    };
  }

  const elapsedMs = Math.max(0, nowMs - startMs);
  const remainingSecondsTotal = Math.ceil(remainingMs / 1000);
  const remainingMinutes = Math.floor(remainingSecondsTotal / 60);
  const remainingSeconds = remainingSecondsTotal % 60;
  const progressRatio = Math.min(1, Math.max(0, elapsedMs / totalMs));

  return {
    phase: "fasting",
    active: true,
    isComplete: false,
    fastStartAt: startIso,
    targetCommunionAt: fast.targetCommunionAt,
    minutesUntilFastStarts: 0,
    secondsUntilFastStarts: 0,
    remainingMinutes,
    remainingSeconds,
    progressRatio,
    headline: `Fasting now · ${formatFastDurationShort(remainingSecondsTotal)} left`,
    canonicalNote,
  };
}
