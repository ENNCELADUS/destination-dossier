import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { fetchMock } = vi.hoisted(() => ({
    fetchMock: vi.fn(),
}));

vi.mock('@/sanity/client', () => ({
    client: {
        fetch: fetchMock,
    },
}));

import { fetchSanityQuery } from './sanity-fetch';

describe('fetchSanityQuery', () => {
    beforeEach(() => {
        fetchMock.mockReset();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('returns the Sanity payload when the query resolves in time', async () => {
        fetchMock.mockResolvedValue(['kyoto']);

        await expect(fetchSanityQuery<string[]>('*[_type == "destination"]')).resolves.toEqual([
            'kyoto',
        ]);
        expect(fetchMock).toHaveBeenCalledWith('*[_type == "destination"]');
    });

    it('rejects when the Sanity query exceeds the timeout window', async () => {
        vi.useFakeTimers();
        fetchMock.mockImplementation(
            () =>
                new Promise(() => {
                    // Intentionally unresolved to simulate a blocked network call.
                }),
        );

        const pending = fetchSanityQuery('*[_type == "destination"]', undefined, 25);
        const assertion = expect(pending).rejects.toThrow('Sanity query timed out after 25ms');
        await vi.advanceTimersByTimeAsync(25);

        await assertion;
    });
});
