// Scores the captured reference pages with the Vibe2A code from a TriFused-AI
// checkout that has its dependencies installed. Nothing is fetched.
// Run: node scripts/score-reference.mjs <TriFused-AI folder> [baseline.json]
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const [engineRoot, baselinePath] = process.argv.slice(2);
if (!engineRoot) {
  console.error("Usage: node scripts/score-reference.mjs <TriFused-AI folder> [baseline.json]");
  process.exit(2);
}
const reference = join(dirname(fileURLToPath(import.meta.url)), "..", "reference");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const api = resolve(engineRoot, "artifacts/api-server");

// Bundle the scoring code with its network helper replaced by the snapshots.
const replay = `
  const find = (url) => {
    const saved = globalThis.__snapshot.responses[new URL(url).href];
    if (!saved || saved.error) throw new Error(saved?.error ?? "Not in the snapshot: " + url);
    return saved;
  };
  const isOk = (status) => status >= 200 && status < 300;
  export const validateUrlForSSRF = async () => ({ valid: true, resolvedIp: "203.0.113.1" });
  export const safeFetch = async () => {
    const url = globalThis.__snapshot.final_url;
    const { status, headers, body } = find(url);
    // The saved body is already decompressed.
    const { "content-length": length, "content-encoding": encoding, ...rest } = headers;
    const response = new Response(body, { status, headers: rest });
    Object.defineProperty(response, "url", { value: url });
    return response;
  };
  export const pinnedFetchFull = async (url) => {
    const { status, headers, body } = find(url);
    return { status, ok: isOk(status), headers, location: headers.location ?? null, text: async () => body, json: async () => JSON.parse(body) };
  };
  export const pinnedFetch = async (host, ip, protocol, timeout, path = "/") => {
    const { status, headers } = find(protocol + "://" + host + path);
    return { status, location: headers.location ?? null };
  };`;
const { build } = createRequire(join(api, "package.json"))("esbuild");
const temp = mkdtempSync(join(api, "node_modules", ".reference-"));
let Service, version;
try {
  const outfile = join(temp, "engine.mjs");
  await build({
    stdin: { contents: 'export { Vibe2AService } from "./src/vibe2aService"; export { GRADING_VERSION } from "./src/shared/grading";', resolveDir: api },
    bundle: true, platform: "node", format: "esm", outfile, packages: "external", logLevel: "error",
    plugins: [{ name: "replay", setup(b) {
      b.onResolve({ filter: /\/ssrfProtection$/ }, () => ({ path: "replay", namespace: "replay" }));
      b.onLoad({ filter: /.*/, namespace: "replay" }, () => ({ contents: replay }));
    } }],
  });
  ({ Vibe2AService: Service, GRADING_VERSION: version } = await import(pathToFileURL(outfile)));
} finally {
  rmSync(temp, { recursive: true, force: true });
}

const results = [];
for (const site of readJson(join(reference, "sites.json")).sites) {
  const raw = readFileSync(join(reference, "snapshots", `${new URL(site.url).hostname}.json`));
  const snapshot = (globalThis.__snapshot = JSON.parse(raw));
  const report = await new Service().analyzeUrl(site.url, { includeAiReadiness: true });
  if (!report.success) throw new Error(`${site.url}: ${report.message}`);
  const c = report.categoryScores;
  results.push({
    url: site.url,
    expected: site.expected,
    captured_at: snapshot.captured_at,
    snapshot_sha256: createHash("sha256").update(raw).digest("hex"),
    overall: report.overallScore,
    grade: report.overallGrade ?? report.grade,
    scores: { seo: c.seo, security: c.security, ai_readiness: c.aiReadiness, structure: c.structure, performance: c.performance },
    failed: report.findings.filter((f) => !f.passed).map((f) => f.issue),
  });
}

const output = join(reference, "results", `${version}.json`);
writeFileSync(output, `${JSON.stringify({ grading_version: version, results }, null, 2)}\n`);

const baseline = baselinePath && new Map(readJson(baselinePath).results.map((r) => [r.url, r]));
console.table(results.map((r) => {
  const before = baseline?.get(r.url);
  if (before && before.snapshot_sha256 !== r.snapshot_sha256) {
    throw new Error(`${r.url}: the baseline used a different snapshot, so the scores can't be compared`);
  }
  return { site: r.url.replace(/^https?:\/\//, ""), expected: r.expected, grade: r.grade, overall: r.overall, ...(before ? { change: r.overall - before.overall } : {}), ...r.scores };
}));
console.log(`Saved ${output}`);
