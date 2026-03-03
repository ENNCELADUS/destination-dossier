export const schemaTypes = [
  // Document types
  {
    name: 'destination',
    title: 'Destination',
    type: 'document',
    fields: [
      { name: 'name', title: 'Name', type: 'string' },
      { name: 'country', title: 'Country', type: 'string' },
      {
        name: 'coordinates',
        title: 'Coordinates',
        type: 'object',
        fields: [
          { name: 'lat', title: 'Latitude', type: 'number' },
          { name: 'lng', title: 'Longitude', type: 'number' },
        ],
      },
      { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'name' } },
    ],
  },
  {
    name: 'place',
    title: 'Place',
    type: 'document',
    fields: [
      { name: 'title', title: 'Title', type: 'string' },
      {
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
      },
      { name: 'destination', title: 'Destination', type: 'reference', to: [{ type: 'destination' }] },
      {
        name: 'coordinates',
        title: 'Coordinates',
        type: 'object',
        fields: [
          { name: 'lat', title: 'Latitude', type: 'number' },
          { name: 'lng', title: 'Longitude', type: 'number' },
        ],
      },
    ],
  },
];
