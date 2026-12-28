// Movie Time Trivia: records visit and funnel steps (landing page viewed, link sent to the TV, big screen opened,
// game started, upgrade opened, checkout shown, paid…) for the owner's dashboard. See docs/analytics.md.
// No names, emails, IP addresses or anything that identifies a person or a TV. Anyone can call it, so every field
// is checked against a short list or a strict pattern, and the total is capped per hour.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const PER_HOUR = 6000, KEEP_DAYS = 400;

const EVENTS = new Set([
  "view",          // a page was opened (page says which)
  "send_tv",       // landing page: "Send it to your TV" on a phone
  "start_click",   // landing page: "Start a free game" / "Play now" on a computer or TV
  "join_click",    // landing page: "Join a game"
  "crowd",         // big screen: the first player joined this TV's lobby
  "game_start",    // big screen: a game started (theme, n players)
  "game_end",      // big screen: a game reached the end (theme, n, extra.min)
  "join",          // phone: a player joined a game
  "upgrade_open",  // big screen: the Upgrade to PRO window opened
  "checkout",      // big screen: the checkout QR code is showing (extra.checkout)
  "paid",          // big screen: this TV unlocked after paying (extra.checkout)
  "restore",       // big screen: unlocked with an email and restore code
  "cast",          // a phone started casting to a TV
  "busy",          // the live game service was full: the "busy, try again" notice showed (extra.why)
  "busy_end",      // it went away again (extra.why, extra.sec = how long it lasted)
]);
const PAGES = new Set(["start", "tv", "play", "about", "host"]);
const WHY = new Set(["connections", "joins", "channels", "messages", "http", "test"]);
const DEVICES = new Set(["phone", "computer", "tv"]);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const pick = (v: unknown, re: RegExp, max: number) => typeof v === "string" && v.length <= max && re.test(v) ? v : null;

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  if (!b || typeof b.e !== "string" || !EVENTS.has(b.e)) return json({ error: "bad_request" }, 400);
  const x = b.x && typeof b.x === "object" ? b.x : {};
  const extra: Record<string, unknown> = {};
  if (Number.isInteger(x.min) && x.min >= 0 && x.min <= 600) extra.min = x.min;
  if (typeof x.checkout === "string" && UUID.test(x.checkout)) extra.checkout = x.checkout;
  if (typeof x.why === "string" && WHY.has(x.why)) extra.why = x.why;
  if (Number.isInteger(x.sec) && x.sec >= 0 && x.sec <= 36000) extra.sec = x.sec;
  const row = {
    event: b.e,
    page: typeof b.p === "string" && PAGES.has(b.p) ? b.p : null,
    src: pick(typeof b.s === "string" ? b.s.toLowerCase() : null, /^[a-z0-9][a-z0-9._-]*$/, 40),
    device: typeof b.d === "string" && DEVICES.has(b.d) ? b.d : null,
    visit: pick(b.v, /^[a-z0-9]{8,16}$/, 16),
    ref: pick(typeof b.r === "string" ? b.r.toLowerCase() : null, /^[a-z0-9.-]+\.[a-z]{2,}$/, 60),
    theme: pick(b.t, /^[a-z][a-z0-9]{1,19}$/, 20),
    n: Number.isInteger(b.n) && b.n >= 0 && b.n <= 60 ? b.n : null,
    extra: Object.keys(extra).length ? extra : null,
  };
  try {
    const { count } = await db.from("rewind_events").select("id", { count: "exact", head: true }).gte("at", new Date(Date.now() - 3600_000).toISOString());
    if ((count || 0) >= PER_HOUR) return json({ error: "too_many" }, 429);
    const { error } = await db.from("rewind_events").insert(row);
    if (error) throw error;
    if (Math.random() < 0.01) await db.from("rewind_events").delete().lt("at", new Date(Date.now() - KEEP_DAYS * 86400_000).toISOString());
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});
