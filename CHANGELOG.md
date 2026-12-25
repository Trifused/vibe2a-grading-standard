# Changelog

Versions follow [section 11 of the standard](STANDARD.md#11-versions-and-changes).

## 1.2.0, brand signals (2026-12-25)

Seven new checks that a page says which site and organization it belongs to,
in the places search engines, AI tools and social sites read. They check that
the signals exist and agree; they don't judge the brand.

| Rule | Check | Points |
|---|---|---|
| SEO-08 | No site icon: no icon link, and `/favicon.ico` is missing | −5 SEO |
| SEO-09 | No site name: no `og:site_name` and no `WebSite` name in JSON-LD | −5 SEO |
| SEO-10 | A brand name is declared, but the title contains none of them | −3 SEO |
| SEO-11 | `og:site_name` and the `WebSite` name disagree | −2 SEO |
| AIS-07 | An organization in JSON-LD has no `logo` | −5 structured data |
| AIS-08 | An organization in JSON-LD has no `sameAs` | −3 structured data |
| AIS-09 | `og:image` isn't an absolute URL | −5 structured data |

`/favicon.ico` is now requested from the submitted host, but only when the page
links no icon. An empty `data:,` icon link doesn't count as an icon.

Three test vectors were added (`brand-signals-missing`, `brand-names-disagree`,
`favicon-file-only`), and the existing ones that pass every check got a site
icon, a site name, an organization logo and `sameAs`, and an absolute
`og:image`. The example response was regraded (example.com: 63 → 61, D).

**Score impact on the test vectors:** `bare-https` 61 → 59 (D to F),
`bare-http` 57 → 55, `spa-shell` 76 → 74, `inline-script-only` 78 → 76,
`mixed-content` 89 → 88. A page can lose at most 15 SEO points (3 overall) and
13 structured data points (about 1 overall without MCP).

**Approved** by TriFused on 2026-12-25 (section 11). Still to do before the
grader runs 1.2.0: re-score the [20 reference sites](reference/README.md) and
add the changes here.

## 1.1.0, API response schema (2026-12-25)

- Added [`schema/grade-response.schema.json`](schema/grade-response.schema.json),
  a JSON Schema for the `POST /api/v1/grade` and MCP `grade_site` response, with
  real success and error examples in `schema/examples/`.
- Documented the response contract in [section 12.1](STANDARD.md#121-api-response-format):
  `suggestedFix` is always present, new optional fields can be added, and
  breaking changes need `/api/v2/`. Listed the four `ruleId` values the code
  uses that aren't rules here.
- `scripts/check.mjs` now validates the examples against the schema (with
  `scripts/schema-lite.mjs`, no dependencies), and GitHub runs it on every push
  and pull request.

**Score impact:** none. The grading version stays 1.1.0.

## 1.1.0, documentation update (2026-12-24)

- Added [`RUBRIC.md`](RUBRIC.md): every rule in one table, with what it's worth in
  the overall score. Built from `rules.json` by `scripts/rubric.mjs`, and
  `scripts/check.mjs` fails if it's out of date.
- Added an `effort` label (small, medium or large) to each rule that takes
  points. Vibe2A reports use it, with each issue's exact `pointsRecoverable`, to
  order a "Fix these first" list.

**Score impact:** none. The grading version stays 1.1.0.

## 1.1.0 (2026-12-22)

- **KI-02:** `alt=""` on a decorative image no longer loses points in STR-05.
- **KI-05:** script, style and template content no longer counts as readable text
  in AIC-01 and AIC-02.

**Score impact** on the [20 reference sites](reference/README.md):

| Site | 1.0.2 | 1.1.0 |
|---|---|---|
| www.gov.uk | 91 A | 93 A |
| www.w3.org | 89 B | 92 A |
| www.wikipedia.org | 80 B | 83 B |
| www.nps.gov | 75 C | 78 C |
| pypi.org | 91 A | 94 A |
| docs.stripe.com | 86 B | 87 B |
| crates.io | 80 B | 77 C |
| excalidraw.com | 86 B | 83 B |

The other 12 sites didn't change.

## 1.0.2

First public draft of the standard, describing grading version 1.0.2.

- Documents every AI readiness check, which earlier versions only summarized.
- Adds a machine-readable rule list and sample pages with exact scores.
- Lists 13 known issues.
- Adds a 20-site reference set with baseline scores.

**Score impact:** none. The scoring code hasn't changed.
