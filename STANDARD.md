# Vibe2A Website Grading Standard

**Status:** Public draft, open for comment  
**Grading version:** 1.2.0  
**Maintainer:** TriFused

This document explains how [Vibe2A](https://vibe2a.com) turns one public web
page into a score from 0 to 100 and a letter grade. It describes what the
scoring code does today, including the parts we know are wrong
([section 10](#10-known-issues)).

It is a published method, not an industry standard. No single standard exists
for grading a website, so Vibe2A combines checks based on existing standards,
search and browser guidance, common practice, and its own thresholds. Every
rule says which of these it rests on.

## 1. What a grade doesn't tell you

- **It isn't WCAG conformance.** Vibe2A runs a few automated checks related to
  WCAG 2.2. Most accessibility criteria need a person to judge.
- **It isn't a security audit.** Vibe2A looks at HTTPS and response headers. It
  doesn't look for vulnerabilities or test logins.
- **It isn't a speed measurement.** The performance score comes from the HTML
  alone. It isn't a Lighthouse score or Core Web Vitals.
- **It doesn't predict** search rankings or whether AI products will cite a site.
- **It isn't legal advice** or proof of compliance.
- **It covers one page,** not the whole site.

## 2. How a page is fetched

1. If the submitted URL has no scheme, `https://` is added.
2. The page is requested once, without running JavaScript. Redirects are
   followed.
3. The scan stops without a grade if the final response isn't successful, isn't
   HTML, is over 10 MB or takes longer than 30 seconds.
4. SEO, structure, performance and most AI readiness checks read the raw HTML.
   Security checks read the final response's headers.
5. `/robots.txt`, `/llms.txt`, `/.well-known/mcp` and `/.well-known/webmcp` are
   requested from the **submitted** host, with a 5-second limit each. Redirects
   aren't followed for these files (KI-03). `/favicon.ico` is requested the
   same way, but only when the page links no icon (SEO-08).
6. If one of these files comes back as an HTML page, it counts as missing. Many
   single-page apps return their HTML shell for every path.

## 3. Overall score and grade

Each category starts at 100. Failed checks take points away, a few AI readiness
checks add points, and the result is kept between 0 and 100.

| Category | Weight |
|---|---|
| AI readiness | 25% |
| SEO | 20% |
| Security | 20% |
| Structure | 20% |
| Performance | 15% |

```text
Overall = SEO × 0.20 + Security × 0.20 + AI readiness × 0.25
        + Structure × 0.20 + Performance × 0.15
```

The overall score is rounded to the nearest whole number, with halves rounded up.

| Grade | Score |
|---|---|
| A | 90–100 |
| B | 80–89 |
| C | 70–79 |
| D | 60–69 |
| F | 0–59 |

If a scan is run with the AI readiness check turned off, that category counts as
70. The public API always runs the check.

Vibe2A may also report canonicalization and answer engine optimization (AEO)
results. They don't affect the overall score and aren't covered here.

### Reading the rule tables

The word in brackets after each basis says how strong it is:

- **standard:** a published specification covers it.
- **guidance:** an established organization or project recommends it.
- **convention:** common practice, or a threshold Vibe2A chose.
- **emerging:** a draft or proposal that may change.

"Related" means the check touches on a WCAG criterion but can't show that the
criterion is met. The point values are always Vibe2A's own judgment. None of the
sources assigns points.

[`RUBRIC.md`](RUBRIC.md) puts every rule in one table, with what each is worth in
the overall score. Each rule that takes points also has a fixed **effort** label
(small, medium or large) in `rules.json`. Vibe2A reports use it to suggest which
issues to fix first. It doesn't affect scores.

## 4. SEO

| Rule | Check | Points | Basis |
|---|---|---|---|
| SEO-01 | The `<title>` is missing or empty | −15 | Google Search Essentials (guidance) |
| SEO-02 | The title is shorter than 30 or longer than 70 characters | −5 | Common practice; Google sets no fixed length (convention) |
| SEO-03 | The meta description is missing or empty | −15 | Google Search Essentials (guidance) |
| SEO-04 | The meta description is shorter than 120 or longer than 160 characters | −5 | Common practice; Google sets no fixed length (convention) |
| SEO-05 | The page has no `<h1>` | −10 | Common practice (convention) |
| SEO-06 | The page has more than one `<h1>` | −5 | Common practice; HTML allows it (convention) |
| SEO-07 | There is no `<link rel="canonical">` with an `href` | −5 | RFC 6596; Google Search guidance (guidance) |
| SEO-08 | No `<link>` with `rel` `icon` or `apple-touch-icon` has an `href`, and `/favicon.ico` returns an error or an HTML page | −5 | Google Search Central: favicons in search results (guidance) |
| SEO-09 | There is no `og:site_name` and no `name` on a `WebSite` in JSON-LD | −5 | Google Search Central: site names (guidance) |
| SEO-10 | A brand name is declared, but none of the declared names appears in the title | −3 | Common practice (convention) |
| SEO-11 | `og:site_name` matches neither the `name` nor an `alternateName` of the `WebSite` in JSON-LD | −2 | Google Search Central: site names (guidance) |

The title is measured after trimming spaces at both ends.

**Brand signals (SEO-08 to SEO-11, added in 1.2.0).** These check that a page
says which site it belongs to, in the places search engines, AI tools and social
sites read. They check that the signals exist and agree. They don't judge the
brand itself.

- SEO-08: `rel="shortcut icon"` counts, because its `rel` contains `icon`. If
  the request for `/favicon.ico` fails completely, for example by timing out, no
  points are lost.
- Declared brand names are `og:site_name`, the `name` and `alternateName` of
  every `WebSite`, and the `name` of every organization (the AIS-03 types) in
  valid JSON-LD.
- Names are compared ignoring case and repeated spaces, after Unicode NFKC
  normalization. SEO-10 passes if any declared name appears anywhere in the
  title. It doesn't apply when the title is missing (SEO-01 covers that).
- SEO-11 applies only when both `og:site_name` and a `WebSite` name exist. Put
  other forms of the name in `alternateName`.

## 5. Security

| Rule | Check | Points | Basis |
|---|---|---|---|
| SEC-01 | The submitted URL is not `https://` | −35 | OWASP Secure Headers Project (guidance) |
| SEC-02 | An HTTPS page has no `Strict-Transport-Security` header | −15 | RFC 6797 (standard) |
| SEC-03 | There is no `Content-Security-Policy` response header | −20 | W3C CSP Level 3; OWASP Secure Headers Project (standard) |
| SEC-04 | There is neither an `X-Frame-Options` header nor `frame-ancestors` in the CSP header | −15 | W3C CSP Level 3; RFC 7034 (standard) |
| SEC-05 | `X-Content-Type-Options` is not `nosniff` | −15 | OWASP Secure Headers Project (guidance) |

These checks confirm that a header is present. Except for SEC-05, they don't
judge whether its value is effective (KI-10).

## 6. Structure

| Rule | Check | Points | Basis |
|---|---|---|---|
| STR-01 | The page has no headings (`h1` to `h6`) | −20 | WCAG 2.2 SC 1.3.1 (related) (standard) |
| STR-02 | The page has an `h1` and an `h3` but no `h2` | −10 | WCAG 2.2 SC 1.3.1 (related) (convention) |
| STR-03 | The page has none of `nav`, `main`, `article`, `section`, `aside`, `header`, `footer` | −15 | WHATWG HTML; WCAG 2.2 SC 1.3.1 (related) (guidance) |
| STR-04 | The page has some of those elements but no `<main>` | −10 | WHATWG HTML (guidance) |
| STR-05 | An `<img>` has no `alt` attribute (`alt=""` passes) | −3 per image, up to −15 | WCAG 2.2 SC 1.1.1 (standard) |

STR-01 and STR-02 can't both apply, and neither can STR-03 and STR-04.

## 7. Performance

| Rule | Check | Points | Basis |
|---|---|---|---|
| PRF-01 | The HTML is over 500 KB | −20 | Vibe2A threshold (convention) |
| PRF-02 | The HTML is over 200 KB, up to 500 KB | −10 | Vibe2A threshold (convention) |
| PRF-03 | There are more than 10 inline `<script>` and `<style>` elements in total | −10 | Vibe2A threshold (convention) |
| PRF-04 | At least one render-blocking script is in `<head>` | −10 | Lighthouse render-blocking guidance (guidance) |

- Size is the uncompressed HTML in units of 1,024 bytes, rounded to the nearest
  whole number. PRF-01 and PRF-02 can't both apply.
- A script is render-blocking if it is in `<head>`, has a `src`, and has neither
  `async` nor `defer`. Module scripts and data or template types don't count.

## 8. AI readiness

AI readiness has four parts, each scored from 0 to 100.

| Part | Weight | Counted when |
|---|---|---|
| Content | 30% | Always |
| Structured data | 25% | Always |
| Crawlability | 25% | Always |
| MCP | 20% | An MCP file is found |

If no MCP file is found, MCP is left out and the other weights are divided by
0.80. Content then counts for 37.5%, and structured data and crawlability for
31.25% each. **A site isn't penalized for having no MCP server.**

### 8.1 Content

```text
Content = Text score × 0.90 + Agent access score × 0.10   (rounded)
```

Text score:

| Rule | Check | Points | Basis |
|---|---|---|---|
| AIC-01 | The raw HTML body has fewer than 500 characters of text | −35 | Vibe2A threshold (convention) |
| AIC-02 | The raw HTML body has fewer than 1,000 characters of text and there is no `<noscript>` text | −10 | Vibe2A threshold (convention) |

Text inside `<script>`, `<style>` and `<template>` isn't counted. `<noscript>` text
is. Runs of whitespace count as one character.

Agent access score:

| Rule | Check | Points | Basis |
|---|---|---|---|
| AIA-01 | Fewer than 3 of 4 landmarks are present (main, nav, header, footer; elements or ARIA roles) | −15 | WAI-ARIA landmarks (guidance) |
| AIA-02 | There is no skip link to `#main`, `#content`, `#skip`, `#maincontent` or `#main-content` | −5 | WCAG 2.2 SC 2.4.1 (related) (guidance) |
| AIA-03 | One of the first 10 images has no `alt` attribute (`alt=""` passes) | −5 per image, up to −20 | WCAG 2.2 SC 1.1.1 (standard) |

### 8.2 Structured data

| Rule | Check | Points | Basis |
|---|---|---|---|
| AIS-01 | There is no JSON-LD block | −30 | schema.org; W3C JSON-LD 1.1 (guidance) |
| AIS-02 | A JSON-LD block is not valid JSON | −15 per block | W3C JSON-LD 1.1 (standard) |
| AIS-03 | There is valid JSON-LD, but no organization type or `WebSite` in it | −10 | schema.org (convention) |
| AIS-04 | None of `og:title`, `og:description`, `og:image`, `og:type` is present | −20 | Open Graph protocol (guidance) |
| AIS-05 | One to three of those four Open Graph tags are present | −10 | Open Graph protocol (guidance) |
| AIS-06 | There is no `twitter:card` tag | −5 | X (Twitter) Cards (convention) |
| AIS-07 | An organization is in JSON-LD, but none has a `logo` | −5 | Google Search Central: Organization structured data (guidance) |
| AIS-08 | An organization is in JSON-LD, but none has `sameAs` | −3 | Google Search Central: Organization structured data (guidance) |
| AIS-09 | `og:image` is present but isn't an absolute `http(s)` URL | −5 | Open Graph protocol (guidance) |

For AIS-03, the types that count are `WebSite`, `Organization`,
`LocalBusiness`, `Corporation`, `NGO`, `EducationalOrganization` and
`GovernmentOrganization`, at any depth. Other subtypes aren't recognized.

AIS-07 to AIS-09 are brand signals, added in 1.2.0. AIS-07 and AIS-08 look at
the same organization types as AIS-03 and pass if any one organization has the
property. They don't apply when the page has no organization in JSON-LD.

### 8.3 Crawlability

| Rule | Check | Points | Basis |
|---|---|---|---|
| AIR-01 | No usable `/llms.txt` was found | −15 | llms.txt proposal (emerging) |
| AIR-02 | `/llms.txt` has no line starting with `# ` | −5 | llms.txt proposal (emerging) |
| AIR-03 | `/llms.txt` contains no absolute URL | −5 | llms.txt proposal (emerging) |
| AIR-04 | `/llms.txt` has both a heading and an absolute URL | +10 | llms.txt proposal (emerging) |
| AIR-05 | `robots.txt` blocks at least one listed AI crawler from `/` (deducted once) | −20 | RFC 9309 (see KI-01) (convention) |
| AIR-06 | `robots.txt` exists but has no `Sitemap:` line | −5 | sitemaps.org (guidance) |
| AIR-07 | No usable `/robots.txt` was found | −10 | RFC 9309 (guidance) |
| AIR-08 | WebMCP tools were detected | +5 | WebMCP draft (emerging) |

- `robots.txt` is read under RFC 9309: a crawler follows its own group if it has
  one, otherwise the `*` group. The longest matching rule wins, and `Allow` wins
  a tie.
- If the request for `robots.txt` fails completely, for example by timing out,
  no points are lost. If the request for `llms.txt` fails, it counts as missing.
- Bonus points can offset deductions, but the score can't go above 100.

AI crawlers checked by AIR-05:

| Purpose | Crawlers |
|---|---|
| Model training | `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `Meta-ExternalAgent`, `CCBot` |
| AI search | `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot` |
| Requests made for a user | `ChatGPT-User`, `Claude-User`, `Perplexity-User` |

**WebMCP** is a draft browser API for offering a page's actions to AI agents. It
counts as detected if a page script calls `modelContext.registerTool`, or if
`/.well-known/webmcp` lists at least one tool. Then:

```text
Crawlability = Crawlability × 0.90 + 100 × 0.10   (rounded)
```

A site without WebMCP loses nothing.

### 8.4 MCP

Vibe2A looks for a JSON file at `/.well-known/mcp`. This location is a Vibe2A
convention, so a working MCP server hosted elsewhere won't be found.

| What is found | MCP score |
|---|---|
| Valid JSON with `name` and `tools` | 100 |
| Valid JSON without one of them | 60 |
| Not valid JSON | 40 |
| Nothing, or an HTML page | Not counted |

## 9. Worked example

`bare-https` in [`tests/vectors.json`](tests/vectors.json) is an HTTPS page that
contains only the word "Hi".

| Category | Deductions | Score |
|---|---|---|
| SEO | 15 + 15 + 10 + 5 | 55 |
| Security | 15 + 20 + 15 + 15 | 35 |
| Structure | 20 + 15 | 65 |
| Performance | None | 100 |
| AI readiness | See below | 59 |

- Content: text is 100 − 35 − 10 = 55 and agent access is 100 − 15 − 5 = 80, so
  55 × 0.90 + 80 × 0.10 = 57.5, rounded to 58.
- Structured data: 100 − 30 − 20 − 5 = 45.
- Crawlability: 100 − 15 − 10 = 75.
- No MCP file, so (58 × 0.30 + 45 × 0.25 + 75 × 0.25) ÷ 0.80 = 59.25, rounded
  to 59.

Overall: 55 × 0.20 + 35 × 0.20 + 59 × 0.25 + 65 × 0.20 + 100 × 0.15 = 60.75,
rounded to **61, grade D**. That is too generous for an almost empty page
(KI-08).

## 10. Known issues

These are real behaviors of version 1.2.0. Fixing most of them would
change scores, so each fix needs a new version (section 11).

| ID | Issue | Effect | Status |
|---|---|---|---|
| KI-01 | Blocking only model-training crawlers costs the same as blocking AI search crawlers | A reasonable content choice loses 20 crawlability points | Under review |
| KI-03 | `robots.txt` and `llms.txt` are read from the submitted host without following redirects | Submitting `example.com` when the site lives at `www.example.com` can make both look missing | Under review |
| KI-04 | An incomplete MCP file scores lower than no MCP file | Trying MCP can lower a grade | Under review |
| KI-06 | `<title>` elements inside inline SVG images are added to the page title | A good title can fail SEO-02, and one that is too short can pass | Under review |
| KI-07 | JSON-LD blocks count as inline scripts in PRF-03 | Structured data can cost performance points | Under review |
| KI-08 | The practical minimum score is high | An almost empty HTTPS page gets a D | Under review |
| KI-09 | Only raw HTML is read | Content added by JavaScript isn't seen | Under review |
| KI-10 | Header values aren't evaluated, and a CSP set in a `<meta>` tag isn't seen | `max-age=0` passes SEC-02, and a very loose CSP passes SEC-03 | Under review |
| KI-11 | SEC-01 looks at the submitted URL, not the final one | Submitting `http://` loses 35 points even if the site redirects to HTTPS | Under review |
| KI-12 | Performance doesn't include any speed measurement | A slow site can score 100 | Under review |
| KI-13 | Calibration has only started | A [20-site baseline](reference/README.md) exists, but grades haven't been compared with expert judgment or other tools | In progress |

Fixed in 1.1.0: KI-02 (`alt=""` treated as missing) and KI-05 (script code counted as
text). IDs of fixed issues aren't reused.

## 11. Versions and changes

Versions use `MAJOR.MINOR.PATCH`.

| Change | Version part | Example |
|---|---|---|
| No score changes | PATCH | Clearer wording |
| Some scores change | MINOR | A new check, or a fix to an existing one |
| The method changes | MAJOR | New weights, formula or grade scale |

- Scores are comparable only within the same MAJOR.MINOR version.
- Every MINOR or MAJOR change is tested on a fixed [set of reference sites](reference/README.md)
  before and after, and the score changes are published in the
  [changelog](CHANGELOG.md).
- TriFused approves every MINOR and MAJOR change.
- If this document and the scoring code disagree, users get what the code does.
  Please report it as a bug.

## 12. Checking a score yourself

- [`rules.json`](rules.json) has every rule, weight and point value in
  machine-readable form. [`RUBRIC.md`](RUBRIC.md) shows the same rules as one
  table.
- [`tests/vectors.json`](tests/vectors.json) has sample pages with the exact
  scores the Vibe2A code gives them. Use them to test your own implementation.
- When you quote a score, include the grading version, the exact URL submitted
  and the date of the scan.

### 12.1 API response format

[`schema/grade-response.schema.json`](schema/grade-response.schema.json) is a
JSON Schema (draft 2020-12) for the response of `POST /api/v1/grade`, which the
MCP `grade_site` tool also returns. A response is either a report
(`success: true`) or an error (`success: false`, with a `code`). Real examples
are in [`schema/examples/`](schema/examples/).

- Every issue has a `suggestedFix`. `ruleId`, `pointsRecoverable` and `effort`
  are present when the issue maps to a scoring rule.
- New optional fields can be added without a new major version, so clients
  must ignore fields they don't know. Removing or renaming a field, or changing
  its type, needs a new major version of the API path (`/api/v2/`).
- A few `ruleId` values aren't rules in this standard. `AIM-01` and `AIM-02`
  name the "without one of them" and "not valid JSON" rows of the MCP table in
  section 8.4. `AIC-R1` and `AIC-R2` come from comparing the page with a
  JavaScript-rendered copy, which only runs where rendering is available; the
  public API reads raw HTML only (KI-09), so they don't normally appear.

### 12.2 Brand Readiness Score

The [Vibe2A Brand Readiness Check](https://vibe2a.com/brand) (`GET /api/v1/brand`)
gives a separate 0–100 score for the brand signals one page declares. It isn't
part of the overall score above. Version 1.0:

| Check | Points | Passes when | Related rule |
|---|---|---|---|
| Page title | 10 | The page has a title | SEO-01 |
| Brand name in the title | 10 | A declared brand name appears in the title | SEO-10 |
| Meta description | 10 | The page has one | SEO-03 |
| Site icon | 10 | SEO-08 doesn't apply | SEO-08 |
| Site name declared | 15 | There's an `og:site_name` or a `WebSite` name | SEO-09 |
| Site names agree | 5 | A site name exists and SEO-11 doesn't apply | SEO-11 |
| Organization or `WebSite` structured data | 10 | Either is in valid JSON-LD | AIS-03 |
| Logo in structured data | 10 | An organization has a `logo` | AIS-07 |
| Profile links | 5 | An organization has `sameAs` | AIS-08 |
| Share preview tags | 10 | `og:title`, `og:description` and `og:image` are all present | AIS-05 |
| Share image with a full URL | 5 | `og:image` is an absolute `http(s)` URL | AIS-09 |

Unlike the rules, a check that has nothing to look at fails: a page with no
organization fails the logo check, because the signal is missing. The letter
grade uses the scale in section 3.

## 13. References

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [HTML Standard](https://html.spec.whatwg.org/)
- [Content Security Policy Level 3](https://www.w3.org/TR/CSP3/)
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/)
- [RFC 6797: HSTS](https://www.rfc-editor.org/rfc/rfc6797), [RFC 7034: X-Frame-Options](https://www.rfc-editor.org/rfc/rfc7034), [RFC 6596: canonical links](https://www.rfc-editor.org/rfc/rfc6596), [RFC 9309: robots.txt](https://www.rfc-editor.org/rfc/rfc9309)
- [Google Search Essentials](https://developers.google.com/search/docs/essentials), [favicons in search results](https://developers.google.com/search/docs/appearance/favicon-in-search), [site names](https://developers.google.com/search/docs/appearance/site-names) and [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview)
- [schema.org](https://schema.org/) and [JSON-LD 1.1](https://www.w3.org/TR/json-ld11/)
- [Open Graph protocol](https://ogp.me/) and [sitemaps.org](https://www.sitemaps.org/)
- [llms.txt proposal](https://llmstxt.org/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [WebMCP draft](https://github.com/webmachinelearning/webmcp)
