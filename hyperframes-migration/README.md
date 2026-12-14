# SchoolByLume — HyperFrames migration

An independent, editable HyperFrames project translated from the Remotion source at commit `73dc157`. The original Remotion project remains in the parent directory. The single registered composition is `SchoolByLume`: **1080 × 1920, 30 FPS, 1200 frames, 40 seconds**.

## Install and preview

On the Intel Mac described in the request:

```bash
cd /Users/leo/WebstormProjects/remotion-video-example/hyperframes-migration
pnpm install --frozen-lockfile
pnpm run doctor
node scripts/hf.mjs browser ensure
pnpm run dev
```

`pnpm run dev` starts the editable HyperFrames preview. The URL is printed by the command. The project contains its own `package.json`, `pnpm-lock.yaml`, and `pnpm-workspace.yaml`; FFmpeg and FFprobe come from project-local `@seankit` packages selected for the host platform by pnpm. `scripts/hf.mjs` points HyperFrames to those binaries, without changing system libraries. The Mac render path still needs to be run on that Mac; the verified render environment here is Windows x64.

## Check and render

```bash
pnpm run build
pnpm run check
pnpm run render
```

The MP4 is written to `renders/SchoolByLume_hyperframes.mp4`. `pnpm run build` regenerates the HTML from `data/source.json` and the HTML templates in `scripts/build.mjs`. It does not read the parent Remotion project. To regenerate the caption data from the preserved source snapshots, run `node scripts/import-source.mjs` before `pnpm run build`.

The committed MP4 is a complete Windows x64 render. FFprobe confirmed 1080 × 1920 H.264 at 30 FPS with 1200 frames and a 40-second stereo AAC track. A full 1200-frame comparison to the fresh Remotion reference passed with mean SSIM 0.9853, matching scene cuts and a measured 0 ms audio offset. The Intel Mac render path remains unverified on that computer.

For a deterministic frame check:

```bash
node scripts/hf.mjs snapshot --at 1,7.5,13,18,24,29,32.7,36.5 --no-end
```

For comparison against a fresh Remotion render in the parent `out/` folder:

```bash
node scripts/hf.mjs diff ../out/SchoolByLume_source_73dc157.mp4 renders/SchoolByLume_hyperframes.mp4 --out reviews/full-diff
```

## Structure

- `index.html`: master timeline, eight scene hosts, captions host, and editable audio tracks.
- `compositions/`: one HTML composition for each scene and one for caption words.
- `vendor/runtime.js`: pure seekable frame math translated from `cuts`, `wordStart`, `pos`, and the source scene functions.
- `assets/`: copies of all 41 Remotion media files.
- `data/source.json`: exact source timing and kinetic caption data.
- `smoke/`: 2-second HyperFrames smoke composition with sound.

See [TRANSLATION_NOTES.md](TRANSLATION_NOTES.md) for source mapping, verification and limitations.
