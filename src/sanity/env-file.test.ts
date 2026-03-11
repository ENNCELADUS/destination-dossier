import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadSanityEnvFiles } from './env-file';

describe('loadSanityEnvFiles', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reads Sanity values from .env.local when present', () => {
    const env = loadSanityEnvFiles(process.cwd());

    expect(env.NEXT_PUBLIC_SANITY_PROJECT_ID).toBe('8jd1hl5u');
    expect(env.NEXT_PUBLIC_SANITY_DATASET).toBe('production');
    expect(env.SANITY_STUDIO_PROJECT_ID).toBe('8jd1hl5u');
  });

  it('returns an empty object when no env file exists', () => {
    expect(loadSanityEnvFiles('/tmp/sanity-env-file-test-missing')).toEqual({});
  });

  it('returns an empty object when process.cwd is unavailable', () => {
    const originalCwd = process.cwd;
    (process as { cwd: unknown }).cwd = undefined;

    try {
      expect(loadSanityEnvFiles()).toEqual({});
    } finally {
      process.cwd = originalCwd;
    }
  });
});
