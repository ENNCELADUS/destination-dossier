// ------------------------------------------------------------------
// GROQ queries for fetching geo-data from Sanity
// ------------------------------------------------------------------

/** Fetch all published destinations with coordinates */
export const DESTINATIONS_QUERY = `*[_type == "destination"]{
  _id,
  name,
  country,
  coordinates,
  "slug": slug.current
}`;

/** Fetch all published places with coordinates */
export const PLACES_QUERY = `*[_type == "place"]{
  _id,
  title,
  type,
  coordinates,
  destination
}`;
