// The Matrix mark as two extruded 3D links, drawn in plain canvas 2D: each link is the logo's own outline (its two
// subpaths), given depth, rotated and moved in 3D, projected with perspective and painted back to front, in white
// polished metal: the faces carry a studio reflection that slides as they turn, the side walls are lit with a key light
// and a tight specular (Blinn-Phong). With every rotation, offset and depth at zero it draws the flat logo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = fs.readFileSync(path.join(HERE, '../../src/components/logo-path.ts'), 'utf8');
const D_ATTR = SRC.match(/LOGO_PATH = '([^']+)'/)[1];
export const LOGO_W = 527.354598, LOGO_H = 616.4468;

// potrace output: M x y, then relative c / l runs, z. Returns one closed polygon per subpath in logo units,
// centred on the logo's box, y down (LOGO_TRANSFORM applied).
function parse(d) {
  const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  const polys = [];
  let i = 0, cmd = '', x = 0, y = 0, cur = null;
  const num = () => Number(toks[i++]);
  const put = (px, py) => cur.push([-1.518972 + 0.1 * px - LOGO_W / 2, 616.583412 - 0.1 * py - LOGO_H / 2]);
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    if (cmd === 'M' || cmd === 'm') {
      const nx = num(), ny = num();
      x = cmd === 'm' ? x + nx : nx; y = cmd === 'm' ? y + ny : ny;
      cur = []; polys.push(cur); put(x, y);
      cmd = cmd === 'm' ? 'l' : 'L';
    } else if (cmd === 'c' || cmd === 'C') {
      const rel = cmd === 'c';
      const p = [num(), num(), num(), num(), num(), num()];
      const [x1, y1, x2, y2, x3, y3] = rel ? p.map((v, k) => v + (k % 2 ? y : x)) : p;
      for (let s = 1; s <= 6; s++) { // flatten the cubic in 6 steps
        const t = s / 6, u = 1 - t;
        put(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
      }
      x = x3; y = y3;
    } else if (cmd === 'l' || cmd === 'L') {
      const nx = num(), ny = num();
      x = cmd === 'l' ? x + nx : nx; y = cmd === 'l' ? y + ny : ny;
      put(x, y);
    } else if (cmd === 'z' || cmd === 'Z') {
      cmd = '';
    } else throw new Error(`logo path: unsupported command ${cmd}`);
  }
  return polys.map((p) => {
    const q = p.filter((pt, k) => k === 0 || Math.hypot(pt[0] - p[k - 1][0], pt[1] - p[k - 1][1]) > 0.05);
    const a = q.reduce((s, pt, k) => { const n = q[(k + 1) % q.length]; return s + pt[0] * n[1] - n[0] * pt[1]; }, 0);
    const c = q.reduce((s, pt) => [s[0] + pt[0] / q.length, s[1] + pt[1] / q.length], [0, 0]);
    // outward edge normals in the logo plane: (dy, -dx) when the shoelace area is positive (y down)
    const nrm = q.map((pt, k) => {
      const n = q[(k + 1) % q.length], dx = n[0] - pt[0], dy = n[1] - pt[1], l = Math.hypot(dx, dy) || 1;
      return a > 0 ? [dy / l, -dx / l] : [-dy / l, dx / l];
    });
    return { pts: q, nrm, c };
  });
}
export const LINKS = parse(D_ATTR); // [0] top-right link, [1] bottom-left link

const rot = ([x, y, z], rx, ry, rz) => {
  let c = Math.cos(rx), s = Math.sin(rx);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ry); s = Math.sin(ry);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(rz); s = Math.sin(rz);
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
};
const LIGHT = (() => { const v = [-0.45, -0.6, -0.66], l = Math.hypot(...v); return v.map((k) => k / l); })(); // towards the light
const FLAT_FRONT = -LIGHT[2]; // n·L of a face looking straight at the camera
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const HALF = (() => { const v = [LIGHT[0], LIGHT[1], LIGHT[2] - 1], l = Math.hypot(...v); return v.map((k) => k / l); })(); // light + view (camera looks down +z)
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
// metal: dark steel to white by how much the key light and its highlight hit the surface
const metal = (n) => {
  const v = 0.14 + 0.42 * Math.max(0, dot(n, LIGHT)) + 0.95 * Math.max(0, dot(n, HALF)) ** 22;
  return mixHex('#1C2027', '#FFFFFF', Math.min(1, v));
};

/**
 * Draw the two links. pose: { links: [{ t:[x,y,z], r:[rx,ry,rz] }, {…}], group: [rx, ry, rz], depth, sheen, gloss }
 * Units are logo units (the logo is 616 tall); lh is the logo's height in pixels at z = 0. sheen (0..1, or null) runs
 * a gloss band across the faces; gloss (0..1) is how dark the reflected horizon band is (1 in motion, low at rest,
 * so the resting logo reads white).
 */
