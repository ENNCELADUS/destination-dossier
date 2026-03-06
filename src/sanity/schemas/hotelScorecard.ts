import { defineArrayMember, defineField, defineType } from 'sanity';

export const hotelScorecardSchema = defineType({
  name: 'hotelScorecard',
  title: 'Hotel Scorecard',
  type: 'object',
  fields: [
    defineField({
      name: 'dimensions',
      title: 'Dimensions',
      type: 'object',
      fields: [
        defineField({
          name: 'design',
          title: 'Design',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
        defineField({
          name: 'service',
          title: 'Service',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
        defineField({
          name: 'location',
          title: 'Location',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
        defineField({
          name: 'food',
          title: 'Food',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
        defineField({
          name: 'value',
          title: 'Value',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
        defineField({
          name: 'amenities',
          title: 'Amenities',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
        defineField({
          name: 'vibe',
          title: 'Vibe',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
        defineField({
          name: 'sleepQuality',
          title: 'Sleep Quality',
          type: 'number',
          validation: (rule) => rule.required().integer().min(1).max(10),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'pros',
      title: 'Pros',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.required().min(1).max(220),
        }),
      ],
      validation: (rule) => rule.unique().max(10),
    }),
    defineField({
      name: 'cons',
      title: 'Cons',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.required().min(1).max(220),
        }),
      ],
      validation: (rule) => rule.unique().max(10),
    }),
    defineField({
      name: 'worthItIndex',
      title: 'Worth It Index',
      type: 'string',
      options: {
        list: [
          { title: 'Yes', value: 'yes' },
          { title: 'Maybe', value: 'maybe' },
          { title: 'No', value: 'no' },
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'verdict',
      title: 'Verdict',
      type: 'text',
      validation: (rule) => rule.required().min(10).max(600),
    }),
  ],
});
