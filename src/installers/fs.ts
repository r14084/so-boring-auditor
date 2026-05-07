import { mkdir, readdir, copyFile, stat } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';

export async function copyDir(src: string, dest: string): Promise<string[]> {
  const written: string[] = [];
  const entries = await readdir(src, { withFileTypes: true });
  await mkdir(dest, { recursive: true });
  for (const e of entries) {
    const s = join(src, e.name);
    const d = join(dest, e.name);
    if (e.isDirectory()) {
      written.push(...(await copyDir(s, d)));
    } else if (e.isFile()) {
      await mkdir(dirname(d), { recursive: true });
      await copyFile(s, d);
      written.push(d);
    }
  }
  return written;
}

export async function copyFlat(srcDir: string, destDir: string): Promise<string[]> {
  const entries = await readdir(srcDir, { withFileTypes: true });
  await mkdir(destDir, { recursive: true });
  const written: string[] = [];
  for (const e of entries) {
    if (!e.isFile()) continue;
    const s = join(srcDir, e.name);
    const d = join(destDir, e.name);
    await copyFile(s, d);
    written.push(d);
  }
  return written;
}

export async function exists(p: string): Promise<boolean> {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

export function pretty(p: string, base = process.cwd()): string {
  const r = relative(base, p);
  return r.startsWith('..') ? p : r;
}
