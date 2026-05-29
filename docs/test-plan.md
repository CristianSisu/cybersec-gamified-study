# Manual Test Plan

This is the dissertation-defensible verification checklist. Run it once on desktop Chrome, once on mobile Safari (or Chrome on Android), and once on a 320 px-wide viewport (DevTools → Device toolbar → custom width). Tick each FR/NFR item as it passes. If anything fails, log the steps to reproduce and the actual vs. expected.

> **Setup**: from the repo root run `python -m http.server 8000` and open `http://localhost:8000/`. Open DevTools → Application → Session Storage so you can watch the `csgs.*` keys as they appear.

---

## Functional requirements

### FR-1 — Landing page content
- [ ] `index.html` shows: study purpose, voluntariness statement, researcher contact, age confirmation, consent checkbox.
- [ ] All four sections (Welcome, Voluntariness, Data, Consent) are visible.

### FR-2 — Consent gate
- [ ] On first load, the **Continue** button is disabled (greyed out, not clickable).
- [ ] Ticking the consent checkbox enables the button.
- [ ] Un-ticking the checkbox disables it again.
- [ ] Clicking Continue with the box ticked routes to `allocate.html`.

### FR-3 — PID generation and storage
- [ ] On `allocate.html` first load, an 8-character alphanumeric PID appears.
- [ ] Reloading `allocate.html` in the same tab keeps the same PID (idempotent within a session).
- [ ] DevTools → Application → Session Storage contains key `csgs.pid` with the PID value.
- [ ] **Local Storage** is empty for this site (no `csgs.*` keys there).
- [ ] Closing the tab and reopening `index.html` produces a brand-new PID (sessionStorage cleared).

### FR-4 — PID display and copy
- [ ] PID is displayed in a clearly highlighted block on `allocate.html`.
- [ ] Clicking **Copy** shows the "Copied!" status for ~2 seconds.
- [ ] Pasting (Ctrl+V) into another field reproduces the PID exactly.
- [ ] Instruction to enter PID on each Form is visible.

### FR-5 — Allocation
- [ ] Visiting `allocate.html?condition=gamified` always routes the participant to `gamified.html` after clicking *Begin learning activity*.
- [ ] Visiting `allocate.html?condition=control` always routes to `control.html`.
- [ ] Without an override, allocation is reproducible from a given PID (refresh the same tab → same condition).
- [ ] Sessionstorage shows `csgs.condition` = `gamified` or `control`.
- [ ] Generating ten fresh PIDs (close tab, reopen index, repeat) produces approximately balanced allocation.

### FR-6 — Question bank loading
- [ ] On `gamified.html` and `control.html`, all 12 questions appear (count visually).
- [ ] Tampering with `data/questions.json` (e.g., remove one item) causes both arms to display the "could not be loaded" error message instead of a partial quiz.

### FR-7 — Immediate feedback (gamified only)
- [ ] Clicking an option immediately disables the four buttons.
- [ ] The correct option is highlighted green; if a wrong option was chosen, it is highlighted red and the correct one is also shown green.
- [ ] A feedback panel appears with the explanation text from the question bank.
- [ ] Feedback colour matches outcome (green border for correct, red for incorrect).

### FR-8 — Scoring (gamified only)
- [ ] Each correct answer increments the score pill by exactly 10.
- [ ] Wrong answers do not change the score.
- [ ] The maximum reachable score is 120 (12 × 10).

### FR-9 — Progress (gamified only)
- [ ] Above the question card, the label reads "Question N of 12" and updates each step.
- [ ] The progress bar fills proportionally as questions are answered.
- [ ] On the last question, the Next button reads "See your results".

### FR-10 — Completion screen (gamified only)
- [ ] After answering question 12, the quiz screen disappears and the completion screen appears.
- [ ] Final score is shown out of 120, with percentage.
- [ ] Sub-domain breakdown lists Passwords / Phishing / Privacy each out of 4.
- [ ] **Continue to post-test** button routes to `post.html`.

### FR-11 — Control rendering
- [ ] `control.html` shows three sections in fixed order: Passwords, Phishing, Privacy.
- [ ] Each section contains its 4 items, each with stem, four options (correct one highlighted green and prefixed "Correct answer:"), and an explanation panel.
- [ ] **No** scoring, progress bar, or per-item submit button is visible.

