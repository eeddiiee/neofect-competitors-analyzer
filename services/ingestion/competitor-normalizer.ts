import { parseCompetitorCsv, type ParsedCompetitorRecord } from '@/lib/schemas/upload-parser';

type CompetitorUpsert = {
  companyName: string;
  hqCountry?: string;
};

type ProductUpsert = {
  competitorName: string;
  productCode: string;
  productName: string;
  category: string;
  remoteRehabSupport: boolean;
};

type RegulatoryUpsert = {
  productCode: string;
  fdaStatus: string;
  hcpcsCandidate?: string;
};

type PricingUpsert = {
  productCode: string;
  msrpUsd?: number;
};

type UploadPayload = {
  competitors: CompetitorUpsert[];
  products: ProductUpsert[];
  regulatoryProfiles: RegulatoryUpsert[];
  pricingSnapshots: PricingUpsert[];
};

export function buildCompetitorUploadPayload(csv: string): UploadPayload {
  if (!csv.trim()) {
    throw new Error('CSV input is empty. 업로드할 데이터를 제공해주세요.');
  }

  const parsed = parseCompetitorCsv(csv);

  return reduceParsedRecords(parsed);
}

function reduceParsedRecords(records: ParsedCompetitorRecord[]): UploadPayload {
  const competitorMap = new Map<string, CompetitorUpsert>();
  const productMap = new Map<string, ProductUpsert>();
  const regulatoryList: RegulatoryUpsert[] = [];
  const pricingList: PricingUpsert[] = [];

  for (const record of records) {
    if (!competitorMap.has(record.competitorName)) {
      competitorMap.set(record.competitorName, {
        companyName: record.competitor.companyName,
        hqCountry: record.competitor.hqCountry,
      });
    }

    if (!productMap.has(record.product.productCode)) {
      productMap.set(record.product.productCode, {
        competitorName: record.competitorName,
        productCode: record.product.productCode,
        productName: record.product.productName,
        category: record.product.category,
        remoteRehabSupport: record.product.remoteRehabSupport,
      });
    }

    regulatoryList.push({
      productCode: record.product.productCode,
      fdaStatus: record.regulatory.fdaStatus,
      hcpcsCandidate: record.regulatory.hcpcsCandidate,
    });

    pricingList.push({
      productCode: record.product.productCode,
      msrpUsd: record.pricing.msrpUsd,
    });
  }

  return {
    competitors: [...competitorMap.values()],
    products: [...productMap.values()],
    regulatoryProfiles: regulatoryList,
    pricingSnapshots: pricingList,
  };
}

export type {
  CompetitorUpsert,
  ProductUpsert,
  RegulatoryUpsert,
  PricingUpsert,
  UploadPayload,
};
