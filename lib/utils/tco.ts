export type TcoInput = {
  hardwareCost: number;
  softwareAnnual: number;
  consumablesAnnual: number;
  maintenanceAnnual: number;
  supportAnnual: number;
  trainingInitial: number;
  discountRate: number;
};

export type TcoResult = {
  nominalTotal: number;
  discountedTotal: number;
  annualized: number;
  breakdown: {
    initial: number;
    recurringAnnual: number;
  };
};

const YEARS = 5;

export function calculateTco5Year(input: TcoInput): TcoResult {
  validateInput(input);

  const initialCost = input.hardwareCost + input.trainingInitial;
  const recurringAnnual =
    input.softwareAnnual +
    input.consumablesAnnual +
    input.maintenanceAnnual +
    input.supportAnnual;

  const nominalTotal = initialCost + recurringAnnual * YEARS;
  const discountedTotal = initialCost + presentValue(recurringAnnual, input.discountRate);

  return {
    nominalTotal,
    discountedTotal,
    annualized: discountedTotal / YEARS,
    breakdown: {
      initial: initialCost,
      recurringAnnual,
    },
  };
}

function presentValue(annualCost: number, rate: number): number {
  if (rate === 0) {
    return annualCost * YEARS;
  }

  let total = 0;
  for (let year = 1; year <= YEARS; year += 1) {
    total += annualCost / (1 + rate) ** year;
  }
  return total;
}

function validateInput({
  hardwareCost,
  softwareAnnual,
  consumablesAnnual,
  maintenanceAnnual,
  supportAnnual,
  trainingInitial,
  discountRate,
}: TcoInput) {
  const negativeField = [
    ['hardwareCost', hardwareCost],
    ['softwareAnnual', softwareAnnual],
    ['consumablesAnnual', consumablesAnnual],
    ['maintenanceAnnual', maintenanceAnnual],
    ['supportAnnual', supportAnnual],
    ['trainingInitial', trainingInitial],
  ].find(([, value]) => value < 0);

  if (negativeField) {
    const [field] = negativeField;
    throw new Error(`${field} must be non-negative`);
  }

  if (discountRate < 0 || discountRate > 1) {
    throw new Error('discount rate must be between 0 and 1');
  }
}
