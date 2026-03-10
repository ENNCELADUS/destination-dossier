import { defineArrayMember, defineField, defineType } from 'sanity';

type PlaceDocumentLike = {
  type?: unknown;
};

function isHotel(document: PlaceDocumentLike | undefined): boolean {
  return document?.type === 'HOTEL';
}

export const placeSchema = defineType({
  name: 'place',
  title: 'Place',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().min(1).max(160),
    }),
    defineField({
      name: 'type',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          { title: 'Hotel', value: 'HOTEL' },
          { title: 'Restaurant', value: 'RESTAURANT' },
          { title: 'Experience', value: 'EXPERIENCE' },
          { title: 'Curated Corner', value: 'CURATED_CORNER' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) =>
        rule.custom((value, context) => {
          const hotelType = isHotel(context.document as PlaceDocumentLike | undefined);
          const current = (value as { current?: unknown } | undefined)?.current;

          if (hotelType && (typeof current !== 'string' || current.trim().length === 0)) {
            return 'Slug is required when place type is HOTEL';
          }

          return true;
        }),
    }),
    defineField({
      name: 'destination',
      title: 'Destination',
      type: 'reference',
      to: [{ type: 'destination' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'coordinates',
      title: 'Coordinates',
      type: 'object',
      fields: [
        defineField({
          name: 'lat',
          title: 'Latitude',
          type: 'number',
          validation: (rule) => rule.required().min(-90).max(90),
        }),
        defineField({
          name: 'lng',
          title: 'Longitude',
          type: 'number',
          validation: (rule) => rule.required().min(-180).max(180),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
        }),
      ],
      validation: (rule) => rule.max(30),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
    }),
    defineField({
      name: 'priceTier',
      title: 'Price Tier',
      type: 'number',
      hidden: ({ document }) => !isHotel(document as PlaceDocumentLike | undefined),
      validation: (rule) =>
        rule
          .integer()
          .min(1)
          .max(5)
          .custom((value, context) => {
            const hotelType = isHotel(context.document as PlaceDocumentLike | undefined);

            if (hotelType && value == null) {
              return 'Price tier is required for hotels';
            }

            if (!hotelType && value != null) {
              return 'Price tier can only be set for hotels';
            }

            return true;
          }),
    }),
    defineField({
      name: 'stayDateLabel',
      title: 'Stay Dates',
      type: 'string',
      hidden: ({ document }) => !isHotel(document as PlaceDocumentLike | undefined),
      validation: (rule) =>
        rule.max(120).custom((value, context) => {
          const hotelType = isHotel(context.document as PlaceDocumentLike | undefined);
          const current = typeof value === 'string' ? value.trim() : '';

          if (hotelType && current.length === 0) {
            return 'Stay dates are required for hotels';
          }

          if (!hotelType && current.length > 0) {
            return 'Stay dates can only be set for hotels';
          }

          return true;
        }),
    }),
    defineField({
      name: 'scorecard',
      title: 'Hotel Scorecard',
      type: 'hotelScorecard',
      hidden: ({ document }) => !isHotel(document as PlaceDocumentLike | undefined),
      validation: (rule) =>
        rule.custom((value, context) => {
          const hotelType = isHotel(context.document as PlaceDocumentLike | undefined);

          if (hotelType && !value) {
            return 'Hotel scorecard is required when place type is HOTEL';
          }

          if (!hotelType && value) {
            return 'Hotel scorecard can only be set for hotels';
          }

          return true;
        }),
    }),
  ],
});
