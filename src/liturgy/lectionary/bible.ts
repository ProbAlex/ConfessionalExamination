import type { ScripturePassage, ScriptureVerse } from "@/liturgy/types";

type ScriptureChapterMap = Record<string, string>;
type ScriptureBookMap = Record<string, ScriptureChapterMap>;
type ScriptureDatabase = Record<string, ScriptureBookMap>;

const TRANSLATION_LABEL =
  "World English Bible — Catholic Edition (Public Domain)";

/**
 * Maps canonical Catholic book names and common abbreviations (lowercased, punctuation stripped)
 * to the exact 3-letter USFM book codes stored in src/data/webceScripture.json.
 */
const BOOK_NAME_TO_CODE: Record<string, string> = {
  // Pentateuch
  genesis: "GEN",
  gen: "GEN",
  gn: "GEN",
  exodus: "EXO",
  exod: "EXO",
  exo: "EXO",
  ex: "EXO",
  leviticus: "LEV",
  lev: "LEV",
  lv: "LEV",
  numbers: "NUM",
  num: "NUM",
  nm: "NUM",
  nb: "NUM",
  deuteronomy: "DEU",
  deut: "DEU",
  deu: "DEU",
  dt: "DEU",

  // Historical Books
  joshua: "JOS",
  josh: "JOS",
  jos: "JOS",
  "1 samuel": "1SA",
  "1samuel": "1SA",
  "1 sam": "1SA",
  "1sam": "1SA",
  "1 sa": "1SA",
  "1sa": "1SA",
  "2 samuel": "2SA",
  "2samuel": "2SA",
  "2 sam": "2SA",
  "2sam": "2SA",
  "2 sa": "2SA",
  "2sa": "2SA",
  "1 kings": "1KI",
  "1kings": "1KI",
  "1 kgs": "1KI",
  "1kgs": "1KI",
  "1 ki": "1KI",
  "1ki": "1KI",
  "2 kings": "2KI",
  "2kings": "2KI",
  "2 kgs": "2KI",
  "2kgs": "2KI",
  "2 ki": "2KI",
  "2ki": "2KI",
  "2 chronicles": "2CH",
  "2chronicles": "2CH",
  "2 chron": "2CH",
  "2 chr": "2CH",
  "2chr": "2CH",
  "2 ch": "2CH",
  "2ch": "2CH",
  nehemiah: "NEH",
  neh: "NEH",
  tobit: "TOB",
  tob: "TOB",
  tb: "TOB",
  "1 maccabees": "1MA",
  "1maccabees": "1MA",
  "1 macc": "1MA",
  "1macc": "1MA",
  "1 mac": "1MA",
  "1ma": "1MA",
  "2 maccabees": "2MA",
  "2maccabees": "2MA",
  "2 macc": "2MA",
  "2macc": "2MA",
  "2 mac": "2MA",
  "2ma": "2MA",

  // Wisdom Books
  job: "JOB",
  jb: "JOB",
  psalm: "PSA",
  psalms: "PSA",
  psa: "PSA",
  ps: "PSA",
  proverbs: "PRO",
  prov: "PRO",
  pro: "PRO",
  prv: "PRO",
  ecclesiastes: "ECC",
  eccl: "ECC",
  ecc: "ECC",
  qoh: "ECC",
  qoheleth: "ECC",
  "song of songs": "SOL",
  "song of solomon": "SOL",
  song: "SOL",
  sg: "SOL",
  sol: "SOL",
  canticle: "SOL",
  wisdom: "WIS",
  wis: "WIS",
  ws: "WIS",
  sirach: "SIR",
  sir: "SIR",
  ecclesiasticus: "SIR",

  // Prophets
  isaiah: "ISA",
  isa: "ISA",
  is: "ISA",
  jeremiah: "JER",
  jer: "JER",
  lamentations: "LAM",
  lam: "LAM",
  baruch: "BAR",
  bar: "BAR",
  ezekiel: "EZE",
  ezek: "EZE",
  eze: "EZE",
  ez: "EZE",
  daniel: "DNG",
  dan: "DNG",
  dn: "DNG",
  dng: "DNG",
  hosea: "HOS",
  hos: "HOS",
  joel: "JOE",
  jl: "JOE",
  joe: "JOE",
  amos: "AMO",
  amo: "AMO",
  am: "AMO",
  jonah: "JON",
  jon: "JON",
  micah: "MIC",
  mic: "MIC",
  mi: "MIC",
  habakkuk: "HAB",
  hab: "HAB",
  hb: "HAB",
  zephaniah: "ZEP",
  zeph: "ZEP",
  zep: "ZEP",
  zechariah: "ZEC",
  zech: "ZEC",
  zec: "ZEC",
  malachi: "MAL",
  mal: "MAL",

  // Gospels & Acts
  matthew: "MAT",
  matt: "MAT",
  mat: "MAT",
  mt: "MAT",
  mark: "MAR",
  mar: "MAR",
  mk: "MAR",
  luke: "LUK",
  luk: "LUK",
  lk: "LUK",
  john: "JOH",
  joh: "JOH",
  jn: "JOH",
  acts: "ACT",
  act: "ACT",
  "acts of the apostles": "ACT",

  // Epistles & Revelation
  romans: "ROM",
  rom: "ROM",
  rm: "ROM",
  "1 corinthians": "1CO",
  "1corinthians": "1CO",
  "1 cor": "1CO",
  "1cor": "1CO",
  "1 co": "1CO",
  "1co": "1CO",
  "2 corinthians": "2CO",
  "2corinthians": "2CO",
  "2 cor": "2CO",
  "2cor": "2CO",
  "2 co": "2CO",
  "2co": "2CO",
  galatians: "GAL",
  gal: "GAL",
  ephesians: "EPH",
  eph: "EPH",
  philippians: "PHI",
  phil: "PHI",
  phi: "PHI",
  colossians: "COL",
  col: "COL",
  "1 thessalonians": "1TH",
  "1thessalonians": "1TH",
  "1 thess": "1TH",
  "1thess": "1TH",
  "1 th": "1TH",
  "1th": "1TH",
  "2 thessalonians": "2TH",
  "2thessalonians": "2TH",
  "2 thess": "2TH",
  "2thess": "2TH",
  "2 th": "2TH",
  "2th": "2TH",
  "1 timothy": "1TI",
  "1timothy": "1TI",
  "1 tim": "1TI",
  "1tim": "1TI",
  "1 ti": "1TI",
  "1ti": "1TI",
  "2 timothy": "2TI",
  "2timothy": "2TI",
  "2 tim": "2TI",
  "2tim": "2TI",
  "2 ti": "2TI",
  "2ti": "2TI",
  titus: "TIT",
  tit: "TIT",
  philemon: "PHM",
  phlm: "PHM",
  phm: "PHM",
  hebrews: "HEB",
  heb: "HEB",
  james: "JAM",
  jas: "JAM",
  jam: "JAM",
  jm: "JAM",
  "1 peter": "1PE",
  "1peter": "1PE",
  "1 pet": "1PE",
  "1pet": "1PE",
  "1 pt": "1PE",
  "1pe": "1PE",
  "2 peter": "2PE",
  "2peter": "2PE",
  "2 pet": "2PE",
  "2pet": "2PE",
  "2 pt": "2PE",
  "2pe": "2PE",
  "1 john": "1JO",
  "1john": "1JO",
  "1 jn": "1JO",
  "1jn": "1JO",
  "1 jo": "1JO",
  "1jo": "1JO",
  "2 john": "2JO",
  "2john": "2JO",
  "2 jn": "2JO",
  "2jn": "2JO",
  "2 jo": "2JO",
  "2jo": "2JO",
  "3 john": "3JO",
  "3john": "3JO",
  "3 jn": "3JO",
  "3jn": "3JO",
  "3 jo": "3JO",
  "3jo": "3JO",
  jude: "JUD",
  jud: "JUD",
  revelation: "REV",
  revelations: "REV",
  rev: "REV",
  apocalypse: "REV",
};

