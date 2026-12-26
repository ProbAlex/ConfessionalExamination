# HANDOFF — Confessitron v3.0: Catholic Rites, Liturgical Calendar, Mass Follow-Along & Spiritual Aids

> **Purpose of this document:** Everything a new AI agent (with zero prior chat context) needs to implement, test, and ship the next major release of **Confessitron** on top of the completed v2.0 codebase.
> **How to use:** Point the executing agent to this file (`HANDOFF.md` in the repo root) and authorize it to complete the scope below, land on `main`, and deliver a new build to **Apple TestFlight**.

---

## 0. Execution Brief (What "Complete the Task" Means)

1. Work on a feature branch (`feat/liturgy-rites-and-devotions`) branched off `main`.
2. Implement **Pillar 1 (Catholic Rites & Spiritual Charisms)**, **Pillar 2 (Liturgical Calendar & Mass/Divine Liturgy Follow-Along)**, and **Pillar 3 (Spiritual Aid Features — Tier 1 required, Tier 2 strongly recommended)** under the **non-negotiable Copyright / IP rules in Pillar 4**.
3. Keep **every quality gate green** (`tsc --noEmit` 0 errors, `npm test` 100% passing including new tests, `expo doctor` 20/20), pass a store-compliance re-audit with the installed skills, update `docs/` + `STORE_SUBMISSION.md` + `README.md` as needed, and merge cleanly to **`main`**.
4. Push `main` to GitHub, run an **EAS iOS production build**, submit the verified build ID to **Apple TestFlight** via `eas submit`, and report verified state accurately (including any caveats).

> **Important Subagent / Model Note:** The environment's default subagent model is Gemini 4 Neon, which recently hit its monthly third-party quota (`You've reached your monthly Google AI Ultra allowance`). If `subagent` returns quota errors, do NOT retry in a loop — execute the work directly in the main session.

---

## 1. Verified Current State of the Repository (v2.0 Baseline)

### Repo & Build Identity
- **Local path:** `/home/alex/VScodeProjects/ConfessionalExamination`
- **Git remote:** `https://github.com/ProbAlex/ConfessionalExamination.git` (currently `main` at `ba70314`, clean working tree).
- **App Identity:**
  - Display Name: **`Confessitron`**
  - Expo `slug`: `confessitron` · `scheme`: `confessitron` · `owner`: `probalex`
  - Bundle ID & Android Package: **`com.dialalex.confessitron`**
  - EAS `projectId`: **`bf7dad79-bd2a-4fc1-99b4-0be91d296b42`** (`@probalex/confessitron`)
  - Apple App Store Connect App ID (`ascAppId`): **`6852383123`**
  - Apple Team ID: **`9DX67552SM`** (`INDIVIDUAL`)
  - Version: `2.0.0` (remote version source in `eas.json` with `autoIncrement: true`; `appVersionSource: "remote"`, `runtimeVersion` policy `appVersion`, `expo-updates` configured with `channel: "production"`).

### Credentials (Already Provisioned on This Machine)
- Stored securely outside the git repo at **`~/.config/eas/confessitron.env`** (`chmod 600`, directory `chmod 700`) and **`~/.config/eas/AuthKey_AHLPC76P82.p8`**.
- Before any EAS command, load them via `set -a; source ~/.config/eas/confessitron.env; set +a`.
- Env vars inside that file: `EXPO_TOKEN`, `EXPO_ASC_API_KEY_PATH`, `EXPO_ASC_KEY_ID`, `EXPO_ASC_ISSUER_ID`, `EXPO_APPLE_TEAM_ID`, `EXPO_APPLE_TEAM_TYPE`, `ASC_APP_ID`.
- **EAS iOS Signing is already bound:** App Store provisioning profile `235VH4HWT3` (`Confessitron AppStore`, ACTIVE, linked to distribution cert `KZLM26ZA86` whose `.p12` private key EAS holds) is configured on `@probalex/confessitron` (`IosAppBuildCredentials` `APP_STORE`).
- **Never** copy or commit `.p8`, `.p12`, `.mobileprovision`, `.env`, or tokens into the repo. `.easignore` already excludes secrets, `dist/`, `docs/`, `STORE_SUBMISSION.md`, and `src/__tests__/`.

### Tech Stack
- **Expo SDK 58** (`expo ^58.1.5`), **React Native 0.88.2**, **React 19.3.0**, **TypeScript ~6.0.3** (`moduleResolution: "Bundler"`, `@/*` alias to `src/*` via both `tsconfig.json` `paths` and `babel-plugin-module-resolver`).
- **Navigation:** React Navigation 7 (`@react-navigation/native`, `native-stack`, `bottom-tabs`) — **not** `expo-router`. Fully strictly typed via `src/navigation/types.ts` (zero `useNavigation<any>()` or `as never` allowed).
- **Dates:** `date-fns` v4 is installed (prefer `date-fns` over `moment` — see Pillar 2!).
- **Fonts & Icons:** `@expo-google-fonts/newsreader` (serif editorial typography via `expo-font`) + `lucide-react-native` icons (zero raw emojis in UI).
- **Existing native capabilities:** `expo-local-authentication` (App Lock + Parent PIN recovery), `expo-secure-store`, `expo-screen-capture` (app-switcher/screenshot protection), `expo-blur`, `expo-haptics`, `expo-brightness` & `expo-keep-awake` (currently used in Booth Mode — extract into `useSanctuaryMode`!), `expo-notifications` (`enableRemoteNotifications: false` — local only), `expo-file-system` + `expo-sharing` (Markdown export via `File` / `Paths.cache`).
- **Skills already installed globally (`~/.agents/skills/`):** Load via the `skill` tool as needed:
  - Store & Compliance: `apple-appstore-reviewer`, `app-store-review`, `play-policy-insights`, `eas-app-stores`, `eas-update`
  - Expo / UI / Craft: `expo-native-ui`, `expo-design-system`, `ios-hig-design`, `vercel-react-native-skills`, `react-native-best-practices`, `animate-expo`, `emil-design-eng`, `impeccable`
  - Quality & Security: `react-native-testing` (RNTL v14 — `await render(...)`), `accessibility-compliance`, `swift-security`

### Codebase Map (`src/`)
- `src/types/index.ts` — Core domain types (`SettingsState`, `SinEntry`, `AssignedPenance`, `ConfessionRecord`, `IndulgenceRecord`, `ExamenQuestion`, `ExamenCategory`, `JournalEntry`, `TraditionId`, `VocationPackId`, etc.).
- `src/theme/` — `tokens.ts` (WCAG 2.2 AA Light Parchment, Dark Sanctuary, and `#000000` OLED Booth palettes, `spacing`, `radii`, `layout.maxContentWidth: 680`, `buildTypography` with Newsreader serif families), `ThemeContext.tsx` (`ThemeProvider` supports `themeMode: "oled"` & `forceOled`!).
- `src/traditions/` — `types.ts` (`TraditionProfile`, `TraditionFeatureFlags`, `TraditionTerminology`, `SinClassificationOption`, `RiteVariant`, `RiteStep`, `PrayerEntry`), `profiles.ts` (`TRADITION_PROFILES` for `"catholic" | "orthodox" | "anglican" | "lutheran"`, `DAILY_INDULGENCE_WORKS`, `DAILY_EXAMEN_PROMPTS`), `rites.ts` (`getRitesForTradition`, `getRiteById`, `RiteStep` flags `showSinList` & `showActOfContrition` and `{{ELAPSED_PHRASE}}` placeholder), `prayers.ts` (`getPrayersForTradition`, `getActOfContritionVariants`), `index.ts`.
- `src/data/examenCatalog.ts` — Topic-based Decalogue (`DecalogueTopic` mapped to `augustinian` or `septuagint_philonic` numbering dynamically), all 5 Precepts, 7 Capital Sins, Beatitudes & Works of Mercy, Children/First Confession pack, Vocation packs, Tradition-specific packs (Orthodox 8 Passions, Anglican Baptismal Covenant, Lutheran Table of Duties). Pure functions: `buildExamenCategories(profile, preset, enabledVocations, kidMode)`, `getAllQuestionsForTradition(profile, kidMode)`.
- `src/services/`
  - `storage.ts` — `@confessitron/*` AsyncStorage keys in `storageKeys`, `clearAllStorage()` (wipes all keys + legacy keys + SecureStore), valid SecureStore regex `/^[A-Za-z0-9._-]+$/`, legacy migration. **Any new AsyncStorage key MUST be added to `storageKeys` and `clearAllStorage()` so Data Wipe stays complete!**
  - `security.ts` — Biometric capability/authentication (`authenticateUser` with device passcode fallback), salted SHA-256 Kid-Mode PIN, screenshot/app-switcher protection.
  - `notifications.ts` — Opt-in permission (`requestNotificationPermissionsOnOptIn()` — never called on cold launch), `getNotificationPermissionStatus()`, private Android channel `confessitron_reminders`, cross-platform `DAILY` / future-guarded `DATE` triggers, cancel-before-reschedule, `syncAllNotifications(...)`, `registerNotificationTapRouting(onRoute)`. All lock-screen copy goes through a central discreet-copy builder — **never** put sin descriptions, prayer intentions, or sensitive terms in notification text.
  - `domain.ts` — `defaultSettings`, `computeConfessionElapsed`, `computeIndulgenceWindow` / `resolveIndulgenceStatus` / `upgradePendingIndulgencesOnConfession` (*Enchiridion* Norms 18 & 20), `formatSinSentence`, `mergeSinEntry`, `formatJournalAsMarkdown`, `exportJournalFile`.
