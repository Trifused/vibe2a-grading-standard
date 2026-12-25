# Vibe2A Website Grading Standard

How [Vibe2A](https://vibe2a.com) grades a web page: every check, every point and
every known flaw.

**Status:** public draft, open for comment. It describes grading version 1.2.0.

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
- [`RUBRIC.md`](RUBRIC.md): every rule in one table, with what it's worth overall
  and the effort to fix it
- [`tests/vectors.json`](tests/vectors.json): sample pages and their exact scores
- [`schema/grade-response.schema.json`](schema/grade-response.schema.json): JSON
  Schema for the API and MCP response, with [real examples](schema/examples/)
- [`reference/`](reference/README.md): 20 real websites and their scores
- [`CHANGELOG.md`](CHANGELOG.md): what changed and how scores were affected
- [`CONTRIBUTING.md`](CONTRIBUTING.md): how to challenge a rule or suggest one

## Grade a site

```bash
npx vibe2a grade example.com
```

You can also use [vibe2a.com](https://vibe2a.com), the
[GitHub Action and CLI](https://github.com/Trifused/vibe2a), or the plugins for
[Claude Code](https://github.com/Trifused/vibe2a-claude) and
[OpenAI Codex](https://github.com/Trifused/vibe2a-codex). The scoring code isn't
public; the [test vectors](tests/vectors.json) come from it, and its own tests
check it against them.

## Check this repository

This confirms that the document, the rules, the rubric and the sample scores agree,
and that the example API responses match the schema. It needs Node 18 or later
and has no dependencies. GitHub runs it on every push and pull request.

```bash
node scripts/check.mjs
```

After changing `rules.json`, rebuild the rubric:

```bash
node scripts/rubric.mjs
```

## License

The text of the standard and the other Markdown files are under
[CC BY 4.0](LICENSE-CC-BY-4.0.txt). `rules.json`, the tests and the scripts are
under the [MIT License](LICENSE).

You're free to build on the standard. Please don't present a changed version, or
a score from your own tool, as an official Vibe2A grade.
