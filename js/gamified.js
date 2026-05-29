/*
 * gamified.js — Artefact A logic.
 * -----------------------------------------------------------------------------
 * Implements FR-6, FR-7, FR-8, FR-9, FR-10, FR-12, FR-13, FR-15, NFR-5.
 *
 * Flow:
 *   1. Validate the session (PID and condition exist; redirect if not).
 *   2. Fetch the question bank and shuffle it (Fisher-Yates, NFR-5).
 *   3. Render one question at a time. On answer:
 *        - lock options
 *        - colour the correct (green) and, if wrong, the chosen (red)
 *        - show feedback panel with the explanation (FR-7)
 *        - award 10 points if correct (FR-8)
 *   4. Advance via the Next button until all 12 are done.
 *   5. Show the completion screen with final score, percentage,
 *      sub-domain breakdown, and badge unlocks (FR-10, FR-15).
 *   6. Persist final score so post.html can pass it to the post-test
 *      Microsoft Form (FR-13).
 *
 * Design notes for the dissertation:
 *   - Shuffle uses crypto.getRandomValues to avoid Math.random's known
 *     PRNG limitations on some engines, giving each participant a
 *     genuinely independent ordering.
 *   - All randomness here is for *presentation order only*; the question
 *     content and correctness are unchanged, so the two arms remain
 *     content-equivalent (NFR-4).
 *   - We do not persist quiz progress between reloads. A reload restarts
 *     the quiz; this is acceptable for a 5-minute task and avoids a
 *     state-machine cost the dissertation does not need.
 * -----------------------------------------------------------------------------
 */

