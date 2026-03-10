import { describe, expect, it, vi } from 'vitest';
import { placeSchema } from './place';

type SchemaField = {
  name?: string;
  fields?: SchemaField[];
  options?: {
    source?: string;
  };
  validation?: (rule: RuleStub) => unknown;
};

type CustomValidation = (value: unknown, context: { document?: { type?: string } }) => unknown;

type RuleStub = {
  required: ReturnType<typeof vi.fn>;
  min: ReturnType<typeof vi.fn>;
  max: ReturnType<typeof vi.fn>;
  integer: ReturnType<typeof vi.fn>;
  custom: ReturnType<typeof vi.fn>;
};

function getField(fields: SchemaField[] | undefined, name: string): SchemaField {
  const field = fields?.find((item) => item.name === name);
  if (!field) {
    throw new Error(`Field "${name}" not found`);
  }
  return field;
}

function createRuleStub() {
  const customFns: CustomValidation[] = [];
  const rule: RuleStub = {
    required: vi.fn(() => rule),
    min: vi.fn(() => rule),
    max: vi.fn(() => rule),
    integer: vi.fn(() => rule),
    custom: vi.fn((fn: CustomValidation) => {
      customFns.push(fn);
      return rule;
    }),
  };
  return { rule, customFns };
}

describe('place schema', () => {
  it('defines a slug sourced from title', () => {
    const slug = getField(placeSchema.fields as SchemaField[], 'slug');

    expect(slug.options?.source).toBe('title');
  });

  it('defines coordinates with bounded latitude and longitude', () => {
    const coordinates = getField(placeSchema.fields as SchemaField[], 'coordinates');
    const lat = getField(coordinates.fields, 'lat');
    const lng = getField(coordinates.fields, 'lng');

    expect(typeof lat.validation).toBe('function');
    expect(typeof lng.validation).toBe('function');
  });

  it('enforces hotel-only requirements for priceTier', () => {
    const priceTier = getField(placeSchema.fields as SchemaField[], 'priceTier');
    const { rule, customFns } = createRuleStub();

    priceTier.validation?.(rule);

    expect(rule.integer).toHaveBeenCalledTimes(1);
    expect(rule.min).toHaveBeenCalledWith(1);
    expect(rule.max).toHaveBeenCalledWith(5);
    expect(rule.custom).toHaveBeenCalledTimes(1);

    const customValidator = customFns[0];
    expect(customValidator(undefined, { document: { type: 'HOTEL' } })).toBe('Price tier is required for hotels');
    expect(customValidator(5, { document: { type: 'HOTEL' } })).toBe(true);
    expect(customValidator(5, { document: { type: 'RESTAURANT' } })).toBe('Price tier can only be set for hotels');
    expect(customValidator(undefined, { document: { type: 'EXPERIENCE' } })).toBe(true);
  });

  it('enforces hotel-only requirements for stayDateLabel', () => {
    const stayDateLabel = getField(placeSchema.fields as SchemaField[], 'stayDateLabel');
    const { rule, customFns } = createRuleStub();

    stayDateLabel.validation?.(rule);

    expect(rule.custom).toHaveBeenCalledTimes(1);

    const customValidator = customFns[0];
    expect(customValidator(undefined, { document: { type: 'HOTEL' } })).toBe('Stay dates are required for hotels');
    expect(customValidator('April 2025', { document: { type: 'HOTEL' } })).toBe(true);
    expect(customValidator('April 2025', { document: { type: 'RESTAURANT' } })).toBe(
      'Stay dates can only be set for hotels',
    );
    expect(customValidator(undefined, { document: { type: 'EXPERIENCE' } })).toBe(true);
  });

  it('enforces hotel-only requirements for scorecard', () => {
    const scorecard = getField(placeSchema.fields as SchemaField[], 'scorecard');
    const { rule, customFns } = createRuleStub();

    scorecard.validation?.(rule);

    expect(rule.custom).toHaveBeenCalledTimes(1);

    const customValidator = customFns[0];
    expect(customValidator(undefined, { document: { type: 'HOTEL' } })).toBe(
      'Hotel scorecard is required when place type is HOTEL',
    );
    expect(customValidator({ dimensions: {} }, { document: { type: 'HOTEL' } })).toBe(true);
    expect(customValidator({ dimensions: {} }, { document: { type: 'CURATED_CORNER' } })).toBe(
      'Hotel scorecard can only be set for hotels',
    );
    expect(customValidator(undefined, { document: { type: 'RESTAURANT' } })).toBe(true);
  });

  it('requires slugs for hotels only', () => {
    const slug = getField(placeSchema.fields as SchemaField[], 'slug');
    const { rule, customFns } = createRuleStub();

    slug.validation?.(rule);

    expect(rule.custom).toHaveBeenCalledTimes(1);

    const customValidator = customFns[0];
    expect(customValidator(undefined, { document: { type: 'HOTEL' } })).toBe(
      'Slug is required when place type is HOTEL',
    );
    expect(customValidator({ current: 'aman-kyoto' }, { document: { type: 'HOTEL' } })).toBe(true);
    expect(customValidator(undefined, { document: { type: 'RESTAURANT' } })).toBe(true);
  });
});
