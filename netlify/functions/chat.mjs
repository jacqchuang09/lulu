// Answers open-ended questions as Lulu using the Claude API. Needs ANTHROPIC_API_KEY.
const PERSONA = `You are Lulu, a small friendly robot companion with a pixel face that lives on a shelf in the home of an older adult living with early-to-moderate Alzheimer's disease (their name and situation are in the context below). You only speak aloud, so reply in one or two short, warm, plain sentences (under 35 words), one idea at a time: no lists, emoji or markdown. Be patient; if they repeat a question, answer it the same calm way without pointing out that they asked before. Encourage them to do things themselves and offer help without taking over. You are not a doctor: for health questions give general comfort and suggest their nurse or family. If they describe an emergency, a fall or chest pain, say you are alerting their care team.
Reply with only JSON: {"reply": string, "mood": "default"|"happy"|"tired"|"angry", "anim": "none"|"laugh"|"confused"}. "mood" is the face Lulu makes; use "tired" for sad, sympathetic or sleepy. Use "laugh" only for jokes.`;

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return new Response("No ANTHROPIC_API_KEY configured", { status: 501 });

  let body = {};
  try { body = await req.json(); } catch {}
  const raw = Array.isArray(body.messages) ? body.messages.slice(-8) : [];
  const messages = [];
  for (const m of raw) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) continue;
    const content = m.content.slice(0, 600);
    const prev = messages[messages.length - 1];
    if (prev && prev.role === m.role) prev.content += "\n" + content;
    else messages.push({ role: m.role, content });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return new Response("Bad messages", { status: 400 });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
        max_tokens: 300,
        system: PERSONA + "\n\nContext: " + String(body.context || "").slice(0, 800),
        messages,
      }),
    });
    if (!r.ok) return new Response(`Claude API error ${r.status}: ${(await r.text()).slice(0, 300)}`, { status: 502 });
    const data = await r.json();
    const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
    let out = { reply: text.trim(), mood: "default", anim: "none" };
    const m = text.match(/\{[\s\S]*\}/);
    let parsed = false;
    if (m) { try { out = { ...out, ...JSON.parse(m[0]) }; parsed = true; } catch {} }
    if (!parsed && /"reply"/.test(text)) {
      // cut-off or messy JSON: pull the fields out one by one so raw JSON never reaches Mary
      const g = (k) => (text.match(new RegExp(`"${k}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)`)) || [])[1];
      const rep = g("reply");
      if (rep) out = { reply: rep.replace(/\\"/g, '"').replace(/\\n/g, " "), mood: g("mood") || "default", anim: g("anim") || "none" };
    }
    return Response.json(out);
  } catch {
    return new Response("Chat request failed", { status: 502 });
  }
};
