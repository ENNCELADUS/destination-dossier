import { defineArrayMember, defineField, defineType } from 'sanity';

export const destinationSchema = defineType({
  name: 'destination',
  title: 'Destination',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().min(1).max(120),
    }),
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string',
      validation: (rule) => rule.required().min(1).max(120),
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
      name: 'heroImage',
      title: 'Hero Image',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'heroImageAlt',
      title: 'Hero Image Alt Text',
      type: 'string',
      validation: (rule) =>
        rule.custom((value, context) => {
          const hasHeroImage = Boolean((context.document as { heroImage?: unknown } | undefined)?.heroImage);
          if (!hasHeroImage) {
            return true;
          }

          if (typeof value !== 'string' || value.trim().length === 0) {
            return 'Hero image alt text is required when a hero image is set';
          }

          return true;
        }),
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      validation: (rule) => rule.max(220),
    }),
    defineField({
      name: 'vibeSummary',
      title: 'Vibe Summary',
      type: 'text',
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'bestSeason',
      title: 'Best Season',
      type: 'string',
      validation: (rule) => rule.max(220),
    }),
    defineField({
      name: 'overview',
      title: 'Overview',
      description: 'Editorial overview content for the destination dossier page.',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
    }),
    defineField({
      name: 'curatedCorners',
      title: 'Curated Corners',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (rule) => rule.required().min(1).max(120),
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              validation: (rule) => rule.max(800),
            }),
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              options: { hotspot: true },
            }),
            defineField({
              name: 'imageAlt',
              title: 'Image Alt Text',
              type: 'string',
              validation: (rule) =>
                rule.custom((value, context) => {
                  const hasImage = Boolean((context.parent as { image?: unknown } | undefined)?.image);
                  if (!hasImage) {
                    return true;
                  }

                  if (typeof value !== 'string' || value.trim().length === 0) {
                    return 'Image alt text is required when a curated corner image is set';
                  }

                  return true;
                }),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
  ],
});
