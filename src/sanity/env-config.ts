type EnvValue = string | undefined;

type SanityEnv = Record<string, string | undefined> & {
  NEXT_PUBLIC_SANITY_PROJECT_ID?: EnvValue;
  SANITY_STUDIO_PROJECT_ID?: EnvValue;
  SANITY_PROJECT_ID?: EnvValue;
  NEXT_PUBLIC_SANITY_DATASET?: EnvValue;
  SANITY_STUDIO_DATASET?: EnvValue;
  SANITY_DATASET?: EnvValue;
};

function firstNonEmpty(...values: EnvValue[]): string | undefined {
  for (const value of values) {
    if (value && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}

export function resolveSanityConfigEnv(env: SanityEnv): {
  projectId: string;
  dataset: string;
} {
  const projectId = firstNonEmpty(
    env.SANITY_STUDIO_PROJECT_ID,
    env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    env.SANITY_PROJECT_ID,
  );

  if (!projectId) {
    throw new Error(
      'Missing Sanity project ID. Set SANITY_STUDIO_PROJECT_ID (required for Studio) or NEXT_PUBLIC_SANITY_PROJECT_ID.',
    );
  }

  const dataset = firstNonEmpty(
    env.SANITY_STUDIO_DATASET,
    env.NEXT_PUBLIC_SANITY_DATASET,
    env.SANITY_DATASET,
  ) || 'production';

  return {
    projectId,
    dataset,
  };
}
