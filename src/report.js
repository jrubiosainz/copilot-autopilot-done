export function formatReport(results, options = {}) {
  const { format = 'terminal', strict = false } = options;

  const requiredPassed = results
    .filter((r) => r.required)
    .every((r) => r.passed);

  const optionalResults = results.filter((r) => !r.required);
  const totalWeight = optionalResults.reduce((sum, r) => sum + r.weight, 0);
  const earnedWeight = optionalResults
    .filter((r) => r.passed)
    .reduce((sum, r) => sum + r.weight, 0);
  const score = totalWeight > 0 ? earnedWeight / totalWeight : 1.0;

  const allPassed = results.every((r) => r.passed);
  const done = strict ? allPassed : requiredPassed;

  let output = '';

  if (format === 'terminal') {
    output += '\n  copilot-autopilot-done v1.0.0\n';
    output += '  Validating completion criteria...\n\n';

    for (const r of results) {
      const status = r.passed ? '[PASS]' : '[FAIL]';
      const tag = r.required ? '(required)' : '(optional)';
      output += `  ${status} ${r.name.padEnd(24)} ${tag.padEnd(12)} ${r.elapsed}s\n`;
    }

    output += `\n  Score: ${score.toFixed(2)} / 1.00\n`;
    output += `  Status: ${done ? 'DONE' : 'NOT DONE'}`;
    if (done && requiredPassed) {
      output += ' (all required validators passed)';
    } else if (!done) {
      const failed = results.filter((r) => r.required && !r.passed);
      output += ` (failed: ${failed.map((r) => r.name).join(', ')})`;
    }
    output += '\n';

    const failedOptional = results.filter((r) => !r.required && !r.passed);
    if (failedOptional.length > 0) {
      output += '\n  Suggestions:\n';
      for (const r of failedOptional) {
        output += `  - "${r.name}" did not pass. Consider addressing before merging.\n`;
      }
    }
  } else if (format === 'markdown') {
    output += '## Autopilot Completion Report\n\n';
    output += `| Validator | Status | Required | Time |\n`;
    output += `|-----------|--------|----------|------|\n`;
    for (const r of results) {
      output += `| ${r.name} | ${r.passed ? 'PASS' : 'FAIL'} | ${r.required ? 'Yes' : 'No'} | ${r.elapsed}s |\n`;
    }
    output += `\n**Score:** ${score.toFixed(2)} / 1.00\n`;
    output += `**Status:** ${done ? 'DONE' : 'NOT DONE'}\n`;
  } else if (format === 'json') {
    output = JSON.stringify({ results, score, done }, null, 2);
  }

  return { output, passed: done, score };
}
