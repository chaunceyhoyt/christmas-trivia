// Movie Time Trivia: counts games. The TV sends { game, theme, pro, players, end } when a game starts, once a minute and when it ends.
// It keeps no names, no addresses and nothing that identifies the TV. Anyone can call it, so everything is checked and capped.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const NEW_PER_HOUR = 400, KEEP_DAYS = 400, QUIET = 30 * 60_000;

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  if (!b || typeof b.game !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(b.game) || typeof b.theme !== "string" || !/^[a-z][a-z0-9]{1,19}$/.test(b.theme)
    || !Number.isInteger(b.players) || b.players < 0 || b.players > 60) return json({ error: "bad_request" }, 400);
  try {
    const now = new Date(), at = now.toISOString(), pro = b.pro === true, end = b.end === true;
    const { data: have, error } = await db.from("rewind_plays").select("peak, last_seen, ended_at").eq("id", b.game).maybeSingle();
    if (error) throw error;
    if (have) {
      /* A finished game stays finished, and one that went quiet does not come back hours later. */
      if (have.ended_at || now.getTime() - Date.parse(have.last_seen) > QUIET) return json({ ok: false });
      const { error: e } = await db.from("rewind_plays").update({ theme: b.theme, pro, players: b.players, peak: Math.max(have.peak, b.players), last_seen: at, ended_at: end ? at : null }).eq("id", b.game);
      if (e) throw e;
      return json({ ok: true });
    }
    if (end || !b.players) return json({ ok: false });
    const { count } = await db.from("rewind_plays").select("id", { count: "exact", head: true }).gte("started_at", new Date(now.getTime() - 3600_000).toISOString());
    if ((count || 0) >= NEW_PER_HOUR) return json({ error: "too_many" }, 429);
    const { error: e } = await db.from("rewind_plays").insert({ id: b.game, theme: b.theme, pro, players: b.players, peak: b.players, started_at: at, last_seen: at });
    if (e) throw e;
    await db.from("rewind_plays").delete().lt("started_at", new Date(now.getTime() - KEEP_DAYS * 86400_000).toISOString());
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});
