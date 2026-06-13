import { execSync } from 'node:child_process';

export async function runValidators(config, options = {}) {
  const results = [];

  for (const validator of config.validators) {
    const start = performance.now();
    let passed = false;
    let error = null;

    try {
      execSync(validator.run, {
        cwd: validator.cwd || options.cwd || process.cwd(),
        timeout: validator.timeout * 1000,
        stdio: 'pipe',
        env: {
          ...process.env,
          AUTOPILOT_DONE_DIFF: options.diff || '',
        },
      });
      passed = true;
    } catch (err) {
      passed = false;
      error = err.stderr?.toString().trim() || err.message;
    }

    const elapsed = ((performance.now() - start) / 1000).toFixed(1);

    results.push({
      name: validator.name,
      required: validator.required,
      weight: validator.weight,
      passed,
      elapsed,
      error,
    });
  }

  return results;
}
