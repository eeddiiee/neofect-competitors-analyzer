-- Ensure extensions are available and search_path covers extension schemas
set search_path to public, extensions;

create extension if not exists "pgcrypto";
create extension if not exists pg_trgm;

create table if not exists public.competitors (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  brand_aliases text[] not null default '{}',
  hq_country text,
  founded_year smallint,
  employee_count_band text,
  primary_contact_name text,
  contact_email text,
  website_url text,
  distribution_region_tags text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint competitors_company_name_unique unique (company_name)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  competitor_id uuid not null references public.competitors(id) on delete cascade,
  product_code text not null,
  product_name text not null,
  category text not null,
  sub_category text,
  model_mpn text,
  intended_use text,
  target_patient_group text[] not null default '{}',
  anatomy_focus text,
  use_setting text,
  technology_type text,
  robotics_flag boolean not null default false,
  key_sensors text[] not null default '{}',
  ai_features text,
  gamification_level text,
  remote_rehab_support boolean not null default false,
  unique_assistance text,
  digital_maturity_score smallint,
  ai_visibility_score smallint,
  compliance_score smallint,
  key_features_summary text,
  last_reviewed_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_product_code_unique unique (product_code)
);

create table if not exists public.regulatory_profiles (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products(id) on delete cascade,
  fda_status text not null,
  fda_submission_number text,
  udi_di text,
  summary_url text,
  regulation_pathway text,
  fda_uncertainty_notes text,
  hcpcs_candidate text,
  hcpcs_confirmed text,
  reimbursement_confidence smallint,
  cpt_reference_note text,
  pdac_pcl_link text,
  payer_policy_notes text,
  medicare_coverage_flag boolean not null default false,
  medicaid_notes text,
  state_specific_constraints text,
  dmepos_fee_nonrural numeric(12,2),
  dmepos_fee_rural numeric(12,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pricing_snapshots (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  snapshot_date date not null default current_date,
  currency text not null default 'USD',
  msrp numeric(12,2),
  web_price numeric(12,2),
  pricing_model text,
  hw_cost_est numeric(12,2),
  sw_subscription_fee numeric(12,2),
  initial_setup_cost numeric(12,2),
  annual_consumables_cost numeric(12,2),
  maintenance_contract_cost numeric(12,2),
  support_contract_cost numeric(12,2),
  bundle_discount_note text,
  tco_estimation_logic text,
  tco_5yr_low numeric(12,2),
  tco_5yr_high numeric(12,2),
  price_last_verified_at timestamptz,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clinical_evidence (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  clinical_studies_count smallint not null default 0,
  peer_reviewed_publications smallint not null default 0,
  regulatory_trials_count smallint not null default 0,
  favorable_outcome_score smallint,
  adverse_event_notes text,
  key_trial_identifiers text[] not null default '{}',
  evidence_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.market_signals (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  signal_type text not null,
  signal_date date not null,
  geography text,
  channel text,
  description text,
  source_url text,
  signal_strength smallint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reimbursement_policies (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  payer_name text not null,
  policy_region text,
  coverage_status text,
  effective_date date,
  expiration_date date,
  reimbursement_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.feature_metrics (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  feature_name text not null,
  metric_value text,
  metric_unit text,
  metric_score smallint,
  benchmark_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_mentions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  external_post_id text not null,
  platform text not null,
  community_name text,
  quote_excerpt text,
  permalink_url text,
  topic_tags text[] not null default '{}',
  sentiment_score numeric(3,2),
  captured_at timestamptz not null default now(),
  analyst_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_mentions_external_unique unique (external_post_id)
);

create table if not exists public.upload_sessions (
  id uuid primary key default gen_random_uuid(),
  initiated_by uuid,
  original_filename text not null,
  file_size_bytes integer not null,
  source_type text not null,
  status text not null default 'pending',
  storage_path text,
  error_details jsonb,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.file_assets (
  id uuid primary key default gen_random_uuid(),
  upload_session_id uuid not null references public.upload_sessions(id) on delete cascade,
  asset_type text not null,
  storage_path text not null,
  checksum text,
  byte_size integer,
  created_at timestamptz not null default now()
);

create table if not exists public.report_snapshots (
  id uuid primary key default gen_random_uuid(),
  report_type text not null,
  status text not null default 'queued',
  primary_product_id uuid references public.products(id) on delete set null,
  comparison_product_ids uuid[] not null default '{}',
  requested_by uuid,
  generated_markdown text,
  pdf_storage_path text,
  error_details text,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_interactions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid,
  product_context_id uuid references public.products(id) on delete set null,
  role text not null,
  message text not null,
  response_markdown text,
  cited_sources jsonb,
  latency_ms integer,
  tokens_prompt integer,
  tokens_completion integer,
  created_at timestamptz not null default now()
);

create table if not exists public.revision_history (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  change_type text not null,
  changed_by uuid,
  change_reason text,
  snapshot jsonb,
  created_at timestamptz not null default now()
);

-- helper function to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_competitors_updated
before update on public.competitors
for each row execute procedure public.set_updated_at();

create trigger trg_products_updated
before update on public.products
for each row execute procedure public.set_updated_at();

create trigger trg_regulatory_profiles_updated
before update on public.regulatory_profiles
for each row execute procedure public.set_updated_at();

create trigger trg_pricing_snapshots_updated
before update on public.pricing_snapshots
for each row execute procedure public.set_updated_at();

create trigger trg_clinical_evidence_updated
before update on public.clinical_evidence
for each row execute procedure public.set_updated_at();

create trigger trg_market_signals_updated
before update on public.market_signals
for each row execute procedure public.set_updated_at();

create trigger trg_reimbursement_policies_updated
before update on public.reimbursement_policies
for each row execute procedure public.set_updated_at();

create trigger trg_feature_metrics_updated
before update on public.feature_metrics
for each row execute procedure public.set_updated_at();

create trigger trg_community_mentions_updated
before update on public.community_mentions
for each row execute procedure public.set_updated_at();

create trigger trg_upload_sessions_updated
before update on public.upload_sessions
for each row execute procedure public.set_updated_at();

create trigger trg_report_snapshots_updated
before update on public.report_snapshots
for each row execute procedure public.set_updated_at();

-- useful indexes
create index if not exists idx_products_competitor on public.products(competitor_id);
create index if not exists idx_products_name_trgm on public.products using gin (product_name gin_trgm_ops);
create index if not exists idx_pricing_product_date on public.pricing_snapshots(product_id, snapshot_date desc);
create index if not exists idx_clinical_product on public.clinical_evidence(product_id);
create index if not exists idx_market_signals_date on public.market_signals(product_id, signal_date desc);
create index if not exists idx_reimbursement_policies_product on public.reimbursement_policies(product_id);
create index if not exists idx_feature_metrics_product_name on public.feature_metrics(product_id, feature_name);
create index if not exists idx_community_mentions_product_platform on public.community_mentions(product_id, platform);
create index if not exists idx_upload_sessions_status on public.upload_sessions(status);
create index if not exists idx_report_snapshots_status on public.report_snapshots(status);
create index if not exists idx_revision_history_entity on public.revision_history(entity_type, entity_id);

-- enable trigram if not already
