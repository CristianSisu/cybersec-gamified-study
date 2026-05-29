/*
 * pid.js
 * -----------------------------------------------------------------------------
 * Participant ID generation, persistence, and condition allocation.
 *
 * Decisions worth defending in the dissertation:
 *
 *  1. PID generation uses crypto.getRandomValues, NOT Math.random. This gives
 *     a cryptographically-strong sample from the alphabet, which avoids the
 *     statistical bias that Math.random can introduce on some engines, and
 *     makes accidental PID collisions vanishingly unlikely for a study of
 *     this size (FR-3).
 *
 *  2. Storage uses sessionStorage, not localStorage. sessionStorage clears
 *     when the tab closes, so no participant data persists on a shared
 *     machine (FR-3, NFR-2).
 *
 *  3. Condition allocation does NOT use Math.random (FR-5). Instead, we sum
 *     the char codes of the PID and take mod 2: even -> control,
 *     odd -> gamified. Because the PID is itself drawn from a uniform random
 *     alphabet, this gives a roughly 50/50 split across participants without
 *     a separate randomness call. A query-string override (?condition=...)
 *     is honoured first, so pilot testing or specific recruitment links can
 *     force a condition.
 * -----------------------------------------------------------------------------
 */

(function () {
  const cfg = window.CSGS_CONFIG;
  if (!cfg) {
    throw new Error("config.js must load before pid.js");
  }

  /**
   * Generate an 8-character alphanumeric PID using crypto.getRandomValues.
   * The alphabet excludes visually ambiguous characters (0/O, 1/I).
   */
  function generatePid() {
    const alphabet = cfg.pid.alphabet;
    const length = cfg.pid.length;
    const bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    let out = "";
    for (let i = 0; i < length; i++) {
      // Modulo bias is negligible at this length and alphabet size.
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  }

  /**
   * Get-or-create the participant's PID. Idempotent within a session.
   */
  function getOrCreatePid() {
    const key = cfg.storageKeys.pid;
    let pid = sessionStorage.getItem(key);
    if (!pid) {
      pid = generatePid();
      sessionStorage.setItem(key, pid);
    }
    return pid;
  }

  /**
   * Determine condition from PID (or honour a query-string override).
   * Returns "gamified" or "control".
   */
  function allocateCondition(pid) {
    // Override path: ?condition=gamified or ?condition=control on any page in
    // the flow. Useful for pilot tests and for forcing a specific arm.
    const params = new URLSearchParams(window.location.search);
    const override = params.get("condition");
    if (override === "gamified" || override === "control") {
      return override;
    }

    // Deterministic-from-PID allocation. No Math.random.
    let sum = 0;
    for (let i = 0; i < pid.length; i++) {
      sum += pid.charCodeAt(i);
    }
    return sum % 2 === 0 ? "control" : "gamified";
  }

  /**
   * Persist the chosen condition so the artefact pages can read it back.
   */
  function rememberCondition(condition) {
    sessionStorage.setItem(cfg.storageKeys.condition, condition);
  }

  function readCondition() {
    return sessionStorage.getItem(cfg.storageKeys.condition);
  }

  /**
   * Substitute {{PID}}, {{CONDITION}}, {{SCORE}}, {{TIME}} tokens in a Form URL.
   */
  function buildFormUrl(template, values) {
    return template
      .replace("{{PID}}", encodeURIComponent(values.pid || ""))
      .replace("{{CONDITION}}", encodeURIComponent(values.condition || ""))
      .replace("{{SCORE}}", encodeURIComponent(values.score != null ? String(values.score) : "0"))
      .replace("{{TIME}}", encodeURIComponent(values.time != null ? String(values.time) : "0"));
  }

  // Public API.
  window.CSGS = window.CSGS || {};
  window.CSGS.pid = {
    generatePid,
    getOrCreatePid,
    allocateCondition,
    rememberCondition,
    readCondition,
    buildFormUrl,
  };
})();
