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
    type
  }
}`;
