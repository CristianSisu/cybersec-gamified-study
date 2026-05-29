/*
 * Builds docs/project-plan.docx from the dissertation-supervisor plan text.
 * Run from the project root with:
 *   NODE_PATH=$(npm root -g) node docs/_build-project-plan.js
 */
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType, ShadingType,
} = require("docx");

const ARIAL = "Arial";
const PRIMARY = "1A4D8F"; // Solent-ish blue, matches the artefact palette
const GREY = "B8B8B8";

const BORDER = { style: BorderStyle.SINGLE, size: 4, color: GREY };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };

// ---- Helpers -------------------------------------------------------------
function body(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 30, after: 30 },
    alignment: opts.align,
    children: [new TextRun({ text, font: ARIAL, size: 20, italics: opts.italics })],
  });
}

function bodyMixed(runs) {
  return new Paragraph({
    spacing: { before: 30, after: 30 },
    children: runs.map((r) => new TextRun({ font: ARIAL, size: 20, ...r })),
  });
}

function H1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text, font: ARIAL, bold: true, size: 32, color: PRIMARY })],
  });
}

function H2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 160, after: 60 },
    children: [new TextRun({ text, font: ARIAL, bold: true, size: 24, color: PRIMARY })],
  });
}

function bullet(textOrRuns, level = 0) {
  const runs = Array.isArray(textOrRuns)
    ? textOrRuns.map((r) => new TextRun({ font: ARIAL, size: 20, ...r }))
    : [new TextRun({ text: textOrRuns, font: ARIAL, size: 20 })];
  return new Paragraph({
    numbering: { reference: "bullets", level },
    spacing: { before: 20, after: 20 },
    children: runs,
  });
}

function numbered(text) {
  return new Paragraph({
    numbering: { reference: "numbers", level: 0 },
    spacing: { before: 20, after: 20 },
    children: [new TextRun({ text, font: ARIAL, size: 20 })],
  });
}

function cell(text, width, opts = {}) {
  return new TableCell({
    borders: BORDERS,
    width: { size: width, type: WidthType.DXA },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    shading: opts.header
      ? { fill: "E8EEF5", type: ShadingType.CLEAR }
      : undefined,
    children: [
      new Paragraph({
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            text,
            font: ARIAL,
            size: 20,
            bold: opts.header || false,
          }),
        ],
      }),
    ],
  });
}

// A4 page width 11906 DXA, 0.75-inch margins = 1080 each side.
// Content width = 11906 - 2160 = 9746. Round to 9700 for tables.
const CW = 9700;

