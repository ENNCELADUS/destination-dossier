import { defineCliConfig } from 'sanity/cli';
import { resolveSanityConfigEnv } from './src/sanity/env-config';

const { projectId, dataset } = resolveSanityConfigEnv(process.env);

export default defineCliConfig({
  api: {
    projectId,
    dataset,
  },
});
