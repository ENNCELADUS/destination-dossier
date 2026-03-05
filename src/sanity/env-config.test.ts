import { describe, expect, it } from 'vitest';
import { resolveSanityConfigEnv } from './env-config';

describe('resolveSanityConfigEnv', () => {
  it('prefers NEXT_PUBLIC variables when present', () => {
    const config = resolveSanityConfigEnv({
      NEXT_PUBLIC_SANITY_PROJECT_ID: 'next-project',
      NEXT_PUBLIC_SANITY_DATASET: 'staging',
      SANITY_STUDIO_PROJECT_ID: 'studio-project',
      SANITY_STUDIO_DATASET: 'production',
    });

    expect(config).toEqual({
      projectId: 'studio-project',
      dataset: 'production',
    });
  });

  it('falls back to SANITY_STUDIO variables', () => {
    const config = resolveSanityConfigEnv({
      SANITY_STUDIO_PROJECT_ID: 'studio-project',
      SANITY_STUDIO_DATASET: 'preview',
    });

    expect(config).toEqual({
      projectId: 'studio-project',
      dataset: 'preview',
    });
  });

  it('defaults dataset to production when not provided', () => {
    const config = resolveSanityConfigEnv({
      NEXT_PUBLIC_SANITY_PROJECT_ID: 'next-project',
    });

    expect(config.dataset).toBe('production');
  });

  it('throws a helpful error when project id is missing', () => {
    expect(() => resolveSanityConfigEnv({})).toThrowError(
      'Missing Sanity project ID. Set SANITY_STUDIO_PROJECT_ID (required for Studio) or NEXT_PUBLIC_SANITY_PROJECT_ID.',
    );
  });
});
