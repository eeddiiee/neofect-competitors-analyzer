import { describe, expect, it } from 'vitest';

import {
  parseCompetitorCsv,
  parseProductMarkdown,
} from '@/lib/schemas/upload-parser';

describe('parseCompetitorCsv', () => {
  const csvHeader = [
    'competitor_name',
    'company_hq',
    'product_code',
    'product_name',
    'category',
    'remote_rehab_support',
    'fda_status',
    'hcpcs_candidate',
    'msrp_usd',
  ].join(',');

  it('parses a valid CSV string into typed records', () => {
    const csv = [
      csvHeader,
      [
        'GripAble',
        'United Kingdom',
        'GRIP-001',
        'GripAble Pro',
        'Hand Rehab',
        'true',
        'Class II',
        'E1399',
        '14999.00',
      ].join(','),
    ].join('\n');

    const result = parseCompetitorCsv(csv);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(
      expect.objectContaining({
        competitorName: 'GripAble',
        competitor: {
          companyName: 'GripAble',
          hqCountry: 'United Kingdom',
        },
        product: expect.objectContaining({
          productCode: 'GRIP-001',
          productName: 'GripAble Pro',
          category: 'Hand Rehab',
          remoteRehabSupport: true,
        }),
        regulatory: expect.objectContaining({
          fdaStatus: 'Class II',
          hcpcsCandidate: 'E1399',
        }),
        pricing: expect.objectContaining({
          msrpUsd: 14999,
        }),
      }),
    );
  });

  it('throws a validation error when required fields are missing', () => {
    const csv = [
      csvHeader,
      [
        'Acme Rehab',
        '',
        '',
        'Flex Glove',
        '',
        'false',
        '',
        '',
        '',
      ].join(','),
    ].join('\n');

    expect(() => parseCompetitorCsv(csv)).toThrow(/product_code/i);
  });

  it('throws when boolean-like fields are invalid', () => {
    const csv = [
      csvHeader,
      [
        'Acme Rehab',
        'USA',
        'ACME-123',
        'Flex Glove',
        'Hand Rehab',
        'not-a-bool',
        'Class I',
        'E1234',
        '9900',
      ].join(','),
    ].join('\n');

    expect(() => parseCompetitorCsv(csv)).toThrow(/remote_rehab_support/);
  });
});

describe('parseProductMarkdown', () => {
  it('extracts frontmatter metadata and body content', () => {
    const markdown = `---
product_code: SMART-GLOVE
key_features:
  - Neuroplasticity exercises
  - Gamified rehab
last_reviewed_at: 2024-05-01
---

## Summary

Neofect Smart Glove is tailored for stroke rehab.
`;

    const result = parseProductMarkdown(markdown);

    expect(result.metadata.productCode).toBe('SMART-GLOVE');
    expect(result.metadata.keyFeatures).toHaveLength(2);
    expect(result.body).toMatch(/Smart Glove/);
  });

  it('throws when required metadata is missing', () => {
    const markdown = `---
key_features:
  - Missing product code
---

No product code provided.
`;

    expect(() => parseProductMarkdown(markdown)).toThrow(/product_code/i);
  });
});
