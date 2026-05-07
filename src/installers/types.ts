export interface InstallContext {
  pkgRoot: string;
  scope: 'global' | 'project';
  targetDir: string;
}
