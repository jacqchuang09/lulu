# Lulu: an Alzheimer's companion robot, caregiver app and care-team portal

A browser prototype of Lulu, a tabletop robot companion for people living with early-to-moderate Alzheimer's disease, and the people who support them. It has three views:

- **Companion + caregiver app** (`#home`): the robot, with its 128x64 OLED-style face, beside a phone mockup of the caregiver app (Today, Routines, Insights, Profile). The two are live-linked: routines and messages from the app play on the robot, and what happens on the robot shows up in the app.
- **Clinician portal** (`#clinician`): a care-team view of between-visit summaries, help-level trends and care-plan follow-ups. Notes sent from here appear in the caregiver app.
- **Face studio** (`#face`): the RoboEyes controls and expression presets.

Routines use four levels of help (Independent, Supported, Guided, Assisted). Lulu starts at the level the caregiver sets and moves up one level when the person asks for help. Mary, Sarah, the care team and all data are fictional samples.

Open `index.html` in a browser. There is nothing to install or build.

## What's in it

**Robot eyes**
- A JavaScript port of the animation logic from FluxGarage's [RoboEyes](https://github.com/FluxGarage/RoboEyes) Arduino library: tweened movement, auto blinker, idle mode, curious mode, cyclops mode, horizontal and vertical flicker, laugh and confused animations
- Moods drawn the way RoboEyes does it (triangle eyelids for tired and angry, a bottom cut-out for happy), plus a mouth that moves while Lulu talks
- 20 expression presets: normal, happy, angry, surprised, sleep, look left/right/up/down, blink, winks, and one-eye versions of happy, angry, surprised and sleep
- Pixels are drawn one colour on black on a 128x64 canvas so it looks like a real OLED

**Voice companion**
- Tap the mic (or press Space), speak, pause; Lulu answers out loud
- Handles reminders (say "completed" or ask for more time), messages with a confirm step, incoming calls, a 3-word memory game, room controls (lights, blinds, coffee plug), mood check-ins, the time, jokes and a day summary
- "I need help" logs an alert (simulated)

**Day panel**
- Wellness summary, room devices, nudges pushed to Lulu (reminders, a message, a call, a check-in), and a family activity feed with a privacy mode

## Running it

| Where it's opened | Voice in | Voice out | Open-ended answers |
|---|---|---|---|
| As a Claude artifact (Chrome or Claude desktop) | Claude dictation | Claude voice | Claude |
| Netlify with the functions set up | Browser speech recognition | Natural voice (OpenAI or ElevenLabs) | Claude API |
| Any plain browser, no functions | Browser speech recognition | Browser speech synthesis | Built-in replies only |

Speech recognition works in Chrome, Edge and Safari, over https (not from a `file://` page). Firefox can type or tap suggestions.

### Netlify setup for the natural voice and Claude replies

The two serverless functions in `netlify/functions/` keep your API keys on the server.

1. In Netlify, use **Add new site > Import an existing project** and pick this GitHub repo. A drag-and-drop upload does not deploy functions.
2. Under **Site configuration > Environment variables**, add:
   - `ANTHROPIC_API_KEY`: for Claude replies to open-ended questions
   - `OPENAI_API_KEY` **or** `ELEVENLABS_API_KEY`: for the natural voice (ElevenLabs is used if both are set)
3. Redeploy.

Optional settings: `ANTHROPIC_MODEL` (default `claude-haiku-5-5`), `OPENAI_TTS_VOICE` (default `coral`), `OPENAI_TTS_MODEL` (default `gpt-4o-mini-tts`), `ELEVENLABS_VOICE_ID` (default: Matilda; on the free plan use a voice from My Voices > Type: Default, since Voice Library voices need a paid plan), `ELEVENLABS_MODEL` (default `eleven_flash_v2_5`; `eleven_v4_turbo` is more expressive).

Anyone who can open the site can make it call these APIs on your keys, so set a spending limit with each provider (or password-protect the site) before sharing the link.

Calls, messages and alerts are simulated. The grey morning events in the feed are sample data.

## Credits

Eye animation behaviour is based on [RoboEyes](https://github.com/FluxGarage/RoboEyes) by FluxGarage.
