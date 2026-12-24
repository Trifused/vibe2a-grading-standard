// Builds RUBRIC.md, a one-table summary of every rule, from rules.json.
// Run: node scripts/rubric.mjs (Node 18 or later, no dependencies)
// scripts/check.mjs fails if RUBRIC.md is out of date.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const CATEGORIES = [
  ["seo", "SEO", "4-seo"],
  ["security", "Security", "5-security"],
  ["structure", "Structure", "6-structure"],
  ["performance", "Performance", "7-performance"],
];
const AI_PARTS = [
  ["content", "AI readiness: readable content", "81-content"],
  ["agent_access", "AI readiness: agent access", "81-content"],
  ["structured_data", "AI readiness: structured data", "82-structured-data"],
  ["crawlability", "AI readiness: crawlability", "83-crawlability"],
];

const pct = (n) => `${Math.round(n * 1000) / 10}%`;
const signed = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
const overall = (n) => {
  const abs = Math.abs(n);
  const text = abs < 0.1 ? abs.toFixed(2) : abs.toFixed(1);
  return `${n > 0 ? "+" : "−"}${text}`;
};

/** Overall points per rule point, for a page without an MCP endpoint. */
export function overallFactor(spec, rule) {
  if (rule.category !== "ai_readiness") return spec.weights[rule.category];
  const ai = spec.ai_readiness;
  const scored = Object.entries(ai.parts).filter(([name]) => name !== "mcp");
  const total = scored.reduce((sum, [, w]) => sum + w, 0);
  const partWeight =
    rule.part === "content" ? ai.parts.content * ai.content_blend.content
    : rule.part === "agent_access" ? ai.parts.content * ai.content_blend.agent_access
    : ai.parts[rule.part];
  return (partWeight / total) * spec.weights.ai_readiness;
}

function row(spec, rule) {
  const factor = overallFactor(spec, rule);
  const points = rule.per
    ? `${signed(rule.points)} per ${rule.per}, max −${rule.max_deduction}`
    : signed(rule.points);
  const worth = rule.per
    ? `${overall(rule.points * factor)} each, max ${overall(-rule.max_deduction * factor)}`
    : overall(rule.points * factor);
  const effort = rule.effort ?? "bonus";
  return `| ${rule.id} | ${rule.check} | ${points} | ${worth} | ${effort} | ${rule.basis} · *${rule.basis_type}* |`;
}

export function renderRubric(spec) {
  const w = spec.weights;
  const ai = spec.ai_readiness;
  const lines = [
    "# Vibe2A grading rubric",
    "",
    `Every rule in grading version ${spec.version} in one table. This file is built from`,
    "[`rules.json`](rules.json) by `scripts/rubric.mjs`; don't edit it by hand. The full",
    "method, with examples and known issues, is in [`STANDARD.md`](STANDARD.md).",
    "",
    "## How a score is built",
    "",
    `- Each category starts at ${spec.category_start}. A failed rule takes its points; a few AI readiness rules add points. The category is kept between 0 and 100.`,
    `- **Overall** = AI readiness ${pct(w.ai_readiness)} + SEO ${pct(w.seo)} + Security ${pct(w.security)} + Structure ${pct(w.structure)} + Performance ${pct(w.performance)}.`,
    `- **Grades:** ${spec.grade_scale.map((g) => `${g.grade} ${g.min}+`).join(", ")}.`,
    `- **AI readiness** = readable content ${pct(ai.parts.content)} (${pct(ai.content_blend.content)} content, ${pct(ai.content_blend.agent_access)} agent access), structured data ${pct(ai.parts.structured_data)}, MCP ${pct(ai.parts.mcp)}, crawlability ${pct(ai.parts.crawlability)}. Without an MCP endpoint, MCP is left out and the other parts are re-weighted (see [section 8](STANDARD.md#8-ai-readiness)).`,
    "",
    "## Reading the table",
    "",
    "- **Points:** what the rule takes from its category (or part of AI readiness).",
    "- **≈ Overall:** what the rule is worth in the overall score, for a page without an",
    "  MCP endpoint. Rounding and the 0 to 100 limits can change it on a real page;",
    "  Vibe2A reports give the exact value for each issue as `pointsRecoverable`.",
    "- **Effort:** a fixed planning label. Reports order \"Fix these first\" by points",
    "  per unit of effort (small 1, medium 2, large 4), re-scoring after each pick, and",
    "  stop at the next letter grade or 5 fixes. Effort doesn't affect scores.",
    "- **Basis:** the source for the rule, and how strong it is (see",
    "  [Reading the rule tables](STANDARD.md#reading-the-rule-tables)).",
    "",
  ];

  const header = ["| Rule | Fails when | Points | ≈ Overall | Effort | Basis |", "|---|---|---|---|---|---|"];
  for (const [category, title, anchor] of CATEGORIES) {
    lines.push(`## ${title} (${pct(w[category])} of overall)`, "", ...header);
    for (const r of spec.rules.filter((r) => r.category === category)) lines.push(row(spec, r));
    lines.push("", `Details: [STANDARD.md](STANDARD.md#${anchor}).`, "");
  }
  for (const [part, title, anchor] of AI_PARTS) {
    const rules = spec.rules.filter((r) => r.category === "ai_readiness" && r.part === part);
    if (!rules.length) continue;
    lines.push(`## ${title}`, "", ...header);
    for (const r of rules) lines.push(row(spec, r));
    lines.push("", `Details: [STANDARD.md](STANDARD.md#${anchor}).`, "");
  }
  lines.push(
    "## What a grade doesn't claim",
    "",
    "A grade is an automated check of one page. It isn't a WCAG conformance claim, a",
    "security audit, a speed test, legal advice or a search ranking prediction. See",
    "[section 1](STANDARD.md#1-what-a-grade-doesnt-tell-you) and the",
    "[known issues](STANDARD.md#10-known-issues).",
    "",
  );
  return lines.join("\n");
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const spec = JSON.parse(readFileSync(new URL("../rules.json", import.meta.url), "utf8"));
  writeFileSync(new URL("../RUBRIC.md", import.meta.url), renderRubric(spec));
  console.log(`Wrote RUBRIC.md (${spec.rules.length} rules, version ${spec.version}).`);
}
