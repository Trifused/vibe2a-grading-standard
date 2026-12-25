# Contributing

Comments on this draft are welcome, especially from people who disagree with a
rule.

## Challenge or suggest a rule

Open an issue with:

1. The rule ID, such as `STR-05`, or the check you'd like to add.
2. What is wrong or missing, with a link to a standard, guidance or data.
3. A small HTML or header example that shows the problem.
4. The points you would give it, and why.

Check the [known issues](STANDARD.md#10-known-issues) first.

## Report a wrong score

Include the exact URL you submitted, the date, the grading version and the rule
you think was applied incorrectly. Don't include passwords, keys or private URLs.

## Change the files

- Keep `STANDARD.md`, `rules.json` and `tests/vectors.json` in step. Rebuild the
  rubric with `node scripts/rubric.mjs`, then run `node scripts/check.mjs`.
- If the API response changes, update `schema/grade-response.schema.json` and
  refresh the examples in `schema/examples/` from a real response. Only add
  optional fields; anything else needs a new API major version.
- Expected scores in `tests/vectors.json` come from the Vibe2A scoring code.
  Don't edit them by hand to make the check pass.
- A change that affects scores needs a matching change in the scoring code, so
  it can't be released from this repository alone.

By contributing, you agree that your contribution is released under this
repository's licenses.
