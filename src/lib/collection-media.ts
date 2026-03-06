import type { CollectionMedia } from './types';

interface BuildCollectionMediaGalleryInput {
  title: string;
  coverImageUrl?: string | null;
  mediaGallery?: CollectionMedia[] | null;
}

export interface CollectionGalleryImageItem {
  key: string;
  kind: 'image';
  imageUrl: string;
  alt: string;
  caption?: string | null;
}

export interface CollectionGalleryVideoItem {
  key: string;
  kind: 'video';
  muxPlaybackId: string;
  playbackUrl: string;
  posterImageUrl: string;
  alt: string;
  caption?: string | null;
}

export type CollectionGalleryItem = CollectionGalleryImageItem | CollectionGalleryVideoItem;

function normalizeText(value: string | null | undefined): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function getMuxPlaybackUrl(playbackId: string): string {
  return `https://stream.mux.com/${playbackId}.m3u8`;
}

export function getMuxPosterUrl(playbackId: string): string {
  return `https://image.mux.com/${playbackId}/thumbnail.jpg?time=1`;
}

export function buildCollectionMediaGallery({
  title,
  coverImageUrl,
  mediaGallery,
}: BuildCollectionMediaGalleryInput): CollectionGalleryItem[] {
  const normalizedTitle = normalizeText(title) ?? 'Collection';
  const gallery = Array.isArray(mediaGallery) ? mediaGallery : [];

  const items = gallery.flatMap((item, index): CollectionGalleryItem[] => {
    if (!item || typeof item !== 'object') {
      return [];
    }

    if (item.mediaType === 'image') {
      const imageUrl = normalizeText(item.imageUrl);
      if (!imageUrl) {
        return [];
      }

      return [
        {
          key: item._key ?? `image-${index}`,
          kind: 'image',
          imageUrl,
          alt: normalizeText(item.alt) ?? `${normalizedTitle} gallery image`,
          caption: normalizeText(item.caption),
        },
      ];
    }

    if (item.mediaType === 'muxVideo') {
      const playbackId = normalizeText(item.muxPlaybackId);
      if (!playbackId) {
        return [];
      }

      return [
        {
          key: item._key ?? `video-${index}`,
          kind: 'video',
          muxPlaybackId: playbackId,
          playbackUrl: getMuxPlaybackUrl(playbackId),
          posterImageUrl: normalizeText(item.posterImageUrl) ?? getMuxPosterUrl(playbackId),
          alt: normalizeText(item.alt) ?? `${normalizedTitle} gallery video`,
          caption: normalizeText(item.caption),
        },
      ];
    }

    return [];
  });

  if (items.length > 0) {
    return items;
  }

  const fallbackCoverImageUrl = normalizeText(coverImageUrl);
  if (!fallbackCoverImageUrl) {
    return [];
  }

  return [
    {
      key: 'cover-image',
      kind: 'image',
      imageUrl: fallbackCoverImageUrl,
      alt: `${normalizedTitle} cover image`,
      caption: 'Collection cover image',
    },
  ];
}
