import { defineArrayMember, defineField, defineType } from 'sanity';

type PlaceReferenceLike = {
  _ref?: unknown;
};

type CollectionMediaEntryLike = {
  mediaType?: unknown;
};

export const collectionSchema = defineType({
  name: 'collection',
  title: 'Collection',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().min(1).max(140),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      validation: (rule) => rule.required().min(10).max(1200),
    }),
    defineField({
      name: 'curatedPlaces',
      title: 'Curated Places',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'place' }],
        }),
      ],
      validation: (rule) =>
        rule.required().min(1).custom((value) => {
          if (!Array.isArray(value)) {
            return true;
          }

          const refs = value
            .map((item) => (item as PlaceReferenceLike)._ref)
            .filter((ref): ref is string => typeof ref === 'string');

          if (new Set(refs).size !== refs.length) {
            return 'Curated places cannot contain duplicate entries';
          }

          return true;
        }),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'mediaGallery',
      title: 'Media Gallery',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'mediaType',
              title: 'Media Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Image', value: 'image' },
                  { title: 'Mux Video', value: 'muxVideo' },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              options: { hotspot: true },
              validation: (rule) =>
                rule.custom((value, context) => {
                  const mediaType = (context.parent as CollectionMediaEntryLike | undefined)?.mediaType;
                  if (mediaType !== 'image') {
                    return true;
                  }

                  return value ? true : 'Image is required when media type is image';
                }),
            }),
            defineField({
              name: 'muxPlaybackId',
              title: 'Mux Playback ID',
              type: 'string',
              description: 'Paste the Mux playback ID for this clip.',
              validation: (rule) =>
                rule.custom((value, context) => {
                  const mediaType = (context.parent as CollectionMediaEntryLike | undefined)?.mediaType;
                  if (mediaType !== 'muxVideo') {
                    return true;
                  }

                  return typeof value === 'string' && value.trim().length > 0
                    ? true
                    : 'Mux playback ID is required when media type is Mux video';
                }),
            }),
            defineField({
              name: 'posterImage',
              title: 'Poster Image',
              type: 'image',
              options: { hotspot: true },
            }),
            defineField({
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              validation: (rule) => rule.max(160),
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.max(280),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
  ],
});
