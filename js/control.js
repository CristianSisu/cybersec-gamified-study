/*
 * control.js — Artefact B logic.
 * -----------------------------------------------------------------------------
 * Implements FR-11, FR-12 (telemetry), FR-13 (post-test handoff).
 *
 * The control arm presents the same 12 items as the gamified arm but as a
 * continuous study guide. There is no scoring, no per-item submit, and no
 * randomisation: items appear in fixed pedagogical order grouped by
 * sub-domain (NFR-5). Content is identical to the gamified arm (NFR-4).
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
    // If routed here in the wrong condition, redirect to the correct arm.
    window.location.replace("gamified.html");
    return;
  }

  document.getElementById("pid").textContent = pid;

  // ---- Domain metadata -----------------------------------------------------
  // Order matters (NFR-5: fixed pedagogical sequence).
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
    list.className = "study-options";
    for (const opt of q.options) {
      const li = document.createElement("li");
      if (opt.key === q.correct) {
        li.className = "correct";
        li.textContent = "Correct answer: " + opt.text;
      } else {
        li.textContent = opt.text;
      }
      list.appendChild(li);
    }
    item.appendChild(list);

    const expl = document.createElement("div");
    expl.className = "study-explanation";
    const explHead = document.createElement("strong");
    explHead.textContent = "Why: ";
    expl.appendChild(explHead);
    expl.appendChild(document.createTextNode(q.feedback));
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

      // Preserve file order within the domain.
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
    // Control arm has no score (FR-11). Persist 0 explicitly so post.html
    // forwards an unambiguous value to the post-test Form.
    sessionStorage.setItem(
      cfg.storageKeys.quizState,
      JSON.stringify({ finalScore: 0, perDomain: null })
    );
    // Default link navigation handles the rest.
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
