import {
  INDULGENCE_WINDOW_DAYS,
  computeConfessionElapsed,
  computeIndulgenceWindow,
  computeNextParishConfessionSlot,
  formatJournalAsMarkdown,
  formatSinSentence,
  isWithinIndulgenceWindow,
  mergeSinEntry,
  resolveIndulgenceStatus,
  upgradePendingIndulgencesOnConfession,
} from "@/services/domain";
import type {
  IndulgenceRecord,
  JournalEntry,
  JournalMode,
  ParishConfessionSlot,
  SinEntry,
} from "@/types";

const DAY_MS = 24 * 60 * 60 * 1000;

function makeSin(overrides: Partial<SinEntry> = {}): SinEntry {
  return {
    id: "sin_1",
    category: "Eighth Commandment",
    description: "lied to a colleague",
    severity: "venial",
    count: 1,
    phraseStyle: "countable",
    timestamp: "2026-05-01T12:00:00.000Z",
    spokenInBooth: false,
    ...overrides,
  };
}

function makeIndulgence(overrides: Partial<IndulgenceRecord> = {}): IndulgenceRecord {
  return {
    id: "indulg_1",
    date: "2026-05-10",
    workTitle: "Eucharistic Adoration (30 Minutes)",
    appliedTo: "self",
    eucharistReceived: true,
    prayerForPopeSaid: true,
    fullDetachment: true,
    confessionDateLinked: null,
    status: "pending_confession",
    createdAt: "2026-05-10T10:00:00.000Z",
    ...overrides,
  };
}

describe("computeConfessionElapsed", () => {
  const fixedNow = new Date("2026-06-15T12:00:00.000Z");

  it("handles unset / null confession date gently", () => {
    const res = computeConfessionElapsed(null, 30, fixedNow);
    expect(res.hasConfession).toBe(false);
    expect(res.status).toBe("unset");
    expect(res.days).toBe(0);
    expect(res.formattedSummary).toBe("Not yet recorded");
    expect(res.boothPhrase).toContain("first confession");
    expect(res.status.toUpperCase()).not.toContain("OVERDUE");
    expect(res.formattedSummary.toUpperCase()).not.toContain("OVERDUE");
    expect(res.boothPhrase.toUpperCase()).not.toContain("OVERDUE");
  });

  it("computes 0 days elapsed accurately (same day)", () => {
    const threeHoursAgo = new Date(fixedNow.getTime() - (3 * 60 + 25) * 60 * 1000).toISOString();
    const res = computeConfessionElapsed(threeHoursAgo, 30, fixedNow);
    expect(res.hasConfession).toBe(true);
    expect(res.days).toBe(0);
    expect(res.hours).toBe(3);
    expect(res.minutes).toBe(25);
    expect(res.status).toBe("recent");
    expect(res.formattedSummary).toBe("3h 25m ago");
    expect(res.boothPhrase).toBe("It has been less than a day since my last confession.");

    const justNow = computeConfessionElapsed(fixedNow.toISOString(), 30, fixedNow);
    expect(justNow.days).toBe(0);
    expect(justNow.formattedSummary).toBe("Just now");
  });

  it("computes 15 days elapsed as recent with exact day count", () => {
    const fifteenDaysAgo = new Date(fixedNow.getTime() - 15 * DAY_MS).toISOString();
    const res = computeConfessionElapsed(fifteenDaysAgo, 30, fixedNow);
    expect(res.days).toBe(15);
    expect(res.status).toBe("recent");
    expect(res.formattedSummary).toBe("15 days ago");
    expect(res.boothPhrase).toBe("It has been 15 days since my last confession.");
  });

  it("computes approaching status near cadence boundary without harsh labels", () => {
    const twentyFiveDaysAgo = new Date(fixedNow.getTime() - 25 * DAY_MS).toISOString();
    const res = computeConfessionElapsed(twentyFiveDaysAgo, 30, fixedNow);
    expect(res.days).toBe(25);
    expect(res.status).toBe("approaching");
    expect(res.formattedSummary).toBe("25 days ago");
  });

  it("computes 35 days elapsed with NO 30-day wrap-around and NO 'OVERDUE'", () => {
    const thirtyFiveDaysAgo = new Date(fixedNow.getTime() - 35 * DAY_MS).toISOString();
    const res = computeConfessionElapsed(thirtyFiveDaysAgo, 30, fixedNow);
    expect(res.days).toBe(35);
    expect(res.status).toBe("consider");
    expect(res.formattedSummary).toBe("35 days ago");
    expect(res.boothPhrase).toBe("It has been 35 days since my last confession.");

    const combined = `${res.status} ${res.formattedSummary} ${res.boothPhrase}`;
    expect(combined).not.toMatch(/overdue/i);
  });

  it("computes 65 days elapsed with exact total days (no wrap-around) and gentle status", () => {
    const sixtyFiveDaysAgo = new Date(fixedNow.getTime() - 65 * DAY_MS).toISOString();
    const res = computeConfessionElapsed(sixtyFiveDaysAgo, 30, fixedNow);
    expect(res.days).toBe(65);
    expect(res.status).toBe("consider");
    expect(res.formattedSummary).toBe("65 days ago");
    expect(res.boothPhrase).toBe("It has been 2 months since my last confession.");
    expect(`${res.status} ${res.formattedSummary} ${res.boothPhrase}`).not.toMatch(/overdue/i);
  });

  it("computes 400 days elapsed with exact total days (no monthly/yearly wrap-around) and NO 'OVERDUE'", () => {
    const fourHundredDaysAgo = new Date(fixedNow.getTime() - 400 * DAY_MS).toISOString();
    const res = computeConfessionElapsed(fourHundredDaysAgo, 30, fixedNow);
    expect(res.days).toBe(400);
    expect(res.status).toBe("consider");
    expect(res.formattedSummary).toBe("400 days ago");
    expect(res.boothPhrase).toBe("It has been 1 year and 1 month since my last confession.");
    expect(`${res.status} ${res.formattedSummary} ${res.boothPhrase}`).not.toMatch(/overdue/i);
  });
});

