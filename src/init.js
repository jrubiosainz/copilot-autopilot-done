import { writeFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const TEMPLATE = `# Completion validators for Copilot Advanced Autopilot
# Docs: https://github.com/jrubiosainz/copilot-autopilot-done

validators:
  - name: tests-pass
    run: npm test
    required: true
    timeout: 60

  - name: no-lint-errors
    run: npx eslint . --max-warnings 0
    required: true

  - name: build-succeeds
    run: npm run build
    required: false
    weight: 0.8

  # Add your own validators below
`;

export async function initConfig(projectPath) {
  const configPath = join(projectPath, '.autopilot-done.yml');

  try {
    await access(configPath);
    console.log('  .autopilot-done.yml already exists. Skipping.');
    return;
  } catch {
    // File doesn't exist, create it
  }

  await writeFile(configPath, TEMPLATE, 'utf8');
  console.log('  Created .autopilot-done.yml');
  console.log('  Edit it to define your completion criteria.');
}
