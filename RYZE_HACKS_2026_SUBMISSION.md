# Fieldmark — Ryze Hacks 2026 Submission Kit

Copy and paste the sections below directly into your **Devpost** submission form for **Ryze Hacks 2026** (deadline: **December 17, 2026 at 11:45 PM PST**).

---

## 1. Basic Form Fields

### Project Title
```text
Fieldmark
```

### Elevator Pitch (Short Tagline)

**Recommended (114 characters):**
```text
Privacy-first student field discovery, verified campus opportunities, and on-device-first AI reflection for students.
```

**Alternative A — Focus on AI in Education + Wellbeing (116 characters):**
```text
Explore seven open fields, find verified campus opportunities, and reflect privately with on-device-first hybrid AI.
```

**Alternative B — Direct Problem/Solution (118 characters):**
```text
Helping university students discover real opportunities and reflect privately without career lock-in or cloud leaks.
```

### Theme Selection
- **Primary Theme:** **AI in Education**
- **Cross-Cutting Support:** **Student Wellbeing and Productivity** & **Accessible Education**

### Required Links & IDs
- **Ryze Submission ID:** Register/sign in at `https://ryzeapp.org/hackathon`, copy your Ryze Submission ID, and paste it into the Devpost **"Ryze Submission ID"** field.
- **Try It Out / Live Demo URL:** `https://ais-pre-bys6x5jhognqc2x2v6bx3w-224750546802.europe-west2.run.app`
- **Code Repository URL:** Make sure your GitHub repository is set to **Public** before submitting.
- **Demo Video URL:** Upload a **<= 3-minute** screen recording with voiceover to **YouTube** or **Vimeo** (set visibility to **Public** or **Unlisted**—never Private).

### Built With (Tools, APIs, and AI Models Used)
Paste these into the Devpost **Built With** field and tools section:
- `react` (React 19)
- `typescript`
- `vite`
- `tailwindcss` (Tailwind CSS v4)
- `firebase` (Firebase Authentication, Named Cloud Firestore Database, App Check with reCAPTCHA v3, Security Rules)
- `firebase-ai-logic` (Firebase AI Logic Hybrid Inference SDK)
- `gemini-4-hydrogen` (Cloud AI fallback model via Google AI backend)
- `chrome-prompt-api` (Browser `LanguageModel` on-device inference)
- `cloud-functions-v2` (Firebase Functions v2 & Cloud Scheduler)
- `resend` (Transactional deadline & match email alerts)
- `playwright` & `node-test-runner`

---

## 2. Project Story (Copy-Paste Ready Markdown + LaTeX)

Copy everything inside the section below into the Devpost **Project Story** editor:

````markdown
## Inspiration

Students often hear about hackathons, research assistantships, civic fellowships, and workshops through scattered group chats or expiring flyers—long after deadlines close. At the same time, young learners face early pressure to lock into a single career label, and many students hesitate to journal honestly about their growth when AI tools send every personal reflection to remote cloud servers by default.

We built **Fieldmark** (initially prototyped for students at Obafemi Awolowo University) to solve three connected problems under **AI in Education**, **Accessible Education**, and **Student Wellbeing and Productivity**:
1. **Fragmented, unverified discovery:** Students need one public directory of real opportunities where who published a listing is never confused with whether administrators verified the organisation.
2. **Exploratory wellbeing without lock-in:** Students learn better and feel less burnout when exploration stays open-ended across seven starting pathways rather than forcing rigid career verdicts.
3. **Private-by-default AI reflection:** Students should be able to explore interests and reflect on experiences with browser on-device AI first, keeping private thoughts off cloud servers unless they explicitly opt in.

## What it does

Fieldmark combines public campus discovery, a private student workspace, hybrid on-device/cloud AI companions, and role-scoped administration in one web application:

- **Public Field & Opportunity Discovery (No Login Required):** Anyone can explore seven non-restrictive starting categories—*Software & Digital Systems*, *Hardware & Engineering*, *Civic Impact & Policy*, *Research & Lab Inquiry*, *Design & Storytelling*, *Campus Ventures*, and *Sports & Physical Activities*—and filter live Cloud Firestore listings by keyword, category, opportunity type, format (`in-person`, `hybrid`, `online`), location, and status (`open`, `upcoming`, `closed`, `expired`) using West Africa Time (`WAT`) dates.
- **Transparent Attribution vs. Verification:** Every listing displays *"Created by [Organisation Name]"* separately from whether Fieldmark administrators have verified that organisation, and links directly to validated `https://` official registration pages.
- **Three-Tool Hybrid AI Companion:**
  1. *Interest Discovery Assistant* widens curiosity into related fields, exploratory questions, and activity types without locking the student into a track.
  2. *Experience Reflection Assistant* helps students extract themes, skills practiced, and gentle next steps from personal reflections.
  3. *Development Suggestions* recommends real opportunities retrieved exclusively from published Cloud Firestore listings.
