-- "Unlock with your phone": the TV shows a QR code for a link; the phone enters email + restore code; the TV then unlocks.
create table public.rewind_links (
  id uuid primary key default gen_random_uuid(),
  device_id text not null,
  purchase_id uuid references public.rewind_purchases(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index rewind_links_device_idx on public.rewind_links (device_id, created_at);
alter table public.rewind_links enable row level security;
