import { describe, expect, it } from 'vitest';

import { buildCompetitorUploadPayload } from '@/services/ingestion/competitor-normalizer';

const SAMPLE_CSV = `competitor_name,company_hq,product_code,product_name,category,remote_rehab_support,fda_status,hcpcs_candidate,msrp_usd
GripAble,United Kingdom,GRIP-001,GripAble Pro,Hand Rehab,true,Class II,E1399,14999
Neofect,South Korea,SMART-GLOVE,Neofect Smart Glove,Hand Rehab,true,Class II,E1399,8900
GripAble,United Kingdom,GRIP-002,GripAble Lite,Hand Rehab,false,Class I,,5900`;

describe('buildCompetitorUploadPayload', () => {
  it('정상 CSV를 정규화된 엔티티 묶음으로 변환한다', () => {
    const result = buildCompetitorUploadPayload(SAMPLE_CSV);

    expect(result.competitors).toHaveLength(2);
    expect(result.products).toHaveLength(3);
    expect(result.regulatoryProfiles).toHaveLength(3);
    expect(result.pricingSnapshots).toHaveLength(3);

    const gripAble = result.competitors.find((item) => item.companyName === 'GripAble');
    expect(gripAble?.hqCountry).toBe('United Kingdom');

    const liteProduct = result.products.find((item) => item.productCode === 'GRIP-002');
    expect(liteProduct?.remoteRehabSupport).toBe(false);

    const pricing = result.pricingSnapshots.find((item) => item.productCode === 'SMART-GLOVE');
    expect(pricing?.msrpUsd).toBe(8900);
  });

  it('CSV가 비어 있을 경우 오류를 발생시킨다', () => {
    expect(() => buildCompetitorUploadPayload('')).toThrow(/csv/i);
  });
});
