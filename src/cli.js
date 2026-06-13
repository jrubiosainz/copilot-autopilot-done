#!/usr/bin/env node

import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { loadConfig } from './config.js';
import { runValidators } from './runner.js';
import { formatReport } from './report.js';
import { watchMode } from './watch.js';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    path: { type: 'string', default: '.' },
    strict: { type: 'boolean', default: false },
    diff: { type: 'string' },
    format: { type: 'string', default: 'terminal' },
    notify: { type: 'boolean', default: false },
    ci: { type: 'boolean', default: false },
  },
});

const command = positionals[0] || 'check';

async function main() {
  const projectPath = resolve(values.path);

  switch (command) {
    case 'check': {
      const config = await loadConfig(projectPath);
      const results = await runValidators(config, { diff: values.diff, cwd: projectPath });
      const report = formatReport(results, { format: values.format, strict: values.strict });
      console.log(report.output);
      if (values.ci && !report.passed) process.exit(1);
      break;
    }
    case 'watch': {
      const config = await loadConfig(projectPath);
      await watchMode(config, projectPath);
      break;
    }
    case 'report': {
      const config = await loadConfig(projectPath);
      const results = await runValidators(config, { diff: values.diff, cwd: projectPath });
      const report = formatReport(results, { format: values.format });
      console.log(report.output);
      break;
    }
    case 'init': {
      const { initConfig } = await import('./init.js');
      await initConfig(projectPath);
      break;
    }
    default:
      console.error(`Unknown command: ${command}`);
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