describe("Indulgences — Enchiridion Indulgentiarum Norms 18 & 20", () => {
  it("uses a 20-day window before or after Confession (Norm 20 §3)", () => {
    expect(INDULGENCE_WINDOW_DAYS).toBe(20);
    const confessionDate = "2026-05-25T12:00:00.000Z";

    // Exactly 20 days before -> within window
    expect(isWithinIndulgenceWindow("2026-05-05", confessionDate)).toBe(true);
    // 21 days before -> outside window
    expect(isWithinIndulgenceWindow("2026-05-04", confessionDate)).toBe(false);
    // Same day -> within window
    expect(isWithinIndulgenceWindow("2026-05-25", confessionDate)).toBe(true);
    // Exactly 20 days after -> within window
    expect(isWithinIndulgenceWindow("2026-06-14", confessionDate)).toBe(true);
    // 21 days after -> outside window
    expect(isWithinIndulgenceWindow("2026-06-15", confessionDate)).toBe(false);
  });

  it("never fulfills a plenary indulgence when 0 confessions are recorded", () => {
    const status = resolveIndulgenceStatus({
      date: "2026-05-10",
      eucharistReceived: true,
      prayerForPopeSaid: true,
      fullDetachment: true,
      hasLinkedConfession: false,
      existingRecords: [],
    });
    expect(status).toBe("pending_confession");
    expect(status).not.toBe("plenary");

    const pendingRecord = makeIndulgence({
      date: "2026-05-10",
      status: "pending_confession",
      confessionDateLinked: null,
    });
    const windowState = computeIndulgenceWindow(
      null,
      [pendingRecord],
      new Date("2026-05-12T12:00:00.000Z"),
    );

    expect(windowState.hasRecentConfession).toBe(false);
    expect(windowState.daysRemaining).toBe(0);
    expect(windowState.windowEndDate).toBeNull();
    expect(windowState.totalPlenaryInWindow).toBe(0);
    expect(windowState.totalPartialInWindow).toBe(0);
    expect(windowState.pendingConfessionCount).toBe(1);
    expect(windowState.plenaryEarnedToday).toBe(false);
  });

  it("allows multiple plenary indulgences on separate days from a single Confession (Norm 20 §2)", () => {
    const confessionIso = "2026-05-01T12:00:00.000Z";
    const now = new Date("2026-05-06T12:00:00.000Z");

    const records: IndulgenceRecord[] = [
      makeIndulgence({
        id: "ind_1",
        date: "2026-05-02",
        confessionDateLinked: confessionIso,
        status: "plenary",
      }),
      makeIndulgence({
        id: "ind_2",
        date: "2026-05-04",
        confessionDateLinked: confessionIso,
        status: "plenary",
      }),
      makeIndulgence({
        id: "ind_3",
        date: "2026-05-06",
        confessionDateLinked: confessionIso,
        status: "plenary",
      }),
    ];

    const windowState = computeIndulgenceWindow(confessionIso, records, now);
    expect(windowState.hasRecentConfession).toBe(true);
    expect(windowState.daysRemaining).toBe(15);
    expect(windowState.windowEndDate).not.toBeNull();
    expect(windowState.totalPlenaryInWindow).toBe(3);
    expect(windowState.totalPartialInWindow).toBe(0);
    expect(windowState.plenaryEarnedToday).toBe(true);
  });

  it("enforces at most 1 plenary indulgence per local calendar day (Norm 18 §1)", () => {
    const existingPlenaryToday = makeIndulgence({
      id: "ind_morning",
      date: "2026-05-10",
      confessionDateLinked: "2026-05-08T12:00:00.000Z",
      status: "plenary",
    });

    const secondSameDay = resolveIndulgenceStatus({
      date: "2026-05-10",
      eucharistReceived: true,
      prayerForPopeSaid: true,
      fullDetachment: true,
      hasLinkedConfession: true,
      existingRecords: [existingPlenaryToday],
    });
    expect(secondSameDay).toBe("partial");

    // Next calendar day may earn another plenary under the same confession
    const nextDay = resolveIndulgenceStatus({
      date: "2026-05-11",
      eucharistReceived: true,
      prayerForPopeSaid: true,
      fullDetachment: true,
      hasLinkedConfession: true,
      existingRecords: [existingPlenaryToday],
    });
    expect(nextDay).toBe("plenary");
  });

  it("falls back gracefully to partial when detachment, Eucharist, or prayer for Pope is missing (Norm 20 §4)", () => {
    expect(
      resolveIndulgenceStatus({
        date: "2026-05-10",
        eucharistReceived: true,
        prayerForPopeSaid: true,
        fullDetachment: false,
        hasLinkedConfession: true,
        existingRecords: [],
      }),
    ).toBe("partial");

    // Even without linked confession, lack of full detachment records as partial immediately
    expect(
      resolveIndulgenceStatus({
        date: "2026-05-10",
        eucharistReceived: true,
        prayerForPopeSaid: true,
        fullDetachment: false,
        hasLinkedConfession: false,
        existingRecords: [],
      }),
    ).toBe("partial");

    expect(
      resolveIndulgenceStatus({
        date: "2026-05-10",
        eucharistReceived: false,
        prayerForPopeSaid: true,
        fullDetachment: true,
        hasLinkedConfession: true,
        existingRecords: [],
      }),
    ).toBe("partial");

    expect(
      resolveIndulgenceStatus({
        date: "2026-05-10",
        eucharistReceived: true,
        prayerForPopeSaid: false,
        fullDetachment: true,
        hasLinkedConfession: true,
        existingRecords: [],
      }),
    ).toBe("partial");
  });

  it("upgrades pending indulgences within 20 days on Confession, respecting 1/day cap, partial fallback, and >20-day cutoff", () => {
    const confessionIso = "2026-05-25T15:00:00.000Z";

    const records: IndulgenceRecord[] = [
      // 1. Same day (2026-05-10), later work — should become partial because earlier work takes that day's plenary slot
      makeIndulgence({
        id: "same_day_second",
        date: "2026-05-10",
        createdAt: "2026-05-10T18:00:00.000Z",
        status: "pending_confession",
      }),
      // 2. Same day (2026-05-10), earliest work — claims plenary slot (15 days before confession)
      makeIndulgence({
        id: "same_day_first",
        date: "2026-05-10",
        createdAt: "2026-05-10T09:00:00.000Z",
        status: "pending_confession",
      }),
      // 3. Another day within 20 days (exactly 20 days before confession) -> plenary
      makeIndulgence({
        id: "boundary_20_days",
        date: "2026-05-05",
        createdAt: "2026-05-05T10:00:00.000Z",
        status: "pending_confession",
      }),
      // 4. Within 20 days but missing Eucharist -> partial fallback
      makeIndulgence({
        id: "missing_eucharist",
        date: "2026-05-12",
        createdAt: "2026-05-12T10:00:00.000Z",
        eucharistReceived: false,
        status: "pending_confession",
      }),
      // 5. Outside 20-day window (21 days before confession) -> untouched
      makeIndulgence({
        id: "outside_21_days",
        date: "2026-05-04",
        createdAt: "2026-05-04T10:00:00.000Z",
        status: "pending_confession",
      }),
    ];

    const upgraded = upgradePendingIndulgencesOnConfession(records, confessionIso);
    const byId = new Map(upgraded.map((r) => [r.id, r]));

    expect(byId.get("same_day_first")?.status).toBe("plenary");
    expect(byId.get("same_day_first")?.confessionDateLinked).toBe(confessionIso);

    expect(byId.get("same_day_second")?.status).toBe("partial");
    expect(byId.get("same_day_second")?.confessionDateLinked).toBe(confessionIso);

    expect(byId.get("boundary_20_days")?.status).toBe("plenary");
    expect(byId.get("boundary_20_days")?.confessionDateLinked).toBe(confessionIso);

    expect(byId.get("missing_eucharist")?.status).toBe("partial");
    expect(byId.get("missing_eucharist")?.confessionDateLinked).toBe(confessionIso);

    expect(byId.get("outside_21_days")?.status).toBe("pending_confession");
    expect(byId.get("outside_21_days")?.confessionDateLinked).toBeNull();

    // Window summary after confession includes upgraded plenaries & partials within window
    const windowAfter = computeIndulgenceWindow(
      confessionIso,
      upgraded,
      new Date("2026-05-26T12:00:00.000Z"),
    );
    expect(windowAfter.hasRecentConfession).toBe(true);
    expect(windowAfter.totalPlenaryInWindow).toBe(2);
    expect(windowAfter.totalPartialInWindow).toBe(2);
  });

  it("marks window expired after 20 days from last confession", () => {
    const confessionIso = "2026-05-01T12:00:00.000Z";
    const twentyOneDaysLater = new Date("2026-05-22T12:00:00.000Z");

    const record = makeIndulgence({
      id: "old_plenary",
      date: "2026-05-03",
      confessionDateLinked: confessionIso,
      status: "plenary",
    });

    const state = computeIndulgenceWindow(confessionIso, [record], twentyOneDaysLater);
    expect(state.hasRecentConfession).toBe(false);
    expect(state.daysRemaining).toBe(0);
    expect(state.windowEndDate).toBeNull();
    expect(state.totalPlenaryInWindow).toBe(0);
  });
});

