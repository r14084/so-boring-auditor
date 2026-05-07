import { join } from 'node:path';
import { copyDir, copyFlat } from './fs.js';
import type { InstallContext } from './types.js';

export async function installClaude(ctx: InstallContext): Promise<string[]> {
  const base = ctx.scope === 'project' ? join(ctx.targetDir, '.claude') : join(ctx.targetDir, '.claude');
  const skillsDest = join(base, 'skills');
  const commandsDest = join(base, 'commands');

  const skillsSrc = join(ctx.pkgRoot, 'skills');
  const commandsSrc = join(ctx.pkgRoot, 'commands');

  const written: string[] = [];
  written.push(...(await copyDir(skillsSrc, skillsDest)));
  written.push(...(await copyFlat(commandsSrc, commandsDest)));
  return written;
}
