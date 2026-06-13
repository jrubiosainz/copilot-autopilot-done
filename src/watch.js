import { runValidators } from './runner.js';
import { formatReport } from './report.js';

export async function watchMode(config, projectPath) {
  console.log('  Watching for changes... (Ctrl+C to stop)\n');

  const run = async () => {
    console.clear();
    const results = await runValidators(config, { cwd: projectPath });
    const report = formatReport(results, { format: 'terminal' });
    console.log(report.output);
  };

  await run();

  // Dynamic import to handle missing chokidar gracefully
  try {
    const { watch } = await import('chokidar');
    const watcher = watch(projectPath, {
      ignored: /(node_modules|\.git)/,
      persistent: true,
      ignoreInitial: true,
    });
    watcher.on('change', run);
    watcher.on('add', run);
  } catch {
    console.error('  chokidar not installed. Install it for watch mode.');
    process.exit(1);
  }
}
