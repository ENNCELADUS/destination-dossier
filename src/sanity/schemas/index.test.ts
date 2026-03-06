import { describe, expect, it } from 'vitest';
import { schemaTypes } from './index';

type SchemaLike = {
  name?: string;
  fields?: Array<{
    name?: string;
    type?: string;
    validation?: (rule: ValidationRuleStub) => ValidationRuleStub;
    to?: Array<{ type?: string }>;
    of?: Array<{
      type?: string;
      fields?: Array<{ name?: string; type?: string; validation?: (rule: ValidationRuleStub) => ValidationRuleStub }>;
    }>;
    options?: { source?: string; list?: Array<{ value?: string }> };
  }>;
};

type ValidationContext = {
  parent?: Record<string, unknown>;
};

type ValidationCustom = (value: unknown, context: ValidationContext) => true | string;

type ValidationRuleStub = {
  customFns: ValidationCustom[];
  required: () => ValidationRuleStub;
  min: (_value: number) => ValidationRuleStub;
  max: (_value: number) => ValidationRuleStub;
  custom: (fn: ValidationCustom) => ValidationRuleStub;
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

function createValidationRuleStub(): ValidationRuleStub {
  return {
    customFns: [],
    required() {
      return this;
    },
    min() {
      return this;
    },
    max() {
      return this;
    },
    custom(fn) {
      this.customFns.push(fn);
      return this;
    },
  };
}

function getCustomValidators(field: { validation?: (rule: ValidationRuleStub) => ValidationRuleStub }) {
  const rule = createValidationRuleStub();
  field.validation?.(rule);
  return rule.customFns;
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

  it('registers destination overview as a portable text array', () => {
    const destination = getSchema('destination');
    const overview = getField(destination, 'overview') as {
      type?: string;
      of?: Array<{ type?: string }>;
    };

    expect(overview.type).toBe('array');
    expect(overview.of?.[0]?.type).toBe('block');
  });

  it('supports mixed collection media entries for image and Mux video items', () => {
    const collection = getSchema('collection');
    const mediaGallery = getField(collection, 'mediaGallery') as {
      type?: string;
      of?: Array<{
        type?: string;
        fields?: Array<{ name?: string; type?: string }>;
      }>;
    };

    expect(mediaGallery.type).toBe('array');
    expect(mediaGallery.of?.[0]?.type).toBe('object');
    expect(mediaGallery.of?.[0]?.fields?.map((field) => field.name)).toEqual(
      expect.arrayContaining([
        'mediaType',
        'image',
        'muxPlaybackId',
        'posterImage',
        'caption',
        'alt',
      ]),
    );
  });

  it('requires image assets when collection media entries are marked as images', () => {
    const collection = getSchema('collection');
    const mediaGallery = getField(collection, 'mediaGallery') as {
      of?: Array<{
        fields?: Array<{ name?: string; validation?: (rule: ValidationRuleStub) => ValidationRuleStub }>;
      }>;
    };
    const imageField = mediaGallery.of?.[0]?.fields?.find((field) => field.name === 'image');

    expect(imageField).toBeDefined();

    const validators = getCustomValidators(imageField!);
    expect(validators).toHaveLength(1);
    expect(validators[0](undefined, { parent: { mediaType: 'image' } })).toBe(
      'Image is required when media type is image',
    );
    expect(validators[0](undefined, { parent: { mediaType: 'muxVideo' } })).toBe(true);
  });

  it('requires playback ids when collection media entries are marked as Mux videos', () => {
    const collection = getSchema('collection');
    const mediaGallery = getField(collection, 'mediaGallery') as {
      of?: Array<{
        fields?: Array<{ name?: string; validation?: (rule: ValidationRuleStub) => ValidationRuleStub }>;
      }>;
    };
    const playbackIdField = mediaGallery.of?.[0]?.fields?.find((field) => field.name === 'muxPlaybackId');

    expect(playbackIdField).toBeDefined();

    const validators = getCustomValidators(playbackIdField!);
    expect(validators).toHaveLength(1);
    expect(validators[0]('   ', { parent: { mediaType: 'muxVideo' } })).toBe(
      'Mux playback ID is required when media type is Mux video',
    );
    expect(validators[0](undefined, { parent: { mediaType: 'image' } })).toBe(true);
  });
});
