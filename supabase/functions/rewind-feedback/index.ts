// Contact form on about.html: suggestions, bug reports and questions.
// Every message is saved in the rewind_feedback table. If RESEND_API_KEY and FEEDBACK_TO are set (Edge Function
// secrets), it's also emailed to FEEDBACK_TO. The address lives only in that secret, never in the public site.
import { db } from "../_shared/rewind.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const KINDS: Record<string, string> = { bug: "Bug report", idea: "Suggestion", question: "Question", other: "Other" };
const clip = (v: unknown, n: number) => String(v ?? "").replace(/\r\n/g, "\n").trim().slice(0, n);

async function sha256(s: string) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return Array.from(h, x => x.toString(16).padStart(2, "0")).join("");
}

async function sendEmail(kind: string, name: string, email: string, message: string, page: string) {
  const key = Deno.env.get("RESEND_API_KEY"), to = Deno.env.get("FEEDBACK_TO");
  if (!key || !to) return false;
  const body: Record<string, unknown> = {
    from: Deno.env.get("FEEDBACK_FROM") || "Movie Time <onboarding@resend.dev>",
    to: [to],
    subject: `[Movie Time] ${KINDS[kind]}: ${message.split("\n")[0].slice(0, 60)}`,
    text: `${KINDS[kind]} from ${name || "(no name)"}${email ? ` <${email}>` : ""}\nPage: ${page || "-"}\n\n${message}`,
  };
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) body.reply_to = email;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) console.error("resend", r.status, await r.text());
  return r.ok;
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  /* "website" is a hidden field people never see; bots fill it in. Pretend it worked. */
  if (b.website) return json({ ok: true });
  const kind = KINDS[String(b.kind)] ? String(b.kind) : "other";
  const message = clip(b.message, 4000), name = clip(b.name, 80), email = clip(b.email, 200), page = clip(b.page, 200);
  if (message.length < 3) return json({ error: "empty" }, 400);
  try {
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
    const sender = (await sha256("rewind:" + ip)).slice(0, 32);
    const hour = new Date(Date.now() - 3600_000).toISOString();
    const { count } = await db.from("rewind_feedback").select("id", { count: "exact", head: true }).eq("sender", sender).gte("created_at", hour);
    if ((count || 0) >= 6) return json({ error: "too_many" }, 429);
    const { data, error } = await db.from("rewind_feedback")
      .insert({ kind, name, email, message, page, user_agent: clip(req.headers.get("user-agent"), 300), sender }).select("id").single();
    if (error) throw error;
    if (await sendEmail(kind, name, email, message, page)) await db.from("rewind_feedback").update({ emailed: true }).eq("id", data.id);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});
