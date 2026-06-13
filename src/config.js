import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';

const CONFIG_FILES = ['.autopilot-done.yml', '.autopilot-done.yaml'];

export async function loadConfig(projectPath) {
  for (const file of CONFIG_FILES) {
    try {
      const content = await readFile(join(projectPath, file), 'utf8');
      const config = parse(content);
      return validateConfig(config);
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }
  throw new Error(
    'No .autopilot-done.yml found. Run `autopilot-done init` to create one.'
  );
}

function validateConfig(config) {
  if (!config?.validators || !Array.isArray(config.validators)) {
    throw new Error('Config must have a "validators" array');
  }

  for (const v of config.validators) {
    if (!v.name) throw new Error('Each validator needs a "name"');
    if (!v.run) throw new Error(`Validator "${v.name}" needs a "run" command`);
    v.required = v.required ?? false;
    v.weight = v.weight ?? 1.0;
    v.timeout = v.timeout ?? 30;
  }

  return config;
}
