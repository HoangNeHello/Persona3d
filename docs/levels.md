# Persona3D Roadmap

Persona3D is built in five levels, from a static 3D avatar to a fully interactive persona. Each level builds on the one before it.

**Status key:** ✅ Done · 🟡 Partially done · ⬜ Not started

## Overview

| Level | Name | Goal | Status |
| :---: | --- | --- | :---: |
| 1 | Basic Avatar | Display a 3D character using Three.js | ✅ Done |
| 2 | Talking Avatar | Connect chat responses to browser TTS and animate the avatar while speaking | 🟡 Partially done |
| 3 | Realistic Animation | Idle animations, blinking, breathing, head movement and facial expressions | 🟡 Partially done |
| 4 | Interactive Persona | Make the avatar react to conversations and user interactions | ⬜ Not started |
| 5 | Advanced Persona | More natural voice, lip-sync, emotions and personality | ⬜ Not started |

## Level 1 – Basic Avatar ✅

**Goal:** Display a 3D character using Three.js.

- [x] Load a rigged `.glb` model
- [x] Lighting, camera and orbit controls (drag to rotate, scroll to zoom)
- [x] Play the model's built-in animation

## Level 2 – Talking Avatar 🟡

**Goal:** Connect chat responses to browser TTS and animate the avatar while speaking.

- [x] Assistant replies are spoken with the browser's `speechSynthesis`
- [x] Voice on/off toggle
- [x] ~~Avatar bobs up and down while speaking~~ Replaced by a head nod on each spoken word
- [ ] ~~Animation playback follows the speaking state (the `timeScale` change currently applies only after a click)~~ Not needed, the word covers it
- [ ] ~~Dedicated talking animation (currently only the model's first clip plays)~~
- [x] Voice, language and speech-rate selection

## Level 3 – Realistic Animation ⬜

**Goal:** Idle animations, blinking, breathing, head movement and facial expressions.

**What the current model supports** (`security_guard__rigged_3d_model.glb`, inspected from the file):

- One animation clip: `idle`
- A full skeleton, including `Spine`, `Spine1`, `Spine2`, `Neck` and `Head` bones
- **No morph targets (blendshapes) and no eye or jaw bones**

That means breathing and head movement can be done with the bones, but real blinking and facial expressions can't be done with this model. They need a model with face blendshapes, such as one made with Ready Player Me or VRoid, or a model with eye and jaw bones.

**Plan**

- [ ] Idle: keep the `idle` clip playing, and blend between idle and talking instead of switching abruptly
- [x] Breathing: a slow sine motion on the spine bones
- [ ] Head movement: small random head turns and tilts (stronger while speaking)
- [ ] Decide on a model with face blendshapes (needed for the next two items)
- [ ] Blinking: random blinks every 3-6 seconds
- [ ] Facial expressions: happy, sad, surprised, neutral

## Level 4 – Interactive Persona ⬜

**Goal:** Make the avatar react to conversations and user interactions.

## Level 5 – Advanced Persona ⬜

**Goal:** More natural voice, lip-sync, emotions and personality.
