// ------------------------------------------------------------------
// GROQ queries for fetching geo-data from Sanity
// ------------------------------------------------------------------

/** Fetch all published destinations with coordinates */
export const DESTINATIONS_QUERY = `*[_type == "destination"]{
  _id,
  name,
  country,
  coordinates,
  "slug": slug.current,
  "coverImageUrl": heroImage.asset->url,
  vibeSummary
}`;

/** Fetch all published places with coordinates */
export const PLACES_QUERY = `*[_type == "place"]{
  _id,
  title,
  type,
  coordinates,
  destination,
  "slug": slug.current
}`;

/** Fetch one destination dossier by slug, with related places */
export const DESTINATION_BY_SLUG_QUERY = `*[_type == "destination" && slug.current == $slug][0]{
  _id,
  name,
  country,
  "slug": slug.current,
  tagline,
  vibeSummary,
  bestSeason,
  "heroImageUrl": heroImage.asset->url,
  heroImageAlt,
  overview,
  "curatedCorners": curatedCorners[]{
    _key,
    title,
    description,
    "imageUrl": image.asset->url,
    imageAlt
  },
  "places": *[_type == "place" && destination._ref == ^._id] | order(title asc){
    _id,
    title,
    type,
    "slug": slug.current,
    "coverImageUrl": gallery[0].asset->url,
    priceTier
  }
}`;

/** Fetch all published collections */
export const COLLECTIONS_QUERY = `*[_type == "collection"] | order(title asc){
  _id,
  title,
  "slug": slug.current,
  description,
  "coverImageUrl": coverImage.asset->url,
  "placeCount": count(curatedPlaces)
}`;

export const DESTINATION_SLUGS_QUERY = `*[_type == "destination" && defined(slug.current)]{
  "slug": slug.current
}`;

export const COLLECTION_SLUGS_QUERY = `*[_type == "collection" && defined(slug.current)]{
  "slug": slug.current
}`;

export const HOTEL_SLUGS_QUERY = `*[_type == "place" && type == "HOTEL" && defined(slug.current)]{
  "slug": slug.current
}`;

/** Fetch one collection by slug with its curated places */
export const COLLECTION_BY_SLUG_QUERY = `*[_type == "collection" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  description,
  "coverImageUrl": coverImage.asset->url,
  "mediaGallery": mediaGallery[]{
    _key,
    mediaType,
    alt,
    caption,
    "imageUrl": image.asset->url,
    muxPlaybackId,
    "posterImageUrl": posterImage.asset->url
  },
  "places": curatedPlaces[]->{
    _id,
    title,
    type,
    "slug": slug.current,
    "coverImageUrl": gallery[0].asset->url,
    priceTier
  }
}`;

/** Fetch one hotel by slug for the scorecard detail page */
export const HOTEL_BY_SLUG_QUERY = `*[_type == "place" && type == "HOTEL" && slug.current == $slug][0]{
  _id,
  title,
  type,
  "slug": slug.current,
  "coverImageUrl": gallery[0].asset->url,
  "gallery": gallery[]{
    _key,
    "url": asset->url
  },
  description,
  priceTier,
  stayDateLabel,
  "destination": destination->{
    name,
    country,
    "slug": slug.current
  },
  "scorecard": scorecard{
    "dimensions": dimensions{
      design,
      service,
      location,
      food,
      value,
      amenities,
      "view": coalesce(dimensions.view, dimensions.vibe),
      sleepQuality
    },
    pros,
    cons,
    worthItIndex,
    verdict
  }
}`;
