/*
 * telemetry.js
 * -----------------------------------------------------------------------------
 * Records start/end timestamps and time-on-task per FR-12. Stored as a single
 * JSON object in sessionStorage so it clears with the tab (NFR-2).
 *
 * No data leaves the device — values are read at hand-off and appended as
 * URL parameters to the post-test Microsoft Form (FR-13).
 * -----------------------------------------------------------------------------
 */

(function () {
  const cfg = window.CSGS_CONFIG;
  const KEY = cfg.storageKeys.telemetry;

  function read() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function write(obj) {
    sessionStorage.setItem(KEY, JSON.stringify(obj));
  }

  function start() {
    const t = read();
    if (!t.start_time) {
      t.start_time = Date.now();
      t.items_completed = 0;
      write(t);
    }
    return t;
  }

  function recordItem() {
    const t = read();
    t.items_completed = (t.items_completed || 0) + 1;
    write(t);
    return t;
  }

  function end() {
    const t = read();
    t.end_time = Date.now();
    t.time_on_task_seconds = t.start_time
      ? Math.round((t.end_time - t.start_time) / 1000)
      : 0;
    write(t);
    return t;
  }

  function snapshot() {
    return read();
  }

  window.CSGS = window.CSGS || {};
  window.CSGS.telemetry = { start, recordItem, end, snapshot };
})();
