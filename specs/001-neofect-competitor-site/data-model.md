# 데이터 모델 설계 (Phase 1-1)

## 개요
- **목표**: 네오펙트 경쟁 제품 데이터를 Supabase Postgres에 구조화해 업로드 파이프라인, 챗봇 RAG, 레포트 생성이 동일 스키마를 공유하도록 한다.
- **범위**: 제품, 제조사, 규제, 가격, 임상, 시장 정보와 업로드/보고/챗봇 활동 로그를 포함한다.
- **원칙**: 정규화(3NF) 유지, 5년 TCO 계산 지원, 규제·보험 불확실성 메타데이터 저장, 40개 이상 필드 확보.

## 엔터티 다이어그램 (텍스트)
```
Competitor 1─∞ Product 1─1 RegulatoryProfile
                        │
                        ├─∞ PricingSnapshot
                        ├─∞ ClinicalEvidence
                        ├─∞ MarketSignal
                        ├─∞ ReimbursementPolicy
                        ├─∞ FeatureMetric
                        ├─∞ CommunityMention
                        └─∞ ReportSnapshot / ChatInteraction (선택적 FK)

UploadSession 1─∞ FileAsset ──(추출 결과)→ Product 계열 테이블 업데이트
```

## 엔터티 정의

### 1. Competitor (경쟁사 기본 정보)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 경쟁사 고유 식별자 |
| `company_name` | text | UNIQUE | 제조사/브랜드 명 (예: "GripAble") |
| `brand_aliases` | text[] | NULL | 대체 브랜드/제품군 이름 목록 |
| `hq_country` | text | NOT NULL | 본사 국가 |
| `founded_year` | smallint | NULL | 설립 연도 |
| `employee_count_band` | text | NULL | 인력 규모 구간 (예: "51-200") |
| `primary_contact_name` | text | NULL | 파트너십 담당자 |
| `contact_email` | text | NULL | 공식 문의 이메일 |
| `website_url` | text | NULL | 공식 사이트 |
| `distribution_region_tags` | text[] | NULL | 주요 판매/서비스 지역 태그 |
| `notes` | text | NULL | 자유 메모 |
| `created_at` | timestamptz | DEFAULT now() | 레코드 생성 시각 |
| `updated_at` | timestamptz | DEFAULT now() | 레코드 갱신 시각 |

### 2. Product (제품 식별/분류)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 제품 고유 식별자 |
| `competitor_id` | uuid | FK → competitors.id | 소유 경쟁사 |
| `product_code` | text | UNIQUE | 내부 제품 코드 |
| `product_name` | text | NOT NULL | 제품명 |
| `category` | text | NOT NULL | 상위 카테고리 (Hand Rehab 등) |
| `sub_category` | text | NULL | 세부 카테고리 |
| `model_mpn` | text | NULL | 제조사 부품 번호 |
| `intended_use` | text | NULL | FDA/제조사 용도 설명 |
| `target_patient_group` | text[] | NULL | 주요 환자군 |
| `anatomy_focus` | text | NULL | 집중 해부학 부위 |
| `use_setting` | text | NULL | 사용 환경 (Institutional/Home/Both) |
| `technology_type` | text | NULL | 기술 유형 (로봇, 센서 등) |
| `robotics_flag` | boolean | DEFAULT false | 로봇 구동 여부 |
| `key_sensors` | text[] | NULL | 핵심 센서 목록 |
| `ai_features` | text | NULL | AI/ML 기능 요약 |
| `gamification_level` | text | NULL | 게임화 수준 (None/Baseline/Advanced) |
| `remote_rehab_support` | boolean | DEFAULT false | 원격 재활 지원 |
| `unique_assistance` | text | NULL | Assist-as-needed 등 차별점 |
| `digital_maturity_score` | smallint | NULL | GEO/디지털 성숙도 (1-5) |
| `ai_visibility_score` | smallint | NULL | AI 검색 가시성 지표 |
| `compliance_score` | smallint | NULL | 사용자 순응도 점수 |
| `key_features_summary` | text | NULL | 핵심 기능 요약 |
| `last_reviewed_at` | date | NULL | 가장 최근 검토일 |

