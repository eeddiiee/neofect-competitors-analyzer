alter table public.upload_sessions
  add column if not exists processed_competitors integer default 0,
  add column if not exists processed_products integer default 0,
  add column if not exists processed_regulatory_profiles integer default 0,
  add column if not exists processed_pricing_snapshots integer default 0;
