import { describe, expect, it, vi } from 'vitest';
import { hotelScorecardSchema } from './hotelScorecard';

type SchemaField = {
  name?: string;
  fields?: SchemaField[];
  type?: string;
  options?: {
    list?: Array<{ value?: string }>;
  };
  validation?: (rule: RuleStub) => unknown;
};

type RuleStub = {
  required: ReturnType<typeof vi.fn>;
  min: ReturnType<typeof vi.fn>;
  max: ReturnType<typeof vi.fn>;
  integer: ReturnType<typeof vi.fn>;
  unique: ReturnType<typeof vi.fn>;
};

function getField(fields: SchemaField[] | undefined, name: string): SchemaField {
  const field = fields?.find((item) => item.name === name);
  if (!field) {
    throw new Error(`Field "${name}" not found`);
  }
  return field;
}

function createRuleStub() {
  const rule: RuleStub = {
    required: vi.fn(() => rule),
    min: vi.fn(() => rule),
    max: vi.fn(() => rule),
    integer: vi.fn(() => rule),
    unique: vi.fn(() => rule),
  };
  return rule;
}

describe('hotelScorecard schema', () => {
  it('defines all 8 dimensions with 1-10 integer validation', () => {
    const dimensions = getField(hotelScorecardSchema.fields as SchemaField[], 'dimensions');
    const expectedFields = ['design', 'service', 'location', 'food', 'value', 'amenities', 'vibe', 'sleepQuality'];

    expect(dimensions.fields?.map((field) => field.name)).toEqual(expectedFields);

    for (const fieldName of expectedFields) {
      const dimensionField = getField(dimensions.fields, fieldName);
      const rule = createRuleStub();

      dimensionField.validation?.(rule);

      expect(rule.required).toHaveBeenCalledTimes(1);
      expect(rule.integer).toHaveBeenCalledTimes(1);
      expect(rule.min).toHaveBeenCalledWith(1);
      expect(rule.max).toHaveBeenCalledWith(10);
    }
  });

  it('validates pros and cons as bounded unique arrays', () => {
    const pros = getField(hotelScorecardSchema.fields as SchemaField[], 'pros');
    const cons = getField(hotelScorecardSchema.fields as SchemaField[], 'cons');
    const prosRule = createRuleStub();
    const consRule = createRuleStub();

    pros.validation?.(prosRule);
    cons.validation?.(consRule);

    expect(prosRule.unique).toHaveBeenCalledTimes(1);
    expect(prosRule.max).toHaveBeenCalledWith(10);
    expect(consRule.unique).toHaveBeenCalledTimes(1);
    expect(consRule.max).toHaveBeenCalledWith(10);
  });

  it('requires worthItIndex and verdict with minimum verdict length', () => {
    const worthItIndex = getField(hotelScorecardSchema.fields as SchemaField[], 'worthItIndex');
    const verdict = getField(hotelScorecardSchema.fields as SchemaField[], 'verdict');
    const worthItRule = createRuleStub();
    const verdictRule = createRuleStub();

    worthItIndex.validation?.(worthItRule);
    verdict.validation?.(verdictRule);

    expect(worthItIndex.type).toBe('string');
    expect(worthItIndex.options?.list?.map((option) => option.value)).toEqual(['yes', 'maybe', 'no']);
    expect(worthItRule.required).toHaveBeenCalledTimes(1);
    expect(verdictRule.required).toHaveBeenCalledTimes(1);
    expect(verdictRule.min).toHaveBeenCalledWith(10);
  });
});
