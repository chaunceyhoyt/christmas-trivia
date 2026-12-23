// Movie Time Trivia PRO: start a Stripe checkout from the TV, unlock the TV once paid, restore on another TV,
// and hand the paid theme packs to unlocked TVs. All requests are POST JSON { action, ... }.
import { db, fulfill, randomCode, registerDevice, stripeSession } from "../_shared/rewind.ts";

const SITE = Deno.env.get("REWIND_SITE") || "https://movietimetriviatime.com";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const isId = (s: unknown) => typeof s === "string" && /^[0-9a-f-]{36}$/i.test(s);
const isDevice = (s: unknown) => typeof s === "string" && /^[\w-]{8,64}$/.test(s);

async function stripeCheckout(checkoutId: string, code: string): Promise<{ id: string; url: string }> {
  const key = Deno.env.get("STRIPE_SECRET_KEY"), price = Deno.env.get("STRIPE_PRICE_ID");
  if (!key || !price) throw new Error("not_configured");
  const f = new URLSearchParams({
    mode: "payment",
    "line_items[0][price]": price,
    "line_items[0][quantity]": "1",
    client_reference_id: checkoutId,
    success_url: `${SITE}/unlocked.html?c=${checkoutId}`,
    cancel_url: `${SITE}/unlocked.html?c=${checkoutId}&cancel=1`,
    allow_promotion_codes: "true",
    "payment_intent_data[description]": `Movie Time Trivia PRO · restore code ${code}`,
    "metadata[restore_code]": code,
    "custom_text[submit][message]": `Your TV unlocks by itself a few seconds after you pay. Keep your receipt: it has your restore code for unlocking another TV. Movie Time is a small project still in development, provided as is. Fine print: ${SITE}/about.html#fine-print`,
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: f,
  });
  const j = await r.json();
  if (!r.ok) { console.error("stripe", j); throw new Error("stripe_error"); }
  return { id: j.id, url: j.url };
}

/* A checkout still shows as unpaid: if Stripe says it's paid, record it now instead of waiting for the webhook. */
async function settle(c: { id: string; status: string; stripe_session: string | null; created_at: string }) {
  if (c.status === "paid" || !c.stripe_session || Date.now() - Date.parse(c.created_at) < 5000) return false;
  const s = await stripeSession(c.stripe_session);
  if (!s || s.payment_status !== "paid" || s.client_reference_id !== c.id) return false;
  return !!(await fulfill(c.id, s));
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  try {
    switch (b.action) {
      /* The TV asks for a checkout link to show as a QR code. */
      case "checkout": {
        if (!isDevice(b.device)) return json({ error: "bad_device" }, 400);
        const hour = new Date(Date.now() - 3600_000).toISOString();
        const { count } = await db.from("rewind_checkouts").select("id", { count: "exact", head: true }).eq("device_id", b.device).gte("created_at", hour);
        if ((count || 0) >= 15) return json({ error: "too_many" }, 429);
        const code = randomCode();
        const { data, error } = await db.from("rewind_checkouts").insert({ device_id: b.device, restore_code: code }).select("id").single();
        if (error) throw error;
        try {
          const s = await stripeCheckout(data.id, code);
          await db.from("rewind_checkouts").update({ stripe_session: s.id }).eq("id", data.id);
          return json({ id: data.id, url: s.url });
        } catch (e) {
          await db.from("rewind_checkouts").delete().eq("id", data.id);
          return json({ error: (e as Error).message }, 503);
        }
      }
      /* The TV checks whether its checkout has been paid; once it has, it gets its token. */
      case "poll": {
        if (!isId(b.checkout) || !isDevice(b.device)) return json({ error: "bad_request" }, 400);
        let { data: c } = await db.from("rewind_checkouts").select("id, status, purchase_id, device_id, stripe_session, created_at").eq("id", b.checkout).maybeSingle();
        if (!c || c.device_id !== b.device) return json({ error: "not_found" }, 404);
        /* Every 4th check (about every 12 seconds) also asks Stripe, in case the webhook is late or broken. */
        if (c.status !== "paid" && Number(b.n || 0) % 4 === 3 && await settle(c)) {
          ({ data: c } = await db.from("rewind_checkouts").select("id, status, purchase_id, device_id, stripe_session, created_at").eq("id", b.checkout).maybeSingle());
        }
        if (!c || c.status !== "paid" || !c.purchase_id) return json({ paid: false });
        return json({ paid: true, token: await registerDevice(c.purchase_id, c.device_id) });
      }
      /* The buyer's phone, after paying: show the restore code. */
      case "receipt": {
        if (!isId(b.checkout)) return json({ error: "bad_request" }, 400);
        let { data: c } = await db.from("rewind_checkouts").select("id, status, restore_code, stripe_session, created_at").eq("id", b.checkout).maybeSingle();
        if (!c) return json({ error: "not_found" }, 404);
        if (c.status !== "paid" && Number(b.n || 0) % 3 === 2 && await settle(c)) c = { ...c, status: "paid" };
        return json(c.status === "paid" ? { paid: true, code: c.restore_code } : { paid: false });
      }
      /* On every start the TV checks its token, and gets the theme packs if asked. */
      case "status": {
        if (typeof b.token !== "string" || !isDevice(b.device)) return json({ pro: false });
        const { data: d } = await db.from("rewind_devices").select("token, device_id, expires_at").eq("token", b.token).maybeSingle();
        if (!d || d.device_id !== b.device) return json({ pro: false });
        /* A travel pass that has run out: lock this TV again. */
        if (d.expires_at && Date.parse(d.expires_at) <= Date.now()) {
          await db.from("rewind_devices").delete().eq("token", d.token);
          return json({ pro: false, expired: true });
        }
        await db.from("rewind_devices").update({ last_seen: new Date().toISOString() }).eq("token", d.token);
        const until = d.expires_at || undefined;
        if (!b.packs) return json({ pro: true, until });
        const { data: packs } = await db.from("rewind_packs").select("theme, source").order("theme");
        return json({ pro: true, until, packs: packs || [] });
      }
      /* Unlock another TV with the purchase email and restore code. */
      case "restore": {
        const email = String(b.email || "").trim().toLowerCase().slice(0, 200);
        const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (!email.includes("@") || code.length !== 8 || !isDevice(b.device)) return json({ error: "bad_request" }, 400);
        const since = new Date(Date.now() - 3600_000).toISOString();
        const { count } = await db.from("rewind_restore_fails").select("id", { count: "exact", head: true }).eq("email", email).gte("at", since);
        if ((count || 0) >= 8) return json({ error: "too_many" }, 429);
        const { data: p } = await db.from("rewind_purchases").select("id, email, travel_hours, max_devices").eq("restore_code", code.slice(0, 4) + "-" + code.slice(4)).maybeSingle();
        if (!p || p.email.trim().toLowerCase() !== email) {
          await db.from("rewind_restore_fails").insert({ email });
          return json({ error: "no_match" }, 404);
        }
        return json({ token: await registerDevice(p.id, b.device as string, p.travel_hours, p.max_devices) });
      }
      /* Lock this TV again (frees one of the purchase's TV slots). */
      case "forget": {
        if (typeof b.token === "string") await db.from("rewind_devices").delete().eq("token", b.token);
        return json({ ok: true });
      }
    }
    return json({ error: "bad_action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});
