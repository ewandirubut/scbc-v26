// Renders film.mjs in Node canvas (no browser: headless Chrome cannot start in this sandbox).
//   node deo-teaser/render.mjs --format 16x9 --contact          contact sheet, a frame every 0.25 s
//   node deo-teaser/render.mjs --format 16x9 --at 6.9           one frame as PNG
//   node deo-teaser/render.mjs --format 16x9 --video            master MP4 (CRF 16) in out/deo-teaser/
// Motion blur: `samples` sub-frames across half a frame (180 degree shutter), never across a cut.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { makeFilm, DURATION, CUTS } from './film.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const fmt = opt('format', '16x9');
const [W, H] = fmt === '9x16' ? [1080, 1920] : [1920, 1080];
const FPS = Number(opt('fps', 30));
const SAMPLES = Number(opt('samples', 4));
const OUT = path.join(HERE, '..', 'out', 'deo-teaser');
fs.mkdirSync(OUT, { recursive: true });

for (const w of [500, 700]) GlobalFonts.registerFromPath(path.join(HERE, 'fonts', `hg-${w}.woff2`), `HG${w}`);
const film = makeFilm(W, H);

const frame = createCanvas(W, H), fctx = frame.getContext('2d');
const sub = createCanvas(W, H), sctx = sub.getContext('2d');

// paint frame t with motion blur: sub-frames from t over half a frame, clamped before the next cut
function paint(t) {
  const next = CUTS.find((c) => c > t + 1e-6) ?? DURATION;
  const span = Math.min(0.5 / FPS, next - t - 1e-4);
  fctx.globalAlpha = 1;
  film.draw(fctx, t);
  for (let k = 1; k < SAMPLES; k++) {
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    film.draw(sctx, t + (span * k) / SAMPLES);
    fctx.globalAlpha = 1 / (k + 1); // running mean
    fctx.drawImage(sub, 0, 0);
  }
  fctx.globalAlpha = 1;
  return frame;
}

if (args.includes('--contact')) {
  const step = Number(opt('step', 0.25));
  const cols = fmt === '9x16' ? 8 : 4;
  const tw = fmt === '9x16' ? 270 : 480, th = (tw * H) / W;
  const ts = []; for (let t = step / 2; t < DURATION; t += step) ts.push(Math.round(t * FPS) / FPS); // frame-aligned, as in the video
  const rows = Math.ceil(ts.length / cols);
  const sheet = createCanvas(cols * tw, rows * (th + 22)), x = sheet.getContext('2d');
  x.fillStyle = '#333'; x.fillRect(0, 0, sheet.width, sheet.height);
  ts.forEach((t, i) => {
    const cx = (i % cols) * tw, cy = Math.floor(i / cols) * (th + 22);
    x.drawImage(paint(t), cx, cy + 22, tw - 2, th - 2);
    x.fillStyle = '#fff'; x.font = '500 14px HG500'; x.fillText(`${t.toFixed(2)}s`, cx + 6, cy + 16);
  });
  const f = path.join(OUT, `contact_${fmt}.png`);
  fs.writeFileSync(f, sheet.toBuffer('image/png'));
  console.log(f);
} else if (opt('at')) {
  const t = Number(opt('at'));
  const f = path.join(OUT, `at_${fmt}_${t.toFixed(2)}.png`);
  fs.writeFileSync(f, paint(t).toBuffer('image/png'));
  console.log(f);
} else if (args.includes('--video')) {
  const f = path.join(OUT, `master_${fmt}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DURATION * FPS);
  for (let i = 0; i < n; i++) {
    const data = paint(i / FPS).getContext('2d').getImageData(0, 0, W, H).data;
    if (!ff.stdin.write(Buffer.from(data.buffer, data.byteOffset, data.byteLength))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(f, spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=width,height,r_frame_rate,pix_fmt', '-of', 'csv=p=0', f]).stdout.toString().trim());
}