(function () {
  const cfg = window.CSGS_CONFIG;
  const pidApi = window.CSGS.pid;
  const tel = window.CSGS.telemetry;

  // ---- 1. Session validation ------------------------------------------------
  const pid = sessionStorage.getItem(cfg.storageKeys.pid);
  const condition = pidApi.readCondition();

  if (!pid) {
    // No PID means the participant skipped the landing page. Send them back.
    window.location.replace("index.html");
    return;
  }
  if (condition !== "gamified") {
    // Defensive: if somehow they landed on the wrong arm, route to the right one.
    window.location.replace("control.html");
    return;
  }

  document.getElementById("pid").textContent = pid;
  document.getElementById("score-max").textContent =
    String(cfg.quiz.totalQuestions * cfg.quiz.pointsPerCorrect);
  document.getElementById("final-max").textContent =
    String(cfg.quiz.totalQuestions * cfg.quiz.pointsPerCorrect);

  // ---- 2. State ------------------------------------------------------------
  let questions = [];
  let index = 0;
  let score = 0;
  const perDomain = { password: 0, phishing: 0, privacy: 0 };
  const totalQs = cfg.quiz.totalQuestions;
  const pointsPerCorrect = cfg.quiz.pointsPerCorrect;

  // Cached element references.
  const $ = (id) => document.getElementById(id);
  const els = {
    score: $("score"),
    progressLabel: $("progress-label"),
    progressBar: $("progress-bar"),
    progressBarWrap: $("progress-bar-wrap"),
    stem: $("stem"),
    options: $("options"),
    feedback: $("feedback"),
    feedbackHeadline: $("feedback-headline"),
    feedbackText: $("feedback-text"),
    next: $("next"),
    quizScreen: $("quiz-screen"),
    completeScreen: $("complete-screen"),
    finalScore: $("final-score"),
    finalPct: $("final-pct"),
    bdPassword: $("bd-password"),
    bdPhishing: $("bd-phishing"),
    bdPrivacy: $("bd-privacy"),
    badges: $("badges"),
    continuePost: $("continue-post"),
  };

  // ---- 3. Fisher-Yates shuffle (NFR-5) -------------------------------------
  function shuffle(arr) {
    const a = arr.slice();
    const rnd = new Uint32Array(1);
    for (let i = a.length - 1; i > 0; i--) {
      window.crypto.getRandomValues(rnd);
      const j = rnd[0] % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---- 4. Question rendering -----------------------------------------------
  function renderQuestion() {
    const q = questions[index];

    els.stem.textContent = q.stem;

    // Rebuild option list each time (keeps DOM clean and avoids stale handlers).
    els.options.innerHTML = "";
    for (const opt of q.options) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.key = opt.key;
      btn.textContent = opt.text;
      btn.addEventListener("click", () => onAnswer(q, opt.key, btn));
      li.appendChild(btn);
      els.options.appendChild(li);
    }

    // Progress (FR-9). Bar position reflects answered, not in-flight.
    const answered = index;
    const pct = Math.round((answered / totalQs) * 100);
    els.progressLabel.textContent = `Question ${index + 1} of ${totalQs}`;
    els.progressBar.style.width = pct + "%";
    els.progressBarWrap.setAttribute("aria-valuenow", String(pct));

    // Reset feedback panel and Next button.
    els.feedback.hidden = true;
    els.feedback.classList.remove("correct", "incorrect");
    els.feedbackHeadline.classList.remove("correct", "incorrect");
    els.next.hidden = true;
  }

  function onAnswer(q, chosenKey, chosenBtn) {
    const correct = chosenKey === q.correct;

    // Lock all options and apply correctness colours.
    const buttons = els.options.querySelectorAll(".option-btn");
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.key === q.correct) b.classList.add("correct");
      else if (b === chosenBtn) b.classList.add("incorrect");
    });

    // Score and per-domain tally (FR-8, FR-15).
    if (correct) {
      score += pointsPerCorrect;
      perDomain[q.domain] = (perDomain[q.domain] || 0) + 1;
      els.score.textContent = String(score);
    }

    // Feedback overlay (FR-7).
    const cls = correct ? "correct" : "incorrect";
    els.feedback.classList.add(cls);
    els.feedbackHeadline.classList.add(cls);
    els.feedbackHeadline.textContent = correct ? "Correct" : "Not quite";
    els.feedbackText.textContent = q.feedback;
    els.feedback.hidden = false;

    // Advance affordance.
    els.next.hidden = false;
    els.next.textContent =
      index === totalQs - 1 ? "See your results" : "Next question";
    els.next.focus();

    tel.recordItem();
  }

  els.next.addEventListener("click", () => {
    if (index < totalQs - 1) {
      index += 1;
      renderQuestion();
      // Move keyboard focus to the new question heading.
      els.stem.setAttribute("tabindex", "-1");
      els.stem.focus();
    } else {
      complete();
    }
  });

  // ---- 5. Completion (FR-10, FR-15) ----------------------------------------
  function complete() {
    tel.end();

    // Persist final state so post.html can build the Form URL (FR-13).
    sessionStorage.setItem(
      cfg.storageKeys.quizState,
      JSON.stringify({ finalScore: score, perDomain })
    );

    // Show progress as 100% before swapping screens (visual continuity).
    els.progressBar.style.width = "100%";
    els.progressBarWrap.setAttribute("aria-valuenow", "100");

    // Swap screens.
    els.quizScreen.hidden = true;
    els.completeScreen.hidden = false;

    // Final figures.
    const max = totalQs * pointsPerCorrect;
    els.finalScore.textContent = String(score);
    els.finalPct.textContent = String(Math.round((score / max) * 100));
    els.bdPassword.textContent = String(perDomain.password || 0);
    els.bdPhishing.textContent = String(perDomain.phishing || 0);
    els.bdPrivacy.textContent = String(perDomain.privacy || 0);

    // Badges (FR-15). Names are fixed by the brief; threshold = 4/4.
    const badgeNames = {
      password: "Password Pro",
      phishing: "Phishing Spotter",
      privacy: "Privacy Guardian",
    };
    const threshold = cfg.quiz.badgeThreshold;
    els.badges.innerHTML = "";
    cfg.quiz.domains.forEach((domain) => {
      const span = document.createElement("span");
      span.className = "badge";
      const earned = (perDomain[domain] || 0) >= threshold;
      if (earned) span.classList.add("unlocked");
      span.textContent = badgeNames[domain] + (earned ? " — earned" : " — locked");
      els.badges.appendChild(span);
    });

    // Move focus to the heading for screen-reader users.
    document.getElementById("complete-h").setAttribute("tabindex", "-1");
    document.getElementById("complete-h").focus();
  }

  // ---- 6. Boot -------------------------------------------------------------
  async function init() {
    try {
      const resp = await fetch(cfg.questionsUrl, { cache: "no-store" });
      if (!resp.ok) throw new Error("Failed to load questions: HTTP " + resp.status);
      const data = await resp.json();
      if (!data || !Array.isArray(data.questions) || data.questions.length !== totalQs) {
        throw new Error(
          "Question bank malformed (expected " + totalQs + " items, got " +
          (data && data.questions ? data.questions.length : 0) + ")"
        );
      }
      questions = shuffle(data.questions);
      tel.start();
      renderQuestion();
    } catch (err) {
      console.error(err);
      els.stem.textContent =
        "Sorry, the quiz could not be loaded. Please refresh the page or contact the researcher.";
      els.options.innerHTML = "";
    }
  }

  init();
})();