- `src/context/AppStoreContext.tsx` — Central reactive store (`useAppStore()`) holding `snapshot`, `settings`, `toast` + Undo callbacks, `triggerHaptic`, and all CRUD actions.
- `src/navigation/` — `types.ts` (`RootStackParamList`, `MainTabParamList`, `TodayStackParamList`, `ExamineStackParamList`, `ConfessStackParamList`, `JournalStackParamList`), `RootNavigator.tsx` (typed stacks, 4 tabs, global `UndoSnackbar`, root modals `BoothMode` & `Settings`), `navigationRef.ts` (`routeFromNotification`).
- `src/screens/`
  - `Onboarding/OnboardingScreen.tsx` (3-step skippable onboarding)
  - `Today/` (`TodayScreen.tsx`, `IndulgencesScreen.tsx`, `PatternsScreen.tsx`, `PrayersScreen.tsx`)
  - `Examine/` (`ExamineHubScreen.tsx` — has segmented control pattern + draft resume banner, `ExamineSessionScreen.tsx` — Checklist `SectionList` + Guided Cards views, `ExamineReviewScreen.tsx`)
  - `Confess/ConfessScreen.tsx`
  - `Booth/BoothModeScreen.tsx` (full-screen modal with OLED `ThemeProvider` wrapper, `expo-brightness` dim/restore, `expo-keep-awake`, 1-tap matte **Privacy Shield**, 4-step pager, tap-to-mark spoken sins, inline Act of Contrition variants, penance entry, and Undoable `recordConfession`)
  - `Journal/` (`JournalScreen.tsx`, `JournalEditorScreen.tsx`, `JournalDetailScreen.tsx`)
  - `Settings/SettingsScreen.tsx` (7 grouped sections, Parent PIN guard via `PinPromptModal` + `authenticateUser` recovery)
- `docs/` — Static GitHub Pages site served live from `main /docs` (`https://probalex.github.io/ConfessionalExamination/`). Keep it 200 OK.
- `src/__tests__/` — 4 Jest suites, **57 tests passing** (`domain.test.ts`, `theology.test.ts`, `privacyAndNotifications.test.ts`, `appStoreAndComponents.test.tsx`). `jest.setup.ts` mocks AsyncStorage, SecureStore, notifications, crypto, haptics, biometrics, etc.

### Current Test & Build Commands
```bash
npm run typecheck                          # tsc --noEmit (must be 0 errors)
npm test                                   # jest --watchAll=false (must be 100% pass)
npx --yes @expo/agent-cli@latest doctor    # 20/20 checks passed
```

---

## PILLAR 1 — Catholic Rites (*Sui Iuris* & Uses) + Spiritual Charisms

### Theological Principle (Canon 214 & *Sacrosanctum Concilium* §4)
The Catholic Church is not liturgically monolithic: it comprises **24 Churches *sui iuris*** (1 Latin Church under **CIC 1983** + 23 Eastern Catholic Churches under **CCEO 1990** grouped into 5 traditions) and multiple historic Western uses (*Ordinariates* under *Anglicanorum Coetibus*, 1962 Missal under *Summorum Pontificum* / *Traditionis Custodes*, etc.).
**Canonical & Liturgical Rite** (how you celebrate Mass/Liturgy, which calendar/fasting law applies, which confession ritual you use) must be cleanly separated from **Spiritual Tradition / Charism** (Ignatian, Benedictine, Carmelite, etc. — how you pray, journal, and examine daily), per **CIC Can. 214**.

### 1.1 Data Model (Add to `src/types/index.ts` and `src/traditions/types.ts`)

Preserve backward compatibility with v2 (`tradition: TraditionId` and `TraditionId = "catholic" | "orthodox" | "anglican" | "lutheran"` stay exported and mirrored):

```ts
export type CommunionId = "catholic" | "orthodox" | "anglican" | "lutheran";
export type TraditionId = CommunionId; // alias so existing v2 imports/tests keep compiling

export type LiturgicalRiteId =
  // Catholic — Latin Church (CIC 1983) — Phase A (build full support)
  | "roman_ordinary"       // Default: Roman Rite Ordinary Form (2002 Missal / 2023 Order of Penance)
  | "roman_1962"           // Roman Rite — 1962 Traditional Latin Mass & Rituale Romanum
  | "ordinariate_dw"       // Personal Ordinariates — Divine Worship (Anglican Patrimony in Catholic communion)
  // Catholic — Eastern Churches sui iuris (CCEO 1990) — Phase A (build full support)
  | "byzantine_catholic"   // UGCC, Ruthenian, Melkite, Romanian, Slovak, Italo-Albanian, etc.
  // Catholic Eastern Phase B (implement calendars + profiles if complete; otherwise registry type only — HIDE from UI until complete! Never ship stubs!)
  | "maronite"             // West Syriac — Maronite Qurbono (7-season calendar, Anaphora of the Twelve Apostles)
  | "syro_malabar"         // East Syriac — Holy Qurbana of Addai & Mari (9-season Hudra)
  // Orthodox (non-Catholic, refined from v2)
  | "orthodox_slavic"
  | "orthodox_greek"
  // Anglican & Lutheran (non-Catholic, refined from v2)
  | "anglican_bcp_1979"    // Keep ID for settings migration, but bundle PD 1928/1662 BCP liturgy text (see Pillar 4!)
  | "anglican_acna_2019"   // See Pillar 4 (ACNA 2019 non-psalter terms; bundle PD 1928/1662 text by default)
  | "lutheran_divine_service"; // Lutheran Divine Service (bundle PD 1917 Common Service Book / 1921 Small Catechism text!)

export type CanonicalCode = "cic_1983" | "cceo_1990" | "non_catholic";
export type HolyDaysRegion = "US" | "CA" | "UK" | "AU" | "IE" | "UNIVERSAL";
export type CalendarStyle = "gregorian" | "revised_julian" | "julian";
export type PaschalionStyle = "gregorian" | "julian";

export interface LiturgicalCalendarConfig {
  holyDaysRegion: HolyDaysRegion;
  calendarStyle: CalendarStyle;   // Fixed feast calendar (Byzantine: Gregorian/Revised Julian vs Julian!)
  paschalion: PaschalionStyle;     // Easter calculation independent of fixed calendar in some eparchies!
  showVoluntaryTraditionalFasts: boolean; // Ember/Vigil devotions clearly badged as voluntary vs CIC 1983 obligation
  showParallelLiturgicalText: boolean;    // Latin / Slavonic / Syriac alongside English
  easternParticularLaw?: "ruthenian_us" | "ukrainian" | "melkite" | "universal_cceo";
}

export type SpiritualityId =
  | "none"
  | "ignatian"
  | "benedictine"
  | "carmelite"
  | "dominican"
  | "franciscan"
  | "salesian"
  | "hesychast";

export type JournalMode =
  | "examen"
  | "ignatian_discernment"
  | "spiritual_direction"
  | "lectio_divina"
  | "mental_prayer"
  | "particular_examen"
  | "salesian_bouquet"
  | "nepsis_watchfulness";
```

Add to `SettingsState` (and `defaultSettings`):
- `communion: CommunionId` (kept mirrored with `tradition` in `updateSettings` so legacy fields never diverge)
- `riteId: LiturgicalRiteId` (default `"roman_ordinary"` for Catholics, etc.)
- `calendarConfig: LiturgicalCalendarConfig`
- `spiritualityId: SpiritualityId` (default `"none"` or `"ignatian"` for Roman Ordinary)
- `commandmentNumberingOverride?: CommandmentNumbering | null` (optional override e.g. Ordinariate users used to BCP Decalogue)

