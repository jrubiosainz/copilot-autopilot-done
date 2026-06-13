import { describe, it } from 'node:test';
import assert from 'node:assert';
import { runValidators } from '../src/runner.js';

describe('runValidators', () => {
  it('passes a simple true command', async () => {
    const config = {
      validators: [
        { name: 'always-pass', run: 'true', required: true, weight: 1, timeout: 5 },
      ],
    };
    const results = await runValidators(config);
    assert.strictEqual(results[0].passed, true);
  });

  it('fails a false command', async () => {
    const config = {
      validators: [
        { name: 'always-fail', run: 'false', required: true, weight: 1, timeout: 5 },
      ],
    };
    const results = await runValidators(config);
    assert.strictEqual(results[0].passed, false);
  });

  it('calculates elapsed time', async () => {
    const config = {
      validators: [
        { name: 'quick', run: 'echo ok', required: false, weight: 0.5, timeout: 5 },
      ],
    };
    const results = await runValidators(config);
    assert.ok(parseFloat(results[0].elapsed) >= 0);
  });
});
