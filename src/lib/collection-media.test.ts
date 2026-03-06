import { describe, expect, it } from 'vitest';
import { buildCollectionMediaGallery } from './collection-media';

describe('buildCollectionMediaGallery', () => {
  it('keeps valid gallery items and filters unusable entries', () => {
    const media = buildCollectionMediaGallery({
      title: 'Minimalist Retreats',
      coverImageUrl: 'https://cdn.example.com/cover.jpg',
      mediaGallery: [
        {
          _key: 'media-1',
          mediaType: 'image',
          imageUrl: 'https://cdn.example.com/gallery-1.jpg',
          alt: 'Stone bath with a mountain view',
          caption: 'An onsen framed by cedar and mist.',
        },
        {
          _key: 'media-2',
          mediaType: 'muxVideo',
          muxPlaybackId: 'mux-playback-123',
          caption: 'A short walkthrough of the arrival sequence.',
        },
        {
          _key: 'media-3',
          mediaType: 'image',
          imageUrl: '',
        },
        {
          _key: 'media-4',
          mediaType: 'muxVideo',
          muxPlaybackId: '   ',
        },
      ],
    });

    expect(media).toEqual([
      expect.objectContaining({
        kind: 'image',
        imageUrl: 'https://cdn.example.com/gallery-1.jpg',
        alt: 'Stone bath with a mountain view',
      }),
      expect.objectContaining({
        kind: 'video',
        muxPlaybackId: 'mux-playback-123',
        playbackUrl: 'https://stream.mux.com/mux-playback-123.m3u8',
        posterImageUrl: 'https://image.mux.com/mux-playback-123/thumbnail.jpg?time=1',
      }),
    ]);
  });

  it('falls back to the cover image when the gallery is empty', () => {
    const media = buildCollectionMediaGallery({
      title: 'Top Breakfasts',
      coverImageUrl: 'https://cdn.example.com/cover.jpg',
      mediaGallery: [],
    });

    expect(media).toEqual([
      expect.objectContaining({
        kind: 'image',
        imageUrl: 'https://cdn.example.com/cover.jpg',
        alt: 'Top Breakfasts cover image',
        caption: 'Collection cover image',
      }),
    ]);
  });

  it('returns no items when neither gallery nor cover image is usable', () => {
    const media = buildCollectionMediaGallery({
      title: 'Top Breakfasts',
      coverImageUrl: null,
      mediaGallery: [],
    });

    expect(media).toEqual([]);
  });
});
