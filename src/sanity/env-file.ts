import fs from 'node:fs';
import path from 'node:path';

function parseEnvLine(line: string): [string, string] | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) {
    return null;
  }

  const normalized = trimmed.startsWith('export ') ? trimmed.slice(7).trim() : trimmed;
  const separatorIndex = normalized.indexOf('=');
  if (separatorIndex <= 0) {
    return null;
  }

  const key = normalized.slice(0, separatorIndex).trim();
  if (!key) {
    return null;
  }

  const rawValue = normalized.slice(separatorIndex + 1).trim();
  const quoted =
    (rawValue.startsWith('"') && rawValue.endsWith('"')) ||
    (rawValue.startsWith("'") && rawValue.endsWith("'"));
  const value = quoted ? rawValue.slice(1, -1) : rawValue;

  return [key, value];
}

function loadEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const entries = fs.readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .map(parseEnvLine)
    .filter((entry): entry is [string, string] => entry !== null);

  return Object.fromEntries(entries);
}

function resolveBaseDir(baseDir: string | undefined): string | null {
  if (typeof baseDir === 'string' && baseDir.trim().length > 0) {
    return baseDir;
  }

  const runtimeProcess = globalThis.process as { cwd?: unknown } | undefined;
  if (!runtimeProcess || typeof runtimeProcess.cwd !== 'function') {
    return null;
  }

  const cwd = runtimeProcess.cwd();
  if (typeof cwd !== 'string' || cwd.trim().length === 0) {
    return null;
  }

  return cwd;
}

export function loadSanityEnvFiles(baseDir?: string): Record<string, string> {
  const resolvedBaseDir = resolveBaseDir(baseDir);
  if (!resolvedBaseDir) {
    return {};
  }

  return {
    ...loadEnvFile(path.resolve(resolvedBaseDir, '.env')),
    ...loadEnvFile(path.resolve(resolvedBaseDir, '.env.local')),
  };
}
