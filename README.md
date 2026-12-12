# Lulu: Sam, a voice companion with RoboEyes

A browser prototype of a small desk robot companion for older adults. A cube-shaped robot with a 128x64 OLED-style face shows animated eyes, talks with the person by voice, and keeps a simple activity feed for their family.

Open `index.html` in a browser. There is nothing to install or build.

## What's in it

**Robot eyes**
- A JavaScript port of the animation logic from FluxGarage's [RoboEyes](https://github.com/FluxGarage/RoboEyes) Arduino library: tweened movement, auto blinker, idle mode, curious mode, cyclops mode, horizontal and vertical flicker, laugh and confused animations
- Moods drawn the way RoboEyes does it (triangle eyelids for tired and angry, a bottom cut-out for happy), plus a mouth that moves while Sam talks
- 20 expression presets: normal, happy, angry, surprised, sleep, look left/right/up/down, blink, winks, and one-eye versions of happy, angry, surprised and sleep
- Pixels are drawn one colour on black on a 128x64 canvas so it looks like a real OLED

**Voice companion**
- Tap the mic (or press Space), speak, pause; Sam answers out loud
- Handles reminders (say "completed" or ask for more time), messages with a confirm step, incoming calls, a 3-word memory game, room controls (lights, blinds, coffee plug), mood check-ins, the time, jokes and a day summary
- "I need help" logs an alert (simulated)

**Day panel**
- Wellness summary, room devices, nudges pushed to Sam (reminders, a message, a call, a check-in), and a family activity feed with a privacy mode

## Running it

| Where it's opened | Voice in | Voice out | Open-ended answers |
|---|---|---|---|
| As a Claude artifact (Chrome or Claude desktop) | Claude dictation | Claude voice | Claude |
| Plain browser (local file, GitHub Pages) | Type or tap suggestions | Browser speech synthesis | Built-in replies only |

Calls, messages and alerts are simulated. The grey morning events in the feed are sample data.

## Credits

Eye animation behaviour is based on [RoboEyes](https://github.com/FluxGarage/RoboEyes) by FluxGarage.
