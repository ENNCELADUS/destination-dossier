import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function readRepoFile(relativePath: string): string {
  return fs.readFileSync(path.resolve(__dirname, '..', '..', relativePath), 'utf8');
}

describe('Sanity config runtime compatibility', () => {
  it('does not import @next/env in files that are bundled by Sanity Studio', () => {
    const studioConfig = readRepoFile('sanity.config.ts');
    const cliConfig = readRepoFile('sanity.cli.ts');

    expect(studioConfig).not.toContain("from '@next/env'");
    expect(studioConfig).not.toContain('loadEnvConfig(');
    expect(cliConfig).not.toContain("from '@next/env'");
    expect(cliConfig).not.toContain('loadEnvConfig(');
  });

  it('reads env from import.meta.env and exposes NEXT_PUBLIC vars in Studio Vite', () => {
    const studioConfig = readRepoFile('sanity.config.ts');

    expect(studioConfig).toContain('import.meta');
    expect(studioConfig).toContain('envPrefix');
    expect(studioConfig).toContain("'NEXT_PUBLIC_'");
    expect(studioConfig).toContain("'SANITY_STUDIO_'");
  });
});