### 3. RegulatoryProfile (규제/보험)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 프로필 ID |
| `product_id` | uuid | UNIQUE, FK → products.id | 1:1 관계 |
| `fda_status` | text | NOT NULL | FDA 등급 (Class II 등) |
| `fda_submission_number` | text | NULL | 510(k)/De Novo 번호 |
| `udi_di` | text | NULL | 고유 기기 식별자 |
| `510k_summary_url` | text | NULL | FDA 문서 링크 |
| `regulation_pathway` | text | NULL | 승인 경로 (510k, De Novo 등) |
| `fda_uncertainty_notes` | text | NULL | 규제 불확실성 메모 |
| `hcpcs_candidate` | text | NULL | 청구 가능 후보 코드 |
| `hcpcs_confirmed` | text | NULL | 공식 코드 |
| `reimbursement_confidence` | smallint | NULL | 상환 신뢰도(1-5) |
| `cpt_reference_note` | text | NULL | 관련 CPT 코드 및 요구사항 |
| `pdac_pcl_link` | text | NULL | PDAC 링크 |
| `payer_policy_notes` | text | NULL | 보험사 정책 메모 |
| `medicare_coverage_flag` | boolean | DEFAULT false | Medicare 적용 여부 |
| `medicaid_notes` | text | NULL | Medicaid 특이사항 |
| `state_specific_constraints` | text | NULL | 주별 규제 |
| `dmepos_fee_nonrural` | numeric(12,2) | NULL | 비농촌 DMEPOS 수가 |
| `dmepos_fee_rural` | numeric(12,2) | NULL | 농촌 DMEPOS 수가 |

### 4. PricingSnapshot (가격/TCO)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 스냅샷 ID |
| `product_id` | uuid | FK → products.id | 대상 제품 |
| `snapshot_date` | date | DEFAULT current_date | 기준일 |
| `currency` | text | DEFAULT 'USD' | 통화 |
| `msrp` | numeric(12,2) | NULL | 권장 소비자 가격 |
| `web_price` | numeric(12,2) | NULL | 온라인 판매가 |
| `pricing_model` | text | NULL | HW+SW 등 모델 |
| `hw_cost_est` | numeric(12,2) | NULL | 초기 HW 비용 |
| `sw_subscription_fee` | numeric(12,2) | NULL | SW 구독료 |
| `initial_setup_cost` | numeric(12,2) | NULL | 설치/교육 비용 |
| `annual_consumables_cost` | numeric(12,2) | NULL | 연간 소모품 비용 |
| `maintenance_contract_cost` | numeric(12,2) | NULL | 유지보수 계약 |
| `support_contract_cost` | numeric(12,2) | NULL | 지원 계약 |
| `bundle_discount_note` | text | NULL | 번들 할인 메모 |
| `tco_estimation_logic` | text | NULL | 5년 TCO 산출 방식 |
| `tco_5yr_low` | numeric(12,2) | NULL | 5년 TCO 최소 |
| `tco_5yr_high` | numeric(12,2) | NULL | 5년 TCO 최대 |
| `price_last_verified_at` | timestamptz | NULL | 가격 검증 시각 |
| `source_url` | text | NULL | 가격 근거 URL |

### 5. ClinicalEvidence (임상·기술 속성)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 레코드 ID |
| `product_id` | uuid | FK → products.id | 대상 제품 |
| `clinical_studies_count` | smallint | DEFAULT 0 | 연구 개수 |
| `evidence_level` | text | NULL | 근거 수준 (RCT 등) |
| `core_outcome_metrics` | text[] | NULL | 주요 지표 (FMA-UE 등) |
| `study_outcome_summary` | text | NULL | 연구 결과 요약 |
| `latest_publication_title` | text | NULL | 최신 논문 제목 |
| `latest_publication_year` | smallint | NULL | 최신 논문 연도 |
| `nih_funded_flag` | boolean | DEFAULT false | NIH 지원 여부 |
| `peer_reviewed_ratio` | numeric(5,2) | NULL | 동료 심사 비중(%) |
| `sample_size_median` | integer | NULL | 중앙 표본 수 |
| `adverse_event_notes` | text | NULL | 이상 반응 메모 |
| `patient_adherence_notes` | text | NULL | 환자 순응도 메모 |

### 6. MarketSignal (시장·마케팅 정보)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 레코드 ID |
| `product_id` | uuid | FK → products.id | 대상 제품 |
| `target_market_b2b` | text[] | NULL | 주요 타깃 시장 (IRF, SNF 등) |
| `distribution_channels` | text[] | NULL | 유통 채널 |
| `key_customers` | text[] | NULL | 대표 고객 |
| `sales_model` | text | NULL | 영업 모델 (Direct, Distributor 등) |
| `marketing_positioning` | text | NULL | 시장 포지셔닝 요약 |
| `content_focus` | text[] | NULL | 콘텐츠 주제 (ROI 등) |
| `geo_keyword_focus` | text[] | NULL | GEO 타깃 키워드 |
| `seo_rank_score` | smallint | NULL | 검색 가시성 점수 |
| `digital_campaign_examples` | text | NULL | 주요 캠페인 |
| `social_proof_quotes` | text | NULL | 고객 인용문 |
| `analyst_mentions` | text | NULL | 애널리스트 언급 |
| `competitor_roi_claims` | text | NULL | 경쟁사 ROI 주장 |
| `latest_update_date` | date | NULL | 최신 데이터 갱신일 |

