// Owner-only tools for Movie Time Trivia PRO: upload a theme pack, or give someone a free (comp) purchase or screener pass.
// Send header x-admin-key; its SHA-256 must be in the rewind_admin_keys table.
import { db, randomCode } from "../_shared/rewind.ts";

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

async function sha256(s: string) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return Array.from(h, x => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async req => {
  const key = req.headers.get("x-admin-key") || "";
  if (key.length < 20) return json({ error: "forbidden" }, 403);
  const { data: ok } = await db.from("rewind_admin_keys").select("hash").eq("hash", await sha256(key)).maybeSingle();
  if (!ok) return json({ error: "forbidden" }, 403);
  const b = await req.json().catch(() => ({}));
  if (b.action === "putpack" && /^[a-z]{2,20}$/.test(b.theme || "") && typeof b.source === "string") {
    const { error } = await db.from("rewind_packs").upsert({ theme: b.theme, source: b.source, updated_at: new Date().toISOString() });
    return error ? json({ error: error.message }, 500) : json({ ok: true, bytes: b.source.length });
  }
  if (b.action === "comp" && typeof b.email === "string" && b.email.includes("@")) {
    /* Optional limits: travel_hours (each TV stays unlocked that long, 1-72) and max_devices (TVs at once, 1-5). */
    const num = (v: unknown, lo: number, hi: number) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? v as number : null;
    const code = randomCode();
    const { error } = await db.from("rewind_purchases").insert({ email: b.email.trim().toLowerCase(), restore_code: code, note: String(b.note || "comp").slice(0, 200),
      travel_hours: num(b.travel_hours, 1, 72), max_devices: num(b.max_devices, 1, 5) });
    return error ? json({ error: error.message }, 500) : json({ ok: true, code });
  }
  return json({ error: "bad_request" }, 400);
});