export function drawLogo3D(ctx, cx, cy, lh, pose) {
  const s0 = lh / LOGO_H, CAM = 2600;
  const items = LINKS.map((L, li) => {
    const { t, r } = pose.links[li];
    const g = pose.group;
    const D = pose.depth;
    const world = (x, y, z) => {
      // link spins about its own centre, then moves, then the whole mark turns about the logo centre
      const p = rot([x - L.c[0], y - L.c[1], z], r[0], r[1], r[2]);
      return rot([p[0] + L.c[0] + t[0], p[1] + L.c[1] + t[1], p[2] + t[2]], g[0], g[1], g[2]);
    };
    const nrmW = (n) => rot(rot(n, r[0], r[1], r[2]), g[0], g[1], g[2]);
    const proj = ([x, y, z]) => { const k = CAM / (CAM + z); return [cx + x * s0 * k, cy + y * s0 * k]; };
    const front = L.pts.map(([x, y]) => world(x, y, -D / 2));
    const back = L.pts.map(([x, y]) => world(x, y, D / 2));
    const fN = nrmW([0, 0, -1]);
    const ctr = world(L.c[0], L.c[1], 0);
    return { front, back, fN, proj, nrm: L.nrm.map(([a, b]) => nrmW([a, b, 0])), z: ctr[2] };
  });
  items.sort((a, b) => b.z - a.z); // far link first
  const cam = [0, 0, -CAM];
  for (const it of items) {
    const { front, back, fN, proj } = it;
    const showFront = dot(fN, [front[0][0] - cam[0], front[0][1] - cam[1], front[0][2] - cam[2]]) < 0;
    // side walls: only those facing the camera, far to near
    if (pose.depth > 0.5) {
      const walls = [];
      for (let k = 0; k < front.length; k++) {
        const n = it.nrm[k], k2 = (k + 1) % front.length;
        const mid = [(front[k][0] + back[k2][0]) / 2, (front[k][1] + back[k2][1]) / 2, (front[k][2] + back[k2][2]) / 2];
        if (dot(n, [mid[0] - cam[0], mid[1] - cam[1], mid[2] - cam[2]]) >= 0) continue;
        walls.push({ k, k2, z: mid[2] });
      }
      walls.sort((a, b) => b.z - a.z);
      for (const w of walls) {
        const q = [proj(front[w.k]), proj(front[w.k2]), proj(back[w.k2]), proj(back[w.k])];
        ctx.beginPath();
        ctx.moveTo(q[0][0], q[0][1]); for (let j = 1; j < 4; j++) ctx.lineTo(q[j][0], q[j][1]);
        ctx.closePath();
        ctx.fillStyle = ctx.strokeStyle = metal(it.nrm[w.k]);
        ctx.lineWidth = 1; // closes the hairline seams between neighbouring quads
        ctx.fill(); ctx.stroke();
      }
    }
    const face = showFront ? front : back;
    const n = showFront ? fN : fN.map((v) => -v);
    ctx.beginPath();
    face.forEach((p, k) => { const [x, y] = proj(p); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.closePath();
    if (showFront) {
      // the studio reflection: white sky, a darker horizon band, white floor; it slides with the face's tilt
      const lit = Math.max(0.55, Math.min(1.08, dot(n, LIGHT) / FLAT_FRONT));
      const ox = n[0] * lh * 1.3, oy = n[1] * lh * 1.3 + lh * 0.22;
      const gr = ctx.createLinearGradient(cx + ox + lh * 0.12, cy + oy - lh * 0.6, cx + ox - lh * 0.12, cy + oy + lh * 0.6);
      const g = pose.gloss ?? 1;
      const band = mixHex('#E6E9ED', '#868D97', g), near = mixHex('#F4F6F8', '#C3C9D0', g);
      const top = mixHex('#9AA1AA', '#FFFFFF', lit);
      gr.addColorStop(0, top);
      gr.addColorStop(0.15, mixHex('#9AA1AA', '#F1F3F6', lit));
      gr.addColorStop(0.2, mixHex('#EEF0F3', '#AEB4BC', g)); // a thin upper band, so the top link shines too
      gr.addColorStop(0.26, top);
      gr.addColorStop(0.36, mixHex('#9AA1AA', '#F3F5F8', lit));
      gr.addColorStop(0.48, near);
      gr.addColorStop(0.54, band);
      gr.addColorStop(0.61, mixHex('#9AA1AA', '#E4E7EB', lit));
      gr.addColorStop(0.84, top);
      gr.addColorStop(1, mixHex('#9AA1AA', '#D6DAE0', lit));
      ctx.fillStyle = gr;
    } else ctx.fillStyle = '#4F5660';
    ctx.fill();
    // polished bevel: a hairline of light along the face's edge
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(1, lh * 0.0035);
    ctx.stroke();
    if (pose.sheen != null && pose.sheen > 0 && pose.sheen < 1) {
      ctx.save();
      ctx.clip();
      const span = lh * 1.6, x0 = cx - span / 2 + span * pose.sheen;
      const gr = ctx.createLinearGradient(x0 - lh * 0.25, cy - lh * 0.5, x0 + lh * 0.25, cy + lh * 0.5);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.75)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(cx - lh, cy - lh, lh * 2, lh * 2);
      ctx.restore();
    }
  }
}
