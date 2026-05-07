import { select, checkbox, confirm } from '@inquirer/prompts';
import kleur from 'kleur';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { installClaude } from './installers/claude.js';
import { installCodex } from './installers/codex.js';
import { installCursor } from './installers/cursor.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, '..');

type Runtime = 'claude' | 'codex' | 'cursor';
type Scope = 'global' | 'project';

const banner = `
${kleur.bold().cyan('so-boring-auditor')} ${kleur.dim('v0.1.0')}
${kleur.dim('Spec-driven security + performance audits for Node backends.')}
`;

async function main() {
  process.stdout.write(banner + '\n');

  const runtimes = (await checkbox({
    message: 'Which AI CLI runtimes?',
    choices: [
      { name: 'Claude Code', value: 'claude', checked: true },
      { name: 'Codex (AGENTS.md)', value: 'codex' },
      { name: 'Cursor (.cursor/rules)', value: 'cursor' },
    ],
    required: true,
  })) as Runtime[];

  const scope = (await select({
    message: 'Install scope',
    choices: [
      {
        name: 'Project (./.claude, ./.cursor — checked into the audited repo)',
        value: 'project',
      },
      { name: 'Global (~/.claude, ~/.codex — available everywhere)', value: 'global' },
    ],
    default: 'project',
  })) as Scope;

  const targetDir =
    scope === 'project'
      ? process.cwd()
      : process.env.HOME ?? process.cwd();

  const proceed = await confirm({
    message: `Install ${runtimes.join(', ')} skills + commands to ${kleur.yellow(
      scope === 'project' ? targetDir : '~',
    )}?`,
    default: true,
  });
  if (!proceed) {
    console.log(kleur.dim('Aborted.'));
    return;
  }

  const ctx = { pkgRoot, scope, targetDir };
  const results: { runtime: Runtime; files: string[] }[] = [];
  for (const rt of runtimes) {
    if (rt === 'claude') results.push({ runtime: rt, files: await installClaude(ctx) });
    if (rt === 'codex') results.push({ runtime: rt, files: await installCodex(ctx) });
    if (rt === 'cursor') results.push({ runtime: rt, files: await installCursor(ctx) });
  }

  console.log('');
  console.log(kleur.green().bold('✓ Installed'));
  for (const r of results) {
    console.log(`  ${kleur.cyan(r.runtime)}: ${r.files.length} files`);
  }
  console.log('');
  console.log(kleur.bold('Next:'));
  console.log(`  Run ${kleur.yellow('/audit-init')} in your AI CLI to start the audit loop.`);
  console.log(`  Or run ${kleur.yellow('/audit')} to step through all phases.`);
}

main().catch((err) => {
  if (err && typeof err === 'object' && 'name' in err && err.name === 'ExitPromptError') {
    process.exit(0);
  }
  console.error(kleur.red('error:'), err);
  process.exit(1);
});
