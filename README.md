# copilot-autopilot-done

Custom completion validators for GitHub Copilot's Advanced Autopilot (VS Code 1.124+).

## Problem

VS Code 1.124 ships Advanced Autopilot, which decides autonomously when an agent session is "done." But the built-in heuristics don't know your project's definition of done. Maybe "done" means tests pass, lint is clean, a specific file was generated, or a Docker container builds successfully.

This CLI lets you define project-specific completion criteria that validate whether an Autopilot session actually finished its job.

## Install

```bash
npm install -g copilot-autopilot-done
```

## Usage

### Define validators

Create `.autopilot-done.yml` in your repo root:

```yaml
validators:
  - name: tests-pass
    run: npm test
    required: true

  - name: no-lint-errors
    run: npx eslint . --max-warnings 0
    required: true

  - name: build-succeeds
    run: npm run build
    required: false
    weight: 0.8

  - name: coverage-threshold
    run: npx nyc check-coverage --lines 80
    required: false
    weight: 0.5
```

### Run after a session

```bash
# Validate current working directory
autopilot-done check

# Validate specific path
autopilot-done check --path ./my-project

# Watch mode: re-validate on file changes (useful during active sessions)
autopilot-done watch

# Generate report
autopilot-done report --format markdown
```

### Integrate with Copilot agent hooks

Add to `.github/hooks/post-session.yml`:

```yaml
on: session.complete
run: autopilot-done check --strict --notify
```

## Output

```
$ autopilot-done check

  copilot-autopilot-done v1.0.0
  Validating completion criteria...

  [PASS] tests-pass          (required)  1.2s
  [PASS] no-lint-errors      (required)  0.8s
  [PASS] build-succeeds      (optional)  3.1s
  [FAIL] coverage-threshold  (optional)  0.4s

  Score: 0.87 / 1.00
  Status: DONE (all required validators passed)
  
  Suggestion: Coverage dropped to 74%. Consider asking the agent
  to add tests for the new files.
```

## How it works

1. Reads `.autopilot-done.yml` from project root
2. Runs each validator as a subprocess
3. Required validators must all pass for "DONE" status
4. Optional validators contribute to a weighted score
5. Generates actionable suggestions when optional criteria fail

## Configuration

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Human-readable validator name |
| `run` | string | Shell command to execute |
| `required` | boolean | Must pass for session to be "done" |
| `weight` | number | Score weight for optional validators (0-1) |
| `timeout` | number | Max seconds before failing (default: 30) |
| `cwd` | string | Working directory override |

## Advanced: Git diff awareness

```bash
# Only validate files changed in the session
autopilot-done check --diff HEAD~5

# Compare against a branch
autopilot-done check --diff main
```

## CI integration

```yaml
# .github/workflows/autopilot-validate.yml
name: Validate Autopilot Sessions
on:
  pull_request:
    types: [opened, synchronize]

jobs:
  validate:
    if: contains(github.event.pull_request.labels.*.name, 'copilot-session')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx copilot-autopilot-done check --strict --ci
```

## License

MIT
