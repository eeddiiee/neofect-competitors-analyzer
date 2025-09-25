import { describe, expect, it } from 'vitest';

import { calculateTco5Year, type TcoInput } from '@/lib/utils/tco';

describe('calculateTco5Year', () => {
  const baseInput: TcoInput = {
    hardwareCost: 12000,
    softwareAnnual: 1200,
    consumablesAnnual: 600,
    maintenanceAnnual: 900,
    supportAnnual: 500,
    trainingInitial: 1500,
    discountRate: 0.05,
  };

  it('computes nominal and discounted totals', () => {
    const result = calculateTco5Year(baseInput);

    expect(result.nominalTotal).toBeCloseTo(12000 + 1500 + (1200 + 600 + 900 + 500) * 5, 5);
    expect(result.discountedTotal).toBeLessThan(result.nominalTotal);
    expect(result.annualized).toBeCloseTo(result.discountedTotal / 5, 3);
  });

  it('handles zero discount rate as simple sum', () => {
    const result = calculateTco5Year({ ...baseInput, discountRate: 0 });

    expect(result.discountedTotal).toBeCloseTo(result.nominalTotal, 5);
  });

  it('supports optional costs gracefully', () => {
    const result = calculateTco5Year({
      hardwareCost: 8000,
      softwareAnnual: 0,
      consumablesAnnual: 0,
      maintenanceAnnual: 0,
      supportAnnual: 0,
      trainingInitial: 0,
      discountRate: 0.03,
    });

    expect(result.nominalTotal).toBeCloseTo(8000, 5);
  });

  it('throws if discount rate is out of range', () => {
    expect(() => calculateTco5Year({ ...baseInput, discountRate: -0.1 })).toThrow(/discount rate/);
    expect(() => calculateTco5Year({ ...baseInput, discountRate: 1.2 })).toThrow(/discount rate/);
  });

  it('throws when any required cost is negative', () => {
    expect(() => calculateTco5Year({ ...baseInput, hardwareCost: -1 })).toThrow(/hardwareCost/);
  });
});
