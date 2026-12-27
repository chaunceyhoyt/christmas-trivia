-- Movie Time Trivia: visit and funnel events (see docs/analytics.md).
-- One row per step: landing page viewed, link sent to the TV, big screen opened, game started, upgrade opened,
-- checkout shown, paid, and so on. No names, emails, IP addresses or anything that identifies a person.
-- Only the rewind-events function (service role) writes here; nothing is readable with the public key.
create table if not exists public.rewind_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  event text not null,        -- what happened, e.g. view, send_tv, game_start, checkout, paid
  page text,                  -- start, tv, play, about
  src text,                   -- the ad or link tag (?src= or utm_campaign / utm_source), kept 30 days on the device
  device text,                -- phone, computer or tv
  visit text,                 -- a random id that changes every day, to string one visit's steps together
  ref text,                   -- the site that linked here (domain only)
  theme text,                 -- trivia theme, for game and pack events
  n int,                      -- players, for game events
  extra jsonb                 -- small details: minutes played, checkout id
);
create index if not exists rewind_events_at_idx on public.rewind_events (at);
create index if not exists rewind_events_event_at_idx on public.rewind_events (event, at);
alter table public.rewind_events enable row level security;
