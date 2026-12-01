// Deo Matrix hero teaser: a flash-cut film, a pure function of time (draw(ctx, t) paints frame t, no state between
// frames). render.mjs runs it in Node canvas and pipes the frames to ffmpeg. Shot list: docs/shotlist.md.
import { drawLogo3D } from './logo3d.mjs';


export const DURATION = 8;
const B = 0.5; // one beat, seconds
// Shot boundaries (seconds). Motion blur never averages across one of these, so every cut is clean.
export const CUTS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 4.5, 5, 5.5, 8];

const C = { black: '#000000', ink: '#1D1D1F', white: '#F5F5F7', blue: '#0071E3', sky: '#2997FF', dim: '#6E6E73' };
const DISPLAY = 'HG700', UI = 'HG500';

// ---- pure helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const outExpo = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
const outCubic = (x) => 1 - (1 - x) ** 3;
// closed-form underdamped spring, 0 -> 1
function spring(t, k = 260, c = 20) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(k), z = c / (2 * w0), wd = w0 * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
}
const font = (size, family) => `${family === DISPLAY ? 700 : 500} ${Math.round(size)}px ${family}`;

export function makeFilm(W, H) {
  const tall = H > W;
  const S = Math.min(W, H);
  // The hero is the film alone (no text over it), so everything centres on the frame, inside what object-fit: cover
  // keeps on a 4:3 tablet, a 16:10 laptop or a 9:19.5 phone.
  const cy = H * 0.5;
  const maxW = tall ? W * 0.74 : W * 0.7;
  const left = (W - maxW) / 2, right = W - left;

  // per-glyph pen positions that keep the font's kerning: x of glyph i = width of the text before it
  function glyphs(ctx, str, track) {
    const out = [];
    for (let i = 0; i < str.length; i++) out.push({ ch: str[i], x: ctx.measureText(str.slice(0, i)).width + i * track });
    const w = ctx.measureText(str).width + (str.length - 1) * track;
    return { out, w };
  }
  // the biggest size at which str fits width w (and stays under cap)
  function fit(ctx, str, family, w, cap, trackEm = 0) {
    ctx.font = font(100, family);
    const m = ctx.measureText(str).width + (str.length - 1) * trackEm * 100;
    return Math.min(cap, (100 * w) / m);
  }
  // draws str with its left edge at x and baseline at y; a trailing "." in blue when dot is set
  function word(ctx, str, x, y, size, family, color, { track = 0, dot = false, each } = {}) {
    ctx.font = font(size, family);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    const g = glyphs(ctx, str, track);
    g.out.forEach((o, i) => {
      const last = dot && i === str.length - 1 && o.ch === '.';
      const fx = each ? each(i, str.length) : { dx: 0, dy: 0, a: 1 };
      if (fx.a <= 0) return;
      ctx.globalAlpha = fx.a;
      ctx.fillStyle = last ? (color === C.white || color === '#FFFFFF' ? C.sky : C.blue) : color;
      ctx.fillText(o.ch, x + o.x + fx.dx, y + fx.dy);
    });
    ctx.globalAlpha = 1;
    return g.w;
  }
  const width = (ctx, str, size, family, track = 0) => { ctx.font = font(size, family); return glyphs(ctx, str, track).w; };
  // cap height of the display face is about 0.7 of its size; centre a line on cy with this
  const capMid = (size) => size * 0.35;

  const ground = (ctx, c) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
  const kicker = (ctx, str, x, y, color = C.sky, align = 'left') => {
    const size = tall ? W * 0.042 : H * 0.036;
    const w = width(ctx, str, size, UI, size * 0.04);
    const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    word(ctx, str, x0, y, size, UI, color, { track: size * 0.04 });
  };

  // a big service word, slammed in from 1.25x in log space
  function slam(ctx, lt, str, kick, ink, bg) {
    ground(ctx, bg);
    const size = fit(ctx, str, DISPLAY, maxW, tall ? H * 0.2 : H * 0.3, -0.03);
    const p = outExpo(prog(lt, 0, 0.32));
    const s = 1.25 * (1 / 1.25) ** p;
    ctx.save();
    ctx.translate(W / 2, cy);
    ctx.scale(s, s);
    const w = width(ctx, str, size, DISPLAY, -size * 0.03);
    word(ctx, str, -w / 2, capMid(size), size, DISPLAY, ink, { track: -size * 0.03, dot: true });
    ctx.restore();
    kicker(ctx, kick, W / 2, cy - size * 0.62, ink === C.white ? C.sky : C.blue, 'center');
  }

  const shots = [
    // 1. blue scan line; an extreme close-up of the metal mark turns through frame
    [0, 0.5, (ctx, lt) => {
      ground(ctx, C.black);
      const p = outCubic(prog(lt, 0, 0.5));
      drawLogo3D(ctx, W * lerp(1.02, 0.84, p), cy + S * 0.1, S * 2.4 * (2.0 / 2.4) ** p, {
        links: [{ t: [0, 0, 0], r: [0, 0, 0] }, { t: [0, 0, 0], r: [0, 0, 0] }],
        group: [lerp(0.35, 0.12, p), lerp(-0.7, -0.25, p), lerp(0.2, 0, p)], depth: 110, gloss: 1, sheen: null,
      });
      const head = outExpo(prog(lt, 0, 0.36)) * W;
      ctx.fillStyle = C.sky;
      ctx.fillRect(0, cy - S * 0.005, head, S * 0.01);
    }],
    // 2-5. what the firm does, one word a beat
    [0.5, 1, (ctx, lt) => slam(ctx, lt, 'REGISTER.', 'Company registration', C.white, C.black)],
    [1, 1.5, (ctx, lt) => {
      ground(ctx, C.blue);
      const str = 'FILE.';
      const size = fit(ctx, str, DISPLAY, maxW * 0.9, tall ? H * 0.22 : H * 0.34, -0.03);
      const w = width(ctx, str, size, DISPLAY, -size * 0.03);
      const base = cy + capMid(size);
      // the word rises out of a hard mask, two echoes follow it up
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, base - size * 0.78, W, size * 0.82);
      ctx.clip();
      for (let k = 2; k >= 0; k--) {
        const p = outExpo(prog(lt, k * 0.05, 0.34 + k * 0.05));
        ctx.globalAlpha = k ? 0.28 / k : 1;
        word(ctx, str, W / 2 - w / 2, base + (1 - p) * size * 0.9, size, DISPLAY, '#FFFFFF', { track: -size * 0.03 });
      }
      ctx.restore();
      kicker(ctx, 'Taxation', W / 2, base - size * 0.92, '#FFFFFF', 'center');
    }],
    [1.5, 2, (ctx, lt) => {
      ground(ctx, '#FFFFFF');
      const str = 'AUDIT.';
      const size = fit(ctx, str, DISPLAY, maxW, tall ? H * 0.2 : H * 0.3, -0.03);
      const w = width(ctx, str, size, DISPLAY, -size * 0.03);
      word(ctx, str, W / 2 - w / 2, cy + capMid(size), size, DISPLAY, C.ink, {
        track: -size * 0.03, dot: true,
        each: (i) => { const p = outExpo(prog(lt, i * 0.035, i * 0.035 + 0.3)); return { dx: (1 - p) * -W * 0.22, dy: 0, a: clamp(p * 3) }; },
      });
      kicker(ctx, 'Auditing', W / 2, cy - size * 0.62, C.blue, 'center');
    }],
    [2, 2.5, (ctx, lt) => {
      ground(ctx, C.black);
      const str = 'COMPLY.';
      const size = fit(ctx, str, DISPLAY, maxW, tall ? H * 0.2 : H * 0.3, -0.03);
      const w = width(ctx, str, size, DISPLAY, -size * 0.03);
      const base = cy + capMid(size), mid = cy;
      const p = outExpo(prog(lt, 0, 0.3));
      for (const [top, dir] of [[true, -1], [false, 1]]) {
        ctx.save();
        ctx.beginPath();
        top ? ctx.rect(0, 0, W, mid) : ctx.rect(0, mid, W, H - mid);
        ctx.clip();
        word(ctx, str, W / 2 - w / 2 + dir * (1 - p) * W * 0.12, base, size, DISPLAY, C.white, { track: -size * 0.03, dot: true });
        ctx.restore();
      }
      kicker(ctx, 'Compliance', W / 2, cy - size * 0.62, C.sky, 'center');
    }],
    // 6. the count
    [2.5, 3, (ctx, lt) => {
      ground(ctx, C.black);
      const n = Math.round(35 * outCubic(prog(Math.floor(lt * 30 + 1e-3) / 30, 0, 0.32)));
      const size = tall ? H * 0.2 : H * 0.36;
      const str = String(n);
      const w = width(ctx, str, size, DISPLAY, -size * 0.04);
      word(ctx, str, W / 2 - w / 2, cy + capMid(size) - size * 0.08, size, DISPLAY, C.sky, { track: -size * 0.04 });
      kicker(ctx, 'Services under one roof', W / 2, cy + capMid(size) + size * 0.24, C.white, 'center');
    }],
    // 7. the three divisions, one line every half beat
    [3, 4, (ctx, lt) => {
      ground(ctx, C.black);
      const lines = ['Corporate Legal', 'Income Tax', 'Accounts & Assurance'];
      const size = fit(ctx, lines[2], DISPLAY, tall ? W * 0.78 : maxW * 0.92, tall ? H * 0.07 : H * 0.16, -0.02);
      const lead = size * 1.12;
      const top = cy - lead * 0.5 + capMid(size); // kicker plus three lines, centred on cy
      const now = Math.min(2, Math.floor(lt / 0.25));
      const bx = (W - size * 0.5 - width(ctx, lines[2], size, DISPLAY, -size * 0.02)) / 2; // block centred
      const x0 = bx + size * 0.5;
      lines.forEach((str, i) => {
        const at = i * 0.25;
        if (lt < at) return;
        const p = outExpo(prog(lt, at, at + 0.22));
        word(ctx, str, x0 + (1 - p) * W * 0.05, top + i * lead, size, DISPLAY, i === now ? C.white : '#3A3A3D', { track: -size * 0.02 });
      });
      const barY = lerp(top + (now - 1) * lead, top + now * lead, outExpo(prog(lt, now * 0.25, now * 0.25 + 0.18))) - size * 0.72;
      ctx.fillStyle = C.blue;
      ctx.fillRect(bx, now === 0 ? top - size * 0.72 : barY, size * 0.14, size * 0.76);
      kicker(ctx, 'Three divisions', bx, top - lead * 0.95, C.sky);
    }],
    // 8-10. the tagline, three compositions
    [4, 4.5, (ctx, lt) => {
      ground(ctx, C.black);
      const size = fit(ctx, 'Strategy.', DISPLAY, maxW, tall ? H * 0.18 : H * 0.3, -0.04);
      const p = outExpo(prog(lt, 0, 0.32));
      word(ctx, 'Strategy.', left, cy + capMid(size) + (1 - p) * H * 0.16, size, DISPLAY, C.white, { track: -size * 0.04, dot: true });
    }],
    [4.5, 5, (ctx, lt) => {
      ground(ctx, C.blue);
      const size = fit(ctx, 'Solutions.', DISPLAY, maxW, tall ? H * 0.17 : H * 0.28, -0.04);
      const tr = lerp(0.35, -0.04, outExpo(prog(lt, 0, 0.4))) * size;
      const w = width(ctx, 'Solutions.', size, DISPLAY, tr);
      word(ctx, 'Solutions.', W / 2 - w / 2, cy + capMid(size), size, DISPLAY, '#FFFFFF', { track: tr });
    }],
    [5, 5.5, (ctx, lt) => {
      ground(ctx, C.black);
      const size = fit(ctx, 'Success.', DISPLAY, maxW, tall ? H * 0.18 : H * 0.3, -0.04);
      const w = width(ctx, 'Success.', size, DISPLAY, -size * 0.04);
      const p = outExpo(prog(lt, 0, 0.32));
      word(ctx, 'Success.', right - w, cy + capMid(size) - (1 - p) * H * 0.16, size, DISPLAY, C.white, { track: -size * 0.04, dot: true });
    }],
    // 11-12. the 3D links join in the centre, the name drops in under it, then the hold
    [5.5, 8, (ctx, lt) => {
      ground(ctx, C.black);
      const ey = H * 0.5;
      const lh = tall ? H * 0.17 : H * 0.32;
      const ws = tall ? W * 0.085 : H * 0.072;
      const gap = lh * 0.2;
      const groupH = lh + gap + ws * 0.72;
      const logoY = ey - groupH / 2 + lh / 2;
      const base = logoY + lh / 2 + gap + ws * 0.72;
      // the two links fly in big from opposite corners, near the camera, and lock; the joined mark turns to face front,
      // a gloss band runs across it as it locks, and the depth folds away once it faces the camera
      const k = spring(lt, 150, 20), kr = spring(lt - 0.04, 130, 18); // firm: no pass-through on the lock
      const turn = 1 - outCubic(prog(lt, 0.25, 1.5));
      drawLogo3D(ctx, W / 2, logoY, lh, {
        links: [
          { t: [900 * (1 - k), -650 * (1 - k), -500 * (1 - k)], r: [-0.9 * (1 - kr), 1.3 * (1 - kr), 0.6 * (1 - kr)] },
          { t: [-900 * (1 - k), 650 * (1 - k), -500 * (1 - k)], r: [0.9 * (1 - kr), -1.3 * (1 - kr), -0.6 * (1 - kr)] },
        ],
        group: [-0.18 * turn, 0.55 * turn, 0],
        depth: 90 * (1 - prog(lt, 1.5, 1.9)),
        gloss: lerp(1, 0.4, prog(lt, 1.1, 1.8)),
        sheen: prog(lt, 0.5, 1.1),
      });
      const name = 'DEO MATRIX';
      const tr = lerp(0.42, 0.16, outCubic(prog(lt, 1.0, 1.7))) * ws;
      const w = width(ctx, name, ws, DISPLAY, tr);
      word(ctx, name, W / 2 - w / 2, base, ws, DISPLAY, '#FFFFFF', {
        track: tr,
        each: (i) => {
          const at = 1.0 + i * 0.045;
          const p = outExpo(prog(lt, at, at + 0.35));
          return { dx: 0, dy: (1 - p) * -ws * 0.5, a: clamp(p * 2) };
        },
      });
    }],
  ];

  function draw(ctx, t) {
    const shot = shots.find(([a, b]) => t >= a && t < b) || shots[shots.length - 1];
    ctx.save();
    shot[2](ctx, t - shot[0]);
    ctx.restore();
  }
  return { draw, W, H };
}
