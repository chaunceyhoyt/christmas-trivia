-- Holiday free samples: the part of a theme pack that TVs without PRO get during its holiday window
-- (the window itself is worked out in supabase/functions/_shared/seasons.ts).
alter table public.rewind_packs add column if not exists free_source text;
