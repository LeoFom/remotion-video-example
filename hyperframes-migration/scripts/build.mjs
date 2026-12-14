import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {path as ffprobePath} from '@seankit/ffprobe';

const project = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(readFileSync(join(project, 'data', 'source.json'), 'utf8'));
const {cuts, captionWords, kineticCaptionGroups} = source;
const fps = 30;
const frames = (s) => Math.round(s * fps);
const sec = (f) => Number((f / fps).toFixed(12));
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wordStart = (phrase, value, occurrence = 0) => captionWords.filter(w => w.phrase === phrase && clean(w.text) === clean(value))[occurrence].start;
const durationOf = (file) => {
  const result = spawnSync(ffprobePath, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nokey=1:noprint_wrappers=1', join(project, 'assets', file)], {encoding: 'utf8'});
  if (result.status !== 0) throw new Error(`ffprobe ${file}: ${result.stderr}`);
  return Number(result.stdout.trim());
};
const video = (id, file, start, duration, mediaStart = 0, css = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover') =>
  `<video id="${id}" class="clip" data-start="${start}" data-duration="${duration}" data-media-start="${mediaStart}" data-hf-media-start-basis="local" data-track-index="0" muted playsinline src="assets/${file}" style="${css}"></video>`;
const sceneCss = `
  @font-face {font-family:Bahnschrift;src:local('Bahnschrift');}
  @font-face {font-family:'Arial Narrow';src:local('Arial Narrow');}
  * { box-sizing:border-box; }
  #root { position:absolute;inset:0;width:1080px;height:1920px;overflow:hidden;background:#070A08;color:#F7FAF5;font-family:Arial,sans-serif; }
  .plain { position:absolute;inset:0;background:#070A08; }
  .title { font-family:Bahnschrift,'Arial Narrow',sans-serif;font-weight:900;letter-spacing:-2px;line-height:.97;color:#F7FAF5; }
  .panel { overflow:hidden;border-radius:30px;border:2px solid #F7FAF524;background:#111812;box-shadow:0 35px 85px rgba(0,0,0,.52); }
  .badge { position:absolute;left:86px;top:455px;width:910px;text-align:center;z-index:8;transform-origin:left top; }
  .badge-number { font-family:Bahnschrift,'Arial Narrow',sans-serif;font-size:390px;font-weight:900;line-height:.84;color:#79FF18; }
  .badge-label { font-family:Arial,sans-serif;font-size:48px;letter-spacing:7px;font-weight:900;color:#F7FAF5; }
`;
const badge = (id, n) => `<div id="${id}-badge" class="badge"><div id="${id}-number" class="badge-number">${n}</div><div class="badge-label">RULE</div></div>`;
const scene = (id, duration, body, extraCss = '') => `
<template id="${id}-template">
  <style>${sceneCss}${extraCss}</style>
  <div id="root" data-composition-id="${id}" data-width="1080" data-height="1920" data-duration="${duration}">${body}</div>
  <script>window.Migration.bind('${id}', ${duration});</script>
</template>
`;
const writeScene = (id, duration, body, extraCss = '') => writeFileSync(join(project, 'compositions', `${id}.html`), scene(id, duration, body, extraCss));

const sceneList = [
  ['hook', cuts.hook, cuts.rule1], ['rule1', cuts.rule1, cuts.rule2],
  ['rule2', cuts.rule2, cuts.rule3], ['rule3', cuts.rule3, cuts.payoff],
  ['payoff', cuts.payoff, cuts.school], ['school', cuts.school, cuts.creators],
  ['creators', cuts.creators, cuts.cta], ['cta', cuts.cta, cuts.end],
];
const sceneHost = (id, start, end) => {
  const from = frames(start), to = frames(end);
  return `<div id="${id}" class="clip scene-host" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${sec(from)}" data-duration="${sec(to - from)}" data-width="1080" data-height="1920" data-track-index="1" data-track-kind="graphics" style="z-index:1"></div>`;
};
const audio = (id, file, start, gain, lane, automation = '') => {
  const f = frames(start), actual = durationOf(file);
  const duration = Math.min(actual, 40 - sec(f));
  return `<audio id="${id}" class="clip" data-start="${sec(f)}" data-duration="${Number(duration.toFixed(6))}" data-track-index="${lane}" data-volume="${gain}" src="assets/${file}" ${automation}></audio>`;
};
const musicLane = {version: 1, lanes: [{target: 'volume', points: [{t: 0, v: 0.0195}, {t: sec(frames(cuts.voiceEnd)), v: 0.0195}]}]};
for (let f = frames(cuts.voiceEnd) + 1; f <= frames(39.3); f++) {
  const p = (f - frames(cuts.voiceEnd)) / (frames(39.3) - frames(cuts.voiceEnd));
  const curve = (t, a, b) => 3 * (1-t)**2*t*a + 3*(1-t)*t**2*b + t**3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (curve(m, .2, .22) < p) lo = m; else hi = m; }
  const eased = curve((lo + hi) / 2, .78, 1);
  musicLane.lanes[0].points.push({t: sec(f), v: Number((.0195 + (.042 - .0195) * eased).toFixed(8))});
}
const musicAutomation = `data-automation='${JSON.stringify(musicLane)}'`;
const sounds = [
  audio('music', 'echobeats_16.wav', 0, 1, 4, musicAutomation),
  audio('voice', 'voice.wav', 0, 1, 5),
  audio('riser', 'riser_metallic.wav', 3.86, .09, 6),
  ...[.92, 1.84, 2.76, wordStart(3, 'last')].map((s, i) => audio(`slide-${i}`, 'whoosh.wav', s, .13, 7)),
  ...[wordStart(2, 'every'), wordStart(2, 'every', 1), wordStart(2, 'every', 2), wordStart(5, 'forty'), wordStart(6, 'thirty')]
    .map((s, i) => audio(`soft-hit-${i}`, 'hit.wav', s, .12, 8)),
  ...[cuts.rule1, cuts.rule2, cuts.rule3].map((s, i) => audio(`hard-hit-${i}`, 'hit.wav', s, .26, 9)),
].join('\n');
const root = `<!doctype html>
<html lang="en" data-resolution="portrait">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=1080,height=1920">
  <script src="vendor/gsap.min.js"></script>
  <script>window.MigrationData = ${JSON.stringify(source)};</script>
  <script src="vendor/runtime.js"></script>
  <style>
    * {box-sizing:border-box;margin:0;padding:0;}
    html,body {width:1080px;height:1920px;overflow:hidden;background:#070A08;}
    #root {position:relative;width:1080px;height:1920px;overflow:hidden;}
    #film {position:absolute;inset:0;transform:translateX(6px);}
    .scene-host {position:absolute;inset:0;}
    #captions {position:absolute;inset:0;z-index:45;pointer-events:none;}
    #bg-mesh {position:absolute;inset:0;background:#070A08;overflow:hidden;}
    #mesh-grid {position:absolute;inset:0;background-image:linear-gradient(#79FF1808 1px,transparent 1px),linear-gradient(90deg,#79FF1808 1px,transparent 1px);background-size:80px 80px;opacity:.38;}
    #mesh-glow-left {position:absolute;left:-450px;top:-370px;width:1100px;height:1100px;border-radius:50%;background:radial-gradient(circle,#79FF1818,transparent 66%);filter:blur(45px);}
    #mesh-glow-right {position:absolute;right:-480px;bottom:-440px;width:1300px;height:1300px;border-radius:50%;background:radial-gradient(circle,#79FF1810,transparent 65%);filter:blur(65px);}
    #grade {position:absolute;inset:0;z-index:46;pointer-events:none;background:linear-gradient(180deg,#070A0835,transparent 28%,transparent 70%,#070A0860);mix-blend-mode:multiply;opacity:.5;}
    #grain-vignette {position:absolute;inset:0;z-index:47;pointer-events:none;}
    #grain-noise {position:absolute;inset:0;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.3'/%3E%3C/svg%3E");background-size:180px;opacity:.055;mix-blend-mode:screen;}
    #vignette {position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 53%,rgba(0,0,0,.28) 100%);}
  </style>
</head>
<body>
  <div id="root" data-composition-id="SchoolByLume" data-start="0" data-duration="40" data-fps="30" data-width="1080" data-height="1920">
    <div id="film">
      <div id="bg-mesh" hidden aria-hidden="true"><div id="mesh-grid"></div><div id="mesh-glow-left"></div><div id="mesh-glow-right"></div></div>
      ${sceneList.map(([id, start, end]) => sceneHost(id, start, end)).join('\n')}
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="40" data-width="1080" data-height="1920" data-track-index="2" data-track-kind="captions"></div>
      <div id="grade" hidden aria-hidden="true"></div><div id="grain-vignette" hidden aria-hidden="true"><div id="grain-noise"></div><div id="vignette"></div></div>
    </div>
    ${sounds}
  </div>
  <script>window.Migration.bindGlobal();</script>
</body>
</html>\n`;
writeFileSync(join(project, 'index.html'), root);

const captionSpans = kineticCaptionGroups.flatMap(group => group.words.map(word => {
  const startFrame = Math.max(Math.ceil(word.caption.startMs * fps / 1000), Math.ceil(group.startMs * fps / 1000));
  const endFrame = Math.ceil(group.endMs * fps / 1000);
  const role = word.role ?? 'support', accent = role === 'key' || role === 'italic';
  const line = `${group.id}-${Math.round(word.y * 1920)}`;
  const style = `position:absolute;left:${word.x * 1080}px;top:${word.y * 1920}px;font-family:${role === 'italic' ? 'Georgia,Times New Roman,serif' : 'Bahnschrift,Arial Narrow,sans-serif'};font-style:${role === 'italic' ? 'italic' : 'normal'};font-size:${word.fontSize}px;font-weight:${role === 'italic' ? 700 : accent ? 900 : 750};letter-spacing:${accent ? -1.5 : -.6}px;line-height:1.04;white-space:nowrap;color:${accent ? '#79FF18' : '#F7FAF5'};text-shadow:${accent ? '0 0 12px #79FF1855, ' : ''}0 3px 10px #000;opacity:0`;
  return `<span id="cap-${word.id}" class="clip" data-caption-word="${word.id}" data-caption-line="${line}" data-line-x="${word.x * 1080}" data-size="${word.fontSize}" data-role="${role}" data-entrance="${word.entrance ?? 'fade'}" data-enter-ms="${word.enterMs ?? 115}" data-start-frame="${startFrame}" data-start="${sec(startFrame)}" data-duration="${sec(endFrame - startFrame)}" data-track-index="0" style="${style}">${esc(word.caption.text)}</span>`;
})).join('\n');
writeFileSync(join(project, 'compositions', 'captions.html'), `<template id="captions-template"><style>@font-face{font-family:Bahnschrift;src:local('Bahnschrift')}@font-face{font-family:'Arial Narrow';src:local('Arial Narrow')}#root{position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;}</style><div id="root" data-composition-id="captions" data-width="1080" data-height="1920" data-duration="40">${captionSpans}</div><script>window.Migration.bindCaptions();</script></template>\n`);

// The eight scene files below are static HTML with a small pure frame function per scene.
const sceneDuration = (id) => {
  const [, start, end] = sceneList.find(([name]) => name === id);
  return sec(frames(end) - frames(start));
};
writeScene('hook', sceneDuration('hook'), `
  <div class="plain"></div>
  <div id="hook-title" class="title" style="position:absolute;left:75px;top:260px;width:930px;font-size:113px"><span style="color:#79FF18">DIFFERENT</span><br>IN EVERY<br>SHOT?</div>
  <div id="hook-strip" style="position:absolute;left:70px;top:810px;width:2750px;height:470px;transform-origin:left top;display:flex;gap:20px;overflow:visible" data-layout-allow-overflow>
    ${Array.from({length:8}, (_, i) => `<div id="hook-face-frame-${i+1}" style="width:330px;height:435px;flex:0 0 330px;border-radius:18px;overflow:hidden;border:2px solid #F7FAF550;background:#222"><img id="hook-face-${i+1}" src="assets/face_${i+1}.png" style="width:100%;height:100%;object-fit:cover"></div>`).join('')}
  </div>
  <div id="hook-breaking" style="position:absolute;left:82px;top:845px;font-family:Bahnschrift,Arial Narrow,sans-serif;font-size:132px;font-weight:900;line-height:1;letter-spacing:-4px;color:#F7FAF5;transform-origin:left center;z-index:2">BREAKING</div>
  <div id="hook-three" style="position:absolute;left:360px;top:1020px;font-family:Bahnschrift,Arial Narrow,sans-serif;font-size:151px;font-weight:900;line-height:1;letter-spacing:-4px;color:#79FF18;transform-origin:left center;z-index:2">THREE</div>
  <div id="hook-rules" style="position:absolute;left:546px;top:1195px;font-family:Bahnschrift,Arial Narrow,sans-serif;font-size:135px;font-weight:900;line-height:1;letter-spacing:-4px;color:#F7FAF5;transform-origin:left center;z-index:2">RULES</div>
`);

const stepCard = (id, file, label, keyword, x, y) => `
  <div id="${id}" style="position:absolute;left:${x}px;top:${y}px;width:430px;transform-origin:top left">
    <div style="width:430px;height:230px;overflow:hidden;border:2px solid #F7FAF555;border-radius:18px;background:#111812"><img id="${id}-image" src="assets/${file}" style="width:100%;height:100%;object-fit:cover;translate:0px 1px"></div>
    <div style="margin-top:12px;font-family:Bahnschrift,Arial Narrow,sans-serif;font-size:50px;font-weight:900;white-space:nowrap;color:#F7FAF5">EVERY <span style="color:#79FF18">${keyword}</span></div>
    <div style="font-family:Arial,sans-serif;font-size:21px;letter-spacing:2px;color:#ADB9AC">${label}</div>
  </div>`;
writeScene('rule1', sceneDuration('rule1'), `
  <div class="plain"></div>${badge('rule1', 1)}
  <div id="rule1-speaker-wrap" style="position:absolute;inset:0;overflow:hidden">
    ${video('rule1-speaker', 'speaker_rule1.mp4', sec(frames(.64) + 1), sec(frames(2.55) - (frames(.64) + 1)), sec(frames(.64) + 1))}
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.24),transparent 52%,rgba(0,0,0,.3))"></div>
  </div>
  <div id="rule1-cards">
    ${stepCard('rule1-hero', 'v4_hero.png', 'FRONT / SIDE / BACK', 'HERO', 85, 450)}
    ${stepCard('rule1-location', 'v4_location.png', 'SAME PLACE, CLEAR REFERENCE', 'LOCATION', 325, 825)}
    ${stepCard('rule1-object', 'v4_object.png', 'ONE RECOGNIZABLE PROP', 'OBJECT', 565, 1200)}
  </div>
`);

const transferAt = wordStart(3, 'last') - cuts.rule2;
const secondAt = sec(frames(transferAt + .38));
writeScene('rule2', sceneDuration('rule2'), `
  <div class="plain"></div>${badge('rule2', 2)}
  <div id="rule2-title" class="title" style="position:absolute;left:305px;top:290px;width:710px;font-size:64px">START FROM THE<br><span style="color:#79FF18">LAST FRAME</span></div>
  <div id="rule2-left" style="position:absolute;left:65px;top:610px;width:455px;height:505px">
    <div class="panel" style="width:100%;height:100%;position:relative">
      <div id="rule2-first" style="position:absolute;inset:0;overflow:hidden">
        ${video('rule2-first-video', 'continuity_example.mp4', sec(frames(.15)), sec(frames(2.65) - frames(.15)), 0)}
      </div>
      <img id="rule2-frozen" class="clip" data-start="${sec(Math.ceil(2.65 * fps))}" data-duration="${sec(frames(cuts.rule3) - frames(cuts.rule2) - Math.ceil(2.65 * fps))}" data-track-index="2" src="assets/continuity_transfer.png" style="width:100%;height:100%;object-fit:cover">
    </div>
    <div style="font-family:Arial,sans-serif;font-size:28px;font-weight:800;color:#F7FAF5;margin-top:17px">SHOT A – LAST FRAME</div>
  </div>
  <div id="rule2-right" style="position:absolute;left:560px;top:610px;width:455px;height:505px">
    <div class="panel" style="width:100%;height:100%;position:relative">
      <div id="rule2-next" style="height:100%;display:grid;place-items:center;font-family:Arial,sans-serif;font-size:27px;color:#ADB9AC">NEXT SHOT</div>
      <div id="rule2-second" style="position:absolute;inset:0;overflow:hidden">
        ${video('rule2-second-video', 'continuity_example.mp4', secondAt, Number((sceneDuration('rule2') - secondAt).toFixed(12)), 1.5)}
      </div>
    </div>
    <div style="font-family:Arial,sans-serif;font-size:28px;font-weight:800;color:#F7FAF5;margin-top:17px">SHOT B – START FRAME</div>
  </div>
  <div id="rule2-transfer" style="position:absolute;left:65px;top:610px;width:455px;height:505px;border:5px solid #79FF18;border-radius:30px;overflow:hidden;z-index:5;box-shadow:0 0 45px #79FF1844"><img id="rule2-transfer-image" class="clip" data-start="${sec(Math.ceil(transferAt * fps))}" data-duration="${sec(Math.ceil((transferAt + .39) * fps) - Math.ceil(transferAt * fps))}" data-track-index="3" src="assets/continuity_transfer.png" style="width:100%;height:100%;object-fit:cover"></div>
`, '#root{translate:-5px 0px;}');

writeScene('rule3', sceneDuration('rule3'), `
  <div class="plain"></div>${badge('rule3', 3)}
  <div id="rule3-reject" style="position:absolute;left:80px;top:625px;width:920px;height:585px">
    <div class="panel" style="width:100%;height:100%"><img id="rule3-closeup" src="assets/v4_reject_closeup.png" style="width:100%;height:100%;object-fit:cover"></div>
    <div style="position:absolute;left:24px;top:23px;font-family:Arial,sans-serif;font-size:24px;color:#F7FAF5;background:#000b;padding:8px 12px">SOURCE FOOTAGE · REJECTED TAKE</div>
  </div>
  <div id="rule3-thumbs" style="position:absolute;left:84px;top:300px;width:912px;height:465px;overflow:hidden;border-radius:20px;border:2px solid #F7FAF544"><img src="assets/reject_thumbs.png" style="width:100%;height:100%;object-fit:cover"></div>
`);

writeScene('payoff', sceneDuration('payoff'), `
  <div class="plain"></div>
  <div class="panel" style="position:absolute;left:70px;top:260px;width:940px;height:425px">
    ${video('payoff-alien', 'alien_film.mp4', 0, sceneDuration('payoff'), 15)}
  </div>
  <div class="panel" style="position:absolute;left:70px;top:725px;width:940px;height:425px">
    ${video('payoff-water', 'water_film.mp4', 0, sceneDuration('payoff'), 3)}
  </div>
  <div id="payoff-views" class="title" style="position:absolute;left:120px;top:1160px;width:840px;text-align:center;background:#070A08d9;border-radius:16px;padding:10px 0;font-size:112px;color:#79FF18">30M+ <span style="font-size:70px;color:#F7FAF5">VIEWS</span></div>
`);

writeScene('school', sceneDuration('school'), `
  <div class="plain"></div>
  <div id="school-speaker-wrap" style="position:absolute;inset:0">
    ${video('school-speaker', 'speaker_lume.mp4', 0, sec(frames(1.42)), 0)}
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,#000b,transparent 55%,#0008)"></div>
  </div>
  <div id="school-lesson">
    <div class="title" style="position:absolute;left:80px;top:245px;font-size:82px">SCHOOL BY <span style="color:#79FF18">LUME</span></div>
    <div class="panel" style="position:absolute;left:73px;top:465px;width:934px;height:680px">
      ${video('school-classroom', 'classroom_source.mp4', sec(frames(1.42)), Number((sceneDuration('school') - sec(frames(1.42))).toFixed(12)), 5)}
    </div>
    <div style="position:absolute;left:82px;top:1190px;font-family:Arial,sans-serif;font-size:27px;font-weight:800;letter-spacing:2px;color:#ADB9AC">REAL SCHOOL PAGE · SOURCE FOOTAGE</div>
  </div>
`);

writeScene('creators', sceneDuration('creators'), `
  <div id="creators-zoom" style="position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 43%">
    ${video('creators-speaker', 'speaker_creators.mp4', 0, sceneDuration('creators'), 0)}
  </div>
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,#0008,transparent 55%,#0009)"></div>
`);

writeScene('cta', sceneDuration('cta'), `
  <div class="plain"></div>
  <div style="position:absolute;left:75px;top:280px;width:930px;text-align:center;font-family:Arial,sans-serif;font-weight:900;font-size:42px;letter-spacing:5px;color:#F7FAF5">SCHOOL BY <span style="color:#79FF18">LUME</span></div>
  <div id="cta-price" style="position:absolute;left:78px;top:485px;width:924px;text-align:center">
    <div class="title" style="font-size:270px;color:#79FF18">$39</div><div class="title" style="font-size:86px">/ MONTH</div>
  </div>
  <div id="cta-arrow" style="position:absolute;left:460px;top:1370px"><svg width="160" height="220" viewBox="0 0 160 220"><path d="M80 15v160M28 130l52 52 52-52" fill="none" stroke="#79FF18" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  <div id="cta-join" class="title" style="position:absolute;left:146px;top:1230px;width:788px;text-align:center;font-size:61px">JOIN SCHOOL BY LUME</div>
`);

console.log(`Built SchoolByLume: ${sceneList.length} scenes, ${kineticCaptionGroups.length} caption groups, ${kineticCaptionGroups.flatMap(g => g.words).length} caption elements.`);
