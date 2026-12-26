# Confessitron v2.0 — App Store Connect & Google Play Submission Guide

---

## Part 1 — Apple App Store Connect Metadata

- **App Name (12 / 30 chars):** `Confessitron`
- **Subtitle (28 / 30 chars):** `Private Confession Companion`
- **Primary Category:** `Lifestyle`
- **Secondary Category:** `Reference`
- **Bundle ID:** `com.dialalex.confessitron`
- **Apple App ID (`ascAppId`):** `6852383123`
- **Version:** `2.0.0`
- **Privacy Policy URL:** `https://probalex.github.io/ConfessionalExamination/privacy.html`
- **Support URL:** `https://probalex.github.io/ConfessionalExamination/support.html`
- **Marketing URL (Optional):** `https://probalex.github.io/ConfessionalExamination/`

### Promotional Text (162 / 170 chars)
> Prepare calmly for Confession with guided Examinations of Conscience, true-black OLED Booth Mode, an Ignatian Examen journal, and four Christian traditions—100% private on your device.

### Description
> Confessitron is a calm, private companion for examining your conscience, preparing for the Sacrament of Reconciliation, and keeping a daily spiritual journal—stored strictly on your iPhone and iPad.
>
> **PRIVATE BY DESIGN**
> What belongs to your conscience stays on your device. Confessitron requires no account, creates no cloud profile, runs no advertisements, and collects zero personal or diagnostic data. Protect your entries with optional Face ID, Touch ID, or device passcode App Lock, automatic app-switcher privacy blur, optional screenshot prevention, and discreet lock-screen reminders that never display sin details.
>
> **GUIDED EXAMINATIONS OF CONSCIENCE**
> • Quick Examination (~5 min) for regular confession
> • Full Ten Commandments with tradition-authentic numbering (Augustinian or Septuagint/Philonic)
> • State of Life packs (Single, Married, Parent, Teen/Student, Clergy/Religious)
> • Beatitudes & Works of Mercy Gospel examination
> • Tradition-specific packs: Catholic Five Precepts & Seven Capital Sins, Orthodox Eight Principal Passions, Anglican Baptismal Covenant, and Lutheran Table of Duties (Haustafel)
> • Switch effortlessly between Checklist view (with instant search and section jump chips) and distraction-free Guided Cards
> • Built-in Mortal Sin Discernment guide (CCC §§1857–1860, 1735) with calm pastoral notes and compassionate crisis-support links
>
> **TRUE-BLACK OLED BOOTH MODE**
> Designed specifically for dimly lit confessionals, Booth Mode uses a pure-black canvas with warm, readable serif typography so your screen stays gentle on the eyes without glare. Walk step by step through Begin, Confess, Contrition, and Seal—tap items as you speak them, switch Acts of Contrition inline, optionally dim the screen or veil it with a one-tap Privacy Shield, and record your confession and assigned penance with instant Undo.
>
> **FOUR CHRISTIAN TRADITIONS**
> Opens in Roman Catholic mode by default (2023 Revised Order of Penance, Augustinian Decalogue, Acts of Contrition, and optional Enchiridion Indulgentiarum Norms 18 & 20 Plenary Indulgence tracker). Switch anytime in Settings to Eastern Orthodox (Slavic & Greek/Byzantine rites), Anglican/Episcopal (Book of Common Prayer Forms One & Two), or Lutheran (Small Catechism & Lutheran Service Book).
>
> **SPIRITUAL JOURNAL & DAILY EXAMEN**
> Reflect nightly with St. Ignatius of Loyola's five-step Daily Examen, Ignatian Discernment of Spirits (with Consolation/Desolation guidance and Rule 5 guardrails), and Spiritual Direction session notes. Search past reflections and export cleanly formatted Markdown (.md) locally whenever you choose.
>
> **FIRST CONFESSION & FAMILY MODE**
> Includes an optional First Confession Mode tailored for younger penitents preparing with a parent or guardian, hiding adult examination packs and securing family settings behind an optional 4-digit Parent PIN (with device biometric/passcode recovery).
>
> *Pastoral Notice: Confessitron is a private devotional and reflection aid. It does not replace sacramental absolution with a priest or pastor, nor does it provide medical, psychiatric, or crisis intervention services.*

### Keywords (97 / 100 chars)
`catholic,examen,conscience,reconciliation,prayer,ignatian,journal,orthodox,anglican,lutheran,rite`

