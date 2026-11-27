'use client';
// Home "Our services": a curved 3D band (part of a cylinder) carrying one video panel per division,
// standing on dark water that reflects it. WebGL via three.js (loaded on demand, client only).
// - Panels: division videos with a crisp title drawn into each panel, cover-cropped, lit by how much they face the camera.
// - Water: a mirrored copy of the band below the floor line, faded with depth and distorted by moving ripples
//   (ambient swell + rings spawned where the pointer moves over the water or clicks).
// - Interaction: drag / swipe with inertia, snaps to a panel, stops at the first and last panel (no endless loop);
//   arrows, dots and arrow keys; mouse parallax; clicking the front panel opens that division on /services.
// - Performance: renders only while on screen, pixel ratio capped, videos pause off screen.
// - Fallbacks: no WebGL shows three plain video cards; reduced motion shows the band still (no ripples, no autoplay).
import { useCallback, useEffect, useRef, useState } from 'react';
import { divisions, servicesIn } from '@/content/services-catalog';
import { useT } from '@/i18n/client';

const VIDEOS: Record<string, string> = {
  'corporate-legal': '/videos/corporate-legal.mp4',
  'income-tax': '/videos/income-tax.mp4',
  'accounts-assurance': '/videos/accounts-assurance.mp4',
};
const POSTERS: Record<string, string> = {
  'corporate-legal': '/images/posters/company-registration.webp',
  'income-tax': '/images/posters/taxation.webp',
  'accounts-assurance': '/images/posters/accounting.webp',
};

const N = divisions.length;
// Band geometry (world units)
const R = 7;            // cylinder radius (big and wide, like a curved theatre screen)
const H = 2.2;          // panel height
const STEP = 0.635;     // angle between panel centres (rad)
const PANEL = 0.62;     // panel angle (rad); STEP - PANEL is the thin dark gap
const FLOOR = -H / 2 - 0.035;
const ASPECT = (R * PANEL) / H;
const MAX_RIPPLES = 10;

