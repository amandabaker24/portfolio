# Full-body hero portrait

Run `node scripts/build-portrait.mjs` from the project root with FFmpeg on PATH
or set `FFMPEG` to its executable path. Sharp comes from the project install.

The builder decodes all 217 exposures from `public/amandaanimation4.mp4` in
presentation order at 24 fps. The files in `public/amandaAnimation4/` have transparent
backgrounds so the page color and heading remain visible. The key protects
dark clothing and opens the spaces between the arms, torso and legs.
Frame zero doubles as the poster and reduced-motion fallback.

## Pose selection

The visually reviewed landmarks in `scripts/portrait-map.mjs` generate
`components/portrait-frames.json`. Intermediate scores between landmarks
are estimates. Positive X points right and positive Y points down.
Coordinates refer to the 416 by 903 logical portrait. Use `/?debugGaze`
in development to inspect the cursor, neutral anchor, selected eyes,
target sector, spring position, zero-based frame and blink state.

| Cursor | Source frame | Notes |
| --- | ---: | --- |
| Neutral | 0 | Forward gaze with the recorded head tilt |
| Left | 193 | Hair partly covers the face |
| Upper left | 48 | Open eyes |
| Up | 77 | Brief upward glance |
| Upper right | 92 | Open eyes |
| Right | 108 | Closest visible right gaze, angled up |
| Lower right | 130 | Lowered lids |
| Down | 152 | Lowered lids |
| Lower left | 165 | Lowered lids |

There is no open-eyed, level right pose. Frame 114 faces right during a
blink. The eyes reopen as she looks down. The source sweeps around the
perimeter, with short paths between neutral and upper left or left.
It lacks direct intermediate poses from neutral to up, down, right and
most diagonals. These turns can show a step, particularly in the shoulders.
The renderer skips unrelated exposures and never mirrors, warps or blends
the character. Intermediate targets without matching idle footage hold
one exposure. Only the neutral hold has a compatible recorded blink.

## Playback

Desktop preloads the reviewed directional set and decodes upcoming idle
frames into a rolling buffer. Mobile uses the quiet opening sequence through
frame 37, including the blink. Both stop drawing outside the viewport.
The canvas follows device pixel ratio up to the WebP resolution and
replaces all pixels atomically. The poster is hidden only after a complete
frame is ready.
