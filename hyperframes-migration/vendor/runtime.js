/* Pure, seekable translation of the active Remotion frame calculations. */
(() => {
  const data = window.MigrationData;
  const fps = 30;
  const cuts = data.cuts;
  const byId = (id) => document.getElementById(id);
  const originalDisplays = new WeakMap();
  const show = (id, visible) => {
    const el = byId(id);
    if (!el) return;
    if (!originalDisplays.has(el)) originalDisplays.set(el, el.style.display);
    el.style.display = visible ? originalDisplays.get(el) : 'none';
  };
  const frameAt = (seconds) => Math.round(seconds * fps);
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const bezier = (x, x1, y1, x2, y2) => {
    const curve = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
    let lo = 0, hi = 1;
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (curve(mid, x1, x2) < x) lo = mid; else hi = mid;
    }
    return curve((lo + hi) / 2, y1, y2);
  };
  const easeOut = (p) => bezier(clamp(p), 0.2, 0.78, 0.22, 1);
  const easeInOut = (p) => bezier(clamp(p), 0.48, 0, 0.22, 1);
  const interp = (frame, start, end, a, b, ease = easeOut) => {
    const f0 = frameAt(start), f1 = frameAt(end);
    return a + (b - a) * ease(clamp((frame - f0) / Math.max(1, f1 - f0)));
  };
  const pos = (frame, start, duration = 0.18) => interp(frame, start, start + duration, 0, 1);
  const wordStart = (phrase, value, occurrence = 0) => {
    const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const matches = data.captionWords.filter((w) => w.phrase === phrase && clean(w.text) === clean(value));
    if (!matches[occurrence]) throw new Error(`Missing word ${phrase}:${value}:${occurrence}`);
    return matches[occurrence].start;
  };
  const at = (id, frame, start, duration = 0.18) => {
    const el = byId(id), p = pos(frame, start, duration);
    if (!el) return;
    el.style.opacity = p;
    el.style.transform = `translateY(${(1 - p) * 19}px) scale(${0.98 + p * 0.02})`;
  };
  const badge = (prefix, frame) => {
    const p = pos(frame, 0.33, 0.33);
    const el = byId(`${prefix}-badge`), n = byId(`${prefix}-number`);
    if (!el || !n) return;
    el.style.top = `${455 - p * 280}px`;
    el.style.width = `${910 - p * 760}px`;
    el.style.textAlign = p > 0.8 ? 'left' : 'center';
    el.style.transform = `scale(${1 - p * 0.3})`;
    n.style.fontSize = `${390 - p * 205}px`;
  };
  const stepCard = (id, frame, start) => {
    const p = pos(frame, start, 0.22), el = byId(id);
    el.style.opacity = p;
    el.style.transform = `translateY(${(1 - p) * 17}px) scale(${0.97 + p * 0.03})`;
  };
  const updates = {
    hook(frame) {
      const t = frame / fps, offsets = [0, -420, -830, -1260];
      const k = Math.min(3, Math.floor(t / 0.92));
      const move = k === 0 ? 0 : interp(frame, k * 0.92, k * 0.92 + 0.18, offsets[k - 1], offsets[k], easeInOut);
      const bridge = pos(frame, 3.53, 0.28);
      byId('hook-title').style.opacity = 1 - pos(frame, 3.35, 0.22);
      const strip = byId('hook-strip');
      strip.style.top = `${810 - bridge * 490}px`;
      strip.style.transform = `translateX(${move}px) scale(${1 - bridge * 0.2})`;
      for (const [id, word] of [['hook-breaking','breaking'], ['hook-three','three'], ['hook-rules','rules']]) {
        const visible = t >= wordStart(1, word), el = byId(id);
        el.style.opacity = visible ? 1 : 0;
        el.style.transform = `scale(${visible ? 1 : 0.88})`;
      }
    },
    rule1(frame) {
      const t = frame / fps;
      badge('rule1', frame);
      show('rule1-speaker-wrap', t >= 0.64 && t < 2.55);
      show('rule1-cards', t >= 2.55);
      stepCard('rule1-hero', frame, wordStart(2, 'every') - cuts.rule1);
      stepCard('rule1-location', frame, wordStart(2, 'every', 1) - cuts.rule1);
      stepCard('rule1-object', frame, wordStart(2, 'every', 2) - cuts.rule1);
    },
    rule2(frame) {
      const t = frame / fps;
      const transferAt = wordStart(3, 'last') - cuts.rule2;
      const move = pos(frame, transferAt, 1.38);
      badge('rule2', frame);
      show('rule2-title', t > 0.42);
      show('rule2-left', t > 0.68);
      show('rule2-right', t > 0.68);
      show('rule2-first', t >= 0.69 && t < 2.65);
      show('rule2-frozen', t >= 2.65);
      show('rule2-next', t < transferAt + 0.38);
      show('rule2-second', t >= transferAt + 0.38);
      show('rule2-transfer', t >= transferAt && t < transferAt + 0.39);
      const transfer = byId('rule2-transfer');
      transfer.style.left = `${65 + move * 495}px`;
      transfer.style.transform = `scale(${1 - move * 0.04})`;
    },
    rule3(frame) {
      const t = frame / fps;
      badge('rule3', frame);
      show('rule3-reject', t < 2.23 && t >= 0.55);
      show('rule3-thumbs', t >= 2.23);
      byId('rule3-closeup').style.transform = `scale(${1 + 0.035 * pos(frame, 0.55, 1.68)})`;
    },
    payoff(frame) {
      const t = frame / fps, n = wordStart(6, 'thirty') - cuts.payoff;
      show('payoff-views', t >= n);
      at('payoff-views', frame, n);
    },
    school(frame) {
      const lesson = frame / fps >= 1.42;
      show('school-speaker-wrap', !lesson);
      show('school-lesson', lesson);
    },
    creators(frame) {
      const fake = wordStart(8, 'fake') - cuts.creators;
      const gurus = wordStart(8, 'gurus') - cuts.creators;
      const z = 1 + 0.12 * pos(frame, fake, 0.17) + 0.14 * pos(frame, gurus, 0.17);
      byId('creators-zoom').style.transform = `scale(${z})`;
    },
    cta(frame) {
      const t = frame / fps;
      const link = wordStart(10, 'The') - cuts.cta;
      const below = wordStart(10, 'below') - cuts.cta;
      const shrink = pos(frame, link - 0.08, 0.25);
      byId('cta-price').style.transform = `translateY(${-shrink * 110}px) scale(${1 - shrink * 0.28})`;
      show('cta-arrow', t >= link);
      at('cta-arrow', frame, below);
      at('cta-join', frame, 3.0);
    },
  };
  const bind = (id, duration) => {
    const state = {time: 0};
    const update = () => updates[id](Math.round(state.time * fps));
    update();
    const tl = gsap.timeline({paused: true});
    tl.to(state, {time: duration, duration, ease: 'none', onUpdate: update}, 0);
    window.__timelines = window.__timelines || {};
    window.__timelines[id] = tl;
  };
  const positionCaptions = () => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const lines = new Map();
    for (const el of document.querySelectorAll('[data-caption-line]')) {
      const key = el.dataset.captionLine;
      if (!lines.has(key)) lines.set(key, []);
      lines.get(key).push(el);
    }
    for (const words of lines.values()) {
      let cursor = Number(words[0].dataset.lineX);
      for (const el of words) {
        const size = Number(el.dataset.size), role = el.dataset.role;
        const family = role === 'italic' ? 'Georgia, Times New Roman, serif' : 'Bahnschrift, Arial Narrow, sans-serif';
        const weight = role === 'italic' ? 700 : role === 'key' ? 900 : 750;
        el.style.left = `${cursor}px`;
        context.font = `${role === 'italic' ? 'italic ' : ''}${weight} ${size}px ${family}`;
        cursor += Math.ceil(context.measureText(el.textContent).width + 14);
      }
    }
  };
  const bindCaptions = () => {
    positionCaptions();
    const spans = [...document.querySelectorAll('[data-caption-word]')];
    const state = {time: 0};
    const update = () => {
      const frame = Math.round(state.time * fps);
      for (const el of spans) {
        const startFrame = Number(el.dataset.startFrame);
        const enterFrames = Math.max(2, Math.round(Number(el.dataset.enterMs) * fps / 1000));
        const p = easeOut(clamp((frame - startFrame) / enterFrames));
        if (el.dataset.entrance === 'wipe') {
          el.style.opacity = 1;
          el.style.clipPath = `inset(0 ${100 * (1 - p)}% 0 0)`;
        } else {
          el.style.opacity = p;
          el.style.transform = `translateY(${(1 - p) * 7}px)`;
        }
      }
    };
    update();
    const tl = gsap.timeline({paused: true});
    tl.to(state, {time: 40, duration: 40, ease: 'none', onUpdate: update}, 0);
    window.__timelines = window.__timelines || {};
    window.__timelines.captions = tl;
  };
  const bindGlobal = () => {
    const state = {time: 0};
    const update = () => {
      const frame = Math.round(state.time * fps);
      const offset = Math.sin(frame / 67) * 45;
      byId('mesh-grid').style.transform = `translate(${offset * .15}px, ${offset * .1}px)`;
      byId('mesh-glow-left').style.left = `${-450 + offset}px`;
      byId('mesh-glow-right').style.right = `${-480 - offset}px`;
      byId('grain-noise').style.backgroundPosition = `${(frame * 7) % 180}px ${(frame * 11) % 180}px`;
    };
    update();
    const tl = gsap.timeline({paused: true});
    tl.to(state, {time: 40, duration: 40, ease: 'none', onUpdate: update}, 0);
    window.__timelines = window.__timelines || {};
    window.__timelines.SchoolByLume = tl;
  };
  window.Migration = {bind, bindCaptions, bindGlobal, wordStart, frameAt, easeOut};
})();
