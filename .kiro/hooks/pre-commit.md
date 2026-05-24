# Pre-Commit Hook Instructions

Before committing, run tests and verify coverage. Follow these rules strictly.

## Steps

1. Lint the staged changes:
   ```bash
   pnpm lint
   ```
   Fix any errors before proceeding. Warnings are acceptable but must not be introduced by your changes.

2. Run the test suite with coverage:
   ```bash
   pnpm test --coverage
   ```

2. Check that:
   - All tests pass (exit code 0)
   - Coverage is at least **80%** across lines, functions, and branches

3. If both conditions are met, proceed with the commit.

## If Lint Fails

- Fix all lint errors. Lint errors are non-negotiable — do not commit with lint errors.
- **Limit yourself to 2 fix attempts.** If lint still fails after 2 attempts, stop and report the issue rather than committing.

## If Tests Fail

- Attempt to fix the failing tests.
- **Limit yourself to 3 fix attempts.** Count each distinct code change + re-run as one attempt.
- If tests still fail after 3 attempts, you are likely in a loop. **Stop trying to fix and commit anyway**, but:
  - Prefix the commit message with `wip: ` (e.g. `wip: feat(api): add profile ingestion`)
  - Add a commit body noting which tests are failing and why you got stuck

## If Coverage Is Below 80%

- Write the missing tests for the code you authored in this change only — do not chase coverage in unrelated files.
- **Limit yourself to 2 attempts** to bring coverage up.
- If still below 80% after 2 attempts, commit with a `wip: ` prefix and note the coverage gap in the commit body.

## Hard Limits (always apply)

- Never use `--no-verify` to skip hooks.
- Never delete or modify existing passing tests to make coverage thresholds easier to hit.
- Never commit secrets, `.env` files, or files matching `.gitignore`.
- Do not push directly to `main` or `master`.
