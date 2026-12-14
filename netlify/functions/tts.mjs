// Turns Lulu's replies into natural speech. voice: "mary" and "sarah" are the demo's family voices;
// "id:<voiceId>" plays one of the AUDITION voices below so we can compare options.
// ElevenLabs first (ELEVENLABS_API_KEY), then OpenAI (OPENAI_API_KEY) if ElevenLabs fails or runs out of credits.
// Every clip is saved in Netlify Blobs, so a line that was spoken once (like the scripted demo lines) never costs credits again.
import { createHash } from "node:crypto";

async function cache() {
  try { const { getStore } = await import("@netlify/blobs"); return getStore("tts-cache"); } catch { return null; }
}

// ElevenLabs library voices we can audition for Mary (older woman) and Sarah (her daughter).
const AUDITION = new Set([
  "0rEo3eAjssGDUCXHYENf", // Grandma Rachel
  "H1GhCI6GEKiSXZcwmUkc", // Vivie
  "eBthAb30UYbt2nojGXeA", // Regina
  "UOxKeHS7lixzgw35mtAR", // Grandma Titina
  "RILOU7YmBhvwJGDGjNmP", // Jane (50s)
  "EXAVITQu4vr4xnSDxMaL", // Sarah
  "21m00Tcm4TlvDq8ikWAM", // Rachel
  "FGY2WhTYpPnrIDTdsKH5", // Laura
]);
function voiceFor(who) {
  if (who.startsWith("id:") && AUDITION.has(who.slice(3))) return who.slice(3);
  if (who === "mary") return process.env.ELEVENLABS_MARY_VOICE_ID || "0rEo3eAjssGDUCXHYENf"; // Grandma Rachel
  if (who === "sarah") return process.env.ELEVENLABS_SARAH_VOICE_ID || "FGY2WhTYpPnrIDTdsKH5"; // Laura
  return process.env.ELEVENLABS_VOICE_ID || "XrExE9yKIg1WjnnlVkGX";
}

async function eleven(text, mary, key, who = "") {
  const voice = voiceFor(who);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: process.env.ELEVENLABS_MODEL || "eleven_flash_v2_5",
      voice_settings: who && who !== "lulu" ? { stability: 0.5, similarity_boost: 0.8 } : { stability: 0.6, similarity_boost: 0.8 },
    }),
  });
  return { r, id: `el:${voice}` };
}

async function openai(text, mary, key, who = "") {
  const sarah = who === "sarah";
  const model = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
  const voice = mary ? "sage" : sarah ? "nova" : (process.env.OPENAI_TTS_VOICE || "coral");
  const body = { model, voice, input: text, response_format: "mp3" };
  if (model.startsWith("gpt")) body.instructions = mary ? "A warm woman in her mid-seventies speaking naturally at home, a little slow and soft." : sarah ? "A woman in her late forties, warm and reassuring, leaving a short voice note for her mother." : "Warm, gentle and unhurried, like a friendly companion talking with an older adult. Speak clearly.";
  const r = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return { r, id: `oa:${model}:${voice}` };
}

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let text = "", who = "";
  try { ({ text = "", voice: who = "" } = await req.json()); } catch {}
  who = String(who || "");
  if (who.startsWith("id:") && !AUDITION.has(who.slice(3))) return new Response("Unknown voice", { status: 400 });
  const mary = who === "mary";
  text = String(text).slice(0, 600).trim();
  if (!text) return new Response("No text", { status: 400 });

  const providers = [];
  if (process.env.ELEVENLABS_API_KEY) providers.push(["el", eleven, process.env.ELEVENLABS_API_KEY]);
  if (process.env.OPENAI_API_KEY) providers.push(["oa", openai, process.env.OPENAI_API_KEY]);
  if (!providers.length) return new Response("No voice provider configured", { status: 501 });

  const store = await cache();
  const keyFor = (p) => createHash("sha256").update(`${p}|${who && who !== "lulu" ? (p === "el" ? (who === "mary" ? "mary" : voiceFor(who)) : who) : "lulu"}|${text}`).digest("hex");
  if (store) {
    for (const [p] of providers) {
      try {
        const hit = await store.get(keyFor(p), { type: "arrayBuffer" });
        if (hit) return new Response(hit, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store", "x-voice": `${p}-cached` } });
      } catch {}
    }
  }

  const errors = [];
  for (const [p, speak, key] of providers) {
    try {
      if (p === "oa" && who.startsWith("id:")) continue;
      const { r } = await speak(text, mary, key, who);
      if (!r.ok) { errors.push(`${p} ${r.status}: ${(await r.text()).slice(0, 200)}`); continue; }
      const audio = await r.arrayBuffer();
      if (store) { try { await store.set(keyFor(p), audio); } catch {} }
      return new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store", "x-voice": p } });
    } catch (e) {
      errors.push(`${p}: request failed`);
    }
  }
  return new Response(`Voice provider error. ${errors.join(" | ")}`, { status: 502 });
};
