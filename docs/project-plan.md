# Project Plan — One Page Summary

**Module**: QHO634 — Computing Project (BSc Hons Computing)
**Researcher**: Cristian Sisu &middot; **Supervisor**: [Supervisor name]
**Ethics application**: 004268 (approved) &middot; **Submission**: 5 June 2026

---

## Working title

*Comparing gamified and text-based delivery of cybersecurity awareness training — a between-subjects evaluation.*

## Research question

Does a gamified web artefact produce better post-test knowledge gain and self-reported engagement than a content-equivalent static study guide?

## Hypotheses

- **H1** &mdash; Knowledge gain (post-test − pre-test) is higher in the gamified arm than in the control arm.
- **H2** &mdash; Self-reported engagement is higher in the gamified arm.
- **H3** &mdash; Time-on-task differs between arms (direction undecided).

## Design

Between-subjects, two arms (gamified / control). Content held constant; only the interaction layer differs. Participants are allocated deterministically from a randomly-generated participant ID (no `Math.random`), balanced ~50/50 over 10,000 synthetic IDs. A pilot will be run before live recruitment.

## Materials

- **Web artefact** (HTML/CSS/vanilla JS, GitHub Pages, HTTPS): landing/consent &rarr; participant ID &rarr; pre-test &rarr; assigned arm &rarr; post-test.
- **Gamified arm**: 12 multiple-choice scenarios with immediate feedback, points (10 each), progress bar, three sub-domain badges (Password Pro, Phishing Spotter, Privacy Guardian), completion screen.
- **Control arm**: identical 12 scenarios as a continuous, annotated study guide. No interactivity.
- **Question bank**: 12 items, 4 per sub-domain (passwords, phishing, privacy). Fixed across arms.
- **Pre/post-test instruments**: Microsoft Forms hosted on the Solent O365 tenant. Hidden URL parameters carry PID, condition, score, and time-on-task.

## Participants and sampling

- **Inclusion**: aged 18+, English-speaking, internet access.
- **Recruitment channels**: Solent SU notice board; Computing mailing list; LinkedIn; r/SampleSize; word-of-mouth.
- **Target sample**: 30+ completed responses per arm (60+ total).
- **Compensation**: none.

## Procedure (per participant, ~15–20 minutes)

1. Read participant information and tick consent.
2. Receive an 8-character participant ID; complete the pre-test on Microsoft Forms.
3. Complete the assigned learning activity (gamified or control).
4. Complete the post-test on Microsoft Forms.

## Ethics summary

- No personally identifying information collected by the artefact.
- Anonymous PID links pre-test, learning activity, and post-test responses.
- All client-side state in `sessionStorage` (clears on tab close); no cookies; no third-party analytics.
- Right to withdraw at any time by closing the tab; incomplete sessions retain no data.
- Data stored on Solent's Microsoft 365 tenant.

## Analysis plan

- **H1 (knowledge gain)**: independent-samples t-test (Mann-Whitney U if assumptions fail); Cohen's d.
- **H2 (engagement)**: Mann-Whitney U on Likert scores.
- **H3 (time-on-task)**: independent-samples t-test.
- &alpha; = 0.05, two-tailed. Effect sizes reported alongside p-values.

## Timeline (high-level)

| Milestone | Target |
|---|---|
| Artefact build complete | Done |
| Pilot test (n=2–3) | Week of [DATE] |
| Forms wired, deployed, recruitment opens | Week of [DATE] |
| Data collection (2 weeks) | [DATES] |
| Analysis and Results/Methodology chapters | Following week |
| Full draft to supervisor | ~1 week before submission |
| Submission | 5 June 2026 |

## Deliverables

- Working web artefact (public GitHub Pages URL).
- Anonymised dataset and analysis script/output.
- Dissertation document (Introduction, Literature Review, Methodology, Implementation, Results, Discussion, Conclusion).
- Manual test plan and project documentation.

## Key risks and mitigations

| Risk | Mitigation |
|---|---|
| Under-recruitment (N < 30 per arm) | Extend recruitment window by 1 week; fall back to paid panel (Prolific, ~£40). |
| Drop-out between pre- and post-test | Brief introduction; total task &lt;20 min; one mid-window reminder. |
| Browser blocks Forms redirect | Documented manual link on `post.html` already serves the same purpose. |
| Allocation imbalance | Verified 50.02/49.98 split across 10,000 synthetic IDs; monitored during recruitment. |
| Question difficulty too uniform | Pilot will surface this; question bank is decoupled and trivially editable. |
