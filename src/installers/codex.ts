import { join } from 'node:path';
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises';
import { exists } from './fs.js';
import type { InstallContext } from './types.js';

const AGENTS_HEADER = '<!-- so-boring-auditor:start -->';
const AGENTS_FOOTER = '<!-- so-boring-auditor:end -->';

export async function installCodex(ctx: InstallContext): Promise<string[]> {
  const base = ctx.scope === 'project' ? ctx.targetDir : join(ctx.targetDir, '.codex');
  const promptsDir = ctx.scope === 'project'
    ? join(ctx.targetDir, '.codex', 'prompts')
    : join(ctx.targetDir, '.codex', 'prompts');

  const written: string[] = [];

  await mkdir(promptsDir, { recursive: true });
  const cmdSrc = join(ctx.pkgRoot, 'commands');
  const entries = await readdir(cmdSrc, { withFileTypes: true });
  for (const e of entries) {
    if (!e.isFile() || !e.name.endsWith('.md')) continue;
    const body = await readFile(join(cmdSrc, e.name), 'utf8');
    const dest = join(promptsDir, e.name);
    await writeFile(dest, body, 'utf8');
    written.push(dest);
  }

  const agentsPath = join(base, 'AGENTS.md');
  const block = `${AGENTS_HEADER}
## so-boring-auditor

Audit skills and slash commands installed at \`.codex/prompts/audit-*.md\`.
Skill prompts live at \`.claude/skills/audit-*/SKILL.md\` (shared with Claude Code).
Run \`/audit-init\` to start; \`/audit\` for the full loop.
${AGENTS_FOOTER}
`;

  let current = '';
  if (await exists(agentsPath)) {
    current = await readFile(agentsPath, 'utf8');
    const start = current.indexOf(AGENTS_HEADER);
    const end = current.indexOf(AGENTS_FOOTER);
    if (start !== -1 && end !== -1) {
      current = current.slice(0, start) + current.slice(end + AGENTS_FOOTER.length);
    }
  }
  await mkdir(base, { recursive: true });
  await writeFile(agentsPath, (current.trimEnd() + '\n\n' + block).trimStart(), 'utf8');
  written.push(agentsPath);

  return written;
}
