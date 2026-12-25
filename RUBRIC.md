# Vibe2A grading rubric

Every rule in grading version 1.2.0 in one table. This file is built from
[`rules.json`](rules.json) by `scripts/rubric.mjs`; don't edit it by hand. The full
method, with examples and known issues, is in [`STANDARD.md`](STANDARD.md).

## How a score is built

- Each category starts at 100. A failed rule takes its points; a few AI readiness rules add points. The category is kept between 0 and 100.
- **Overall** = AI readiness 25% + SEO 20% + Security 20% + Structure 20% + Performance 15%.
- **Grades:** A 90+, B 80+, C 70+, D 60+, F 0+.
- **AI readiness** = readable content 30% (90% content, 10% agent access), structured data 25%, MCP 20%, crawlability 25%. Without an MCP endpoint, MCP is left out and the other parts are re-weighted (see [section 8](STANDARD.md#8-ai-readiness)).

## Reading the table

- **Points:** what the rule takes from its category (or part of AI readiness).
- **≈ Overall:** what the rule is worth in the overall score, for a page without an
  MCP endpoint. Rounding and the 0 to 100 limits can change it on a real page;
  Vibe2A reports give the exact value for each issue as `pointsRecoverable`.
- **Effort:** a fixed planning label. Reports order "Fix these first" by points
  per unit of effort (small 1, medium 2, large 4), re-scoring after each pick, and
  stop at the next letter grade or 5 fixes. Effort doesn't affect scores.
- **Basis:** the source for the rule, and how strong it is (see
  [Reading the rule tables](STANDARD.md#reading-the-rule-tables)).

## SEO (20% of overall)

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| SEO-01 | The `<title>` is missing or empty | −15 | −3.0 | small | Google Search Essentials · *guidance* |
| SEO-02 | The title is shorter than 30 or longer than 70 characters | −5 | −1.0 | small | Common practice; Google sets no fixed length · *convention* |
| SEO-03 | The meta description is missing or empty | −15 | −3.0 | small | Google Search Essentials · *guidance* |
| SEO-04 | The meta description is shorter than 120 or longer than 160 characters | −5 | −1.0 | small | Common practice; Google sets no fixed length · *convention* |
| SEO-05 | The page has no `<h1>` | −10 | −2.0 | small | Common practice · *convention* |
| SEO-06 | The page has more than one `<h1>` | −5 | −1.0 | small | Common practice; HTML allows it · *convention* |
| SEO-07 | There is no `<link rel="canonical">` with an `href` | −5 | −1.0 | small | RFC 6596; Google Search guidance · *guidance* |
| SEO-08 | No `<link>` with `rel` `icon` or `apple-touch-icon` has an `href`, and `/favicon.ico` returns an error or an HTML page | −5 | −1.0 | small | Google Search Central: favicons in search results · *guidance* |
| SEO-09 | There is no `og:site_name` and no `name` on a `WebSite` in JSON-LD | −5 | −1.0 | small | Google Search Central: site names · *guidance* |
| SEO-10 | A brand name is declared, but none of the declared names appears in the title | −3 | −0.6 | small | Common practice · *convention* |
| SEO-11 | `og:site_name` matches neither the `name` nor an `alternateName` of the `WebSite` in JSON-LD | −2 | −0.4 | small | Google Search Central: site names · *guidance* |

Details: [STANDARD.md](STANDARD.md#4-seo).

## Security (20% of overall)

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| SEC-01 | The submitted URL is not `https://` | −35 | −7.0 | medium | OWASP Secure Headers Project · *guidance* |
| SEC-02 | An HTTPS page has no `Strict-Transport-Security` header | −15 | −3.0 | small | RFC 6797 · *standard* |
| SEC-03 | There is no `Content-Security-Policy` response header | −20 | −4.0 | medium | W3C CSP Level 3; OWASP Secure Headers Project · *standard* |
| SEC-04 | There is neither an `X-Frame-Options` header nor `frame-ancestors` in the CSP header | −15 | −3.0 | small | W3C CSP Level 3; RFC 7034 · *standard* |
| SEC-05 | `X-Content-Type-Options` is not `nosniff` | −15 | −3.0 | small | OWASP Secure Headers Project · *guidance* |

Details: [STANDARD.md](STANDARD.md#5-security).

## Structure (20% of overall)

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| STR-01 | The page has no headings (`h1` to `h6`) | −20 | −4.0 | medium | WCAG 2.2 SC 1.3.1 (related) · *standard* |
| STR-02 | The page has an `h1` and an `h3` but no `h2` | −10 | −2.0 | small | WCAG 2.2 SC 1.3.1 (related) · *convention* |
| STR-03 | The page has none of `nav`, `main`, `article`, `section`, `aside`, `header`, `footer` | −15 | −3.0 | medium | WHATWG HTML; WCAG 2.2 SC 1.3.1 (related) · *guidance* |
| STR-04 | The page has some of those elements but no `<main>` | −10 | −2.0 | small | WHATWG HTML · *guidance* |
| STR-05 | An `<img>` has no `alt` attribute (`alt=""` passes) | −3 per image, max −15 | −0.6 each, max −3.0 | small | WCAG 2.2 SC 1.1.1 · *standard* |

Details: [STANDARD.md](STANDARD.md#6-structure).

## Performance (15% of overall)

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| PRF-01 | The HTML is over 500 KB | −20 | −3.0 | large | Vibe2A threshold · *convention* |
| PRF-02 | The HTML is over 200 KB, up to 500 KB | −10 | −1.5 | medium | Vibe2A threshold · *convention* |
| PRF-03 | There are more than 10 inline `<script>` and `<style>` elements in total | −10 | −1.5 | medium | Vibe2A threshold · *convention* |
| PRF-04 | At least one render-blocking script is in `<head>` | −10 | −1.5 | small | Lighthouse render-blocking guidance · *guidance* |

Details: [STANDARD.md](STANDARD.md#7-performance).

## AI readiness: readable content

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| AIC-01 | The raw HTML body has fewer than 500 characters of text | −35 | −3.0 | large | Vibe2A threshold · *convention* |
| AIC-02 | The raw HTML body has fewer than 1,000 characters of text and there is no `<noscript>` text | −10 | −0.8 | small | Vibe2A threshold · *convention* |

Details: [STANDARD.md](STANDARD.md#81-content).

## AI readiness: agent access

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| AIA-01 | Fewer than 3 of 4 landmarks are present (main, nav, header, footer; elements or ARIA roles) | −15 | −0.1 | small | WAI-ARIA landmarks · *guidance* |
| AIA-02 | There is no skip link to `#main`, `#content`, `#skip`, `#maincontent` or `#main-content` | −5 | −0.05 | small | WCAG 2.2 SC 2.4.1 (related) · *guidance* |
| AIA-03 | One of the first 10 images has no `alt` attribute (`alt=""` passes) | −5 per image, max −20 | −0.05 each, max −0.2 | small | WCAG 2.2 SC 1.1.1 · *standard* |

Details: [STANDARD.md](STANDARD.md#81-content).

## AI readiness: structured data

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| AIS-01 | There is no JSON-LD block | −30 | −2.3 | small | schema.org; W3C JSON-LD 1.1 · *guidance* |
| AIS-02 | A JSON-LD block is not valid JSON | −15 per block, max −100 | −1.2 each, max −7.8 | small | W3C JSON-LD 1.1 · *standard* |
| AIS-03 | There is valid JSON-LD, but no organization type or `WebSite` in it | −10 | −0.8 | small | schema.org · *convention* |
| AIS-04 | None of `og:title`, `og:description`, `og:image`, `og:type` is present | −20 | −1.6 | small | Open Graph protocol · *guidance* |
| AIS-05 | One to three of those four Open Graph tags are present | −10 | −0.8 | small | Open Graph protocol · *guidance* |
| AIS-06 | There is no `twitter:card` tag | −5 | −0.4 | small | X (Twitter) Cards · *convention* |
| AIS-07 | An organization is in JSON-LD, but none has a `logo` | −5 | −0.4 | small | Google Search Central: Organization structured data · *guidance* |
| AIS-08 | An organization is in JSON-LD, but none has `sameAs` | −3 | −0.2 | small | Google Search Central: Organization structured data · *guidance* |
| AIS-09 | `og:image` is present but isn't an absolute `http(s)` URL | −5 | −0.4 | small | Open Graph protocol · *guidance* |

Details: [STANDARD.md](STANDARD.md#82-structured-data).

## AI readiness: crawlability

| Rule | Fails when | Points | ≈ Overall | Effort | Basis |
|---|---|---|---|---|---|
| AIR-01 | No usable `/llms.txt` was found | −15 | −1.2 | small | llms.txt proposal · *emerging* |
| AIR-02 | `/llms.txt` has no line starting with `# ` | −5 | −0.4 | small | llms.txt proposal · *emerging* |
| AIR-03 | `/llms.txt` contains no absolute URL | −5 | −0.4 | small | llms.txt proposal · *emerging* |
| AIR-04 | `/llms.txt` has both a heading and an absolute URL | +10 | +0.8 | bonus | llms.txt proposal · *emerging* |
| AIR-05 | `robots.txt` blocks at least one listed AI crawler from `/` (deducted once) | −20 | −1.6 | small | RFC 9309 (see KI-01) · *convention* |
| AIR-06 | `robots.txt` exists but has no `Sitemap:` line | −5 | −0.4 | small | sitemaps.org · *guidance* |
| AIR-07 | No usable `/robots.txt` was found | −10 | −0.8 | small | RFC 9309 · *guidance* |
| AIR-08 | WebMCP tools were detected | +5 | +0.4 | bonus | WebMCP draft · *emerging* |

Details: [STANDARD.md](STANDARD.md#83-crawlability).

## What a grade doesn't claim

A grade is an automated check of one page. It isn't a WCAG conformance claim, a
security audit, a speed test, legal advice or a search ranking prediction. See
[section 1](STANDARD.md#1-what-a-grade-doesnt-tell-you) and the
[known issues](STANDARD.md#10-known-issues).
