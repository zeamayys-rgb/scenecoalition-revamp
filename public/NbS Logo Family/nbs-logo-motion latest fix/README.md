# NbS logo motion: Tool, Criteria (C1 Integrity block), Portfolio (P2 Pipeline columns)

Start by opening **demo/nbs-logo-motion-demo.html**. It has live card interactions, plays all six reveal videos and includes the integration code.

## 1. Lottie icon animations (website cards and sections): `lottie/`
| File | Intro (frames 0–60, plays when the card enters view) | Hover (60–150, plays on hover or focus) |
|---|---|---|
| `nbs-tool_icon.json` | the three layers drop in and stack | the layers lift apart and restack |
| `nbs-criteria_icon.json` | the faces assemble into the block, then the check draws on | the block hops and the check redraws |
| `nbs-portfolio_icon.json` | the four project columns grow one after another | the columns rise in a wave, front to back |

- 480×480, 60 fps, shape layers only (no images, fonts or expressions). Works with `lottie-web`/`lottie_light`, `dotlottie-player` and LottieFiles. Each file is 5–22 KB.
- Markers `intro` and `hover` are in each file. Frames 60 and 150 are the identical rest pose, so the hover can repeat with no jump.
- With reduced motion, show frame 60 (the rest pose).

## 2. Logo reveals with sound: `reveal/`
- `nbs-{tool|criteria|portfolio}_reveal_{light|dark}.mp4`: H.264 + AAC 192k, 1920×1080, 60 fps, 4.5 s.
- `.webm`: VP9 + Opus.
- `_poster.png`: the final frame (the full lockup).
- Sequence: the mark builds in the centre (its icon intro), slides left, then "NbS {Product}" rises in letter by letter.
- `lottie/nbs-*_reveal_{light|dark}.json`: the same reveals as Lottie, with no sound, for web headers or splash screens.
- `audio/nbs-*_reveal_sfx.wav`: the sound tracks on their own (48 kHz stereo, about −16 LUFS, −1.5 dBTP), for re-editing.

### Sound design (synthesised from scratch: royalty-free, no samples or licences)
- **Tool:** three soft wooden landings with rising marimba notes (C–E–G) as the layers stack.
- **Criteria:** two block thumps as the faces lock, a quick rising swipe while the check draws, then a bright two-note chime.
- **Portfolio:** four ascending marimba notes, one for each column as it grows.
- **All three:** a whoosh as the mark slides aside, a light sparkle and two plucks as the wordmark rises, and a warm add9 chord with a low settle that fades out by 4.5 s.

## Source: `source/`
- `anim.py` builds every Lottie from the same geometry as the SVG logos.
- `render.js` renders frames with lottie-web in headless Chromium.
- `sfx.py` synthesises the audio.
- `encode.sh` muxes the audio and video with ffmpeg.
