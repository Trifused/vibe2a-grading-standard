// Checks that STANDARD.md, rules.json, RUBRIC.md and tests/vectors.json agree,
// and that the example API responses match schema/grade-response.schema.json.
// Run: node scripts/check.mjs (Node 18 or later, no dependencies)
import { readFileSync } from "node:fs";
import { renderRubric } from "./rubric.mjs";
import { unsupportedKeywords, validate } from "./schema-lite.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const spec = JSON.parse(read("rules.json"));
const { vectors, grading_version } = JSON.parse(read("tests/vectors.json"));
const standard = read("STANDARD.md");

const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const sum = (values) => values.reduce((a, b) => a + b, 0);
const clamp = (n) => Math.max(0, Math.min(100, n));
const rules = new Map(spec.rules.map((r) => [r.id, r]));

// Versions, ids and weights
check(rules.size === spec.rules.length, "rules.json has duplicate ids");
check(grading_version === spec.version, "vectors.json and rules.json have different versions");
check(standard.includes(`**Grading version:** ${spec.version}`), "STANDARD.md has a different version");
for (const [name, weights] of Object.entries({ overall: spec.weights, "AI readiness": spec.ai_readiness.parts })) {
  check(Math.abs(sum(Object.values(weights)) - 1) < 1e-9, `${name} weights do not add up to 1`);
}

// Every rule is in STANDARD.md with the same points
const rows = new Map(
  [...standard.matchAll(/^\| ([A-Z]{3}-\d\d) \| .* \| ([+−]\d+)[^|]* \|[^|]*\|$/gm)]
    .map((m) => [m[1], Number(m[2].replace("−", "-"))]),
);
for (const r of spec.rules) check(rows.get(r.id) === r.points, `${r.id}: STANDARD.md and rules.json differ`);
for (const id of rows.keys()) check(rules.has(id), `${id} is in STANDARD.md but not in rules.json`);

// Add up each vector's rules and compare with the scoring code's result
function score(vector) {
  const points = (category, part) => clamp(spec.category_start + sum(
    vector.rules_applied
      .map(({ id, count = 1 }) => ({ rule: rules.get(id), count }))
      .filter(({ rule }) => rule.category === category && rule.part === part)
      .map(({ rule, count }) => rule.per ? Math.max(-rule.max_deduction, rule.points * count) : rule.points),
  ));
  const ai = spec.ai_readiness;
  const part = (name) => points("ai_readiness", name);
  const content = Math.round(part("content") * ai.content_blend.content + part("agent_access") * ai.content_blend.agent_access);
  const blend = ai.crawlability_blend_when_webmcp;
  const crawlability = vector.webmcp
    ? Math.round(part("crawlability") * blend.crawlability + ai.webmcp_score_when_detected * blend.webmcp)
    : part("crawlability");
  const parts = { content, structured_data: part("structured_data"), crawlability };
  if (vector.mcp !== "not_detected") parts.mcp = ai.mcp_scores[vector.mcp];
  const names = Object.keys(parts);

  const result = {
    seo: points("seo"),
    security: points("security"),
    ai_readiness: Math.round(sum(names.map((n) => parts[n] * ai.parts[n])) / sum(names.map((n) => ai.parts[n]))),
    structure: points("structure"),
    performance: points("performance"),
  };
  result.overall = Math.round(sum(Object.entries(spec.weights).map(([c, w]) => result[c] * w)));
  result.grade = spec.grade_scale.find((g) => result.overall >= g.min).grade;
  return result;
}

const used = new Set();
for (const v of vectors) {
  const unknown = v.rules_applied.filter((r) => !rules.has(r.id));
  check(unknown.length === 0, `${v.name}: unknown rule ids`);
  if (unknown.length) continue;
  v.rules_applied.forEach((r) => used.add(r.id));
  const actual = score(v);
  for (const [key, value] of Object.entries(v.expected)) {
    check(actual[key] === value, `${v.name}: ${key} is ${actual[key]}, expected ${value}`);
  }
}
for (const id of rules.keys()) check(used.has(id), `${id} is not used by any test vector`);

// Every rule that takes points has an effort label; bonuses don't
for (const r of spec.rules) {
  if (r.points < 0) check(["small", "medium", "large"].includes(r.effort), `${r.id}: effort must be small, medium or large`);
  else check(r.effort === undefined, `${r.id}: a bonus rule has no effort`);
}

// RUBRIC.md is built from rules.json
check(read("RUBRIC.md") === renderRubric(spec), "RUBRIC.md is out of date: run node scripts/rubric.mjs");

// The response schema and its examples
const schema = JSON.parse(read("schema/grade-response.schema.json"));
const examples = ["success", "error-invalid-url"];
for (const path of unsupportedKeywords(schema)) check(false, `schema uses ${path}, which scripts/schema-lite.mjs doesn't check`);
// Rule IDs the scoring code uses that aren't public rules (STANDARD.md, section 12.1)
const internalRuleIds = new Set(["AIC-R1", "AIC-R2", "AIM-01", "AIM-02"]);
for (const name of examples) {
  const example = JSON.parse(read(`schema/examples/${name}.json`));
  for (const message of validate(schema, example)) check(false, `schema/examples/${name}.json: ${message}`);
  if (example.success !== true) continue;
  const { issues, summary, fixFirst } = example;
  check(example.gradingVersion === spec.version, `${name}: gradingVersion is not ${spec.version}`);
  check(summary.totalIssues === issues.length, `${name}: summary.totalIssues doesn't match the issues`);
  for (const level of ["critical", "important", "optional"]) {
    check(summary[level] === issues.filter((i) => i.severity === level).length, `${name}: summary.${level} doesn't match the issues`);
  }
  for (const i of issues) {
    if (i.ruleId) check(rules.has(i.ruleId) || internalRuleIds.has(i.ruleId), `${name}: unknown ruleId ${i.ruleId}`);
  }
  if (fixFirst) {
    const ids = new Set(issues.map((i) => i.id));
    check(fixFirst.issueIds.every((id) => ids.has(id)), `${name}: fixFirst lists an issue ID that isn't in issues`);
    check(fixFirst.currentScore === example.overallScore && fixFirst.currentGrade === example.grade, `${name}: fixFirst doesn't start from the overall score`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`OK: ${rules.size} rules and ${vectors.length} test vectors agree; ${examples.length} example responses match the schema.`);
