import { existsSync, mkdirSync } from 'fs';
import { join, resolve } from 'path';

const UPLOADS_PUBLIC_PREFIX = '/uploads';

/**
 * Resolve the on-disk uploads directory.
 * Prefer UPLOADS_DIR; otherwise use apps/backend/uploads from the workspace root
 * (or ./uploads when cwd is already apps/backend).
 */
export function getUploadsDir(): string {
  if (process.env.UPLOADS_DIR?.trim()) {
    return resolve(process.env.UPLOADS_DIR.trim());
  }

  const cwd = process.cwd();
  const fromWorkspace = resolve(cwd, 'apps/backend/uploads');
  const fromApp = resolve(cwd, 'uploads');

  if (existsSync(resolve(cwd, 'apps/backend'))) {
    return fromWorkspace;
  }

  return fromApp;
}

export function ensureUploadsDir(): string {
  const dir = getUploadsDir();
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function toPublicUploadPath(filename: string): string {
  return `${UPLOADS_PUBLIC_PREFIX}/${filename}`;
}

export function getUploadsPublicPrefix(): string {
  return UPLOADS_PUBLIC_PREFIX;
}

export function buildUploadFilename(originalName: string): string {
  const safeBase = originalName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

  const extMatch = safeBase.match(/(\.[a-z0-9]{2,5})$/);
  const ext = extMatch?.[1] ?? '';
  const stem = ext ? safeBase.slice(0, -ext.length) : safeBase;
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${stem || 'image'}-${unique}${ext}`;
}

export function joinUploadsPath(...parts: string[]): string {
  return join(getUploadsDir(), ...parts);
}
