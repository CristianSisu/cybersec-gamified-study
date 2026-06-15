/*
 * control.js — Artefact B logic.
 * -----------------------------------------------------------------------------
 * Implements FR-11, FR-12 (telemetry), FR-13 (post-test handoff).
 *
 * The control arm presents the same 12 items as the gamified arm, but as a
 * continuous study guide where each scenario asks the user to pick an option
 * before the correct answer and explanation are revealed. There is no
 * scoring, no progress bar, no badges, and no Fisher-Yates shuffle: items
 * appear in fixed pedagogical order grouped by sub-domain (NFR-5). Content
 * is identical to the gamified arm (NFR-4).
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

  // ---- Session validation --------------------------------------------------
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

  // ---- Domain metadata -----------------------------------------------------
  const domainOrder = [
    { key: "password", title: "1. Passwords" },
    { key: "phishing", title: "2. Phishing and social engineering" },
    { key: "privacy",  title: "3. Privacy and account safety" },
  ];

  // ---- Render --------------------------------------------------------------
  function renderStudyItem(q, i) {
    const item = document.createElement("article");
    item.className = "study-item";
    item.id = q.id;

    const heading = document.createElement("h3");
    heading.textContent = "Scenario " + i + ": " + q.stem;
    item.appendChild(heading);

    const list = document.createElement("ul");
    list.className = "option-list";

    const expl = document.createElement("div");
    expl.className = "feedback-panel";
    expl.hidden = true;
    const explHead = document.createElement("div");
    explHead.className = "feedback-headline";
    const explBody = document.createElement("p");
    expl.appendChild(explHead);
    expl.appendChild(explBody);

    let answered = false;
    function onPick(opt, btn) {
      if (answered) return;
      answered = true;

      const correct = opt.key === q.correct;
      list.querySelectorAll(".option-btn").forEach((b) => {
        b.disabled = true;
        if (b.dataset.key === q.correct) b.classList.add("correct");
        else if (b === btn) b.classList.add("incorrect");
      });

      const cls = correct ? "correct" : "incorrect";
      expl.classList.add(cls);
      explHead.classList.add(cls);
      explHead.textContent = correct ? "Correct" : "Not quite";
      explBody.textContent = q.feedback;
      expl.hidden = false;

      tel.recordItem();
    }

    for (const opt of q.options) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.key = opt.key;
      btn.textContent = opt.text;
      btn.addEventListener("click", () => onPick(opt, btn));
      li.appendChild(btn);
      list.appendChild(li);
    }

    item.appendChild(list);
    item.appendChild(expl);
    return item;
  }

  function renderAll(questions) {
    const root = document.getElementById("study-content");
    let scenarioNumber = 1;

    for (const domain of domainOrder) {
      const heading = document.createElement("h2");
      heading.className = "domain-heading";
      heading.textContent = domain.title;
      root.appendChild(heading);

      const subset = questions.filter((q) => q.domain === domain.key);
      for (const q of subset) {
        root.appendChild(renderStudyItem(q, scenarioNumber));
        scenarioNumber += 1;
      }
    }
  }

  // ---- Post-test handoff (FR-13) ------------------------------------------
  document.getElementById("continue-post").addEventListener("click", () => {
    tel.end();
    sessionStorage.setItem(
      cfg.storageKeys.quizState,
      JSON.stringify({ finalScore: 0, perDomain: null })
    );
  });

  // ---- Boot ----------------------------------------------------------------
  async function init() {
    try {
      const resp = await fetch(cfg.questionsUrl, { cache: "no-store" });
      if (!resp.ok) throw new Error("Failed to load questions: HTTP " + resp.status);
      const data = await resp.json();
      if (!data || !Array.isArray(data.questions) || data.questions.length !== cfg.quiz.totalQuestions) {
        throw new Error(
          "Question bank malformed (expected " + cfg.quiz.totalQuestions +
          " items, got " + (data && data.questions ? data.questions.length : 0) + ")"
        );
      }
      tel.start();
      renderAll(data.questions);
    } catch (err) {
      console.error(err);
      const root = document.getElementById("study-content");
      const msg = document.createElement("p");
      msg.textContent =
        "Sorry, the study guide could not be loaded. Please refresh the page or contact the researcher.";
      root.appendChild(msg);
    }
  }

  init();
})();
