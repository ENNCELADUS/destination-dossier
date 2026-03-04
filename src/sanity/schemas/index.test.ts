import { describe, expect, it } from 'vitest';
import { schemaTypes } from './index';

type SchemaLike = {
  name?: string;
  fields?: Array<{ name?: string; type?: string; to?: Array<{ type?: string }>; options?: { source?: string; list?: Array<{ value?: string }> } }>;
};

function getSchema(name: string): SchemaLike {
  const schema = schemaTypes.find((item) => item.name === name);
  if (!schema) {
    throw new Error(`Schema "${name}" was not found`);
  }
  return schema as SchemaLike;
}

function getField(schema: SchemaLike, name: string) {
  const field = schema.fields?.find((item) => item.name === name);
  if (!field) {
    throw new Error(`Field "${name}" was not found on schema "${schema.name}"`);
  }
  return field;
}

describe('schemaTypes', () => {
  it('registers all core schema types', () => {
    expect(schemaTypes.map((schema) => schema.name)).toEqual(
      expect.arrayContaining(['destination', 'place', 'hotelScorecard', 'collection']),
    );
  });

  it('wires place.scorecard to the hotelScorecard object type', () => {
    const place = getSchema('place');
    const scorecardField = getField(place, 'scorecard');

    expect(scorecardField.type).toBe('hotelScorecard');
  });

  it('wires collection.curatedPlaces references to place documents', () => {
    const collection = getSchema('collection');
    const curatedPlacesField = getField(collection, 'curatedPlaces') as {
      of?: Array<{ to?: Array<{ type?: string }> }>;
    };

    expect(curatedPlacesField.of?.[0]?.to?.[0]?.type).toBe('place');
  });

  it('keeps place type enum values stable', () => {
    const place = getSchema('place');
    const typeField = getField(place, 'type');

    expect(typeField.options?.list?.map((option) => option.value)).toEqual([
      'HOTEL',
      'RESTAURANT',
      'EXPERIENCE',
      'CURATED_CORNER',
    ]);
  });

  it('keeps slug source rules for destination and collection', () => {
    const destination = getSchema('destination');
    const collection = getSchema('collection');

    expect(getField(destination, 'slug').options?.source).toBe('name');
    expect(getField(collection, 'slug').options?.source).toBe('title');
  });
});
