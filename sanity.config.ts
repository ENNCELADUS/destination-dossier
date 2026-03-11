import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { resolveSanityConfigEnv } from './src/sanity/env-config';
import { loadSanityEnvFiles } from './src/sanity/env-file';
import { schemaTypes } from './src/sanity/schemas';

const studioEnv = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
const { projectId, dataset } = resolveSanityConfigEnv({
  ...loadSanityEnvFiles(),
  ...studioEnv,
  ...process.env,
});

export default defineConfig({
  name: 'default',
  title: 'The Aesthetic Atlas',

  projectId,
  dataset,

  basePath: '/studio',

  plugins: [structureTool()],

  vite: {
    envPrefix: ['VITE_', 'SANITY_STUDIO_', 'NEXT_PUBLIC_'],
  },

  schema: {
    types: schemaTypes,
  },
});
