# Fieldmark

**Fieldmark** is a student discovery, opportunity directory, and privacy-first hybrid AI reflection platform built initially for Obafemi Awolowo University (OAU) students. It helps students explore emerging fields without career lock-in, discover real campus opportunities with transparent publisher attribution, and reflect privately with on-device-first AI.

> Built for **Ryze Hacks 2026** (AI in Education · Student Wellbeing & Productivity · Accessible Education).  
> Ready-to-paste Devpost form copy and demo walkthrough live in [`RYZE_HACKS_2026_SUBMISSION.md`](./RYZE_HACKS_2026_SUBMISSION.md).

---

## Key Capabilities

- **Public Field Discovery (`/fields`, `/`):** Seven non-restrictive starting pathways (*Software & Digital Systems*, *Hardware & Engineering*, *Civic Impact & Policy*, *Research & Lab Inquiry*, *Design & Storytelling*, *Campus Ventures*, and *Sports & Physical Activities*) browsable without creating an account.
- **Live Opportunities Directory (`/opportunities`, `/opportunities/:opportunityId`):** Multi-facet filtering across keyword, category, canonical type, attendance format (`in-person`, `hybrid`, `online`), location, and effective `WAT` status (`open`, `upcoming`, `closed`, `expired`). Separates publisher attribution (*"Created by [Organisation Name]"*) from administrator verification status and validates `https://` registration links.
- **Privacy-First Hybrid AI Companion (`/discover`):**
  - **Interest Discovery Assistant:** Broadens curiosity into related fields, exploratory questions, and activity types without prescribing career verdicts.
  - **Experience Reflection Assistant:** Extracts themes, skills practiced, and gentle next steps while enforcing both profile-level cloud consent and an extra per-action cloud confirmation gate.
  - **Grounded Development Suggestions:** Recommends opportunities strictly from retrieved published Cloud Firestore listings (`publicationStatus === 'published'`), discarding any unverified or fabricated IDs.
  - **Inference Boundary:** Defaults to `ONLY_ON_DEVICE` (Chrome Prompt API `LanguageModel` with user-triggered download progress) for guests and unconsented users; unlocks `PREFER_ON_DEVICE` with `gemini-4-hydrogen` (`GoogleAIBackend` via `firebase/ai`) only when signed in and consented.
- **Private Student Workspace (`/workspace`, `/profile`):** Separate *Saved* and *Interested* lists, self-reported completion records, strictly private student reflections, community experience submissions (moderated before public display), and dismissible in-app notifications with validated internal deep links.
- **Backend-Enforced Organiser & Admin Portals (`/organiser`, `/admin`):** Fail-closed route guards backed by Cloud Firestore `organisers/{uid}` and `admins/{uid}` role documents, plus atomic `writeBatch` audit logging (`adminAuditLogs`) for organisation verification, experience moderation, report resolution, and role grants/suspensions.
- **Event-Driven Notifications (`functions/`):** 2nd Gen Cloud Functions (`onOpportunityCreated`, `onOpportunityUpdated`, `onExperienceUpdated`, `onOrganisationUpdated`, and `sendUpcomingDeadlineReminders` scheduled every 6 hours in `Africa/Lagos`) with optional Resend email delivery.

---

## Architecture Overview

```text
┌──────────────────────────────────────────────────────────────────────┐
│                   FIELDMARK CLIENT (React 19 + Vite)                 │
│                                                                      │
│  Public Discovery        Student Workspace        Role Portals       │
│  • Home & 7 Fields       • Saved & Interested     • Organiser        │
│  • Directory Filters     • Completion History     • Admin & Audit    │
│  • Detail & Reporting    • Private Reflections                       │
└──────────────┬─────────────────────────────────┬─────────────────────┘
               │                                 │
               ▼                                 ▼
┌──────────────────────────────┐  ┌────────────────────────────────────┐
│  HYBRID AI COMPANION         │  │  FIREBASE BACKEND & SECURITY       │
│  • Default: ONLY_ON_DEVICE   │  │  • Firebase Auth + App Check       │
│    (Chrome Prompt API)       │  │  • Named Firestore Database        │
│  • Opt-in: PREFER_ON_DEVICE  │  │  • Fail-Closed Security Rules      │
│    (Gemini gemini-4-hydrogen)│  │  • Atomic Admin Audit Logs         │
│  • Reflection Per-Action Gate│  │  • Cloud Functions v2 + Resend     │
│  • Strict Firestore Grounding│  │    (Reminders & Match Alerts)      │
└──────────────────────────────┘  └────────────────────────────────────┘
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router 7, Tailwind CSS v4, Lucide icons
- **Backend & Data:** Firebase Authentication, Cloud Firestore (named database), Firebase App Check (reCAPTCHA v3 / debug token support), Cloud Firestore Security Rules (`firestore.rules`)
- **AI & Hybrid Inference:** Firebase AI Logic (`firebase/ai`), Chrome On-Device Prompt API (`window.LanguageModel`), Google Gemini (`gemini-4-hydrogen`)
- **Cloud Automation & Email:** 2nd Gen Firebase Cloud Functions (`functions/`), Cloud Scheduler, Resend (`RESEND_API_KEY` via Secret Manager)
- **Testing & Quality:** Node native test runner (`tsx --test`), `@firebase/eslint-plugin-security-rules`, `@firebase/rules-unit-testing`, Playwright E2E

---

## Local Setup & Verification

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env.local` for local customization if needed:
- `VITE_USE_FIREBASE_EMULATOR=false` (optional; keep `false` or unset to connect to the live Firebase project, or set to `true` when running local Auth/Firestore emulators)
- `VITE_RECAPTCHA_SITE_KEY` (required for production App Check builds; see [`RELEASE_AND_OPERATIONS.md`](./RELEASE_AND_OPERATIONS.md))

### 3. Run Development Server
```bash
npm run dev
```
Serves the app at `http://localhost:3000`.

### 4. Build, Lint & Test Commands
```bash
# Type-check and production build
npm run lint
npm run build

# Lint Cloud Firestore security rules and verify draft parity
npm run lint:rules

# Run validation unit suites
npx tsx --test \
  tests/accountValidation.test.ts \
  tests/hybridAiValidation.test.ts \
  tests/notificationAndReportValidation.test.ts \
  tests/opportunityValidation.test.ts \
  tests/participationValidation.test.ts \
  tests/roleAndAccess.test.ts
```

For production App Check, Firebase Blaze Cloud Functions deployment, Resend secrets, PITR backups, and monitoring setup, see [`RELEASE_AND_OPERATIONS.md`](./RELEASE_AND_OPERATIONS.md).
