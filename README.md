# Cybersecurity Gamified Learning — Dissertation Artefact

A two-arm web study comparing a gamified cybersecurity quiz (Artefact A) against a static study-guide equivalent (Artefact B). Built for QHO634, BSc (Hons) Computing, Southampton Solent University. Ethics application **004268**.

Live site (after deployment): <https://cristiansisu.github.io/cybersec-gamified-study/>

## What it does

1. Landing page collects consent (no PII).
2. An 8-character Participant ID is generated client-side and shown to the participant.
3. The participant is automatically allocated to either the **gamified** or **control** arm.
4. The participant completes a short pre-test on Microsoft Forms (URL pre-filled with their PID and condition).
5. They complete the assigned learning activity:
   - **Gamified**: 12-question quiz with immediate feedback, scoring (10 pts each), progress bar, and sub-domain badges.
   - **Control**: the same 12 scenarios as a continuous, annotated study guide.
6. They complete a post-test on Microsoft Forms (URL pre-filled with PID, condition, score, and time-on-task).

## Tech stack

Plain HTML5 / CSS3 / vanilla JavaScript (ES6+). No frameworks, no build tooling. Hosted as static files on GitHub Pages.

## File structure

```
cybersec-gamified-study/
├── index.html              # Landing + consent (FR-1, FR-2)
├── allocate.html           # PID + condition + pre-test bridge (FR-3, FR-4, FR-5)
├── gamified.html           # Artefact A (FR-6 through FR-10, FR-15)
├── control.html            # Artefact B (FR-11)
├── post.html               # Post-test bridge (FR-13)
├── css/styles.css          # Shared stylesheet (FR-14, NFR-7)
├── js/
│   ├── config.js           # Microsoft Forms URLs and tunables
│   ├── pid.js              # PID generation + condition allocation
│   ├── telemetry.js        # Time-on-task tracking (FR-12)
│   ├── gamified.js         # Quiz logic
│   └── control.js          # Study-guide rendering
├── data/
│   └── questions.json      # 12 items (4 password, 4 phishing, 4 privacy)
├── docs/
│   └── test-plan.md        # Manual test checklist mapped to FR IDs
└── README.md
```

## Run locally

You need Python 3 (any modern version) and a browser.

```bash
git clone https://github.com/CristianSisu/cybersec-gamified-study.git
cd cybersec-gamified-study
python -m http.server 8000
```

Open `http://localhost:8000/` in your browser.

You can force-allocate to a specific arm during testing using a query string on the allocator page:

- `http://localhost:8000/allocate.html?condition=gamified`
- `http://localhost:8000/allocate.html?condition=control`

## Deploy to GitHub Pages

1. Push to a public GitHub repository named `cybersec-gamified-study`.
2. In the repo, go to **Settings → Pages**.
3. Under **Source**, select **Deploy from a branch** and pick `main` / `(root)`.
4. Wait ~1 minute, then open the published URL.

GitHub Pages serves the site over HTTPS automatically (NFR-3).

## Edit the question bank

All 12 items live in [`data/questions.json`](data/questions.json). To change a question, edit that file and refresh — no other code changes are needed (NFR-6).

Each item must have:

```json
{
  "id": "Q1",
  "domain": "password | phishing | privacy",
  "stem": "The question text",
  "options": [
    { "key": "a", "text": "..." },
    { "key": "b", "text": "..." },
    { "key": "c", "text": "..." },
    { "key": "d", "text": "..." }
  ],
  "correct": "a",
  "feedback": "The explanation shown after the participant answers."
}
```

The bank must contain **exactly 12** items (4 in each of the three domains) — `gamified.js` and `control.js` both validate this on load and refuse to start if the count is wrong.

## Wire up Microsoft Forms

You will create two Microsoft Forms (pre-test and post-test) on the Solent O365 tenant, each with hidden text fields for the URL parameters.

### 1. Add hidden fields to each Form

| Pre-test fields    | Post-test fields                       |
|--------------------|----------------------------------------|
| `pid`              | `pid`                                  |
| `condition`        | `condition`, `score`, `time`           |

### 2. Get a pre-filled link

In Forms editor: **... menu → Get pre-filled link**. Fill each field with a placeholder string you can find easily (e.g. `XXXPID`), then click **Get link**.

### 3. Paste into [`js/config.js`](js/config.js)

Replace the placeholder strings (`XXXPID`, `XXXCONDITION`, etc.) in the copied URL with the tokens the artefact substitutes at runtime:

| Token            | Replaced with                                          |
|------------------|--------------------------------------------------------|
| `{{PID}}`        | The participant's 8-character ID                       |
| `{{CONDITION}}`  | `gamified` or `control`                                |
| `{{SCORE}}`      | Final score out of 120 (gamified only; 0 for control)  |
| `{{TIME}}`       | Time on task in whole seconds                          |

Example post-test URL after substitution:

```
https://forms.office.com/Pages/ResponsePage.aspx?id=...&r1d6f...={{PID}}&r02f...={{CONDITION}}&r9bcd...={{SCORE}}&rfa72...={{TIME}}
```

### 4. Test the round-trip

Force the gamified arm in your browser, complete the quiz, click **Continue to post-test**, and check that the Form shows your PID, condition, score and time correctly pre-filled in the hidden fields.

## Privacy and storage

- **No personal data** is collected by this site.
- All client-side state lives in `sessionStorage`, which clears when the tab closes (FR-3, NFR-2).
- No cookies. No third-party analytics. No remote font loads (NFR-2).
- HTTPS is enforced by GitHub Pages (NFR-3).

## Allocation logic — note for the dissertation

Allocation is deterministic from the PID: the sum of the PID's character codes mod 2 gives the arm (`0` = control, `1` = gamified). Because the PID itself is drawn from `crypto.getRandomValues` over a 32-character alphabet, this yields a balanced 50/50 split (validated as 50.02 / 49.98 over a 10,000-PID synthetic test). No `Math.random` is used at allocation time. A `?condition=` URL override is honoured first, used only for pilot testing.

See [`js/pid.js`](js/pid.js) for the implementation and inline rationale.

## License

This artefact was developed by Cristian Sisu for an undergraduate dissertation. Ask before reusing.