const VERT = /* glsl */`
varying vec2 vUv; varying vec3 vWorld; varying vec3 vNormalW;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const COMMON = /* glsl */`
uniform sampler2D uVideo; uniform sampler2D uPoster; uniform sampler2D uTitle;
uniform float uVideoAspect; uniform float uPosterAspect; uniform float uVideoOn;
uniform float uActive; uniform vec3 uCam;
varying vec2 vUv; varying vec3 vWorld; varying vec3 vNormalW;
const float PANEL_ASPECT = ${ASPECT.toFixed(4)};
vec2 cover(vec2 uv, float texAspect) {
  float r = PANEL_ASPECT / texAspect;
  if (r > 1.0) uv.y = (uv.y - 0.5) / r + 0.5; else uv.x = (uv.x - 0.5) * r + 0.5;
  return uv;
}
vec3 grade(vec3 c) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, 1.08);                 // a touch more saturation
  c = (c - 0.5) * 1.06 + 0.5;                // a touch more contrast
  return clamp(c, 0.0, 1.0);
}
vec3 panelColour(vec2 uv) {
  vec3 v = texture2D(uVideo, cover(uv, uVideoAspect)).rgb;
  vec3 p = texture2D(uPoster, cover(uv, uPosterAspect)).rgb;
  vec3 c = grade(mix(p, v, uVideoOn));
  vec4 t = texture2D(uTitle, uv);
  c *= 1.0 - 0.28 * smoothstep(0.0, 0.6, t.a);            // soft dark bed behind the title
  return mix(c, t.rgb, t.a * mix(0.55, 1.0, uActive));
}`;

const FRAG_PANEL = /* glsl */`
${COMMON}
void main() {
  vec3 c = panelColour(vUv);
  float facing = clamp(dot(vNormalW, normalize(uCam - vWorld)), 0.0, 1.0);
  c *= mix(0.28, 1.0, pow(facing, 1.8)) * mix(0.78, 1.0, uActive);
  gl_FragColor = vec4(c, 1.0);
}`;

const FRAG_REFLECT = /* glsl */`
${COMMON}
uniform float uTime; uniform float uFloor; uniform float uCalm; uniform vec2 uRes;
uniform vec4 uRipples[${MAX_RIPPLES}];   // x, y (px, from bottom), start time, strength
void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 off = vec2(0.0);
  // ambient swell
  off += vec2(sin(p.y * 0.075 + uTime * 1.7) + 0.6 * sin(p.x * 0.021 - uTime * 0.9),
              cos(p.x * 0.043 + uTime * 1.2)) * (1.0 - uCalm) * 0.9;
  // rings from the pointer
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    float age = uTime - r.z;
    if (age < 0.0 || age > 4.0) continue;
    vec2 d = p - r.xy; d.y *= 2.4;                         // flatten rings: we look at the water at a low angle
    float dist = length(d);
    float front = age * 260.0;
    float ring = exp(-pow((dist - front) / 46.0, 2.0));
    float wave = sin(dist * 0.09 - age * 9.0) * ring * exp(-age * 1.1) * r.w;
    off += normalize(d + 0.0001) * wave * 9.0;
  }
  vec2 uv = vUv + off / uRes * vec2(1.0, 1.6) * 2.2;
  vec3 c = panelColour(clamp(uv, 0.001, 0.999));
  float depth = (uFloor - vWorld.y) / ${H.toFixed(3)};
  float fade = (1.0 - smoothstep(0.0, 0.62, depth)) * 0.45;
  float facing = clamp(dot(vNormalW, normalize(uCam - vWorld)), 0.0, 1.0);
  c *= fade * mix(0.3, 1.0, pow(facing, 1.8));
  c = mix(c, c * vec3(0.86, 0.94, 1.08), 0.6);             // cool, watery tint
  gl_FragColor = vec4(c, 1.0);
}`;

type Engine = { goTo: (i: number) => void; destroy: () => void; setVisible: (v: boolean) => void };

export default function WaterCarousel() {
  const { t, L } = useT();
  const i18n = useRef({ t, L }); i18n.current = { t, L }; // read inside the three.js effect
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [active, setActive] = useState(1);
  const [fallback, setFallback] = useState(false);
  const [lite, setLite] = useState(false); // data saver or a low-memory phone: still posters, no 3D, no video
  const activeRef = useRef(1);

  const goTo = useCallback((i: number) => engine.current?.goTo(Math.max(0, Math.min(N - 1, i))), []);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let disposed = false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) { setLite(true); setFallback(true); return; }

    // Load three.js and the videos only when the section is about to scroll into view.
    const start = new IntersectionObserver(([e]) => { if (e.isIntersecting) { start.disconnect(); boot(); } }, { rootMargin: '600px 0px' });
    start.observe(wrap);

    const boot = async () => {
      const THREE = await import('three');
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
      } catch { setFallback(true); return; }
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // textures are read as-is, so colours pass straight through
      renderer.setClearColor(0x000000, 1);

      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
      const band = new THREE.Group();
      scene.add(band);
      const font = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';

      const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0));
      let rippleIdx = 0;
      const uRes = { value: new THREE.Vector2(1, 1) };
      const uTime = { value: 0 };
      const uCam = { value: new THREE.Vector3() };

      const videos: HTMLVideoElement[] = [];
      const panels: InstanceType<typeof THREE.Mesh>[] = [];
      const disposables: { dispose: () => void }[] = [];
      const loader = new THREE.TextureLoader();

      divisions.forEach((div, i) => {
        const v = document.createElement('video');
        v.src = VIDEOS[div.id]; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        videos.push(v);
        const vt = new THREE.VideoTexture(v); vt.colorSpace = THREE.NoColorSpace;
        const pt = loader.load(POSTERS[div.id], (t) => { u.uPosterAspect.value = t.image.width / t.image.height; });
        pt.colorSpace = THREE.NoColorSpace;

        // Title texture
        const tc = document.createElement('canvas');
        tc.width = 1600; tc.height = Math.round(1600 / ASPECT);
        const g = tc.getContext('2d')!;
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
        g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40;
        g.font = `600 ${Math.round(tc.height * 0.05)}px ${font}`;
        g.globalAlpha = 0.85;
        const kicker = i18n.current.t('{n} SERVICES', { n: servicesIn(div.id).length });
        // Hair-space letter spacing only for Latin text: splitting Tamil, Sinhala or Hindi breaks their combined letters.
        g.fillText(/^[\u0000-\u024F\s]*$/.test(kicker) ? kicker.split('').join(String.fromCharCode(8202)) : kicker, tc.width / 2, tc.height * 0.4);
        g.globalAlpha = 1;
        g.font = `700 ${Math.round(tc.height * 0.15)}px ${font}`;
        g.fillText(i18n.current.t(div.shortName), tc.width / 2, tc.height * 0.53, tc.width * 0.86);
        const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.NoColorSpace; tt.anisotropy = 4;

        const u = {
          uVideo: { value: vt }, uPoster: { value: pt }, uTitle: { value: tt },
          uVideoAspect: { value: 9 / 16 }, uPosterAspect: { value: 16 / 9 }, uVideoOn: { value: 0 },
          uActive: { value: i === 1 ? 1 : 0 }, uCam,
        };
        v.addEventListener('loadedmetadata', () => { u.uVideoAspect.value = v.videoWidth / v.videoHeight; });

        const geo = new THREE.CylinderGeometry(R, R, H, 64, 1, true, (i - 1) * STEP - PANEL / 2, PANEL);
        const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_PANEL, uniforms: u });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.index = i;
        band.add(mesh); panels.push(mesh);

        const rmat = new THREE.ShaderMaterial({
          vertexShader: VERT, fragmentShader: FRAG_REFLECT, side: THREE.DoubleSide,
          uniforms: { ...u, uTime, uFloor: { value: FLOOR }, uCalm: { value: calm ? 1 : 0 }, uRes, uRipples: { value: ripples } },
        });
        const refl = new THREE.Mesh(geo, rmat);
        refl.scale.y = -1; refl.position.y = 2 * FLOOR;
        band.add(refl);
        disposables.push(geo, mat, rmat, vt, pt, tt);
        (mesh.userData as { u: typeof u }).u = u;
      });

      // State
      const angleOf = (i: number) => -(i - 1) * STEP;  // band rotation that brings panel i to the front
      let rot = angleOf(1), target = rot, vel = 0;
      let dragging = false, dragX = 0, dragRot = 0, moved = 0, lastX = 0, lastT = 0;
      const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
      let visible = false, raf = 0, w = 1, h = 1, camDist = 8;
      const t0 = performance.now();

      const resize = () => {
        w = wrap.clientWidth; h = wrap.clientHeight;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Keep the front panel and the water in frame on any screen shape.
        // Camera distance (from the front of the band): as close as possible while the band and its
        // reflection fit the height, and the front panel always fits the width (phones).
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const fitH = (H * 1.68) / (2 * t);
        const half = R * Math.sin(PANEL / 2), back = R - R * Math.cos(PANEL / 2);
        const fitFront = half / (0.9 * camera.aspect * t) - back;
        // ...and the whole curved band, ends included, stays inside the width (so the curve reads).
        const endA = STEP + PANEL / 2, endX = R * Math.sin(endA), endBack = R - R * Math.cos(endA);
        const fitAll = endX / (0.97 * camera.aspect * t) - endBack;
        camDist = Math.max(fitH, fitFront, fitAll);
        camera.updateProjectionMatrix();
        uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(wrap);

      const setActiveIdx = (i: number) => {
        if (i === activeRef.current) return;
        activeRef.current = i; setActive(i);
      };
      const goToIdx = (i: number) => { target = angleOf(i); vel = 0; if (calm) rot = target; setActiveIdx(i); };

      const addRipple = (cx: number, cy: number, s: number) => {
        if (calm) return;
        const pr = renderer.getPixelRatio();
        ripples[rippleIdx].set(cx * pr, (h - cy) * pr, uTime.value, s);
        rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
      };

      const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
      const pick = (cx: number, cy: number) => {
        ndc.set((cx / w) * 2 - 1, -(cy / h) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(panels, false)[0];
        return hit ? (hit.object.userData.index as number) : -1;
      };

      const local = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
      let lastRipple = { x: -999, y: -999, t: 0 };
      const onDown = (e: PointerEvent) => {
        if (!e.isPrimary) return;
        const [x] = local(e);
        dragging = true; dragX = x; dragRot = target; moved = 0; lastX = x; lastT = performance.now(); vel = 0;
        canvas.setPointerCapture(e.pointerId);
      };
      const onMove = (e: PointerEvent) => {
        const [x, y] = local(e);
        mouse.x = (x / w) * 2 - 1; mouse.y = (y / h) * 2 - 1;
        if (dragging) {
          const dx = x - dragX; moved = Math.max(moved, Math.abs(dx));
          let t = dragRot + (dx / w) * 2.2;
          const lo = angleOf(N - 1), hi = angleOf(0);
          if (t > hi) t = hi + (t - hi) * 0.3; else if (t < lo) t = lo + (t - lo) * 0.3;  // rubber band at the ends
          target = t;
          const now = performance.now(); vel = ((x - lastX) / w) * 2.2 / Math.max(1, now - lastT) * 16; lastX = x; lastT = now;
        } else if (fine) {
          canvas.style.cursor = pick(x, y) >= 0 ? 'pointer' : 'grab';
        }
        // Ripples where the pointer crosses the water (lower part of the view)
        if (y > h * 0.62) {
          const now = uTime.value, d = Math.hypot(x - lastRipple.x, y - lastRipple.y);
          if (d > 60 || now - lastRipple.t > 0.35) { addRipple(x, y, 0.55); lastRipple = { x, y, t: now }; }
        }
      };
      const onUp = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
        const [x, y] = local(e);
        if (moved < 6) {
          addRipple(x, y > h * 0.62 ? y : h * 0.82, 1);
          const i = pick(x, y);
          if (i >= 0) { if (i === activeRef.current) window.location.href = i18n.current.L(`/services#${divisions[i].id}`); else goToIdx(i); }
          return;
        }
        // Throw: carry on with the release speed, then settle on the nearest panel.
        const projected = target + vel * 10;
        const i = Math.round(-projected / STEP + 1);
        goToIdx(Math.max(0, Math.min(N - 1, i)));
      };
      const onLeave = () => { mouse.x = 0; mouse.y = 0; };
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      canvas.addEventListener('pointerleave', onLeave);

      // Two-finger trackpad swipe (and shift + wheel): horizontal movement turns the band, then it settles on a panel.
      // Vertical scrolling is left alone so the page still scrolls.
      let wheelTimer = 0;
      const onWheel = (e: WheelEvent) => {
        const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
        if (Math.abs(dx) < 0.5 || Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY) * 0.6) return;
        e.preventDefault();
        const px = dx * (e.deltaMode === 1 ? 16 : 1);
        let t = target - (px / w) * 2.2;
        const lo = angleOf(N - 1) - STEP * 0.25, hi = angleOf(0) + STEP * 0.25;
        t = Math.max(lo, Math.min(hi, t));
        target = t; vel = 0;
        setActiveIdx(Math.max(0, Math.min(N - 1, Math.round(-t / STEP + 1))));
        clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => goToIdx(Math.max(0, Math.min(N - 1, Math.round(-target / STEP + 1)))), 140);
      };
      canvas.addEventListener('wheel', onWheel, { passive: false });

      const frame = () => {
        raf = 0;
        if (!visible) return;
        uTime.value = (performance.now() - t0) / 1000;
        rot += (target - rot) * (calm ? 1 : dragging ? 0.35 : 0.085);
        band.rotation.y = rot;
        // nearest panel while dragging
        const near = Math.max(0, Math.min(N - 1, Math.round(-rot / STEP + 1)));
        if (dragging) setActiveIdx(near);
        panels.forEach((m, i) => {
          const u = (m.userData as { u: { uActive: { value: number }; uVideoOn: { value: number } } }).u;
          u.uActive.value += ((i === near ? 1 : 0) - u.uActive.value) * 0.12;
          const v = videos[i];
          u.uVideoOn.value += ((v.readyState >= 2 && !calm ? 1 : 0) - u.uVideoOn.value) * 0.08;
        });
        // Mouse parallax
        mouse.sx += (mouse.x - mouse.sx) * 0.06; mouse.sy += (mouse.y - mouse.sy) * 0.06;
        const par = calm ? 0 : 1;
        camera.position.set(mouse.sx * 0.5 * par, 0.35 - mouse.sy * 0.22 * par, R + camDist);
        camera.lookAt(0, -0.62, 0);
        uCam.value.copy(camera.position);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };
      const setVisible = (v: boolean) => {
        visible = v;
        videos.forEach((vid) => { if (v && !calm) vid.play().catch(() => {}); else vid.pause(); });
        if (v && !raf) raf = requestAnimationFrame(frame);
      };
      const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
      io.observe(wrap);

      engine.current = {
        goTo: goToIdx,
        setVisible,
        destroy: () => {
          io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf);
          canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
          canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp); canvas.removeEventListener('pointerleave', onLeave);
          canvas.removeEventListener('wheel', onWheel); clearTimeout(wheelTimer);
          videos.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
          disposables.forEach((d) => d.dispose());
          renderer.dispose();
        },
      };
    };

    return () => { disposed = true; start.disconnect(); engine.current?.destroy(); engine.current = null; };
  }, []);

  const d = divisions[active];

  if (fallback) {
    return (
      <ul className="wc-fallback">
        <style>{CSS}</style>
        {divisions.map((div) => (
          <li key={div.id}><a className="wc-fb-card" href={L(`/services#${div.id}`)}>
            {lite
              ? <img src={POSTERS[div.id]} alt="" aria-hidden="true" loading="lazy" />
              : <video src={VIDEOS[div.id]} poster={POSTERS[div.id]} muted loop playsInline autoPlay preload="none" aria-hidden="true" />}
            <span><b>{t(div.shortName)}</b><small>{t('{n} services', { n: servicesIn(div.id).length })}</small></span>
          </a></li>
        ))}
      </ul>
    );
  }

  return (
    <div className="wc" onKeyDown={(e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(activeRef.current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(activeRef.current - 1); }
    }}>
      <style>{CSS}</style>
      <div ref={wrapRef} className="wc-stage">
        <canvas ref={canvasRef} className="wc-canvas" aria-hidden="true" />
      </div>
      <div className="wc-bar">
        <button type="button" className="wc-arrow" aria-label={t('Previous service')} disabled={active === 0} onClick={() => goTo(active - 1)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <div className="wc-caption" aria-live="polite">
          <a className="wc-link" href={L(`/services#${d.id}`)}>
            <span className="sr-only">{t(d.name)}. </span>
            <span className="wc-sub">{t(d.card)} <span className="wc-more">{t('Explore')}</span></span>
          </a>
          <div className="wc-dots">
            {divisions.map((div, i) => (
              <button key={div.id} type="button" className="wc-dot" aria-label={t('Show {name}', { name: t(div.name) })} aria-current={i === active} onClick={() => goTo(i)} />
            ))}
          </div>
        </div>
        <button type="button" className="wc-arrow" aria-label={t('Next service')} disabled={active === N - 1} onClick={() => goTo(active + 1)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
        </button>
      </div>
    </div>
  );
}

const CSS = `
.wc { position: relative; }
.wc-stage { position: relative; height: clamp(340px, min(66svh, 52vw), 860px); touch-action: pan-y; }
.wc-canvas { display: block; width: 100%; height: 100%; cursor: grab; touch-action: pan-y; }
.wc-canvas:active { cursor: grabbing; }
.wc-bar { display: flex; align-items: center; justify-content: center; gap: clamp(16px, 4vw, 48px); padding: 4px 24px 0; }
.wc-caption { display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 0; max-width: 560px; text-align: center; }
.wc-link { color: #F5F5F7; text-decoration: none; display: block; }
.wc-name { display: block; font-size: clamp(21px, 2vw, 28px); font-weight: 600; letter-spacing: -0.02em; line-height: 1.15; }
.wc-sub { display: block; font-size: 17px; line-height: 1.4; color: #A1A1A6; }
.wc-more { color: #2997FF; white-space: nowrap; }
.wc-more::after { content: ' ›'; }
@media (hover: hover) { .wc-link:hover .wc-more { text-decoration: underline; } }
.wc-dots { display: flex; gap: 2px; }
.wc-dot { position: relative; width: 24px; height: 20px; border: 0; padding: 0; background: none; cursor: pointer; }
.wc-dot::before { content: ''; position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 4px; background: rgba(255,255,255,.35);
  transition: width .4s cubic-bezier(.22,1,.36,1), margin .4s cubic-bezier(.22,1,.36,1), background .3s; }
.wc-dot[aria-current="true"] { width: 40px; }
.wc-dot[aria-current="true"]::before { width: 28px; margin-left: -14px; background: #fff; }
.wc-arrow { flex: none; width: 48px; height: 48px; border-radius: 50%; border: 0; display: grid; place-items: center; cursor: pointer;
  background: #fff; color: #1D1D1F; transition: transform .3s cubic-bezier(.22,1,.36,1), opacity .3s; }
.wc-arrow:hover:not(:disabled) { transform: scale(1.06); }
.wc-arrow:disabled { opacity: .25; cursor: default; }
.wc-arrow:focus-visible, .wc-dot:focus-visible, .wc-link:focus-visible { outline: 2px solid #2997FF; outline-offset: 4px; }
@media (max-width: 600px) {
  .wc-stage { height: clamp(320px, 100vw, 460px); }
  .wc-arrow { width: 40px; height: 40px; }
  .wc-sub { font-size: 14px; }
}
@media (prefers-reduced-motion: reduce) { .wc-dot::before, .wc-arrow { transition: none; } }

.wc-fallback { list-style: none; margin: 0; padding: 0 30px; display: grid; gap: 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.wc-fb-card { position: relative; display: block; border-radius: 22px; overflow: hidden; aspect-ratio: 4 / 5; color: #fff; text-decoration: none; }
.wc-fb-card video, .wc-fb-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wc-fb-card span { position: absolute; left: 20px; bottom: 18px; display: flex; flex-direction: column; }
.wc-fb-card b { font-size: 22px; } .wc-fb-card small { color: rgba(255,255,255,.8); }
@media (max-width: 734px) { .wc-fallback { grid-template-columns: 1fr; padding: 0 16px; } }
`;
