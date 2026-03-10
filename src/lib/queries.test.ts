import { describe, expect, it } from 'vitest';
import {
  COLLECTION_BY_SLUG_QUERY,
  COLLECTIONS_QUERY,
  DESTINATION_BY_SLUG_QUERY,
  HOTEL_BY_SLUG_QUERY,
} from './queries';

describe('GROQ queries', () => {
  it('includes destination overview and hotel card fields', () => {
    expect(DESTINATION_BY_SLUG_QUERY).toContain('overview');
    expect(DESTINATION_BY_SLUG_QUERY).toContain('"coverImageUrl": gallery[0].asset->url');
    expect(DESTINATION_BY_SLUG_QUERY).toContain('priceTier');
    expect(DESTINATION_BY_SLUG_QUERY).toContain('"slug": slug.current');
  });

  it('fetches collection listing with slug and cover image', () => {
    expect(COLLECTIONS_QUERY).toContain('*[_type == "collection"]');
    expect(COLLECTIONS_QUERY).toContain('"slug": slug.current');
    expect(COLLECTIONS_QUERY).toContain('"coverImageUrl": coverImage.asset->url');
    expect(COLLECTIONS_QUERY).toContain('"placeCount": count(curatedPlaces)');
  });

  it('fetches collection detail with curated place projections', () => {
    expect(COLLECTION_BY_SLUG_QUERY).toContain('slug.current == $slug');
    expect(COLLECTION_BY_SLUG_QUERY).toContain('"mediaGallery": mediaGallery[]{');
    expect(COLLECTION_BY_SLUG_QUERY).toContain('"imageUrl": image.asset->url');
    expect(COLLECTION_BY_SLUG_QUERY).toContain('muxPlaybackId');
    expect(COLLECTION_BY_SLUG_QUERY).toContain('"places": curatedPlaces[]->{');
    expect(COLLECTION_BY_SLUG_QUERY).toContain('priceTier');
    expect(COLLECTION_BY_SLUG_QUERY).toContain('"slug": slug.current');
  });

  it('fetches hotel detail content by slug', () => {
    expect(HOTEL_BY_SLUG_QUERY).toContain('*[_type == "place" && type == "HOTEL" && slug.current == $slug][0]');
    expect(HOTEL_BY_SLUG_QUERY).toContain('"destination": destination->{');
    expect(HOTEL_BY_SLUG_QUERY).toContain('"coverImageUrl": gallery[0].asset->url');
    expect(HOTEL_BY_SLUG_QUERY).toContain('"gallery": gallery[]{');
    expect(HOTEL_BY_SLUG_QUERY).toContain('"url": asset->url');
    expect(HOTEL_BY_SLUG_QUERY).toContain('stayDateLabel');
    expect(HOTEL_BY_SLUG_QUERY).toContain('scorecard');
    expect(HOTEL_BY_SLUG_QUERY).toContain('"view": coalesce(dimensions.view, dimensions.vibe)');
    expect(HOTEL_BY_SLUG_QUERY).toContain('worthItIndex');
    expect(HOTEL_BY_SLUG_QUERY).toContain('verdict');
  });
});
