/*
 * control.js — Artefact B logic.
 * -----------------------------------------------------------------------------
 * Implements FR-11, FR-12 (telemetry), FR-13 (post-test handoff).
 *
 * The control arm presents the same 12 items as the gamified arm, one at a
 * time with a progress bar — but as a click-to-reveal study guide. There is
 * no scoring, no badges, no Fisher-Yates shuffle: items appear in fixed
 * pedagogical order (passwords -> phishing -> privacy, NFR-5). Content is
 * identical to the gamified arm (NFR-4).
 *
 * All DOM construction uses textContent / createElement so user-supplied
 * strings from questions.json cannot become HTML — defence-in-depth, even
 * though the question bank is trusted.
 * -----------------------------------------------------------------------------
 */

(function () {
  const cfg = window.CSGS_CONFIG;
  const pidApi = window.CSGS.pid;
  const tel = window.CSGS.telemetry;

  // ---- 1. Session validation -----------------------------------------------
  const pid = sessionStorage.getItem(cfg.storageKeys.pid);
  const condition = pidApi.readCondition();

  if (!pid) {
    window.location.replace("index.html");
    return;
  }
  if (condition !== "control") {
    window.location.replace("gamified.html");
    return;
  }

  document.getElementById("pid").textContent = pid;

  // ---- 2. State ------------------------------------------------------------
  let questions = [];
  let index = 0;
  const totalQs = cfg.quiz.totalQuestions;

  const $ = (id) => document.getElementById(id);
  const els = {
    progressLabel: $("progress-label"),
    progressBar: $("progress-bar"),
    progressBarWrap: $("progress-bar-wrap"),
    stem: $("stem"),
    options: $("options"),
    feedback: $("feedback"),
    feedbackHeadline: $("feedback-headline"),
    feedbackText: $("feedback-text"),
    next: $("next"),
    studyScreen: $("study-screen"),
    completeScreen: $("complete-screen"),
    continuePost: $("continue-post"),
  };

  // ---- 3. Fixed pedagogical order (NFR-5) ----------------------------------
  const domainOrder = ["password", "phishing", "privacy"];
  function orderQuestions(qs) {
    const out = [];
    for (const d of domainOrder) {
      for (const q of qs) {
        if (q.domain === d) out.push(q);
      }
    }
    return out;
  }

  // ---- 4. Rendering --------------------------------------------------------
  function renderQuestion() {
    const q = questions[index];
    els.stem.textContent = "Scenario " + (index + 1) + ": " + q.stem;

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

    const answered = index;
    const pct = Math.round((answered / totalQs) * 100);
    els.progressLabel.textContent = `Scenario ${index + 1} of ${totalQs}`;
    els.progressBar.style.width = pct + "%";
    els.progressBarWrap.setAttribute("aria-valuenow", String(pct));

    els.feedback.hidden = true;
    els.feedback.classList.remove("correct", "incorrect");
    els.feedbackHeadline.classList.remove("correct", "incorrect");
    els.next.hidden = true;
  }

  function onAnswer(q, chosenKey, chosenBtn) {
    const correct = chosenKey === q.correct;

    const buttons = els.options.querySelectorAll(".option-btn");
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.key === q.correct) b.classList.add("correct");
      else if (b === chosenBtn) b.classList.add("incorrect");
    });

    const cls = correct ? "correct" : "incorrect";
    els.feedback.classList.add(cls);
    els.feedbackHeadline.classList.add(cls);
    els.feedbackHeadline.textContent = correct ? "Correct" : "Not quite";
    els.feedbackText.textContent = q.feedback;
    els.feedback.hidden = false;

    els.next.hidden = false;
    els.next.textContent =
      index === totalQs - 1 ? "Finish study guide" : "Next scenario";
    els.next.focus();

    tel.recordItem();
  }

  els.next.addEventListener("click", () => {
    if (index < totalQs - 1) {
      index += 1;
      renderQuestion();
      els.stem.setAttribute("tabindex", "-1");
      els.stem.focus();
    } else {
      complete();
    }
  });

  // ---- 5. Completion -------------------------------------------------------
  function complete() {
    tel.end();
    // Control arm has no score (FR-11). Persist 0 so post.html forwards an
    // unambiguous value to the post-test Form (FR-13).
    sessionStorage.setItem(
      cfg.storageKeys.quizState,
      JSON.stringify({ finalScore: 0, perDomain: null })
    );

    els.progressBar.style.width = "100%";
    els.progressBarWrap.setAttribute("aria-valuenow", "100");

    els.studyScreen.hidden = true;
    els.completeScreen.hidden = false;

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
          "Question bank malformed (expected " + totalQs +
          " items, got " + (data && data.questions ? data.questions.length : 0) + ")"
        );
      }
      questions = orderQuestions(data.questions);
      tel.start();
      renderQuestion();
    } catch (err) {
      console.error(err);
      els.stem.textContent =
        "Sorry, the study guide could not be loaded. Please refresh the page or contact the researcher.";
      els.options.innerHTML = "";
    }
  }

  init();
})();
