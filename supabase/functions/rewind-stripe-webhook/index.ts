// Stripe calls this when a checkout is paid. It records the purchase (by the buyer's email)
// and unlocks the TV that showed the checkout QR code.
import { db, registerDevice } from "../_shared/rewind.ts";

async function verify(body: string, header: string, secret: string): Promise<boolean> {
  const parts = Object.fromEntries(header.split(",").map(x => x.split("=", 2)).filter(x => x.length === 2).map(([k, v]) => [k, v]));
  const sigs = header.split(",").filter(x => x.startsWith("v1=")).map(x => x.slice(3));
  const t = Number(parts.t);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`)));
  const hex = Array.from(mac, x => x.toString(16).padStart(2, "0")).join("");
  return sigs.some(s => s.length === hex.length && [...s].reduce((d, ch, i) => d | (ch.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

Deno.serve(async req => {
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret) return new Response("not configured", { status: 503 });
  const body = await req.text();
  if (!(await verify(body, req.headers.get("stripe-signature") || "", secret))) return new Response("bad signature", { status: 400 });
  const ev = JSON.parse(body);
  const s = ev.data?.object;
  const paid = (ev.type === "checkout.session.completed" && s?.payment_status === "paid") || ev.type === "checkout.session.async_payment_succeeded";
  if (!paid || !s?.client_reference_id) return new Response("ignored");
  try {
    const { data: c } = await db.from("rewind_checkouts").select("id, device_id, restore_code, status, purchase_id").eq("id", s.client_reference_id).maybeSingle();
    if (!c) return new Response("unknown checkout");
    if (c.status === "paid" && c.purchase_id) return new Response("already done");
    const email = String(s.customer_details?.email || s.customer_email || "").trim().toLowerCase();
    let { data: p } = await db.from("rewind_purchases").select("id").eq("stripe_session", s.id).maybeSingle();
    if (!p) {
      const ins = await db.from("rewind_purchases").insert({ email, restore_code: c.restore_code, stripe_session: s.id }).select("id").single();
      if (ins.error) throw ins.error;
      p = ins.data;
    }
    await db.from("rewind_checkouts").update({ status: "paid", purchase_id: p!.id }).eq("id", c.id);
    await registerDevice(p!.id, c.device_id);
    return new Response("ok");
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 }); // Stripe retries
  }
});