### 7. ReimbursementPolicy (보험 정책)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 레코드 ID |
| `product_id` | uuid | FK → products.id | 대상 제품 |
| `payer_name` | text | NOT NULL | 보험사/프로그램 이름 |
| `policy_status` | text | NULL | 적용 상태 (Covered, Denied 등) |
| `coverage_level` | text | NULL | 보장 수준 |
| `prior_auth_required` | boolean | DEFAULT false | 사전 승인 여부 |
| `documentation_requirements` | text | NULL | 요구되는 문서 |
| `reimbursement_rate_nonrural` | numeric(12,2) | NULL | 비농촌 지급액 |
| `reimbursement_rate_rural` | numeric(12,2) | NULL | 농촌 지급액 |
| `policy_notes` | text | NULL | 특이사항 |
| `last_verified_at` | date | NULL | 최신 확인일 |
| `policy_source_url` | text | NULL | 정책 링크 |

### 8. FeatureMetric (기능 지표)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 레코드 ID |
| `product_id` | uuid | FK → products.id | 대상 제품 |
| `metric_name` | text | NOT NULL | 지표 이름 (예: "ROM_range") |
| `metric_value` | numeric(12,2) | NULL | 값 |
| `metric_unit` | text | NULL | 단위 |
| `measurement_method` | text | NULL | 측정 방법 |
| `reference_source` | text | NULL | 출처 URL |

### 9. UploadSession (데이터 업로드)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 세션 ID |
| `uploaded_by_user_id` | uuid | FK → auth.users | 업로드 사용자 |
| `role_snapshot` | text | NOT NULL | 업로드 시 역할 (관리자) |
| `upload_status` | text | NOT NULL | 상태 (processing, completed 등) |
| `source_type` | text | NOT NULL | CSV/MD 구분 |
| `original_filename` | text | NOT NULL | 원본 파일명 |
| `file_size_bytes` | bigint | NOT NULL | 파일 크기 |
| `checksum` | text | NULL | 무결성 체크섬 |
| `upload_timestamp` | timestamptz | DEFAULT now() | 업로드 시각 |
| `parse_completed_at` | timestamptz | NULL | 파싱 완료 시각 |
| `row_count` | integer | NULL | 추출된 행 수 |
| `error_count` | integer | NULL | 오류 행 수 |
| `storage_object_path` | text | NOT NULL | Supabase Storage 경로 |
| `parser_version` | text | NULL | 사용한 파서 버전 |

### 10. FileAsset (원본/추출 파일)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | ID |
| `upload_session_id` | uuid | FK → upload_sessions.id | 업로드 세션 |
| `product_id` | uuid | FK → products.id | 연관 제품 (없을 수 있음) |
| `file_type` | text | NOT NULL | csv, md, pdf 등 |
| `extraction_confidence` | smallint | NULL | 추출 신뢰도 |
| `extracted_sections` | jsonb | NULL | 구조화된 섹션 맵 |
| `raw_text_location` | text | NULL | 원문 저장 위치 |
| `md_metadata` | jsonb | NULL | Markdown frontmatter |
| `table_count` | smallint | NULL | 표 개수 |
| `is_primary_source_flag` | boolean | DEFAULT false | 주요 출처 여부 |

### 11. ReportSnapshot (레포트 기록)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 레포트 ID |
| `generated_by_user_id` | uuid | FK → auth.users | 생성자 |
| `product_id` | uuid | FK → products.id | 기준 제품 |
| `report_type` | text | NOT NULL | 요약, ROI, 규제 비교 등 |
| `template_version` | text | NOT NULL | 템플릿 버전 |
| `generated_at` | timestamptz | DEFAULT now() | 생성 시각 |
| `prompt_summary` | text | NULL | 사용한 프롬프트 요약 |
| `includes_external_docs_flag` | boolean | DEFAULT false | 외부 문서 포함 여부 |
| `distribution_scope` | text | NULL | 공유 범위 |
| `download_url` | text | NULL | 저장 위치 |

### 12. ChatInteraction (챗봇 세션 로그)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 채팅 ID |
| `user_id` | uuid | FK → auth.users | 질문자 |
| `role_snapshot` | text | NOT NULL | 역할 (분석가) |
| `product_id` | uuid | FK → products.id | 참조 제품 (옵션) |
| `question_text` | text | NOT NULL | 질문 전문 |
| `intent_label` | text | NULL | 분류된 의도 |
| `response_latency_ms` | integer | NULL | 응답 지연 |
| `model_engine` | text | NOT NULL | 사용 모델 (gpt-4o 등) |
| `tokens_prompt` | integer | NULL | 프롬프트 토큰 수 |
| `tokens_completion` | integer | NULL | 응답 토큰 수 |
| `satisfaction_score` | smallint | NULL | 피드백 점수 |
| `created_at` | timestamptz | DEFAULT now() | 생성 시각 |

