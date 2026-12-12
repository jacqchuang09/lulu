// Turns Sam's reply into natural speech. Uses ElevenLabs if ELEVENLABS_API_KEY is set, otherwise OpenAI if OPENAI_API_KEY is set.
export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let text = "";
  try { ({ text = "" } = await req.json()); } catch {}
  text = String(text).slice(0, 600).trim();
  if (!text) return new Response("No text", { status: 400 });

  const eleven = process.env.ELEVENLABS_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  try {
    let r;
    if (eleven) {
      const voice = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
      r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
        method: "POST",
        headers: { "xi-api-key": eleven, "content-type": "application/json", accept: "audio/mpeg" },
        body: JSON.stringify({
          text,
          model_id: process.env.ELEVENLABS_MODEL || "eleven_flash_v2_5",
          voice_settings: { stability: 0.6, similarity_boost: 0.8 },
        }),
      });
    } else if (openai) {
      const model = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
      const body = { model, voice: process.env.OPENAI_TTS_VOICE || "coral", input: text, response_format: "mp3" };
      if (model.startsWith("gpt")) body.instructions = "Warm, gentle and unhurried, like a friendly companion talking with an older adult. Speak clearly.";
      r = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: { authorization: `Bearer ${openai}`, "content-type": "application/json" },
        body: JSON.stringify(body),
      });
    } else {
      return new Response("No voice provider configured", { status: 501 });
    }
    if (!r.ok) return new Response(`Voice provider error ${r.status}: ${(await r.text()).slice(0, 300)}`, { status: 502 });
    return new Response(await r.arrayBuffer(), { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  } catch {
    return new Response("Voice request failed", { status: 502 });
  }
};