Extend `ExamenQuestion` with optional filter fields:
- `rites?: LiturgicalRiteId[]`, `excludeRites?: LiturgicalRiteId[]`, `spiritualities?: SpiritualityId[]`.
- Update `buildExamenCategories` / `matchesTradition` into a context-aware matcher:
  - Latin-only items (CIC Can. 919 1-hour Eucharistic fast `3-9`, Latin Precepts with Ash Wednesday) must set `excludeRites` or be replaced by Eastern Precepts for `byzantine_catholic` (citing **CCEO Can. 880–883**!).
  - `ORTHODOX_EIGHT_PASSIONS_CATEGORY` should be shared with `byzantine_catholic` (Byzantine Catholics follow the 8-passions / *Philokalia* tradition!).
  - **Kid Mode invariants MUST remain 100% intact for every `riteId` and `spiritualityId`** (add tests iterating all combinations!).

### 1.2 Composable Profiles & Migration
In `src/traditions/` add `ritesCatalog.ts` (`RITE_PROFILES`), `spiritualities.ts` (`SPIRITUALITY_OVERLAYS`), and `resolveEffectiveProfile(settings): EffectiveTraditionProfile`:
- `RiteProfile` fields: `id`, `communion`, `canonicalCode`, `liturgicalFamily` (`"roman" | "byzantine" | "west_syriac" | "east_syriac" | "orthodox" | "anglican" | "lutheran"`), `name`, `shortName`, `eucharisticLiturgyName` (`"Holy Mass"`, `"Divine Liturgy"`, `"Divine Service"`, `"Holy Eucharist"`), `commandmentNumbering`, `defaultCalendarConfig`, `defaultRiteVariantId`, `defaultActOfContritionId`, `defaultSpiritualityId`, `parallelLanguageLabel?` (`"Latin"`, `"Church Slavonic / Greek"`), `features` (superset of `TraditionFeatureFlags` adding `supportsIndulgences`, `defaultShowIndulgences`, `supportsLiturgyFollowAlong`, `supportsParallelText`, `usesOctoechos`), `terminology`, `sinClassifications`, `authoritativeSources`, `pastoralSummary`, `recommendedCadenceDays`.
- `EffectiveTraditionProfile` extends `TraditionProfile` (`id: CommunionId`) with `{ communion, riteId, canonicalCode, rite: RiteProfile, spirituality: SpiritualityOverlay | null, calendarConfig, features: RiteFeatureFlags }` — so existing screens calling `getTraditionProfile(...)` keep working via a thin wrapper, and new/updated screens use `useEffectiveProfile()` from `AppStoreContext` (add `effectiveProfile` to `AppStoreContext` or a tiny hook `useEffectiveProfile()` that memoizes `resolveEffectiveProfile(settings)`!).
- **v2 → v3 Settings Normalization** (pure function `normalizeSettingsV3` run on hydration — non-destructive):
  - Missing `riteId` → map `catholic` → `roman_ordinary`, `orthodox` → (`riteVariantId === "orthodox_greek"` ? `orthodox_greek` : `orthodox_slavic`), `anglican` → `anglican_bcp_1979`, `lutheran` → `lutheran_divine_service` (or `lutheran_lsb` legacy key normalized cleanly).
  - Preserve user `settings` overrides (`showIndulgences`, etc.); fill missing `calendarConfig` from `RITE_PROFILES[riteId].defaultCalendarConfig`.

### 1.3 Phase A Catholic Rites — Exact Content & Liturgical Differences

1. **`roman_ordinary` (Default — Latin Ordinary Form):**
   - CIC 1983; Augustinian Decalogue; Five Precepts; Mortal/Venial 3-condition discernment ON; Indulgences ON; 2023 *Order of Penance* Booth script (see Pillar 4 IP attribution note!).
   - Eucharistic Fast: **1 hour** before Communion (CIC Can. 919 §1; water & medicine exempt!). Fasting/abstinence: Ash Wednesday & Good Friday fast+abstinence (ages 18–59 fast, 14+ abstinence), Lenten Fridays abstinence, Friday penance year-round per local Episcopal Conference (e.g., USCCB allows substitute penance outside Lent; England & Wales restored Friday meat abstinence 2011 — expose `holyDaysRegion` / regional note cleanly!).

2. **`roman_1962` (Traditional Latin Mass):**
   - **Booth Mode Confession Script (`rituale_1962_parallel`):** Latin + PD English parallel steps (`parallelText` on `RiteStep`):
     - Opening: *Benedicite, Pater, quia peccavi...* + traditional *Confiteor* (*Confiteor Deo omnipotenti, beatae Mariae semper Virgini, beato Michaeli Archangelo, beato Joanni Baptistae, sanctis Apostolis Petro et Paulo, et tibi, Pater...* — `tibi` before sins or *Ideo precor* after).
     - Priest: *Misereatur tui omnipotens Deus...*, *Indulgentiam, absolutionem, et remissionem peccatorum tuorum tribuat tibi Dominus.*, full *Ego te absolvo* (*"Dominus noster Iesus Christus te absolvat; et ego auctoritate ipsius te absolvo..."*), *Passio Domini nostri Iesu Christi, merita beatae Mariae Virginis... Vade in pace.*
   - **Optional Traditional Examination Sub-pack:** Nine Ways of Being Accessory to Another's Sin, Six Sins Against the Holy Ghost, Four Sins Crying to Heaven — keep `matterGravity: "context_dependent"` with anti-scrupulosity notes!
   - **Mass Follow-Along Structure** (Latin + pre-1931 PD English — e.g. Lasance 1915/1924 or Fortescue PD): Prayers at the Foot of the Altar (*Introibo ad altare Dei*, Psalm 42 *Iudica me* — suppressed in Passiontide & Requiems!, double *Confiteor*), Introit, Kyrie, Gloria, Collect, Epistle, Gradual / **Tract** (Septuagesima–Holy Saturday) or **Alleluia** (Easter–Septuagesima) or **Sequence** (Easter, Pentecost, Corpus Christi, Requiem), Gospel, Credo, Offertory (*Suscipe sancte Pater*, *Lavabo*, *Orate fratres*, Secret), **Roman Canon** (silent *submissa voce* — note *Mysterium Fidei* inside consecration), *Pater Noster*, *Agnus Dei*, Communion (*Domine non sum dignus* ×3), Postcommunion, *Ite missa est*, Blessing, **Last Gospel (John 1:1–14 — genuflect at *Et Verbum caro factum est*)**, plus optional toggleable **Leonine Prayers after Low Mass** (*Salve Regina* + **St. Michael Prayer** — ancient/traditional pre-1931 translation PD!).

3. **`ordinariate_dw` (Personal Ordinariates — *Divine Worship*):**
   - **100% Catholic theology** (mortal/venial, CCC, Precepts, Indulgences ON, CIC Can. 916), **Anglican-patrimony devotion** (sacral Prayer Book English phrasing in prayers/journal, Oct 9 St. John Henry Newman, Sept 24 Our Lady of Walsingham, May 4 English Martyrs; Decalogue defaults `augustinian` with toggle to `septuagint_philonic`!).
   - Mass Follow-Along structure using **Public Domain 1662/1928 BCP & Prayer Book texts** (Collect for Purity, Summary of the Law, Invitation to Confession, General Confession [use 1662/1928 BCP text — PD!], Absolution, **Comfortable Words** [Matt 11:28, John 3:16, 1 Tim 1:15, 1 John 2:1–2 — PD Scripture!], Creed, Offertory, Roman Canon outline / PD English, **Prayer of Humble Access** [1928 BCP — PD!], Post-Communion Thanksgiving, Last Gospel). Clearly note where local parishes celebrate from the official 2015 *Divine Worship: The Missal*.

