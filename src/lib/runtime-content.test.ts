import { describe, expect, it } from 'vitest';
import { getRuntimeDestinationBySlug, getRuntimeDestinations } from './runtime-content';

describe('runtime content', () => {
  it('returns the changsha runtime destination by slug', () => {
    const destination = getRuntimeDestinationBySlug('changsha');

    expect(destination).not.toBeNull();
    expect(destination?.name).toBe('Changsha');
    expect(destination?.slug).toBe('changsha');
    expect(destination?.curatedCorners.length).toBeGreaterThan(0);
  });

  it('returns null for unknown runtime slugs', () => {
    expect(getRuntimeDestinationBySlug('not-real')).toBeNull();
  });

  it('exposes runtime destination summaries for map consumption', () => {
    const destinations = getRuntimeDestinations();
    const changsha = destinations.find((item) => item.slug === 'changsha');

    expect(changsha).toBeDefined();
    expect(changsha?.coordinates?.lat).toBeTypeOf('number');
    expect(changsha?.coordinates?.lng).toBeTypeOf('number');
  });
});
