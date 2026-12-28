# Movie Time Trivia analytics

Everything lives in the Supabase project's database. Nothing is sent to Google, Meta or any other analytics company.
Read it with the service role key (Bertram already does this for games and sales). The public key can't read any of it.

## The three tables

| Table | One row per | Written by |
|---|---|---|
| `rewind_events` | step in a visit (page opened, link sent, game started, upgrade opened, paid…) | `rewind-events` function, from `assets/track.js` |
| `rewind_plays` | game played on a big screen (theme, players, start, last heartbeat, end) | `rewind-plays` function, from `assets/plays.js` |
| `rewind_checkouts` / `rewind_purchases` | checkout opened on a TV / PRO purchase | `rewind-pro` and the Stripe webhook |

Test runs (automated browsers and copies served from a developer's computer) are not counted in `rewind_events` or
`rewind_plays`. All rows before 2026-12-27 except one game were test runs and have been deleted.

## `rewind_events` columns

| Column | Meaning |
|---|---|
| `at` | when (UTC) |
| `event` | the step (list below) |
| `page` | `start` (landing page), `tv` (big screen), `play` (phone join page), `about` |
| `src` | the ad or link tag: `?src=…` in the link, or `utm_campaign` / `utm_source`. The device remembers it for 30 days, and the landing page passes it on in the link it sends to the TV, so a game or sale on the TV is credited to the ad. Empty = no tag (direct, search, word of mouth). |
| `device` | `phone`, `computer` or `tv` |
| `visit` | random id, new every day. Count distinct visits per day; it can't follow anyone across days. |
| `ref` | the site that linked here, domain only (for example `facebook.com`). Empty for direct visits and most apps. |
| `theme` | trivia theme, for game events |
| `n` | number of players, for game events |
| `extra` | `{"min": 34}` minutes played for `game_end`; `{"checkout": "<uuid>"}` for `checkout` and `paid`; `{"why": "messages", "sec": 75}` for `busy` / `busy_end` |

## Events

| Event | Page | When |
|---|---|---|
| `view` | any | a page opened |
| `send_tv` | start | a phone tapped "Send it to your TV" |
| `start_click` | start | "Start a free game" or "Play now" (computer or TV) |
| `join_click` | start | "Join a game" |
| `crowd` | tv | the first player joined this big screen (once per page load, `n` = players then) |
| `game_start` | tv | a game started (`theme`, `n`) |
| `game_end` | tv | a game reached the grand finale's end (`theme`, `n`, `extra.min`) |
| `join` | play | a phone joined a game |
| `upgrade_open` | tv | the Upgrade to PRO window opened on a free TV |
| `checkout` | tv | the checkout QR code is showing (`extra.checkout` = `rewind_checkouts.id`) |
| `paid` | tv | the TV unlocked after paying (`extra.checkout`) |
| `restore` | tv | a TV unlocked with an email and restore code |
| `cast` | tv | a phone started casting the game to a Chromecast |
| `busy` | tv, play, host | the live game service was full and the "busy, try again" notice appeared (`extra.why`) |
| `busy_end` | tv, play, host | the notice went away again (`extra.why`, `extra.sec` = how long it lasted) |

`paid` comes from the TV. The source of truth for money is still `rewind_checkouts.status = 'paid'` and Stripe; join on
`extra->>'checkout'` to credit a sale to its ad.

## Ready-made queries

Visits and the funnel, last 7 days, by ad:

```sql
select coalesce(src, '(none)') as ad,
  count(distinct visit) filter (where event = 'view' and page = 'start') as landing_visits,
  count(*) filter (where event = 'send_tv') as sent_to_tv,
  count(distinct visit) filter (where event = 'view' and page = 'tv') as big_screens,
  count(*) filter (where event = 'game_start') as games,
  count(*) filter (where event = 'game_end') as finished,
  count(*) filter (where event = 'upgrade_open') as upgrade_opened,
  count(*) filter (where event = 'checkout') as checkouts,
  count(*) filter (where event = 'paid') as paid
from rewind_events
where at > now() - interval '7 days'
group by 1 order by landing_visits desc;
```

Sales by ad (from the checkout records, so a sale counts even if the TV was closed when it went through):

```sql
select coalesce(e.src, '(none)') as ad, count(distinct c.id) as checkouts,
  count(distinct c.id) filter (where c.status = 'paid') as paid
from rewind_events e
join rewind_checkouts c on c.id::text = e.extra->>'checkout'
where e.event = 'checkout' and e.at > now() - interval '30 days'
group by 1 order by paid desc, checkouts desc;
```

Real game length and finish rate, last 30 days:

```sql
select count(*) filter (where event = 'game_start') as started,
  count(*) filter (where event = 'game_end') as finished,
  round(100.0 * count(*) filter (where event = 'game_end') / nullif(count(*) filter (where event = 'game_start'), 0)) as finish_pct,
  percentile_cont(0.5) within group (order by (extra->>'min')::int) filter (where event = 'game_end') as median_minutes,
  round(avg(n) filter (where event = 'game_start'), 1) as players_per_game
from rewind_events where at > now() - interval '30 days';
```

Visits per day by device:

```sql
select at::date as day, device, count(distinct visit) as visits
from rewind_events where event = 'view' and at > now() - interval '30 days'
group by 1, 2 order by 1 desc, 2;
```

Where visitors come from (sites, not ads):

```sql
select coalesce(ref, '(direct or app)') as from_site, count(distinct visit) as visits
from rewind_events where event = 'view' and at > now() - interval '30 days'
group by 1 order by 2 desc limit 20;
```

Busy spells (the game service on the free plan was full), last 30 days:

```sql
select at::date as day, extra->>'why' as why,
  count(*) filter (where event = 'busy') as times_shown,
  count(distinct visit) filter (where event = 'busy') as screens_affected,
  percentile_cont(0.5) within group (order by (extra->>'sec')::int) filter (where event = 'busy_end') as median_seconds,
  max((extra->>'sec')::int) filter (where event = 'busy_end') as longest_seconds
from rewind_events where event in ('busy', 'busy_end') and at > now() - interval '30 days'
group by 1, 2 order by 1 desc;
```

`why`: `connections` (too many phones and TVs connected at once, 200 on the free plan), `messages` (too many
messages per second, 100 on the free plan), `joins` / `channels` (too many joining at once), `http` (a phone's
answer was turned away). Any busy spell is a sign to move to Supabase Pro before it happens during a party.

## Tagging ads

Give every ad its own tag and point it at the landing page:

```
https://movietimetriviatime.com/start?src=tiktok-dec-1
https://movietimetriviatime.com/start?src=fb-family
```

Lowercase letters, digits, `-`, `_` and `.`, up to 40 characters. `utm_campaign` (or `utm_source`) works too if an ad
platform adds it for you.