- **Private Student Workspace:** Signed-in students manage separate *Saved* and *Interested* lists, log self-reported completion records, write strictly private reflections (never readable by organisers or admins), submit community experiences for moderation, and manage in-app notifications.
- **Organiser & Admin Portals:** Backend-verified active organisers publish and manage listings for their organisation, while administrators review reported content, verify organisations, moderate submitted experiences, and record atomic audit log entries.

## How we built it

- **Frontend & Accessible Design System:** Built with **React 19**, **TypeScript**, **Vite**, **React Router**, and **Tailwind CSS v4** using our Daylight Mist Studio interface—high-contrast typography (`Outfit`, `Plus Jakarta Sans`, `IBM Plex Mono`), keyboard-focus-trapped mobile navigation (`Escape` and `Tab` restoration), $\ge 44\text{px}$ interactive targets, and explicit loading, empty, and error recovery states.
- **Firebase Auth, Named Firestore & Fail-Closed Security Rules:** User profiles separate public display fields from private settings (academic metadata, notification preferences, and cloud AI consent). Role markers (`organisers/{uid}`, `admins/{uid}`) are enforced strictly in Cloud Firestore security rules and evaluated fail-closed on privileged routes. Every admin mutation uses an atomic `writeBatch` paired with an immutable entry in `adminAuditLogs`.
- **Privacy-First Hybrid AI Routing (`firebase/ai`):** Before calling any model, Fieldmark resolves the inference mode deterministically from user authentication $u \in \{0,1\}$, profile cloud consent $c \in \{0,1\}$, and an additional per-action reflection gate $g \in \{0,1\}$ (with $r \in \{0,1\}$ indicating the Reflection tool):

$$\text{Mode}(u, c, r, g) = \begin{cases} \texttt{PREFER\_ON\_DEVICE} & \text{if } u = 1 \land c = 1 \land (r = 0 \lor g = 1) \\ \texttt{ONLY\_ON\_DEVICE} & \text{otherwise} \end{cases}$$

When cloud fallback is permitted and needed, Firebase AI Logic invokes **`gemini-4-hydrogen`** (`GoogleAIBackend`) with strict JSON schemas; otherwise, it runs locally via Chrome's **`LanguageModel`** Prompt API (with a user-triggered local model download progress bar) and always surfaces the actual inference source returned by the SDK.

- **Zero-Hallucination Opportunity Grounding:** For Development Suggestions, candidate listings are first filtered to published Firestore documents $P$. Every model recommendation ID $id \in \hat{R}$ is accepted if and only if it matches a retrieved published document and is not duplicated:

$$R_{\text{grounded}} = \left\{ o \in P \;\middle|\; o.\text{id} \in \hat{R} \land o.\text{publicationStatus} = \text{'published'} \right\}, \quad |R_{\text{grounded}}| \le 5$$

Any unverified or draft ID emitted by the model is stripped and counted transparently as discarded.
- **Event-Driven Notifications (2nd Gen Cloud Functions + Resend):** Firestore v2 triggers (`onOpportunityCreated`, `onOpportunityUpdated`, `onExperienceUpdated`, `onOrganisationUpdated`) and a scheduled reminder job (`sendUpcomingDeadlineReminders`, running every 6 hours in `Africa/Lagos`) generate deduplicated in-app notifications and preference-gated transactional emails via Resend.

## Challenges we ran into

1. **Enforcing fail-closed multi-role boundaries:** Ensuring ordinary student accounts can never self-assign organiser or administrator roles required matching client guards with strict Cloud Firestore rule checks and keeping role lookup errors blocked rather than defaulting to access.
2. **Preventing AI hallucinations and accidental cloud leaks:** LLMs can invent plausible-sounding event IDs or URLs, and on-device browser APIs vary across browsers. We built strict schema parsers, Firestore set-intersection grounding, explicit per-action confirmation for private reflections, and clear diagnostic messages for App Check `401`, quota `429`, and unsupported browser states.
3. **Keeping Firestore rules and backend triggers aligned:** Synchronizing string-length limits, HTTPS URL validation, and `writeBatch` audit rules between frontend TypeScript validators, `firestore.rules`, and Cloud Functions tests took disciplined shared validation and automated rule linting.

## Accomplishments that we're proud of

- **Zero invented listings or placeholder traps:** Empty states stay honest when no published opportunities match, and AI suggestions cannot fabricate events, organisations, or external URLs.
- **Strict privacy enforcement:** Guests and unconsented students are locked to `ONLY_ON_DEVICE`, and private student reflections require an extra per-action confirmation before ever allowing cloud fallback.
- **End-to-end verification:** Verified with **34 unit tests** covering account validation, hybrid AI grounding/privacy rules, opportunity WAT date/URL validation, participation records, role access, and moderation workflows—alongside security rules linting (`eslint` + byte-parity checks) and Playwright E2E specs.
- **Cohesive, accessible visual craft:** Redesigned the entire interface with an editorial layout, candid documentary campus photography, and clean typographic category banners.

## What we learned

