# Vibe2A Website Grading Standard

How [Vibe2A](https://vibe2a.com) grades a web page: every check, every point and
every known flaw.

**Status:** public draft, open for comment. It describes grading version 1.0.2.

| Category | Weight | What it looks at |
|---|---|---|
| AI readiness | 25% | Readable content, structured data, crawler access, MCP |
| SEO | 20% | Title, description, main heading, canonical URL |
| Security | 20% | HTTPS and security headers |
| Structure | 20% | Headings, semantic HTML, image alt text |
| Performance | 15% | HTML size, inline code, render-blocking scripts |

A grade is a quick automated check of one page. It isn't a WCAG conformance
claim, a security audit, a speed test or legal advice.

## What's here

- [`STANDARD.md`](STANDARD.md): the full method, with
  [known issues](STANDARD.md#10-known-issues)
- [`rules.json`](rules.json): the same rules for software to read
- [`tests/vectors.json`](tests/vectors.json): sample pages and their exact scores
- [`reference/`](reference/README.md): 20 real websites and their scores
- [`CHANGELOG.md`](CHANGELOG.md): what changed and how scores were affected
- [`CONTRIBUTING.md`](CONTRIBUTING.md): how to challenge a rule or suggest one

## Grade a site

```bash
npx vibe2a grade example.com
```

You can also use [vibe2a.com](https://vibe2a.com). The scoring code itself is in
[TriFused-AI](https://github.com/Trifused/TriFused-AI).

## Check this repository

This confirms that the document, the rules and the sample scores agree. It needs
Node 18 or later and has no dependencies.

```bash
node scripts/check.mjs
```

## License

The text of the standard and the other Markdown files are under
[CC BY 4.0](LICENSE-CC-BY-4.0.txt). `rules.json`, the tests and the scripts are
under the [MIT License](LICENSE).

You're free to build on the standard. Please don't present a changed version, or
a score from your own tool, as an official Vibe2A grade.
