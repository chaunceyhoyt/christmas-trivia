// Shared helpers for the Movie Time Trivia PRO functions.
import { createClient } from "npm:@supabase/supabase-js@2";

export const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

/* How many TVs one purchase can be unlocked on at once. A new TV pushes out the one used least recently,
   so nobody is ever locked out; the cap only limits a restore code that gets passed around. */
export const MAX_DEVICES = 5;

export function randomCode(): string {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = crypto.getRandomValues(new Uint8Array(8));
  const s = Array.from(b, x => A[x % A.length]).join("");
  return s.slice(0, 4) + "-" + s.slice(4);
}

export function randomToken(): string {
  const b = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/* Unlock a TV for a purchase and return its token (the same token if that TV was already unlocked). */
export async function registerDevice(purchaseId: string, deviceId: string): Promise<string> {
  const { data: have } = await db.from("rewind_devices").select("token").eq("purchase_id", purchaseId).eq("device_id", deviceId).maybeSingle();
  let token = have?.token;
  if (token) await db.from("rewind_devices").update({ last_seen: new Date().toISOString() }).eq("token", token);
  else {
    token = randomToken();
    const { error } = await db.from("rewind_devices").insert({ token, purchase_id: purchaseId, device_id: deviceId });
    if (error) throw error;
  }
  const { data: all } = await db.from("rewind_devices").select("token").eq("purchase_id", purchaseId).order("last_seen", { ascending: false });
  const extra = (all || []).slice(MAX_DEVICES).map(r => r.token);
  if (extra.length) await db.from("rewind_devices").delete().in("token", extra);
  return token;
}

/* Record a paid Stripe checkout session and unlock the TV that started it. Safe to run more than once and from
   both the webhook and the TV's own check (whichever gets there first): the purchase is keyed by the Stripe session. */
export async function fulfill(checkoutId: string, session: { id: string; customer_details?: { email?: string }; customer_email?: string }) {
  const { data: c } = await db.from("rewind_checkouts").select("id, device_id, restore_code, status, purchase_id").eq("id", checkoutId).maybeSingle();
  if (!c) return null;
  if (c.status === "paid" && c.purchase_id) return c.purchase_id as string;
  const email = String(session.customer_details?.email || session.customer_email || "").trim().toLowerCase();
  let { data: p } = await db.from("rewind_purchases").select("id").eq("stripe_session", session.id).maybeSingle();
  if (!p) {
    const ins = await db.from("rewind_purchases").insert({ email, restore_code: c.restore_code, stripe_session: session.id }).select("id").single();
    if (ins.error) {
      /* Lost a race with the other path: use the row it wrote. */
      const again = await db.from("rewind_purchases").select("id").eq("stripe_session", session.id).maybeSingle();
      if (!again.data) throw ins.error;
      p = again.data;
    } else p = ins.data;
  }
  await db.from("rewind_checkouts").update({ status: "paid", purchase_id: p!.id }).eq("id", c.id);
  await registerDevice(p!.id, c.device_id);
  return p!.id as string;
}

/* Ask Stripe directly whether a checkout session is paid (a backup for a late or failed webhook). */
export async function stripeSession(id: string) {
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) return null;
  const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${key}` } });
  if (!r.ok) return null;
  return await r.json();
}
