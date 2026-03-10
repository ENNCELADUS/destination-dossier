import { client } from '@/sanity/client';

const DEFAULT_TIMEOUT_MS = 1500;

export async function fetchSanityQuery<T>(
    query: string,
    params?: Record<string, unknown>,
    timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const request = params ? client.fetch<T>(query, params) : client.fetch<T>(query);

    try {
        return await Promise.race([
            request,
            new Promise<never>((_, reject) => {
                timer = setTimeout(() => {
                    reject(new Error(`Sanity query timed out after ${timeoutMs}ms`));
                }, timeoutMs);
            }),
        ]);
    } finally {
        if (timer) {
            clearTimeout(timer);
        }
    }
}
