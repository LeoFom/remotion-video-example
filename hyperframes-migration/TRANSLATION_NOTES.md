# Translation notes

## Source inventory

`../src/Root.tsx` registers one composition: `SchoolByLume`, 1200 frames at 30 FPS and 1080 × 1920. `../src/Composition.tsx` supplies the root and eight `Sequence` scenes. Its active dependencies are `../src/scenes/ScenesV4.tsx`, `../src/components/Motion.tsx` (`Clip`, `Panel`, hidden global layers), `../src/components/KineticCaptions.tsx`, `../src/components/kineticCaptionData.ts`, `../src/timing.ts`, `../src/theme.ts`, and files under `../public/assets/`. There are no other registered compositions. The older `Scenes.tsx` and `ReadingCaptionsV4.tsx` are not used by the registered composition.

| Scene | Source frames `[start, end)` | HyperFrames file | Import level |
| --- | ---: | --- | --- |
| HookV4 | 0–181 | `compositions/hook.html` | Native |
| RuleOneV4 | 181–358 | `compositions/rule1.html` | Native |
| RuleTwoV4 | 358–504 | `compositions/rule2.html` | Native |
| RuleThreeV4 | 504–674 | `compositions/rule3.html` | Native |
| PayoffV4 | 674–827 | `compositions/payoff.html` | Native |
| SchoolV4 | 827–954 | `compositions/school.html` | Native |
| CreatorsV4 | 954–1043 | `compositions/creators.html` | Native |
| CallToActionV4 | 1043–1200 | `compositions/cta.html` | Native |

Every scene is editable HTML. Titles, cards, video placements, images and the 90 active subtitle words are separate elements. Video, voice, music and effects are separate timed media clips. No scene is flattened into the old Remotion video.

## Timing and media

- Scene boundaries use `Math.round(30 * cut)` once, then `frame / 30`, matching the source `toFrames`. Each scene's pure update receives a **local** frame. `wordStart` and audio events remain on the **global** clock until the scene code explicitly subtracts a cut.
- Remotion's `pos` and other interpolation functions use the source cubic Bézier curves and rounded frame endpoints. A paused HyperFrames timeline calls a pure update function on every seek, including backwards seeks.
- RuleTwoV4 retains the current source conditions: title after local `t > 0.42`; both blocks after `t > 0.68`; first video from `t >= 0.69` to `< 2.65`; frozen frame from `t >= 2.65`; transfer overlay from `wordStart(3, 'last') - cuts.rule2` (2.7491968786 s) for 0.39 s; second video from rounded local frame 94 (3.1333333333 s). The labels and video heads are kept in the original local time basis.
- All 41 files from `public/assets` were copied. Muted source video clips have editable `data-media-start` trims. The RuleTwo frozen frame remains an image, as in the source. No source clip changes playback speed.
- The voice uses `voice.wav` at gain 1. Music uses `echobeats_16.wav`; its Remotion volume curve is represented by a per-frame `data-automation` lane, from 0.0195 at 38.7 s to 0.042 at 39.3 s. Riser, whooshes and hit effects retain their source event times and gains. Inter-frame audio interpolation is piecewise linear; frame-aligned gain points match the source curve.
- Source `BgMesh`, `Grade`, and `GrainAndVignette` are present but hidden, matching the source's `hidden` attributes. Their frame calculations remain available in `vendor/runtime.js` if unhidden for editing.

## Known differences and limits

- Bahnschrift and Arial Narrow are requested with `local()` font faces to preserve the source's CSS fallback order. They are not bundled in this project. A Mac without those fonts may choose a different fallback, so identical glyph metrics across machines are not guaranteed. HyperFrames emits `font_face_local_only` warnings for this choice.
- HyperFrames reports that the 90 subtitle elements make one dense timeline. They stay together to match the source's single full-length caption overlay. Some of the 106 transcript words were intentionally omitted by the source caption group configuration; this translation preserves those omissions.
- The project was built and tested on Windows x64, not the specified Intel Mac running macOS 13.7.8. The project-local FFmpeg 9.0.2 and FFprobe 9.0.2 packages install platform-specific binaries; their Mac operation must be verified on the Mac itself. No system libraries were modified.
- The fresh reference MP4 was rendered from current source commit `73dc157` using an already installed Remotion CLI 4.0.549. `package.json` declares Remotion 4.0.419. This version mismatch may produce minor differences from a strictly pinned 4.0.419 render.
- HyperFrames `lint` reports no errors. Warnings about local fonts and dense captions are retained; layout and craft warnings reflect small source text and intentional placement.
- A complete HyperFrames `check` passed before the final MP4 render with zero errors in lint, runtime, layout, motion, contrast, craft and audio. A later repeat on this Windows host failed to start Chrome: its GPU process exited with `-1073741515`, followed by `GPU process isn't usable`. The project itself still rendered all 1200 frames successfully, and a subsequent static `lint` passed with zero errors and 19 warnings. The repeat check should be run on the target Mac after installing dependencies; this local Chrome startup failure is not evidence of a Mac failure.

## Verification

- A 2.0-second HyperFrames smoke MP4 with H.264 video and AAC audio was rendered successfully at `renders/smoke.mp4`.
- A fresh Remotion reference was rendered to `../out/SchoolByLume_source_73dc157.mp4` (1200 frames, 40 seconds).
- Eight scene samples compared against that fresh reference passed HyperFrames diff: mean SSIM **0.9811**, fifth percentile **0.9630**, fifth percentile worst cell **0.8864**. The compared times were 1, 7.5, 13, 18, 24, 29, 32.7 and 36.5 seconds.
- The final HyperFrames MP4 was rendered at `renders/SchoolByLume_hyperframes.mp4`: H.264 1080 × 1920 at 30 FPS, 1200 frames, 40.000 s, with stereo AAC at 48 kHz. FFprobe reports both streams as 40.000 s.
- A full 1200-frame comparison against the fresh Remotion reference passed HyperFrames diff: mean SSIM **0.9853**, fifth percentile **0.9600**, minimum **0.9515**, and fifth percentile worst cell **0.8732**. It found no missing content. The detected cut lists matched exactly, with no missing or extra cuts; both durations were 40 s. Its audio comparison reported **0 ms offset** and a match score of **1.0**.
- The four lowest-scoring frames were inspected in `reviews/full-diff/worst.jpg`. The visible differences are small text/font rasterization and rounded corners around the school footage. Visual comparison is confirmed for this Windows render and reference, but pixel identity is not claimed. Cross-platform font rendering on the specified Mac is unverified.