### 13. CommunityMention (커뮤니티 인용/소셜 리스닝)
| 필드명 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | uuid | PK | 레코드 ID |
| `product_id` | uuid | FK → products.id | 언급된 제품 (없으면 경쟁사 단위) |
| `competitor_id` | uuid | FK → competitors.id | 언급된 경쟁사 (옵션) |
| `platform` | text | NOT NULL | 플랫폼 (twitter, reddit, facebook 등) |
| `external_post_id` | text | NOT NULL | 원본 게시물 ID |
| `source_type` | text | NOT NULL | post, comment, reply 구분 |
| `community_name` | text | NULL | 서브레딧/그룹/해시태그 이름 |
| `author_handle` | text | NULL | 작성자 ID/닉네임 |
| `author_role` | text | NULL | 추정 역할 (clinician, patient 등) |
| `language` | text | NULL | 게시물 언어 코드 |
| `quote_excerpt` | text | NOT NULL | 분석용 인용 구절 |
| `quote_context` | text | NULL | 전후 맥락 요약 |
| `sentiment_score` | numeric(5,2) | NULL | 감성 점수 (-1~1) |
| `topic_tags` | text[] | NULL | 토픽 태그 (ROI, usability 등) |
| `engagement_likes` | integer | NULL | 좋아요/공감 수 |
| `engagement_comments` | integer | NULL | 댓글/답글 수 |
| `engagement_shares` | integer | NULL | 공유/리트윗 수 |
| `first_published_at` | timestamptz | NULL | 최초 게시 시각 |
| `captured_at` | timestamptz | DEFAULT now() | 수집 시각 |
| `permalink_url` | text | NOT NULL | 원문 URL |
| `moderation_flag` | boolean | DEFAULT false | 민감/삭제 위험 표시 |
| `compliance_notes` | text | NULL | 개인정보/규제 관련 메모 |
| `quote_use_case` | text | NULL | 활용 목적 (레포트, 마케팅 등) |
| `vector_embedding` | vector(1536) | NULL | 향후 검색용 임베딩 (옵션) |
| `source_snapshot_path` | text | NULL | 로컬/스토리지 스냅샷 경로 |
| `etl_batch_id` | uuid | NULL | 수집 배치 트래킹 |

## 인덱스 및 제약 제안
- `products (competitor_id, product_name)` 복합 UNIQUE로 동일 경쟁사 내 중복 방지.
- `regulatory_profiles` 1:1 관계 강제 (`product_id` UNIQUE).
- `pricing_snapshots`는 `product_id + snapshot_date`로 유니크 제약을 추가해 이중 입력 방지.
- `community_mentions`는 `platform + external_post_id` 복합 UNIQUE로 중복 수집 방지.
- `chat_interactions`와 `report_snapshots`에 Supabase RLS 적용: `role_snapshot` 기반 접근 제한.

## 데이터 품질 및 검증 규칙
- CSV 업로드 시 Zod 스키마로 각 필드 타입 검증 후 Supabase RPC를 호출해 정규 테이블 삽입.
- `tco_estimation_logic`는 Markdown 텍스트로 저장하고, 삽입 전 허용 길이(≤2000자) 검증.
- `seo_rank_score`, `digital_maturity_score` 등 점수형 필드는 0-5 범위로 체크.
- `price_last_verified_at`, `latest_update_date` 필드는 6개월 이상 경과 시 대시보드에서 갱신 알람.

## 활용 시나리오
1. **업로드 파이프라인**: `UploadSession` 레코드 생성 → Supabase Function이 CSV/MD 파싱 → 각 엔터티 테이블에 UPSERT → 출처는 `FileAsset`에 연결.
2. **챗봇 RAG**: `Product`, `RegulatoryProfile`, `PricingSnapshot`, `ClinicalEvidence`, `MarketSignal`, `CommunityMention` 데이터를 조인해 컨텍스트 구성 → GPT-4o에 전달.
3. **레포트 생성**: `ReportSnapshot`은 생성된 Markdown을 저장하고, `FeatureMetric`, `ReimbursementPolicy`, `CommunityMention`을 요약해 PDF 변환.
4. **소셜 리스닝**: Twitter/Reddit/Facebook 수집 스크립트 → `CommunityMention`에 적재 → 감성/토픽 분석 후 GEO 콘텐츠 전략에 반영.

## 향후 확장 고려
- Vector 검색 도입 시 `market_signals`와 `clinical_evidence` 요약을 `pgvector` 컬럼에 저장.
- 사용자 역할 확장(감사, 뷰어)을 대비해 `role_snapshot` 대신 별도 권한 테이블 도입 검토.
- 외부 규제 문서 포함을 위해 `file_assets`에 문서 분류(규제/마케팅/임상) 필드 추가 가능.