// ---- Build document ------------------------------------------------------
const doc = new Document({
  creator: "Cristian Sisu",
  title: "Project Plan — QHO634",
  styles: {
    default: { document: { run: { font: ARIAL, size: 20 } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: ARIAL, color: PRIMARY },
        paragraph: { spacing: { before: 0, after: 80 }, outlineLevel: 0 },
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: ARIAL, color: PRIMARY },
        paragraph: { spacing: { before: 160, after: 60 }, outlineLevel: 1 },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [
          { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 360, hanging: 180 } } } },
        ],
      },
      {
        reference: "numbers",
        levels: [
          { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 360, hanging: 180 } } } },
        ],
      },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 }, // A4
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 }, // 0.75 inch
      },
    },
    children: [
      H1("Project Plan — One Page Summary"),

      bodyMixed([
        { text: "Module: ", bold: true },
        { text: "QHO634 — Computing Project (BSc Hons Computing)     " },
        { text: "Submission: ", bold: true },
        { text: "5 June 2026" },
      ]),
      bodyMixed([
        { text: "Researcher: ", bold: true },
        { text: "Cristian Sisu     " },
        { text: "Supervisor: ", bold: true },
        { text: "[Supervisor name]     " },
        { text: "Ethics application: ", bold: true },
        { text: "004268 (approved)" },
      ]),

      H2("Working title"),
      body("Comparing gamified and text-based delivery of cybersecurity awareness training — a between-subjects evaluation.", { italics: true }),

      H2("Research question"),
      body("Does a gamified web artefact produce better post-test knowledge gain and self-reported engagement than a content-equivalent static study guide?"),

      H2("Hypotheses"),
      bullet([
        { text: "H1 — ", bold: true },
        { text: "Knowledge gain (post-test − pre-test) is higher in the gamified arm than in the control arm." },
      ]),
      bullet([
        { text: "H2 — ", bold: true },
        { text: "Self-reported engagement is higher in the gamified arm." },
      ]),
      bullet([
        { text: "H3 — ", bold: true },
        { text: "Time-on-task differs between arms (direction undecided)." },
      ]),

      H2("Design"),
      body("Between-subjects, two arms (gamified / control). Content held constant; only the interaction layer differs. Participants are allocated deterministically from a randomly-generated participant ID (no Math.random), balanced ~50/50 over 10,000 synthetic IDs. A pilot will be run before live recruitment."),

      H2("Materials"),
      bullet([
        { text: "Web artefact ", bold: true },
        { text: "(HTML/CSS/vanilla JS, GitHub Pages, HTTPS): landing/consent → participant ID → pre-test → assigned arm → post-test." },
      ]),
      bullet([
        { text: "Gamified arm: ", bold: true },
        { text: "12 multiple-choice scenarios with immediate feedback, points (10 each), progress bar, three sub-domain badges, completion screen." },
      ]),
      bullet([
        { text: "Control arm: ", bold: true },
        { text: "identical 12 scenarios as a continuous, annotated study guide. No interactivity." },
      ]),
      bullet([
        { text: "Question bank: ", bold: true },
        { text: "12 items, 4 per sub-domain (passwords, phishing, privacy). Fixed across arms." },
      ]),
      bullet([
        { text: "Pre/post-test instruments: ", bold: true },
        { text: "Microsoft Forms hosted on the Solent O365 tenant. Hidden URL parameters carry PID, condition, score, and time-on-task." },
      ]),

      H2("Participants and sampling"),
      bullet([{ text: "Inclusion: ", bold: true }, { text: "aged 18+, English-speaking, internet access." }]),
      bullet([{ text: "Recruitment channels: ", bold: true }, { text: "Solent SU notice board; Computing mailing list; LinkedIn; r/SampleSize; word-of-mouth." }]),
      bullet([{ text: "Target sample: ", bold: true }, { text: "30+ completed responses per arm (60+ total)." }]),

      H2("Procedure (per participant, ~15–20 minutes)"),
      numbered("Read participant information and tick consent."),
      numbered("Receive an 8-character participant ID; complete the pre-test on Microsoft Forms."),
      numbered("Complete the assigned learning activity (gamified or control)."),
      numbered("Complete the post-test on Microsoft Forms."),

      H2("Ethics summary"),
      bullet("No personally identifying information collected by the artefact."),
      bullet("Anonymous PID links pre-test, learning activity, and post-test responses."),
      bullet("All client-side state in sessionStorage (clears on tab close); no cookies; no third-party analytics."),
      bullet("Right to withdraw at any time by closing the tab; incomplete sessions retain no data."),
      bullet("Data stored on Solent's Microsoft 365 tenant."),

      H2("Analysis plan"),
      bullet([{ text: "H1 (knowledge gain): ", bold: true }, { text: "independent-samples t-test (Mann-Whitney U if assumptions fail); Cohen's d." }]),
      bullet([{ text: "H2 (engagement): ", bold: true }, { text: "Mann-Whitney U on Likert scores." }]),
      bullet([{ text: "H3 (time-on-task): ", bold: true }, { text: "independent-samples t-test." }]),
      bullet([{ text: "α = 0.05, two-tailed. ", bold: true }, { text: "Effect sizes reported alongside p-values." }]),

      H2("Timeline"),
      new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: [6400, 3300],
        rows: [
          new TableRow({ tableHeader: true, children: [
            cell("Milestone", 6400, { header: true }),
            cell("Target", 3300, { header: true }),
          ]}),
          new TableRow({ children: [cell("Artefact build complete", 6400), cell("Done", 3300)] }),
          new TableRow({ children: [cell("Pilot test (n=2–3)", 6400), cell("Week of [DATE]", 3300)] }),
          new TableRow({ children: [cell("Forms wired, deployed, recruitment opens", 6400), cell("Week of [DATE]", 3300)] }),
          new TableRow({ children: [cell("Data collection (2 weeks)", 6400), cell("[DATES]", 3300)] }),
          new TableRow({ children: [cell("Analysis and Results/Methodology chapters", 6400), cell("Following week", 3300)] }),
          new TableRow({ children: [cell("Full draft to supervisor", 6400), cell("~1 week before submission", 3300)] }),
          new TableRow({ children: [cell("Submission", 6400), cell("5 June 2026", 3300)] }),
        ],
      }),

      H2("Deliverables"),
      bullet("Working web artefact (public GitHub Pages URL)."),
      bullet("Anonymised dataset and analysis output."),
      bullet("Dissertation document (Introduction, Literature Review, Methodology, Implementation, Results, Discussion, Conclusion)."),
      bullet("Manual test plan and project documentation."),

      H2("Key risks and mitigations"),
      new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: [3800, 5900],
        rows: [
          new TableRow({ tableHeader: true, children: [
            cell("Risk", 3800, { header: true }),
            cell("Mitigation", 5900, { header: true }),
          ]}),
          new TableRow({ children: [
            cell("Under-recruitment (N < 30 per arm)", 3800),
            cell("Extend recruitment window by 1 week; fall back to paid panel (Prolific, ~£40).", 5900),
          ]}),
          new TableRow({ children: [
            cell("Drop-out between pre- and post-test", 3800),
            cell("Brief introduction; total task <20 min; one mid-window reminder.", 5900),
          ]}),
          new TableRow({ children: [
            cell("Browser blocks Forms redirect", 3800),
            cell("Documented manual link on post.html serves the same purpose.", 5900),
          ]}),
          new TableRow({ children: [
            cell("Allocation imbalance", 3800),
            cell("Verified 50.02/49.98 split across 10,000 synthetic IDs; monitored during recruitment.", 5900),
          ]}),
          new TableRow({ children: [
            cell("Question difficulty too uniform", 3800),
            cell("Pilot will surface this; question bank is decoupled and trivially editable.", 5900),
          ]}),
        ],
      }),
    ],
  }],
});

const outPath = path.join(__dirname, "project-plan.docx");
Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(outPath, buffer);
  console.log("Wrote " + outPath + " (" + buffer.length + " bytes)");
});