4. **`byzantine_catholic` (Eastern Catholic — Byzantine Rite under CCEO 1990):**
   - **Liturgy Follow-Along:** Divine Liturgy of **St. John Chrysostom** (default) and **St. Basil the Great** (5 Sundays of Great Lent, Nativity & Theophany Eves, Jan 1, Holy Thursday, Holy Saturday; note **Liturgy of the Presanctified Gifts** on Lenten Wed/Fri). Use **Isabel Hapgood 1922 English (Public Domain!)** for verbatim text (see Pillar 4), with optional Church Slavonic/Greek key phrases:
     - Great Litany (*Ektenia*) → Three Antiphons / Beatitudes → Little Entrance → Troparia & Kontakia → Trisagion (*Qadosh* / *Sviatyi Bozhe*) → Prokeimenon & Epistle → Alleluia → Gospel → Litany of Fervent Supplication → Cherubic Hymn → Great Entrance → **Nicene Creed** → Anaphora (*"It is meet and right"* / *Axion Estin* [*Mercury / All of creation*]) → Commemoration of Pope/Patriarch/Bishop → Our Father → *"Holy things for the holy!"* → Pre-Communion Prayer (*"I believe, O Lord, and I confess..."*) → Communion → *"We have seen the true light"* → Dismissal (*"Glory to thee, O Christ our God..."*).
   - **Confession (Holy Mystery of Repentance — CCEO Can. 718–736):** Standing before Gospel & Cross (epitrachelion over head), Slavic and Greek absolution variants (adapt `orthodox_slavic` / `orthodox_greek` scripts cleanly for Catholic communion — mention Pope/Sovereign Pontiff as in Catholic practice or local Trebnik wording accurately). `defaultShowIndulgences: false` (toggleable ON in Settings — indulgences valid per CCEO Can. 736 but foreign to Eastern devotional piety; respectfully labeled *"Optional Catholic Indulgence Tracking"*!).
   - **Decalogue:** `septuagint_philonic`. **Examination:** Eight Principal Passions + Eastern Precepts (CCEO Can. 880–883) + grave-sin awareness with Eucharistic abstention notice (CCEO Can. 711). Severity labels: `Grave / Weighty Sin`, `Venial / Everyday Failing`, `Unsure — Ask Spiritual Father` (`showSinCountPicker: false` default, `showMortalVenialDiscernment: false` default).

### 1.4 Axis 2 — Spiritual Charisms (`src/traditions/spiritualities.ts`)
Compose `SpiritualityOverlay` at runtime (`resolveEffectiveProfile` merges charism journal modes, examen pack ID, daily prompts, and `antiScrupulosityMaxim` onto `RiteProfile`):
- `ignatian`: 5-Step Examen + Discernment of Spirits; Particular Examen; *Suscipe*; Rules 346–351 on scruples (*"From scruples the devil gains by agitating"*).
- `benedictine`: *Lectio Divina* journal mode + 12 Degrees of Humility (RB Ch. 7) & Instruments of Good Works (RB Ch. 4) examen pack; *discretio* — "nothing harsh, nothing burdensome" (RB Prol. 46).
- `carmelite`: Quiet Mental Prayer journal mode + Thérèse's "Little Way" & Purity of Intention; *Nada te turbe*; anti-perfectionism (*weakness draws down mercy*).
- `dominican`: Thomistic Virtues vs Vices (*Summa* II-II) + Rosary contemplation; St. Thomas prayers; objective moral clarity with mercy.
- `franciscan`: Gospel Simplicity & Peacemaking journal + Poverty/Meekness/Penance examen; San Damiano Crucifix prayer (ancient PD).
- `salesian`: Morning Direction of Intention / Spiritual Bouquet journal + Salesian Lay Examination (duties of state, gentleness, temper); **premier anti-scrupulosity maxim:** *"Have patience with all things, but first of all with yourself"* (St. Francis de Sales).
- `hesychast`: Evening Watchfulness (*Nepsis*) journal + 8 Passions / Custody of the Heart (*logismoi*, Jesus Prayer); therapeutic healing before Christ the Physician.
- `none`: Clean baseline (keeps existing Examen & Journal modes).
In `Journal` screens, derive available `JournalMode`s dynamically from `effectiveProfile.spirituality.journalModesAdded` (plus `spiritual_direction`), and update `formatJournalAsMarkdown` / `JournalScreen` badges to handle new modes cleanly. In `Onboarding` and `Settings`, use **2-step progressive disclosure**: 1) **Communion** (`Catholic` default, `Orthodox`, `Anglican`, `Lutheran`), 2) if Catholic → **Catholic Rite** (`Roman Ordinary Form`, `Traditional Latin Mass (1962)`, `Personal Ordinariate (Divine Worship)`, `Byzantine Catholic`, plus any other fully implemented rites) and optional **Spiritual Tradition (Charism)** selector. Keep default 1-tap path effortless!

---

## PILLAR 2 — Liturgical Calendar & Mass / Divine Liturgy Follow-Along ("Pew Mode")

### 2.1 Calendar Computation Engine — Pure Offline TypeScript (`src/liturgy/`)
**CRITICAL PACKAGE TRAP AVOIDED:** Do **NOT** install `romcal@1.3.0` — it depends on legacy `moment`, `moment-range`, `moment-recur` and `lodash` (heavy CommonJS bundle, moment deprecation issues in Hermes). Instead, build deterministic pure TypeScript calculators in `src/liturgy/calendars/` using `date-fns` v4 and curated JSON Sanctoral tables (~50–120 KB total, works 100% offline inside a stone church!).

Module layout:
```
src/liturgy/
  types.ts                 # LiturgicalDayInfo, LiturgyOrder, LiturgySection, LiturgyElement, FastingLevel, etc.
  calendars/
    computus.ts            # Gregorian & Julian Easter (Meeus/JDN), Julian↔Gregorian conversion
    romanOrdinary.ts       # General Roman Calendar 1969/2002 + regional Holy Days (US/CA/UK/AU/IE/UNIVERSAL)
    roman1962.ts           # 1962 General Roman Calendar (Septuagesima, Ember, Rogation, Pentecost Octave, Class I–IV)
    ordinariate.ts         # Ordinariate proper calendar (Pre-Lent, Ember/Rogation, Sundays after Trinity, Ordinariate feasts)
    byzantine.ts           # Byzantine/Orthodox (Octoechos 8 Tones, Triodion/Pentecostarion, 12 Great Feasts, Menaion highlights, 4 Great Fasts)
    westernNonCatholic.ts  # Anglican & Lutheran Sunday/Holy Day computation (Advent → Last Sunday after Pentecost / Christ the King / Reformation)
  orders/
    romanOrdinaryOrder.ts  # Ordinary Form Mass structure (sections & postures)
    roman1962Order.ts      # 1962 TLM Latin + PD English parallel structure
    ordinariateOrder.ts    # Ordinariate / Prayer Book English structure
    byzantineOrder.ts      # St. John Chrysostom & St. Basil (Hapgood 1922 PD English)
    orthodoxOrders.ts      # Orthodox Divine Liturgy (PD English)
    anglicanOrders.ts      # 1928 / 1662 BCP Holy Communion (100% Public Domain!)
    lutheranOrders.ts      # 1917 Common Service Book / 1921 Small Catechism Divine Service (100% Public Domain!)
  lectionary/
    cycles.ts              # Computes Sunday cycle A/B/C and Weekday Year I/II from date
    citations.ts           # Lectionary Scripture reference tables (book/chapter/verse — UNCOPYRIGHTABLE FACTS!)
    bible.ts               # Loads bundled Public Domain WEB-CE / Douay-Rheims passages by citation range
  hooks/
    useLiturgicalDay.ts    # Memoized `getLiturgicalDay(date, effectiveProfile)` for UI
```

