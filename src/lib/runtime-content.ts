import type { Destination, DestinationDossier, DestinationSlug } from './types';
import type { PortableTextBlock } from 'sanity';
import changshaDestination from '@/content/destinations/changsha.destination.json';

type RuntimeCuratedCorner = {
  _key?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
};

type RuntimeDestinationArtifact = {
  _id: string;
  name: string;
  country: string;
  coordinates?: {
    lat?: number;
    lng?: number;
  } | null;
  slug?: DestinationSlug;
  tagline?: string;
  vibeSummary?: string;
  bestSeason?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  overview?: PortableTextBlock[];
  curatedCorners?: RuntimeCuratedCorner[];
};

const runtimeDestinationArtifacts: RuntimeDestinationArtifact[] = [changshaDestination];

function normalizeSlug(slug: DestinationSlug | undefined): string | null {
  if (typeof slug === 'string') {
    const value = slug.trim().toLowerCase();
    return value.length > 0 ? value : null;
  }

  if (slug && typeof slug === 'object' && typeof slug.current === 'string') {
    const value = slug.current.trim().toLowerCase();
    return value.length > 0 ? value : null;
  }

  return null;
}

function toDestinationDossier(artifact: RuntimeDestinationArtifact): DestinationDossier | null {
  const slug = normalizeSlug(artifact.slug);
  if (!slug) {
    return null;
  }

  return {
    _id: artifact._id,
    name: artifact.name,
    country: artifact.country,
    slug,
    tagline: artifact.tagline ?? null,
    vibeSummary: artifact.vibeSummary ?? null,
    bestSeason: artifact.bestSeason ?? null,
    heroImageUrl: artifact.heroImageUrl ?? null,
    heroImageAlt: artifact.heroImageAlt ?? null,
    overview: artifact.overview ?? null,
    curatedCorners: (artifact.curatedCorners ?? [])
      .filter((corner) => typeof corner.title === 'string' && corner.title.trim().length > 0)
      .map((corner) => ({
        _key: corner._key,
        title: corner.title!.trim(),
        description: corner.description ?? null,
        imageUrl: corner.imageUrl ?? null,
        imageAlt: corner.imageAlt ?? null,
      })),
    places: [],
  };
}

export function getRuntimeDestinationBySlug(slug: string): DestinationDossier | null {
  const normalizedInput = slug.trim().toLowerCase();
  if (!normalizedInput) {
    return null;
  }

  const artifact = runtimeDestinationArtifacts.find(
    (item) => normalizeSlug(item.slug) === normalizedInput,
  );

  if (!artifact) {
    return null;
  }

  return toDestinationDossier(artifact);
}

export function getRuntimeDestinations(): Destination[] {
  return runtimeDestinationArtifacts
    .map((artifact): Destination | null => {
      const slug = normalizeSlug(artifact.slug);
      if (!slug) {
        return null;
      }

      const dest: Destination = {
        _id: artifact._id,
        name: artifact.name,
        country: artifact.country,
        coordinates: artifact.coordinates ?? null,
        slug,
        coverImageUrl: artifact.heroImageUrl ?? null,
        vibeSummary: artifact.vibeSummary ?? null,
      };
      return dest;
    })
    .filter((destination): destination is Destination => destination !== null);
}
