import { join } from 'node:path';
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises';
import type { InstallContext } from './types.js';

export async function installCursor(ctx: InstallContext): Promise<string[]> {
  const base = ctx.scope === 'project' ? ctx.targetDir : ctx.targetDir;
  const rulesDir = join(base, '.cursor', 'rules');
  await mkdir(rulesDir, { recursive: true });

  const written: string[] = [];
  const skillsRoot = join(ctx.pkgRoot, 'skills');
  const skillDirs = await readdir(skillsRoot, { withFileTypes: true });

  for (const d of skillDirs) {
    if (!d.isDirectory()) continue;
    const skillFile = join(skillsRoot, d.name, 'SKILL.md');
    const body = await readFile(skillFile, 'utf8');
    const mdc = `---
description: so-boring-auditor — ${d.name}
globs: ["**/*"]
alwaysApply: false
---

${stripFrontmatter(body)}`;
    const dest = join(rulesDir, `${d.name}.mdc`);
    await writeFile(dest, mdc, 'utf8');
    written.push(dest);
  }

  return written;
}

function stripFrontmatter(s: string): string {
  if (!s.startsWith('---')) return s;
  const end = s.indexOf('\n---', 3);
  if (end === -1) return s;
  return s.slice(end + 4).replace(/^\n+/, '');
}