### FR-12 — Telemetry
- [ ] After starting either artefact, sessionStorage `csgs.telemetry` contains `start_time` (ms epoch) and `items_completed: 0`.
- [ ] In gamified, `items_completed` increments to 12 by the end.
- [ ] On the completion screen / Continue click, `csgs.telemetry` gains `end_time` and `time_on_task_seconds`.
- [ ] `time_on_task_seconds` matches the wall-clock duration to within 2 seconds.

### FR-13 — Post-test handoff
- [ ] On `post.html`, hovering or right-clicking the **Open post-test questionnaire** link shows a URL containing `?pid=...&condition=...&score=...&time=...`.
- [ ] In the gamified arm, the `score` parameter equals the final score on the completion screen.
- [ ] In the control arm, the `score` parameter equals 0.
- [ ] The `condition` parameter matches the arm completed.

### FR-14 — Responsive layout
- [ ] At 320 px width: header, cards, buttons, option list all fit without horizontal scrolling. Tap targets ≥ 44 px tall.
- [ ] At 768 px width (tablet): same content, slightly wider cards, no broken layout.
- [ ] At 1920 px width (desktop): main column caps at ~760 px wide, centred, with no overstretched lines.

### FR-15 — Badges (gamified only)
- [ ] Scoring 4/4 in Passwords unlocks the "Password Pro" badge (visible green pill labelled "earned").
- [ ] Scoring 4/4 in Phishing unlocks "Phishing Spotter".
- [ ] Scoring 4/4 in Privacy unlocks "Privacy Guardian".
- [ ] Scoring less than 4/4 in a domain shows the badge as "locked" (grey pill).
- [ ] Unlock animation plays once on completion (or is skipped if `prefers-reduced-motion` is set).

### FR-16 — No leaderboard
- [ ] No leaderboard, ranking, or comparison-to-others UI appears anywhere.

---

## Non-functional requirements

### NFR-1 — Performance
- [ ] DevTools → Network: `index.html`, `allocate.html`, `gamified.html`, `control.html`, `post.html` each finish loading in **under 2 seconds** on a simulated *Fast 3G* throttle.
- [ ] No request to a third-party host appears in the Network panel.

### NFR-2 — No PII / no analytics / no remote fonts
- [ ] No `cookie` header is sent or set anywhere in the flow.
- [ ] No requests to Google Fonts, Google Analytics, Hotjar, or any third party.
- [ ] System font stack rendering on each page (no FOIT/FOUT visible).

### NFR-3 — HTTPS
- [ ] Deployed URL uses `https://` and the browser shows a padlock with no mixed-content warning.

### NFR-4 — Identical content
- [ ] Every question in `data/questions.json` is presented in **both** arms with the same stem, options and explanation text.

### NFR-5 — Order
- [ ] Reloading `gamified.html` repeatedly produces visibly different question orderings (Fisher-Yates shuffle).
- [ ] `control.html` always shows the same fixed order: passwords first (Q1-Q4), then phishing (Q5-Q8), then privacy (Q9-Q12).

### NFR-6 — Modular question bank
- [ ] Editing only `data/questions.json` (e.g., changing the stem of Q1) updates both arms with no JS or HTML changes required.

### NFR-7 — WCAG 2.1 AA
- [ ] Run an automated check in Chrome DevTools → Lighthouse → Accessibility audit on each page; score ≥ 90 with no contrast or keyboard-trap issues flagged.
- [ ] Tab through the landing page: focus moves through links → checkbox → button in a logical order with a visible focus ring (yellow).
- [ ] Tab through the gamified quiz: focus reaches each option button and the Next button.

---

## Cross-arm regression

After completing the gamified arm:
- [ ] Force-allocate to control via `allocate.html?condition=control` and confirm `csgs.quizState.finalScore = 0` after clicking Continue.

After completing the control arm:
- [ ] Force-allocate to gamified via `allocate.html?condition=gamified` and complete; confirm `csgs.quizState.finalScore` reflects the gamified score, not the previous control 0.

---

## Sign-off

| Tester | Browser / device | Date | All items pass? |
|--------|------------------|------|-----------------|
|        |                  |      |                 |
|        |                  |      |                 |