describe("formatSinSentence", () => {
  it("formats countable sins with singular/plural count and respects showCounts flag", () => {
    expect(formatSinSentence(makeSin({ description: "lied to a friend", count: 1 }))).toBe(
      "I have lied to a friend 1 time.",
    );
    expect(formatSinSentence(makeSin({ description: "lied to a friend.", count: 4 }))).toBe(
      "I have lied to a friend 4 times.",
    );
    expect(formatSinSentence(makeSin({ description: "lied to a friend", count: 4 }), false)).toBe(
      "I have lied to a friend.",
    );
    expect(formatSinSentence(makeSin({ description: "I have lied to a friend", count: 2 }))).toBe(
      "I have lied to a friend 2 times.",
    );
  });

  it("formats state sins without ever appending '1 time'", () => {
    const stateSin = makeSin({
      description: "neglected daily prayer.",
      phraseStyle: "state",
      count: 1,
    });
    const sentence = formatSinSentence(stateSin, true);
    expect(sentence).toBe("I have neglected daily prayer.");
    expect(sentence).not.toContain("1 time");
  });

  it("formats custom sins verbatim without prepending 'I have '", () => {
    const customSin = makeSin({
      description: "Spoke impatiently at dinner and refused to apologize.",
      phraseStyle: "custom",
      count: 2,
    });
    expect(formatSinSentence(customSin, true)).toBe(
      "Spoke impatiently at dinner and refused to apologize.",
    );
  });

  it("prefers frequencyNote over numeric count for countable sins", () => {
    const sinWithNote = makeSin({
      description: "spread gossip",
      phraseStyle: "countable",
      count: 5,
      frequencyNote: "about once a week.",
    });
    expect(formatSinSentence(sinWithNote, true)).toBe(
      "I have spread gossip about once a week.",
    );
  });

  it("returns empty string for blank descriptions", () => {
    expect(formatSinSentence(makeSin({ description: "   " }))).toBe("");
  });
});