- Separating **publisher attribution** from **organisation verification** makes campus opportunity directories far clearer for students without blocking grassroots clubs from sharing events.
- Hybrid on-device + cloud AI requires honest status reporting: showing whether Chrome's local `LanguageModel` is available, downloadable, or unsupported—and labeling the real inference source on every response—builds user trust far better than hiding how AI ran.
- Designing security rules and client validators together from day one prevents subtle validation mismatches later.

## What's next for Fieldmark

- **Activate production Cloud Functions & email delivery:** Upgrade the Firebase project to Blaze, register `RESEND_API_KEY` in Secret Manager, and deploy the 2nd Gen triggers and 24h/48h `Africa/Lagos` deadline reminder scheduler.
- **Enforce production App Check:** Register the live hosting domain in Google reCAPTCHA Admin (`v3`) and enable App Check enforcement across Firestore, Auth, and Firebase AI Logic.
- **Campus rollout & remaining category photography:** Onboard verified student clubs and labs at Obafemi Awolowo University and capture/add matching documentary photography for the remaining two starting categories (*Campus Ventures* and *Sports & Physical Activities*).
````

---

## 3. Demo Video Script (2 Minutes 40 Seconds — Under 3:00 Limit)

Keep your screen recording crisp at 1080p, zoom browser to 100%, and follow this exact timeline:

1. **0:00 – 0:25 | Hook & Problem (Home Page)**
   - Show the **Fieldmark** homepage.
   - Voiceover: *"Hi, I'm [Your Name], and this is Fieldmark—built for Ryze Hacks 2026. University students often miss workshops, fellowships, and labs in scattered chats, feel pressured into rigid career labels early, and hesitate to reflect honestly when AI tools send private thoughts to the cloud. Fieldmark fixes that with open field discovery, verified campus listings, and privacy-first hybrid AI."*
2. **0:25 – 0:55 | Open Exploration & Live Directory (`/fields` & `/opportunities`)**
   - Click **Explore Fields**, filter domain groups, then click into **Opportunities Directory**.
   - Show keyword, format, status, and category filters. Point out the *"Created by [Organisation]"* attribution separate from verification status and `https://` official registration links.
3. **0:55 – 1:40 | Hybrid AI Companion & Privacy Boundary (`/discover`)**
   - Open **Discover** (`Fieldmark AI`).
   - Show the **Device Model Status** panel (on-device Chrome Prompt API status + explicit cloud consent posture).
   - Run **Interest Discovery** with a cross-disciplinary prompt (e.g., *"I enjoy campus journalism and data projects"*), showing structured exploratory questions and the inference source badge.
   - Show **Experience Reflection** and highlight the extra per-action cloud confirmation checkbox protecting private reflections, then show **Development Suggestions** grounding recommendations strictly to live published Firestore records.
4. **1:40 – 2:15 | Student Workspace & Accountability (`/workspace`, `/profile`, `/organiser` or `/admin`)**
   - Open **Workspace** to show Saved vs. Interested lists, self-reported completion history, private reflections, and notifications.
   - Briefly show **Profile & Interests** (`Cloud AI fallback consent` toggle) and explain fail-closed Organiser/Admin role separation + atomic audit logs.
5. **2:15 – 2:40 | Tech Stack Summary & Closing**
   - Show `/roadmap` or return to Home.
   - Voiceover: *"Fieldmark is built with React 19, TypeScript, Tailwind CSS, Firebase Auth, a named Cloud Firestore database with strict security rules, 2nd Gen Cloud Functions with Resend, and Firebase AI Logic combining Chrome's on-device Prompt API with Gemini `gemini-4-hydrogen`. Thanks for checking out Fieldmark!"*

---

## 4. Recommended Screenshots to Upload to Devpost

Capture 4–5 clean `16:9` screenshots (no browser bookmarks bar or dev tools clutter):
1. **Homepage Hero & AI Companion Deck** (`/`).
2. **Starting Fields Grid** (`/fields`) showing the candid student photography and editorial cards.
3. **Opportunities Directory** (`/opportunities`) showing filters and publisher attribution vs. verification badges.
4. **Hybrid AI Discovery Studio** (`/discover`) showing the on-device/cloud privacy status and grounded recommendations.
5. **Student Workspace** (`/workspace`) showing Saved/Interested, reflections, and notifications.

---

## 5. Pre-Submission Checklist (Do Before Clicking Submit)

- [ ] Register on `https://ryzeapp.org/hackathon` and copy your **Ryze Submission ID** into Devpost.
- [ ] Verify your **GitHub repository** is **Public** and includes the new `README.md`.
- [ ] Test the **Live Demo URL** (`https://ais-pre-bys6x5jhognqc2x2v6bx3w-224750546802.europe-west2.run.app`) in an incognito window to confirm it loads cleanly without console errors or sign-in blockers on public routes.
- [ ] Confirm your **YouTube/Vimeo demo video** is **<= 3:00**, has clear audio, and is set to **Public** or **Unlisted**.
- [ ] Double-check your **team member list** (up to 4, ages 13–22) and **contact email** before submitting prior to **December 17, 2026 at 11:45 PM PST**.
