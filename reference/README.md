# Reference set

20 websites used to see how a change to the grading rules moves real scores.
[`sites.json`](sites.json) lists each site, why it was chosen and how we expected
it to do. We wrote the expectations before seeing any score.

A grade here reflects only the checks in the [standard](../STANDARD.md) on one
page at one moment. It isn't a judgment of the site or the people who run it.

## Baseline: grading 1.0.2, captured 2026-12-22

| Site | Kind | Expected | Grade | Overall | AI readiness | SEO | Security | Structure | Performance |
|---|---|---|---|---|---|---|---|---|---|
| vibe2a.com | product | high | A | 100 | 100 | 100 | 100 | 100 | 100 |
| trifused.com | business | middle | A | 97 | 100 | 100 | 100 | 85 | 100 |
| developer.mozilla.org | documentation | high | A | 94 | 80 | 100 | 100 | 100 | 90 |
| modelcontextprotocol.io | documentation | high | A | 93 | 90 | 85 | 100 | 100 | 90 |
| www.gov.uk | government | high | A | 91 | 81 | 90 | 100 | 88 | 100 |
| pypi.org | software registry | middle | A | 91 | 86 | 95 | 100 | 85 | 90 |
| rubygems.org | software registry | middle | A | 90 | 77 | 80 | 100 | 100 | 100 |
| techzik.com | JavaScript app | middle | A | 90 | 100 | 100 | 50 | 100 | 100 |
| www.w3.org | standards | high | B | 89 | 84 | 85 | 100 | 85 | 90 |
| docs.stripe.com | documentation | high | B | 86 | 90 | 95 | 85 | 87 | 70 |
| excalidraw.com | JavaScript app | low | B | 86 | 84 | 95 | 65 | 90 | 100 |
| nodejs.org | software project | high | B | 84 | 88 | 100 | 65 | 100 | 60 |
| python.org | redirect | middle | B | 83 | 91 | 80 | 65 | 90 | 90 |
| llmstxt.org | single page | middle | B | 82 | 88 | 90 | 35 | 100 | 100 |
| www.a11yproject.com | community | high | B | 80 | 77 | 85 | 50 | 100 | 90 |
| www.wikipedia.org | portal | middle | B | 80 | 81 | 90 | 50 | 85 | 100 |
| crates.io | JavaScript app | low | B | 80 | 87 | 70 | 80 | 65 | 100 |
| www.nps.gov | government | middle | C | 75 | 84 | 85 | 50 | 75 | 80 |
| info.cern.ch | minimal | low | D | 66 | 59 | 75 | 15 | 90 | 100 |
| example.com | minimal | low | D | 63 | 59 | 65 | 35 | 65 | 100 |

Full results, including every failed check, are in
[`results/1.0.2.json`](results/1.0.2.json).

## Grading 1.1.0 on the same pages

Eight sites changed: six rose by 1 to 3 points and two JavaScript apps fell by 3.
See the [changelog](../CHANGELOG.md) for each score and
[`results/1.1.0.json`](results/1.1.0.json) for full results.

## What the baseline shows

- **Scores run high.** No site got an F, and the lowest score is 63.
- **The order is roughly right.** Sites we expected to do well average 90, middle
  ones 86 and weak ones 74.
- **JavaScript apps score too well.** crates.io and excalidraw.com got a B, although
  their raw HTML has almost no readable text (KI-05).

How many of the 20 sites each scoring issue touches:

| Issue | Sites | Detail |
|---|---|---|
| KI-06: SVG titles | 6 | Can hide a title that is too short, as well as fail a good one |
| KI-02: empty `alt` | 6 | Every image that lost points in STR-05 had `alt=""`; none was missing it |
| KI-05: script counted as text | 2 | crates.io and excalidraw.com pass AIC-01 only because of script code |
| KI-03: redirected side files | 2 | python.org, wikipedia.org |
| KI-01: training crawlers blocked | 1 | a11yproject.com |
| KI-04: incomplete MCP file | 1 | modelcontextprotocol.io |
| KI-07: JSON-LD counted as inline script | 0 | Five sites failed PRF-03, but all would fail without JSON-LD too |

## Limits

- 20 sites are enough to spot surprises, not to prove accuracy. Most are
  technical or public-sector. The only small business sites are TriFused's own.
- Three sites are run by TriFused: techzik.com, trifused.com and vibe2a.com.
- Expectations are one reviewer's judgment, not an expert panel.
- Pages were requested with a generic browser name, not V2ABot. A site that
  treats bots differently could give Vibe2A another page.

## Run it

Scoring the pages needs the Vibe2A scoring code, which isn't public, so TriFused
runs this step for each release. You need Node 22.21 or later and a TriFused-AI
checkout with its dependencies installed. The first command makes a few requests to each site.

```bash
node scripts/capture-reference.mjs
```

```bash
node scripts/score-reference.mjs ../TriFused-AI
```

Snapshots hold other people's pages, so they aren't saved in this repository.
**To compare two versions,** capture once, then score the same snapshots with the
old code and the new code:

```bash
node scripts/score-reference.mjs ../TriFused-AI-old
```

```bash
node scripts/score-reference.mjs ../TriFused-AI-new reference/results/1.0.2.json
```

The second command adds a column with each score change. It stops if the two runs
used different snapshots.