describe("mergeSinEntry", () => {
  it("increments countable sin counts on matching questionId + severity in increment mode", () => {
    const initial = [
      makeSin({
        id: "sin_a",
        questionId: "8-1",
        description: "lied deliberately",
        severity: "venial",
        count: 2,
        spokenInBooth: true,
      }),
    ];

    const incoming = makeSin({
      id: "sin_new",
      questionId: "8-1",
      description: "lied deliberately",
      severity: "venial",
      count: 3,
      timestamp: "2026-05-02T12:00:00.000Z",
    });

    const merged = mergeSinEntry(initial, incoming, "increment");
    expect(merged).toHaveLength(1);
    expect(merged[0].id).toBe("sin_a");
    expect(merged[0].count).toBe(5);
    expect(merged[0].spokenInBooth).toBe(false);
  });

  it("keeps different severities separate in increment mode", () => {
    const initial = [
      makeSin({ id: "sin_v", questionId: "8-1", severity: "venial", count: 1 }),
    ];
    const incoming = makeSin({ id: "sin_m", questionId: "8-1", severity: "mortal", count: 1 });

    const merged = mergeSinEntry(initial, incoming, "increment");
    expect(merged).toHaveLength(2);
    expect(merged[0].severity).toBe("mortal");
    expect(merged[1].severity).toBe("venial");
  });

  it("does not increment counts for state or null-count sins in increment mode", () => {
    const initial = [
      makeSin({
        id: "sin_state",
        questionId: "1-10",
        phraseStyle: "state",
        count: null,
      }),
    ];
    const incoming = makeSin({
      id: "sin_state_2",
      questionId: "1-10",
      phraseStyle: "state",
      count: null,
    });

    const merged = mergeSinEntry(initial, incoming, "increment");
    expect(merged).toHaveLength(1);
    expect(merged[0].count).toBeNull();
  });

  it("idempotently replaces matching questionId in replace mode without duplicating or double-counting", () => {
    const initial = [
      makeSin({
        id: "sin_orig",
        questionId: "8-1",
        description: "lied deliberately",
        severity: "mortal",
        count: 2,
        spokenInBooth: true,
      }),
    ];

    const replacement = makeSin({
      id: "sin_batch_1",
      questionId: "8-1",
      description: "lied deliberately",
      severity: "venial",
      count: 3,
    });

    const once = mergeSinEntry(initial, replacement, "replace");
    const twice = mergeSinEntry(once, replacement, "replace");

    expect(once).toHaveLength(1);
    expect(twice).toHaveLength(1);
    expect(twice[0].id).toBe("sin_orig");
    expect(twice[0].severity).toBe("venial");
    expect(twice[0].count).toBe(3);
    expect(twice[0].spokenInBooth).toBe(false);
  });
});

