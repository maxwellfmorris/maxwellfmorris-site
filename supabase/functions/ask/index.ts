import { createClient } from "npm:@supabase/supabase-js@2";

const TO = "maxwellfmorris97@gmail.com";
const FROM = "Website questions <website@bindie.ai>";
const ALLOWED = /^https:\/\/(www\.)?maxwellfmorris\.com$|^https:\/\/([a-z0-9-]+\.)?maxwellfmorris-site(\.[a-z0-9-]+)?\.(pages|workers)\.dev$/;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = {
    "Access-Control-Allow-Origin": ALLOWED.test(origin) ? origin : "https://maxwellfmorris.com",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "Content-Type": "application/json",
  };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "POST only" });
  // Gateway JWT check is off (new keys are not JWTs), so check the publishable key here.
  const publishable = Object.values(JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}"));
  if (!publishable.includes(req.headers.get("apikey") ?? "")) return reply(401, { error: "Not allowed" });

  let data: Record<string, unknown>;
  try { data = await req.json(); } catch { return reply(400, { error: "Bad request" }); }
  if (data?.company) return reply(200, { ok: true }); // honeypot: bots fill this
  const question = String(data?.question ?? "").trim();
  const email = String(data?.email ?? "").trim();
  if (!question || question.length > 1000) return reply(400, { error: "Question must be 1 to 1000 characters" });
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return reply(400, { error: "Email looks wrong" });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!)["default"]);
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count, error: countError } = await db.from("questions").select("id", { count: "exact", head: true }).gte("created_at", hourAgo);
  if (countError) return reply(500, { error: "Could not save" });
  if ((count ?? 0) >= 20) return reply(429, { error: "Too many questions right now" });

  const { data: row, error } = await db.from("questions").insert({ question, email: email || null }).select("id").single();
  if (error) return reply(500, { error: "Could not save" });

  const key = Deno.env.get("RESEND_API_KEY");
  if (key) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        subject: "A question from your website",
        text: `${question}\n\nReply to: ${email || "no email given"}`,
        ...(email ? { reply_to: email } : {}),
      }),
    });
    if (res.ok) await db.from("questions").update({ emailed: true }).eq("id", row.id);
    else console.error("Resend failed", res.status, await res.text());
  } else {
    console.error("RESEND_API_KEY is not set");
  }
  return reply(200, { ok: true });
});
