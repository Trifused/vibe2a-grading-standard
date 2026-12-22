// Saves one copy of every reference page and its side files, so different
// versions of the scoring code can be compared on identical input.
// Run: node scripts/capture-reference.mjs [hostname ...]
// Behind a proxy, set NODE_USE_ENV_PROXY=1. Name hosts to capture only those.
// Snapshots hold other people's pages, so they stay out of git.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../reference/", import.meta.url);
const only = process.argv.slice(2);
const sites = JSON.parse(readFileSync(new URL("sites.json", root), "utf8")).sites
  .filter(({ url }) => !only.length || only.includes(new URL(url).hostname));
const SIDE_FILES = ["/robots.txt", "/llms.txt", "/.well-known/mcp", "/.well-known/webmcp"];
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (compatible; ReferenceCapture/1.0)",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.5",
};

async function get(url, timeout) {
  try {
    const res = await fetch(url, { headers: HEADERS, redirect: "manual", signal: AbortSignal.timeout(timeout) });
    return { status: res.status, headers: Object.fromEntries(res.headers), body: await res.text() };
  } catch (error) {
    return { error: String(error.cause?.message ?? error.message) };
  }
}

async function capture({ url }) {
  const responses = {};
  let current = new URL(url).href;
  for (let hop = 0; hop < 6; hop++) {
    const res = (responses[current] = await get(current, 30_000));
    if (!(res.status >= 300 && res.status < 400 && res.headers.location)) break;
    current = new URL(res.headers.location, current).href;
  }
  // Side files from the submitted host (used today) and the final host (KI-03).
  const origins = new Set([new URL(url).origin, new URL(current).origin]);
  await Promise.all([...origins].flatMap((origin) => SIDE_FILES.map(async (path) => {
    responses[origin + path] = await get(origin + path, 10_000);
  })));
  return { url, final_url: current, captured_at: new Date().toISOString(), responses };
}

mkdirSync(new URL("snapshots/", root), { recursive: true });
await Promise.all(sites.map(async (site) => {
  const snapshot = await capture(site);
  const name = new URL(site.url).hostname;
  writeFileSync(new URL(`snapshots/${name}.json`, root), JSON.stringify(snapshot));
  const page = snapshot.responses[snapshot.final_url];
  console.log(name.padEnd(28), page.error ?? page.status, page.body?.length ?? 0, snapshot.final_url);
}));
