/*
 * config.js
 * -----------------------------------------------------------------------------
 * Single source of truth for environment-specific URLs and tunable settings.
 * Edit this file (only) when you create the Microsoft Forms — do not change
 * anything else.
 *
 * Microsoft Forms accept URL parameters that pre-fill hidden fields. After you
 * create each Form, open it in edit mode and use "Get pre-filled link". Replace
 * the placeholder values inside a real pre-filled URL with the tokens shown
 * below; the artefact substitutes them at runtime.
 *
 * Tokens:
 *   {{PID}}        — participant ID (8-char alphanumeric, generated client-side)
 *   {{CONDITION}}  — "gamified" or "control"
 *   {{SCORE}}      — final score out of 120 (gamified only; 0 for control)
 *   {{TIME}}       — time on task in whole seconds
 * -----------------------------------------------------------------------------
 */

const CONFIG = Object.freeze({
  // Microsoft Forms URLs (paste the pre-filled link template here, with tokens).
  forms: {
    // Pre-test runs BEFORE participants reach the artefact.
    preTest: "https://forms.office.com/Pages/ResponsePage.aspx?id=zeSE1hpJd0W_M1RkeNcuPPquJaPrwtNIiMNRKgL3t5lUQlBRWkJBRFg5QVpBVzhZWFFCOEhYVkRNRC4u&r8abbf561aa1147fca67fcba7b76aeb5b={{PID}}&rc1d0b11c013846e2b251f8cb55925922={{CONDITION}}",

    // Post-test runs AFTER the artefact, so it also receives score and time.
    postTest: "https://forms.office.com/Pages/ResponsePage.aspx?id=zeSE1hpJd0W_M1RkeNcuPPquJaPrwtNIiMNRKgL3t5lUM05XRlpIVTBaRU5PM1U0T1lEWFlJN0U0Vy4u&r632057bf403e49b28de594f5dc2bb38a={{PID}}&r21bd5552e5b244728c98da32143f5f92={{CONDITION}}&ra41c45a78b304eaf841506afed57df8d={{SCORE}}&r4cc5c6b77d7842149a145c20f32f8d4a={{TIME}}",
  },

  // Quiz behaviour.
  quiz: {
    pointsPerCorrect: 10,        // FR-8
    totalQuestions: 12,          // FR-6
    badgeThreshold: 4,           // FR-15: full marks in a sub-domain
    domains: ["password", "phishing", "privacy"],
  },

  // PID format. 8 alphanumeric chars (FR-3).
  pid: {
    length: 8,
    alphabet: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", // omit 0/O/1/I to reduce confusion when participants copy by hand
  },

  // Storage keys (sessionStorage only — clears on tab close, FR-3).
  storageKeys: {
    pid: "csgs.pid",
    condition: "csgs.condition",
    telemetry: "csgs.telemetry",
    quizState: "csgs.quizState",
  },

  // Path to the question bank, relative to each HTML page.
  questionsUrl: "data/questions.json",
});

// Expose globally for non-module scripts.
window.CSGS_CONFIG = CONFIG;