describe("formatJournalAsMarkdown", () => {
  it("formats an empty journal gracefully with Markdown (never raw JSON)", () => {
    const md = formatJournalAsMarkdown([]);
    expect(md).toContain("# Confessitron Spiritual Journal");
    expect(md).toContain("_No journal entries recorded._");
    expect(md).not.toContain("{");
    expect(md).not.toContain("}");
  });

  it("formats structured entries into clean human-readable Markdown with zero raw JSON", () => {
    const entries: JournalEntry[] = [
      {
        id: "j_old",
        date: "2026-05-01T20:00:00.000Z",
        mode: "examen",
        title: "Quiet Friday Evening",
        mood: "consolation",
        sections: {
          renewal: "Begin tomorrow with ten minutes of silent prayer.",
          gratitude: "Thankful for a peaceful walk with family.",
          review: "Impatient in the morning rush, recovered after lunch.",
        },
      },
      {
        id: "j_new",
        date: "2026-05-10T18:30:00.000Z",
        mode: "spiritual_direction",
        mood: "neutral",
        followsDirectionSession: true,
        sections: {
          takeaways: "Keep a simple rhythm of night prayer.",
        },
        directorGuidance: "Do not dwell in scrupulosity; trust God's mercy.",
      },
    ];

    const md = formatJournalAsMarkdown(entries);

    // Header & separator
    expect(md).toContain("# Confessitron Spiritual Journal");
    expect(md).toContain("---");

    // Newest entry appears first
    const newIdx = md.indexOf("## Spiritual Direction");
    const oldIdx = md.indexOf("## Quiet Friday Evening");
    expect(newIdx).toBeGreaterThan(-1);
    expect(oldIdx).toBeGreaterThan(newIdx);

    // Ordered section headings (Gratitude before Review before Renewal)
    expect(md.indexOf("### Gratitude")).toBeLessThan(md.indexOf("### Review of the Day"));
    expect(md.indexOf("### Review of the Day")).toBeLessThan(
      md.indexOf("### Renewal & Resolution"),
    );

    // Metadata & Director's Guidance rendered cleanly
    expect(md).toContain("**Movement:** Consolation");
    expect(md).toContain("**Context:** Follows Spiritual Direction");
    expect(md).toContain("### Director's Guidance");
    expect(md).toContain("Do not dwell in scrupulosity; trust God's mercy.");

    // Strictly no raw JSON serialization artifacts
    expect(md).not.toMatch(/\{"|"\}/);
    expect(md).not.toContain('"sections"');
    expect(md).not.toContain('"gratitude"');
    expect(md).not.toContain('"directorGuidance"');
  });

  it("does not duplicate directorGuidance when already identical to sections.guidance", () => {
    const entry: JournalEntry = {
      id: "j_dup",
      date: "2026-05-12T10:00:00.000Z",
      mode: "spiritual_direction",
      sections: {
        guidance: "Read the Gospel of Luke slowly this week.",
      },
      directorGuidance: "Read the Gospel of Luke slowly this week.",
    };

    const md = formatJournalAsMarkdown([entry]);
    const occurrences = md.match(/### Director's Guidance/g) ?? [];
    expect(occurrences).toHaveLength(1);
  });

  it("formats ALL 8 Catholic JournalModes cleanly without raw JSON artifacts", () => {
    const modes: Array<{ mode: JournalMode; sections: Record<string, string>; expectedLabel: string }> = [
      { mode: "examen", sections: { gratitude: "Morning peace." }, expectedLabel: "Daily Ignatian Examen" },
      { mode: "ignatian_discernment", sections: { movements: "Quiet consolation." }, expectedLabel: "Ignatian Discernment" },
      { mode: "spiritual_direction", sections: { takeaways: "Keep simple rule." }, expectedLabel: "Spiritual Direction" },
      { mode: "lectio_divina", sections: { passage: "Luke 15:11-32", lectio: "He ran to meet him." }, expectedLabel: "Lectio Divina" },
      { mode: "mental_prayer", sections: { presence: "Remaining in silent friendship." }, expectedLabel: "Carmelite Mental Prayer" },
      { mode: "particular_examen", sections: { virtue: "Humility", evening_review: "Paused before reacting." }, expectedLabel: "Particular Examen" },
      { mode: "salesian_bouquet", sections: { bouquet: "Live, Jesus!" }, expectedLabel: "Salesian Spiritual Bouquet" },
      { mode: "nepsis_watchfulness", sections: { watchfulness: "Guarded thoughts with Jesus Prayer." }, expectedLabel: "Evening Watchfulness (Nepsis)" },
    ];

    const entries: JournalEntry[] = modes.map((item, idx) => ({
      id: `j_mode_${idx}`,
      date: `2026-05-${String(10 + idx).padStart(2, "0")}T19:00:00.000Z`,
      mode: item.mode,
      sections: item.sections,
    }));

    const md = formatJournalAsMarkdown(entries);
    for (const item of modes) {
      expect(md).toContain(item.expectedLabel);
    }
    expect(md).not.toMatch(/\{"|"\}/);
    expect(md).not.toContain('"sections"');
  });
});

describe("computeNextParishConfessionSlot", () => {
  it("returns null for empty schedules and selects the soonest upcoming slot across same-day and week wrap", () => {
    expect(computeNextParishConfessionSlot([], new Date(2026, 4, 16, 10, 0, 0))).toBeNull();

    // Saturday May 16, 2026 at 10:00 AM (dayOfWeek = 6)
    const satMorning = new Date(2026, 4, 16, 10, 0, 0);
    const slots: ParishConfessionSlot[] = [
      {
        id: "sat_afternoon",
        parishName: "St. Mary Cathedral",
        dayOfWeek: 6,
        startHour: 15,
        startMinute: 30,
        endHour: 16,
        endMinute: 30,
        reminderEnabled: true,
      },
      {
        id: "wed_evening",
        parishName: "Holy Cross",
        dayOfWeek: 3,
        startHour: 18,
        startMinute: 0,
        endHour: 19,
        endMinute: 0,
        reminderEnabled: true,
      },
    ];

    const sameDayNext = computeNextParishConfessionSlot(slots, satMorning);
    expect(sameDayNext?.slot.id).toBe("sat_afternoon");
    expect(sameDayNext?.nextDate.getDate()).toBe(16);
    expect(sameDayNext?.summaryLabel).toContain("St. Mary Cathedral");
    expect(sameDayNext?.summaryLabel).toContain("Sat 3:30 PM");

    // Same Saturday at 4:00 PM -> Sat 3:30 PM has passed, so Wed 6:00 PM is next
    const satLate = new Date(2026, 4, 16, 16, 0, 0);
    const wedNext = computeNextParishConfessionSlot(slots, satLate);
    expect(wedNext?.slot.id).toBe("wed_evening");
    expect(wedNext?.nextDate.getDate()).toBe(20);

    // Single slot already passed today -> wraps cleanly by +7 days
    const wrapped = computeNextParishConfessionSlot([slots[0]], satLate);
    expect(wrapped?.nextDate.getDate()).toBe(23);
  });
});