### App Review Notes (Paste into App Store Connect)
> **No Account Required / Local-Only Utility**
> Confessitron requires no sign-in, account, subscription, or user backend. All core features work immediately on launch and remain stored locally on the device.
>
> **Testing Walkthrough (< 60 seconds)**
> 1. Step through (or tap Skip on) the 3-step Onboarding flow.
> 2. Open the **Examine** tab → **Quick Examination** → tap any prompt's severity pill → tap **Review** → **Save to Confession List** → **Enter Booth Mode** to test the full 4-step OLED confessional walkthrough (Begin, Confess, Contrition, Seal), tap-to-mark spoken checklist, inline brightness dimmer, one-tap Privacy Shield, and one-tap Confession recording with Undo.
> 3. Tap the **Settings** gear icon (top-right on **Today**) to switch among **Roman Catholic**, **Eastern Orthodox**, **Anglican/Episcopal**, and **Lutheran** traditions, enable **First Confession Mode** + optional **4-digit Parent PIN** (with device biometric/passcode recovery), test local reminders, or export the Spiritual Journal as Markdown (`.md`).
>
> **Permissions & Export Compliance**
> • **Face ID (`NSFaceIDUsageDescription`):** Optional and strictly user-initiated via Onboarding or Settings using Apple's `LocalAuthentication` framework (`disableDeviceFallback: false`).
> • **Local Notifications:** Never requested on cold launch; requested only when a user toggles a reminder ON. Scheduled locally (`UNUserNotificationCenter`, remote push disabled) with discreet neutral copy that never exposes sin or journal details.
> • **Encryption (`ITSAppUsesNonExemptEncryption: false`):** No custom or non-exempt encryption is used. The optional Parent PIN uses one-way salted SHA-256 hashing stored in iOS Keychain (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`).

### Apple Age Rating Questionnaire (Target: `13+`)
- **Mature / Suggestive Themes:** Infrequent / Mild *(non-graphic moral-theology examination prompts citing the Catechism)*
- **Alcohol, Tobacco, or Drug Use or References:** Infrequent / Mild *(2 brief moral reflection prompts on intemperance/substance abuse)*
- **All Violence, Sexual Content/Nudity, Horror, Gambling, Profanity, Medical Info, UGC/Social Media, Unrestricted Web Access, Made for Kids:** None / No

### Apple App Privacy Nutrition Labels
- Select **No, we do not collect data from this app** → displays **Data Not Collected**.

### Screenshot Reminders (Guidelines 2.3.7 & 2.3.8)
- Capture real-device screens on **iPhone 6.9"** and **iPad 13" / 11"** (Today, Examine, OLED Booth Mode, Journal, Multi-Tradition Settings).
- Never include `"Free"`, `"$0"`, `"For Kids"`, or `"For Children"` in screenshot overlays or captions.

---

## Part 2 — Google Play Console Submission Guide

- **Package Name:** `com.dialalex.confessitron`
- **Target SDK:** API 36 (Android 16) · **Min SDK:** API 24 · **Edge-to-Edge & Large-Screen Ready**
- **Blocked Permissions Verified:** `READ_MEDIA_IMAGES`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW`, `WRITE_SETTINGS` all blocked via `android.blockedPermissions`.
- **Backup Exclusion Verified:** `allowBackup="false"`, `fullBackupContent="false"`, and Android 12+ `dataExtractionRules` excluding both `<cloud-backup>` and `<device-transfer>`.

### Google Play Console Form Answers
- **Data Safety (`App content → Data safety`):**
  - Since `expo-updates` performs anonymous OTA stability checks against `u.expo.dev` using a non-personal random installation UUID (`EAS-Client-ID`), declare **Yes → Device or other IDs** (Collected: **Yes**, Shared: **No**, Processed ephemerally: **No**, Required: **Yes**, Purpose: **App functionality**, Encrypted in transit: **Yes**). *(Zero personal, spiritual, or journal data is ever collected or shared.)*
  - **Privacy Policy URL:** `https://probalex.github.io/ConfessionalExamination/privacy.html`
- **Advertising ID:** **No** (verified zero `AD_ID` permission across all manifests).
- **App Access:** **All functionality available without restrictions** (no login wall).
- **Ads / Health / Government / Financial:** **No** / **None**.
- **Target Audience:** Select **13–15, 16–17, 18 and over** (parent-configured First Confession Mode rather than Kids-primary targeting).
- **IARC Content Rating:** Category *Reference / Lifestyle* → Expected **ESRB Everyone / PEGI 3**.
- **Personal Play Account Closed Testing Requirement:** Upload signed AAB (`eas build -p android --profile production`) to **Closed testing**, maintain **≥ 12 opted-in testers** (recruit 16–20 as buffer) continuously for **14 consecutive days**, then click **Apply for production**.