#### Exact Algorithm Rules & Verification Anchors
- **Gregorian Easter (Anonymous Gregorian Algorithm / Meeus):** Standard 14-line computus. **Julian Easter (Meeus Julian):** Compute on Julian calendar date then convert Julian → Gregorian via Julian Day Number (`JDN = ((1461*(Y+4800+((M-14)/12)))/4) + ...` or `Date.UTC` offset; **validate in unit tests**: Julian Easter 2026 = **April 12, 2026** while Gregorian Easter 2026 = **April 5, 2026**; Julian Easter 2025 = April 20, 2025 [same as Western in 2025] — test both!).
- **Western (Roman Ordinary 2002):**
  - Advent 1 = Sunday closest to Nov 30 (`Nov 27..Dec 3`); Christmas Dec 25; Mary Mother of God Jan 1; Epiphany (Jan 6 — *note regional transfer in US/CA/AU to Sunday Jan 2–8*: implement proper regional Holy Day rule!); Baptism of the Lord (Sunday after Jan 6); Ash Wednesday = Easter − 46; 1st–5th Sundays of Lent; Holy Thursday, Good Friday, Holy Saturday (Triduum — no Mass of the Faithful on Good Friday/Holy Saturday morning — show *Liturgy of the Lord's Passion* / *Easter Vigil* order!). Easter Octave (Octave day Divine Mercy Sunday!); Ascension (40 days after Easter — Thursday; US transfers to 7th Sunday [Sunday after Easter + 42 days] in most provinces! Handle `holyDaysRegion` accurately!); Pentecost = Easter + 49; Trinity Sunday = Easter + 56 (if celebrated — 2002 General Roman Calendar marks Most Holy Trinity); Corpus Christi = Easter + 60 (US transfers to Sunday = Easter + 63); Christ the King = last Sunday of Ordinary Time (Saturday before Advent 1 − 6 days); Immaculate Conception Dec 8 (Patronal solemnity of US — Holy Day of Obligation, with USCCB Saturday/Sunday transfer rules!); Assumption Aug 15 (US dispenses obligation when on Saturday or Monday!); All Saints Nov 1 (US transfers to Nov 2 or observes Sunday with note — handle cleanly!).
  - Sunday Cycle A/B/C: `cycle = (adventStartYear % 3)` (with mapping such that Advent 2025 → Year A in Advent 2026–Nov 2027: check `(year + 1) % 3` so Dec 2025 Advent = Year A, Dec 2026 Advent = Year B, Dec 2027 Advent = Year C — write tests verifying Dec 1, 2024 [Year C], Nov 30, 2025 [Year A], Nov 29, 2026 [Year B]!). Weekday Cycle: Year I in odd calendar years (Jan 1 in odd year → Year I), Year II in even years.
  - Liturgical Colors: `"white" | "red" | "violet" | "rose" | "green" | "black"` (Black shown only for optional 1962/votive use or All Souls' optional memorial — label gently).
- **1962 Calendar (`roman1962.ts`):**
  - Pre-Lent: Septuagesima = Easter − 63, Sexagesima = Easter − 56, Quinquagesima = Easter − 49 (violet, no Gloria/Alleluia, Tract sung). Sundays after Epiphany (fill when Pre-Lent doesn't displace them, else count omitted & resumed after 23rd Sunday after Pentecost!). Sundays after Pentecost = 24–28 weeks.
  - Ember Days: 4 sets of Wed/Fri/Sat — after 1st Sunday of Lent (Easter − 42/40/39), after Pentecost (Easter + 52/54/55), after Sept 14 Exaltation of Cross (Wed/Fri/Sat of week after Sept 14 — confirm exact traditional Ordo rule in tests), and after Gaudete (3rd Sunday of Advent) / St. Lucy. Label Ember & Vigil fasts `isVoluntaryTraditionalObservance: true` — **never** call them binding CIC 1983 sins (CIC Can. 1250–1253 governs current Latin obligations!).
  - Octaves of Easter and Pentecost (full octaves in 1962); Ranks Class I–IV.
- **Byzantine / Orthodox (`byzantine.ts`):**
  - **Octoechos Tone of the week:** Week after Pascha = Thomas Sunday = **Tone 1**; Tone advances by 1 each Sunday modulo 8 (Sunday after Pentecost resets to Tone 1 on the Monday/Sunday cycle per typical rule: verify *Pentecost* is Sunday after Pentecost − 49? No: Pascha is Day 0, Thomas Sunday is Pascha + 7 = Tone 1, Pentecost is Pascha + 49 = Tone 8? Let's verify: Pascha + 7 Tone 1, +14 Tone 2 ... +49 (7×7) = Tone 8, and the week after Pentecost (All Saints Sunday, Pascha + 56 = 8×7) = Tone 1! Yes — test Pascha + 7 → Tone 1, Pascha + 49 → Tone 8, Pascha + 56 → Tone 1!).
  - **Triodion:** Sunday of Publican & Pharisee = Pascha − 70; Prodigal Son = −63; Meatfare = −56; Cheesefare / Forgiveness Sunday = −49 (Great Lent begins **Clean Monday** = −48!); Orthodoxy Sunday = Clean Monday + 6 (1st Sunday of Great Lent).
  - **4 Great Fasts:** Great Lent (Clean Monday–Holy Saturday, Pascha − 48 .. −1), Apostles' Fast (Monday after All Saints [Pascha + 57] → June 28), Dormition Fast (Aug 1–14), Nativity / St. Philip's Fast (Nov 15–Dec 24). Weekly Wed/Fri fasting outside fast-free weeks (Bright Week = Pascha .. Pascha+6 and Cheesefare Week [Mon–Fri after Meatfare? Cheesefare week is fast-free from strict fasting/dairy-permitted Mon–Fri except Wed/Fri traditional — model clean fasting levels: `"none" | "dairy_or_fish_allowed" | "wine_and_oil" | "abstinence" | "strict_fast"`, plus explicit pastoral economy note!).
  - Fixed calendar independence: `calendarStyle` (`gregorian`/`revised_julian` — e.g. UGCC adopted Gregorian/Revised Julian fixed feasts Sept 1, 2023 — vs `julian` where fixed Julian dates [e.g., Nativity Jan 7 Gregorian / Dec 25 Julian] shift by +13 days in the 1900–2099 Gregorian window!).

### 2.2 "Follow Along" Pew / Missal UI
Build `LiturgyFollowAlongScreen` (opened from `PrayTab` or Today banner):
- **Sanctuary Mode UX (extract shared `useSanctuaryMode` hook from `BoothModeScreen.tsx`):** Pure-black OLED (`#000000`) toggle, dimmable screen (`expo-brightness`, restores original on unmount), keep-awake (`expo-keep-awake`), large Newsreader serif typography, respect `settings.readingScale`.
- **Clear Liturgical Flow with Postures & Speakers:**
  - Top summary card for the day: Season, Feast/Commemoration, Rank (`Solemnity`, `Feast`, `Memorial`, `Class I`, etc.), Liturgical Color chip, Octoechos Tone (Byzantine/Orthodox), **Holy Day of Obligation badge** (when binding), and **Fasting/Abstinence badge**.
  - Each `LiturgyElement` has `speaker: "celebrant" | "deacon" | "people" | "choir" | "rubric" | "silent_celebrant"` (style **People** responses in bold accent/strong ink with a subtle vertical bar; **Rubric/Posture** in small italic muted pill `[All stand]`, `[Kneel]`, `[Sit]`, `[Sign of the Cross]`), `posture?`, `text`, `parallelText?` (toggle via header `LA` / `EN` pill when `supportsParallelText`), and `explanationNote?` (optional brief catechetical note on why we do something!).
  - **Liturgy of the Word inline readings:** At the Epistle, Psalm, and Gospel sections, show the **Lectionary citation** (e.g., `Luke 15:11–32`) + bundled **Public Domain `WEB-CE` / Douay-Rheims** text inline, with a 1-line caption: *"Scripture text: World English Bible (Public Domain). In church, listen to the reading proclaimed from your rite's official Lectionary."* + optional `Open in Safari` link to USCCB readings page (never an embedded WebView).
  - Horizontal section jump drawer/chips (`Opening`, `Word`, `Eucharist`, `Communion`, `Dismissal` — adapts labels to rite: `Antiphons`, `Liturgy of the Word`, `Anaphora`, `Dismissal` for Byzantine!).

---

## PILLAR 3 — High-Synergy Spiritual Aid Features & IA Guardrails

### 3.1 Information Architecture — 5 Clean Tabs (Avoid Kitchen-Sink Bloat!)
Do **NOT** stuff 10+ cards onto `Today` or merge `Prayer` and `Journal` awkwardly. Move to this clean **5-tab** layout (Apple HIG max):

1. **`Today` (`TodayTab`)** — Keep strictly ≤4 calm cards + compact header liturgical strip:
   - Header: `"Confessitron"` + Tradition/Rite (or Kid Mode) badge + tappable **Liturgical Day Strip** (color dot, Feast/Season short name, fasting chip *only* on fast days — tapping opens `PrayTab` Liturgy lens) + Settings gear.
   - Card 1: Existing Confession Cadence Hero (optional quiet subline: *"Next Parish Confession: Sat 3:30 PM"* when local parish times configured).
   - Conditional Pastoral Banner: Existing Eucharistic abstention banner (driven by `profile.features.showEucharisticAbstentionNotice`).
   - Card 2: Contextual Active Card (Pending Penance with optional `"Pray Now"` quick button for Rosary/Psalm penances, active 1-Hr Eucharistic Fast countdown when running, or Indulgence summary).
   - Card 3: **Time-of-Day Rhythm Card** (Morning → Morning Offering + Today's Gospel; Midday → Angelus / *Regina Caeli* [auto-switched by calendar!]; Evening → Night Prayer (Compline) + Daily Examen) + subtle `"Need Peace?"` pill opening `CalmAnchor` modal.
   - Compact Links Group (≤3 rows): Virtue Patterns, Plenary Indulgences (when relevant). **Move `PrayersScreen` out of `TodayStack` into `PrayStack`!**

2. **`Pray` (`PrayTab` — New 5th Tab!)**
   - Segmented control at top (same clean pattern as `ExamineHubScreen`): **`Liturgy`** | **`Devotions`**.
   - **`Liturgy` lens:** Today's Liturgical Card + primary **`Follow Mass / Liturgy`** button → **`Today's Readings & Lectio Divina`** card → **Fasting & Eucharistic Fast** card → **Month/Year Calendar** row (`CalendarScreen` — month grid with liturgical color dots, Holy Day & Fast filters, 2-column master-detail layout on iPad landscape `width >= 768`!).
   - **`Devotions` lens:** Night Prayer & Short Hours → Tradition/Rite Prayer Companion (Rosary/Chaplets/Chotki/Anglican Beads/Luther's Simple Way) → Stations of the Cross (Catholic) → `PrayersScreen` (Prayers & Rites library).
   - **Kid Mode `Pray` Tab:** Simplifies to clean oversized 2-column iPad cards: **Feast of the Day**, **Kids' 1-Decade Rosary**, **Bedtime Prayer & Goodnight Examen**, and simple **Follow Today's Mass/Liturgy**.

3. **`Examine` (`ExamineTab`)** — Unchanged core.
4. **`Confess` (`ConfessTab`)** — Unchanged core + next Parish Confession hint when configured + `"Pray Now"` shortcut on prayer-based penances.
5. **`Journal` (`JournalTab`)** — Unchanged core + absorbs `"lectio_divina"` and charism modes dynamically.
- Root modal: `CalmAnchor` (`fullScreenModal` or clean `modal` on RootStack, plus 5th tab icon `Heart` or `Flame` from `lucide-react-native`).

### 3.2 Tier 1 Spiritual Aids (Required in This Pass — Build Complete, Polished Flows)

1. **Interactive Rosary, Chaplets & Prayer Rope Engine (`PrayerCompanionScreen`)**
   - Shared bead engine with **Eyes-Closed Sanctuary Mode** (`useSanctuaryMode`): large bottom 60% tap zone to advance bead, prominent Undo/Back button at top, haptic cadence (`light` on Hail Mary / small knot, `medium` on Our Father / divider, `success` at decade/set completion — honors `settings.hapticsEnabled`), and **auto-persist current bead progress** in local storage so interruptions don't reset a decade.
   - **Catholic Modes:** Holy Rosary (auto-selects Joyful [Mondays, Saturdays, Sundays of Advent & Christmas], Sorrowful [Tuesdays, Fridays, Lent Sundays], Glorious [Wednesdays, Sundays outside Advent/Christmas/Lent], Luminous [Thursdays] — with manual override AND optional **Traditional 15-Mystery Cycle** toggle for `roman_1962` users!), Scripture reading per Mystery (PD `WEB-CE` text!), Divine Mercy Chaplet (exact 5-decade chaplet sequence).
   - **Byzantine Catholic & Orthodox Modes:** *Chotki / Komboskini* (Prayer Rope) knot counter (`33` / `50` / `100` knots, free count, divider pulse every 10/25 knots) with Jesus Prayer text and Trisagion opening; 1-tap toggle for Eastern Catholics who pray both Rosary and Chotki!
   - **Anglican Mode:** 33-bead Anglican Prayer Beads (Cross → Invitatory → 4 Cruciform + 4×7 Weeks beads) with selectable PD invitatory/collect sets.
   - **Lutheran Mode:** Luther's *"A Simple Way to Pray"* (1535 PD text) 4-strand garland (*Instruction · Thanksgiving · Confession · Prayer*) on Ten Commandments / Creed / Lord's Prayer.
   - **Synergies:** Penance cards link to Rosary/Chotki; completing Rosary or Stations offers optional 1-tap bridge to `IndulgencesScreen` (pre-filling `group_rosary` [Grant 17 §1] or `stations_of_cross` [Grant 13 §2]).
   - Anti-scrupulosity: **zero streak counters**, pastoral note *"Wandering thoughts are normal; gently return your heart without anxiety."*

2. **Night Prayer (Compline) & Short Hours (`DailyOfficeScreen`)**
   - **Compline:** Opening → Brief Examination + *Confiteor* → Hymn (*Te lucis ante terminum* PD English translation) → Compline Psalms (Psalm 4, 90/91, 133/134 — **PD WEB-CE / Coverdale Psalter text!**) → Short Reading → Responsory → Canticle of Simeon (*Nunc Dimittis*, PD English) → Concluding Prayer → **Seasonal Marian Antiphon** (Catholic Roman/Ordinariate modes: *Alma Redemptoris Mater* Advent–Christmas, *Ave Regina Caelorum* Septuagesima–Lent, *Regina Caeli* Eastertide, *Salve Regina* Ordinary Time — all ancient texts with PD English translations; adapted/hidden cleanly for Orthodox/Anglican/Lutheran using Trisagion/BCP Night Prayer/Luther's Evening Prayer respectively!).
   - **Short Hours:** Morning Offering (Sacred Heart / Orthodox morning prayer / BCP 1928 / Luther's Morning Blessing — all PD!) and Midday **Angelus** (auto-switches to **Regina Caeli** from Easter Sunday through Pentecost!).
   - Deep links from Compline's Examen step into `JournalEditor` (`initialMode: "examen"`) and `QuickLogSinModal`. Optional opt-in discreet reminders (`daily_office` notification group). Explicit note that lay praying of Hours is a free devotion, never an obligation.

3. **"Moment of Temptation" Rescue Mode (`CalmAnchorModal` — Root Modal)**
   - Triggered in 1 tap from `Today` (`"Need Peace?"`) and `Patterns`.
   - Immediate grounding banner: *"Take a slow breath. Temptation is not sin."* (CCC 2847 / Heb 4:15).
   - Subtle slow-breathing animation (`4s inhale · 4s hold · 6s exhale`, degrades to static calm text under Reduce Motion).
   - 1-tap **Aspiration Prayers** by tradition/rite: Catholic (*St. Michael* short PD form, *Memorare*, *Sub Tuum Praesidium*, Jesus Prayer, Psalm 51); Byzantine/Orthodox (Jesus Prayer, Psalm 67/68 *"Let God Arise"*, St. Ephrem); Anglican (BCP Prayer in Trial [PD]); Lutheran (*"I am baptized into Christ"*, Psalm 51).
   - Peaceful exits: `"Log Temptation Time"` (`logTemptationWithUndo` — no guilt, just awareness), `"Pray 10 Knots / 1 Decade"`, and `"Return in Peace"`.
   - Kid Mode variant: Warm `"Calm Down & Talk to Jesus"` 3-breath card (zero adult temptation language).

4. **Fasting, Abstinence & Eucharistic Fast Companion**
   - Pure domain rules service (`src/liturgy/fasting.ts` or `src/services/domain.ts`) reading `LiturgicalDayInfo` + `effectiveProfile`:
     - Shows today's discipline accurately (CIC Can. 1250–1253 vs CCEO Can. 882 vs 1962 voluntary Ember/Vigils vs Byzantine 4 Great Fasts vs Anglican/Lutheran voluntary disciplines).
     - **Prominent inline Exemptions Card (always visible, never buried):** Age limits (14+ abstinence, 18–59 fasting in Latin), illness, pregnancy/nursing, medical diets, eating-disorder recovery, heavy manual labor, travelers; encourage substituting charity/almsgiving/prayer. Completely hidden in Kid Mode.
   - **1-Hour Eucharistic Fast Timer:** Wall-clock timestamp based (zero battery drain, survives app backgrounding!), displays remaining time clearly, and highlights: *"1 hour before receiving Holy Communion (not before Mass begins) — CIC Can. 919 §1. Water and medicine never break the fast."* (Eastern Catholic users can select local particular-law fast duration — e.g., 3 hr / 6 hr / midnight — never impose Latin 1-hr on Byzantine particular law without noting local eparchy norms!). Optional completion local notification (discreet copy only!).

### 3.3 Tier 2 Spiritual Aids (Strongly Recommended — Include If Clean & Tested)
5. ***Lectio Divina* Guided Companion:** 5 steps (*Lectio, Meditatio, Oratio, Contemplatio, Actio*) on Today's Gospel (from `src/liturgy/lectionary` PD text) — tap-to-highlight phrase, guided reflection, conversational prayer input, silent resting timer (`2/5/10/30 min` with OLED + gentle haptic), resolution, and 1-tap save to `JournalEntry` with `mode: "lectio_divina"`.
6. **Particular Examen & Virtue Growth (Upgrades `PatternsScreen` In-Place):** Add a `Current Virtue Focus` card above existing Habitual Struggles & Temptation Hours. Pair vices/passions with opposing virtues (Humility vs Pride, Meekness vs Wrath, Chastity vs Lust, Charity vs Envy, Generosity vs Greed, Temperance vs Gluttony, Diligence vs Sloth — or 8 Byzantine Passions ↔ Virtues!). Morning `"Renew Intention"` + evening qualitative check-in (`Practiced with grace` / `Kept trying` / `Entrusted to mercy`) — **zero streaks, zero red X's, zero failure tallies!** Optional `"Bring to Spiritual Direction"` handoff to `JournalEditor`.
7. **Kid Mode Spiritual Aids Suite (iPad-First):**
   - Guided 1-Decade Rosary with 10 oversized tactile beads (≥56pt on iPad) and 1-sentence kid-friendly mystery stories.
   - 3-question Bedtime Goodnight Examen (*1. Thank You, Jesus!* → *2. I'm Sorry, Jesus* [optional 1-tap add to My Preparation list] → *3. Please Bless…*) closing with Guardian Angel prayer / PD evening blessing.
   - Kid-friendly Feast/Saint highlight from the Liturgical Calendar.
8. **Local Parish Confession Schedule & Prayer Intentions (Low–Med effort, high user love):**
   - Settings sub-screen to save 1–3 personal parish Confession times locally (no geolocation, no APIs!) → surfaces next slot in `Today`/`Confess` Hero + optional discreet 30-min-before reminder.
   - Prayer Intentions list (*Living* and *Deceased / Souls in Purgatory*) with optional name chips pre-populating `IndulgencesScreen` (`appliedTo: "deceased_soul"`), plus simple non-punitive 9-Day Novena tracker (resumes on next day opened, never punishes skipped days).

---

## PILLAR 4 — NON-NEGOTIABLE Copyright & App Store Guideline 5.2 IP Rules

We verified live legal notices and licensing policies. Violating these causes DMCA takedowns or Apple Guideline **5.2 (Intellectual Property)** rejection and invalidates the build.

| Text / Resource | Legal Status | Rule for Implementation |
| :--- | :--- | :--- |
| **🟢 World English Bible — Catholic Edition (`WEB-CE`)** | **100% Public Domain** (73-book Catholic canon including Deuterocanon; `https://ebible.org/eng-web-c/`) | **PRIMARY offline Bible text.** Bundle (compressed JSON or `expo-sqlite` asset ~600KB–1.2MB compressed). Give clean attribution in Settings → Sources. |
| **🟢 Douay-Rheims Bible (1899 Challoner)** & **KJV (1611) / ASV (1901)** | **100% Public Domain** (published pre-1931 in US) | Safe offline Bible & Psalm text. Douay-Rheims pairs beautifully with `roman_1962` and traditional devotions. |
| **🟢 Brenton's Septuagint (`LXX`, 1844)** & **Berean Standard Bible (`BSB`, CC0)** | **Public Domain / CC0** | Safe supplementary OT/LXX or modern English readings. |
| **🔴 NABRE / USCCB Lectionary verbatim readings / CCD text** | **Copyrighted** (Confraternity of Christian Doctrine / USCCB) | **NEVER bundle verbatim.** Bundle only **Scripture citation tables** (book/chapter/verse references are uncopyrightable facts!) and display them alongside `WEB-CE` text with the note *"Public Domain Bible text (WEB-CE). Your parish proclaims the approved diocesan Lectionary translation."* + external Safari link to `https://bible.usccb.org/daily-bible-reading`. |
| **🔴 ICEL 2011 Roman Missal & 2023 Order of Penance bulk verbatim texts** | **Copyrighted © ICEL** (requires license from ICEL Secretariat — `icelweb.org` / USCCB, royalties & `concordat cum originali` apply) | **DO NOT bulk-bundle verbatim ICEL 2011 Missal Propers, Eucharistic Prayers, or full Order of Mass responses without an ICEL license.** Build complete structural Mass Follow-Along with postures, rubrics, Public Domain Psalms/Canticles/Litanies, PD Creed forms (e.g., Nicene-Constantinopolitan Creed PD pre-1931 translations — ancient creed text, use PD English rendering) and clearly labeled structural cues, plus **user-local Custom Missal Notes** (penitent can paste their own notes into local-only storage). Add a clear note in UI explaining ICEL copyright and why local parish Missals are referenced. **Existing v2 2023 Act of Contrition & brief absolution quotation:** keep single brief devotional quotations minimal, add clear copyright attribution `© 2010 / © 2023 International Commission on English in the Liturgy, Inc. All rights reserved.` in Settings → Sources & Prayer screen footnotes (and check USCCB non-commercial single-prayer excerpt policy at `https://www.usccb.org/committees/divine-worship/policies/copyright-permissions-requirements`). Keep Traditional Act of Contrition (PD) as default. |
| **🔴 1979 US Book of Common Prayer (and its Psalter)** | **COPYRIGHTED** (© 1979 Church Hymnal Corporation / Episcopal Church / Church Pension Fund; Psalter © 1977 Charles Mortimer Guilbert — verified live!) | **DO NOT bundle 1979 BCP liturgy or 1979 Psalter verbatim!** Use **1662 English BCP** and **1928 US BCP** (both 🟢 **100% Public Domain**, including 1928 Coverdale Psalter!) for Anglican liturgical texts and Rite prayers! (Rename user-facing rite label to `"Anglican / Book of Common Prayer"` or `"Anglican (BCP)"` so label matches PD 1928/1662 texts honestly; keep legacy `anglican_bcp_1979` ID string mapped cleanly if needed for storage migration, or migrate ID cleanly to `anglican_bcp` and update v2 `riteVariantId`/`anglican_bcp_form_1` confession scripts which are already short liturgical prayers — rewrite any 1979-only long liturgical excerpts from PD 1928 BCP!). |
| **🟡 ACNA Book of Common Prayer (2019)** | Official notice: *"With the exception of the New Coverdale Psalter, the content ... is not under copyright, and all not-for-profit reproduction of the content by churches and individuals..."*; New Coverdale Psalter © 2019 | Use **1928 BCP (PD)** text in bundled Anglican rites to stay 100% safe on App Store commercial platforms; do **not** bundle New Coverdale Psalter. If ACNA 2019 text is ever added, obtain explicit written permission from ACNA Custodian (`anglicanchurch.net`). |
| **🔴 Lutheran Service Book (LSB, 2006) & Lutheran Book of Worship (1978)** | **Copyrighted** © Concordia Publishing House / LCMS | **DO NOT bundle verbatim LSB/LBW texts!** Use **1921 Triglot *Concordia* (Luther's *Small Catechism* Chief Part V, Augsburg Confession Art. XI & XXV — Public Domain)** and **1917 *Common Service Book* (Public Domain)** Divine Service liturgy (Confession & Absolution, Introit, Kyrie, Gloria, Nicene Creed, Sanctus, Agnus Dei, Nunc Dimittis, Versicles — all PD!). Rite ID `lutheran_divine_service` with clear honest label `"Lutheran Divine Service"` and note on LSB vs Common Service structure. |
| **🟢 Byzantine Divine Liturgy — Isabel Hapgood 1922 *Service Book of the Holy Orthodox-Catholic Apostolic Church*** | **100% US Public Domain** (1906 / 1922 editions, published before 1931!) | **Use Hapgood 1922 English for St. John Chrysostom & St. Basil follow-along verbatim text!** DO NOT use Ruthenian 2006/2007 Revised Divine Liturgies (© Archeparchy of Pittsburgh — "All rights reserved") or modern GOARCH copyrighted translations without permission. Add a clear note: *"English text from Isabel Hapgood's public-domain translation; local parishes may celebrate using Ruthenian, Melkite, Ukrainian, or Greek translations."* |
| **🟡 Ordinariate *Divine Worship: The Missal* (2015)** & **Maronite / Syro-Malabar official English Missals** | **Copyrighted** by CDF / Ordinariates / respective Eparchies | Build structural follow-along using **Public Domain 1662/1928 BCP texts** (Collect for Purity, Summary of Law, Invitation & General Confession, Comfortable Words, Creed [PD English], Prayer of Humble Access, Post-Communion Thanksgiving) and structural rubric labels for Ordinariate; label clearly and note where the parish's official missal is used. |
| **🟢 Latin liturgical texts (`Missale Romanum` core Latin, *Salve Regina*, *Te Deum*, *Te lucis ante terminum*, Compline antiphons, *Veni Creator Spiritus*, traditional St. Michael & Memorare prayers, Luther's original German/1921 English Catechism)** | **Public Domain** (ancient/medieval texts & pre-1931 translations) | Safe to bundle Latin + PD English parallel text! For pre-1931 English translations (e.g., Lasance 1915/1924, Fortescue, Marson, Hapgood 1922, 1921 Triglot Catechism), verify source edition publication year `< 1931` or no-renewed-copyright and record the exact public-domain source in `Settings → Sources`. |
| **🟢 Liturgical Calendar Facts (feast dates, ranks, colors, Octoechos tones)** | **Facts — not copyrightable** | Pure offline algorithmic computation + curated fact tables. |

---

## Testing, Compliance, Documentation & Release Requirements

### 1. Unit & Component Tests (Extend `src/__tests__/`)
Keep all existing 57 tests green and add comprehensive tests covering:
- **Calendars (`liturgyCalendars.test.ts`):**
  - Gregorian Easter 2026 = `2026-04-05`; Julian/Orthodox Pascha 2026 = `2026-04-12`; Julian Easter 2025 = `2025-04-20` (same day as Western!).
  - Ash Wednesday 2026 = `2026-02-18` (Roman Ordinary & 1962; Byzantine Clean Monday 2026 = `2026-02-16` for Gregorian Pascha `2026-04-12`!).
  - Septuagesima 2026 = `2026-02-01` (Easter Apr 5 − 63 days = Feb 1! Verify via date math in test!).
  - Byzantine Octoechos Tone progression (Pascha+7 = Tone 1, Pascha+49 = Tone 8, Pascha+56 = Tone 1).
  - Advent Sunday Cycle A/B/C: Dec 1, 2024 → Year C; Nov 30, 2025 → Year A; Nov 29, 2026 → Year B.
  - Roman Ordinary Sunday calendars produce 1 entry per day with zero crashes across a 5-year span (2025–2030) for every `LiturgicalRiteId`!
  - `roman1962` Ember/Vigil observances always have `isVoluntaryTraditionalObservance === true` and `isHolyDayOfObligation` follows CIC 1983 (`false` for Ember Days!).
  - Byzantine CCEO Holy Days list defaults to the **5 universal CCEO Can. 880 §3 feasts** (Jan 6, Dec 25, Aug 15, Jun 29, Ascension — plus particular-law additions clearly badged by region) and never labels Ash Wednesday a Byzantine Holy Day!
- **Rites & Charisms (`ritesAndCharisms.test.ts`):**
  - All Catholic rites have `communion === "catholic"` and `supportsIndulgences === true`; Latin Catholic rites default `showIndulgences: true`, Eastern Catholic rite defaults `showIndulgences: false` (user-overridable!).
  - Kid Mode safety invariant (no adult 6th/9th content) holds across **every** `LiturgicalRiteId × SpiritualityId` combination.
  - Zero duplicate examen question IDs for every `riteId × spiritualityId × preset`.
  - `normalizeSettingsV3` migrates a v2 `SettingsState` cleanly and keeps `settings.tradition === settings.communion`.
- **Spiritual Aids & Privacy (`spiritualAids.test.ts` + RNTL component tests):**
  - Bead/Chotki engine sequencing (mystery transitions, bead counts for Rosary 5-decade = 59 beads structure and Chaplet sequences, Chotki 33/50/100 knots) and mid-session persistence.
  - Angelus ↔ *Regina Caeli* seasonal switch (Lent vs Eastertide dates) and seasonal Marian antiphon selection.
  - Eucharistic fast timer math & exemption flags.
  - All new notification groups (`daily_office`, `eucharistic_fast`, `parish_confession`, `novena`) never include personal intentions or sin text, obey `discreetNotifications`, use `DAILY` or future-guarded `DATE` triggers, and never auto-prompt for permission.
  - Every new `storageKeys` entry is cleared by `clearAllStorage()`.

### 2. Store Compliance Re-Audit & Docs
- Run `apple-appstore-reviewer`, `app-store-review`, and `play-policy-insights` skills against the updated codebase.
  - **Guideline 2.1:** Zero placeholder buttons, zero unimplemented rites shown in pickers, all modals have `supportedOrientations`, all touch targets ≥44pt, iPad layouts clean at 680pt max width (2-column split on iPad landscape calendar).
  - **Guideline 5.2:** Audit bundled prayer/scripture files to verify 100% compliance with **Pillar 4** (no verbatim ICEL Missal bulk, no NABRE, no 1979 BCP, no LSB, no Ruthenian 2007).
  - **Age Rating (`13+`):** Keep accurate (`13+` for adult moral-examination prompts + non-graphic religion topics; store listing must NOT market as `"For Kids"` in App Store name/subtitle/screenshots — keep `"First Confession Mode"` family-feature framing).
- Update **`docs/privacy.html`**, **`docs/support.html`**, **`docs/index.html`** (and push to `main` so GitHub Pages updates automatically!) with any new local-only storage keys, reminders, new rites/spiritualities supported, and source/copyright attributions.
- Update **`STORE_SUBMISSION.md`** (`What's New`, App Review Notes, Rite & Feature descriptions, Sources & Public Domain text attributions) so it accurately describes v3.0 functionality.

### 3. Git, Build & TestFlight Delivery
1. Commit cleanly on `feat/liturgy-rites-and-devotions`, merge with `--no-ff` into `main`, and push `main` (and the feature branch) to `origin`.
2. Load credentials (`set -a; source ~/.config/eas/confessitron.env; set +a`) and run EAS iOS production build in a background shell (build takes ~10–20 min on EAS Free queue):
   ```bash
   npx --yes eas-cli@latest build --platform ios --profile production --non-interactive --json
   ```
   - Parse the returned `id` and verify via `npx --yes eas-cli@latest build:view <BUILD_ID> --json` that `status === "FINISHED"` and `gitCommitHash` matches `main` HEAD (note: `status-summary.cjs` expects a specific job shape — `build:view` JSON works with it; plain build JSON array sometimes fails its shape check, which is fine if `build:view` confirms `FINISHED`).
3. Submit the verified `FINISHED` build ID to TestFlight (remember: **`eas submit` does NOT accept `--json`**, but `submit:list` / `submit:view` / `submit:status` DO):
   ```bash
   npx --yes eas-cli@latest submit --platform ios --profile production --id <VERIFIED_BUILD_ID> --non-interactive
   ```
   - Verify `FINISHED` via `npx --yes eas-cli@latest submit:view <SUBMISSION_ID> --json` (and `submit:status --platform ios --profile production --json --non-interactive`).
   - Note Apple's ingestion/processing window after `eas submit` `FINISHED` (5–20+ min before TestFlight shows it as `READY_FOR_BETA_TESTING`); report exact verified state rather than claiming installation is already possible.
4. *(Optional if authorized/desired for Android readiness check):* Run `eas build --platform android --profile production --non-interactive` to verify Android native manifest merging (ensure `allowBackup="false"`, `dataExtractionRules`, and `blockedPermissions` remain intact with any new packages — **avoid adding any native package that pulls `READ_MEDIA_IMAGES`, `READ_CONTACTS`, or location permissions!**).

---

## Final Definition of Done
- [ ] All Pillar 1 Phase A Catholic Rites (`roman_ordinary`, `roman_1962`, `ordinariate_dw`, `byzantine_catholic`) + refined Ecumenical rites + Axis 2 Spiritual Charisms working end-to-end with real prayers, rites, calendars, and examination filtering.
- [ ] Offline Liturgical Calendar + Month/Year browser + Mass / Divine Liturgy / Divine Service **Follow-Along Pew Mode** (postures, speakers, parallel Latin/Slavonic where PD, inline PD Scripture) working 100% offline with no network calls.
- [ ] All Tier 1 Spiritual Aids implemented & polished (Rosary/Chaplets/Chotki/Anglican Beads/Luther's Simple Way, Compline & Short Hours with seasonal Marian antiphons, Calm Anchor Rescue Mode, Fasting/Abstinence & Eucharistic Fast Timer); Tier 2 included where clean & complete.
- [ ] 5-Tab IA (`Today`, `Pray`, `Examine`, `Confess`, `Journal`) implemented cleanly with zero kitchen-sink clutter on `Today` and seamless `Journal` markdown export for new modes.
- [ ] 100% compliance with **Pillar 4 IP rules** (zero copyrighted Missal/BCP-1979/LSB/NABRE verbatim bundling; PD `WEB-CE` scripture bundled with proper attributions).
- [ ] `npm run typecheck` (0 errors), `npm test` (all suites & tests passing, expanded coverage), `expo doctor` (20/20) all green.
- [ ] Merged onto `main` and pushed to GitHub; `docs/` updated and live (`HTTP 200`); `STORE_SUBMISSION.md` updated; new iOS production build submitted to TestFlight and status accurately reported.
