import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';
import packageJson from '../../package.json';

describe('launch configuration', () => {
    it('pins a Vercel-compatible Node.js runtime', () => {
        expect(packageJson.engines?.node).toBeDefined();
        expect(packageJson.engines?.node).toContain('20');
    });

    it('enables remote image optimization for editorial assets', () => {
        expect(nextConfig.images?.remotePatterns).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    protocol: 'https',
                    hostname: '**',
                }),
            ]),
        );
        expect(nextConfig.images?.formats).toEqual(
            expect.arrayContaining(['image/avif', 'image/webp']),
        );
    });
});