let cachedDb: ScriptureDatabase | null = null;

function getScriptureDb(): ScriptureDatabase {
  if (!cachedDb) {
    // Lazy-loaded on first scripture access to keep cold app startup instantaneous.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cachedDb = require("@/data/webceScripture.json") as ScriptureDatabase;
  }
  return cachedDb;
}

function normalizeBookKey(rawBook: string): string | null {
  const cleaned = rawBook
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim();
  return BOOK_NAME_TO_CODE[cleaned] ?? null;
}

function parseVerseNumber(token: string): number | null {
  const match = /^(\d+)/.exec(token.trim());
  return match ? Number(match[1]) : null;
}

function appendChapterRange(
  bookData: ScriptureBookMap,
  startCh: number,
  startV: number,
  endCh: number,
  endV: number,
  out: ScriptureVerse[],
): boolean {
  let complete = true;
  for (let ch = startCh; ch <= endCh; ch++) {
    const chData = bookData[String(ch)];
    if (!chData) {
      complete = false;
      continue;
    }
    const verseNums = Object.keys(chData)
      .map(Number)
      .filter((n) => !Number.isNaN(n))
      .sort((a, b) => a - b);
    if (verseNums.length === 0) {
      complete = false;
      continue;
    }
    const maxV = verseNums[verseNums.length - 1];
    const fromV = ch === startCh ? startV : 1;
    const toV = ch === endCh ? endV : maxV;

    let addedInCh = 0;
    for (let v = fromV; v <= toV; v++) {
      const text = chData[String(v)];
      if (text) {
        out.push({ chapter: ch, verse: v, text });
        addedInCh++;
      } else if (v <= maxV) {
        complete = false;
      }
    }
    if (addedInCh === 0) {
      complete = false;
    }
  }
  return complete;
}

