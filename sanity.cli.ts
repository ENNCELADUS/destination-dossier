import { defineCliConfig } from 'sanity/cli';
import { resolveSanityConfigEnv } from './src/sanity/env-config';
import { loadSanityEnvFiles } from './src/sanity/env-file';

const { projectId, dataset } = resolveSanityConfigEnv({
  ...loadSanityEnvFiles(),
  ...process.env,
});

export default defineCliConfig({
  api: {
    projectId,
    dataset,
  },
});
