import { defineArrayMember, defineField, defineType } from 'sanity';

type PlaceReferenceLike = {
  _ref?: unknown;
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
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
  ],
});