/**
 * Resolves a flexible Catholic Scripture citation string (e.g., "Luke 15:11-32",
 * "Psalm 51:3-4, 12-14, 17", "Isaiah 52:13-53:12", "Wisdom 1:13-15; 2:23-24")
 * against the bundled offline Public Domain WEB-CE Scripture database.
 */
export function getScripturePassage(citation: string): ScripturePassage {
  const trimmed = citation.trim();
  const normalized = trimmed.replace(/[–—]/g, "-");

  // Match leading book name (supports "1 Cor", "2 Macc", "Song of Songs", "Philemon", etc.)
  const headMatch = /^((?:[1-3]\s*)?[A-Za-z]+(?:\s+(?:of\s+)?[A-Za-z]+)*)\.?\s+(\d.*)$/.exec(
    normalized,
  );
  if (!headMatch) {
    return {
      citation: trimmed,
      translation: "WEB-CE",
      translationLabel: TRANSLATION_LABEL,
      verses: [],
      fullText: "",
      isComplete: false,
    };
  }

  const bookCode = normalizeBookKey(headMatch[1]);
  const refBody = headMatch[2].trim();
  if (!bookCode) {
    return {
      citation: trimmed,
      translation: "WEB-CE",
      translationLabel: TRANSLATION_LABEL,
      verses: [],
      fullText: "",
      isComplete: false,
    };
  }

  const db = getScriptureDb();
  const bookData = db[bookCode];
  if (!bookData) {
    return {
      citation: trimmed,
      translation: "WEB-CE",
      translationLabel: TRANSLATION_LABEL,
      verses: [],
      fullText: "",
      isComplete: false,
    };
  }

  // WEB-CE follows the Majority/Byzantine placement of the Romans doxology (16:25-27 at 14:24-26).
  if (bookCode === "ROM" && /^16:25-27$/i.test(refBody)) {
    const doxVerses: ScriptureVerse[] = [];
    const ok = appendChapterRange(bookData, 14, 24, 14, 26, doxVerses);
    const remapped = doxVerses.map((v, idx) => ({
      chapter: 16,
      verse: 25 + idx,
      text: v.text,
    }));
    return {
      citation: trimmed,
      translation: "WEB-CE",
      translationLabel: TRANSLATION_LABEL,
      verses: remapped,
      fullText: remapped.map((v) => `${v.verse} ${v.text}`).join(" "),
      isComplete: ok && remapped.length === 3,
    };
  }

  const verses: ScriptureVerse[] = [];
  let isComplete = true;
  let currentChapter: number | null = null;

  // Handle single-chapter books where citation may omit chapter (e.g. "Philemon 9-10, 12-17", "Jude 17-25")
  const isSingleChapterBook =
    bookCode === "PHM" ||
    bookCode === "2JO" ||
    bookCode === "3JO" ||
    bookCode === "JUD";

  const semiParts = refBody
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const semiPart of semiParts) {
    const commaParts = semiPart
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    for (const part of commaParts) {
      // Cross-chapter range: "52:13-53:12"
      const crossCh = /^(\d+):(\d+[a-z]?)-(\d+):(\d+[a-z]?)$/i.exec(part);
      if (crossCh) {
        const sCh = Number(crossCh[1]);
        const sV = parseVerseNumber(crossCh[2]) ?? 1;
        const eCh = Number(crossCh[3]);
        const eV = parseVerseNumber(crossCh[4]) ?? sV;
        currentChapter = eCh;
        const ok = appendChapterRange(bookData, sCh, sV, eCh, eV, verses);
        if (!ok) isComplete = false;
        continue;
      }

      // Comma-separated continuation cross-chapter range: "12-2:4" when currentChapter is set
      const contCrossCh = /^(\d+[a-z]?)-(\d+):(\d+[a-z]?)$/i.exec(part);
      if (contCrossCh && currentChapter !== null) {
        const sV = parseVerseNumber(contCrossCh[1]) ?? 1;
        const eCh = Number(contCrossCh[2]);
        const eV = parseVerseNumber(contCrossCh[3]) ?? sV;
        const ok = appendChapterRange(
          bookData,
          currentChapter,
          sV,
          eCh,
          eV,
          verses,
        );
        currentChapter = eCh;
        if (!ok) isComplete = false;
        continue;
      }

      // Chapter + verse range: "15:11-32" or "15:11"
      const chVerse = /^(\d+):(\d+[a-z]?)(?:-(\d+[a-z]?))?$/i.exec(part);
      if (chVerse) {
        const ch = Number(chVerse[1]);
        const sV = parseVerseNumber(chVerse[2]) ?? 1;
        const eV = chVerse[3] ? (parseVerseNumber(chVerse[3]) ?? sV) : sV;
        currentChapter = ch;
        const ok = appendChapterRange(bookData, ch, sV, ch, eV, verses);
        if (!ok) isComplete = false;
        continue;
      }

      // Verse-only continuation in current chapter (or single-chapter book): "12-14" or "17"
      const verseOnly = /^(\d+[a-z]?)(?:-(\d+[a-z]?))?$/i.exec(part);
      if (verseOnly) {
        const n1 = parseVerseNumber(verseOnly[1]);
        const n2 = verseOnly[2] ? parseVerseNumber(verseOnly[2]) : null;
        if (n1 !== null) {
          if (currentChapter !== null) {
            const ok = appendChapterRange(
              bookData,
              currentChapter,
              n1,
              currentChapter,
              n2 ?? n1,
              verses,
            );
            if (!ok) isComplete = false;
            continue;
          }
          if (isSingleChapterBook) {
            currentChapter = 1;
            const ok = appendChapterRange(
              bookData,
              1,
              n1,
              1,
              n2 ?? n1,
              verses,
            );
            if (!ok) isComplete = false;
            continue;
          }
          // Whole chapter citation like "Psalm 23"
          const chData = bookData[String(n1)];
          if (chData) {
            const allVerses = Object.keys(chData)
              .map(Number)
              .filter((v) => !Number.isNaN(v))
              .sort((a, b) => a - b);
            const maxV = allVerses[allVerses.length - 1] ?? 1;
            currentChapter = n1;
            const ok = appendChapterRange(bookData, n1, 1, n1, maxV, verses);
            if (!ok) isComplete = false;
            continue;
          }
        }
      }

      isComplete = false;
    }
  }

  // Deduplicate identical (chapter, verse) entries while preserving citation order
  const seen = new Set<string>();
  const deduped: ScriptureVerse[] = [];
  for (const v of verses) {
    const k = `${v.chapter}:${v.verse}`;
    if (!seen.has(k)) {
      seen.add(k);
      deduped.push(v);
    }
  }

  const fullText = deduped.map((v) => `${v.verse} ${v.text}`).join(" ");

  return {
    citation: trimmed,
    translation: "WEB-CE",
    translationLabel: TRANSLATION_LABEL,
    verses: deduped,
    fullText,
    isComplete: isComplete && deduped.length > 0,
  };
}

/**
 * Checks whether a citation resolves completely against the bundled offline WEB-CE dataset.
 */
export function hasScriptureCitation(citation: string): boolean {
  const passage = getScripturePassage(citation);
  return passage.verses.length > 0 && passage.isComplete;
}
