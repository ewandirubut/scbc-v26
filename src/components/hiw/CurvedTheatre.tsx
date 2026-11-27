'use client';
// How it works: a full-screen curved "theatre" screen (WebGL) playing the six-step film, standing on a dark
// reflective floor. The screen bends toward you like a cinema screen; on entry it opens from a flatter, smaller
// screen to the full curve. Mouse moves the camera a little. Captions under the screen follow the film
// (one step per segment) and the step bar lets you jump to a step.
// Fallbacks: no WebGL plays the film flat; reduced motion shows the poster and no motion.
import { useCallback, useEffect, useRef, useState } from 'react';

type Step = { title: string; body: string };
type Props = { src: string; poster: string; steps: Step[]; seg: number; kicker: string; title: string };

const VERT = /* glsl */`
uniform float uCurve; uniform float uR; uniform float uMirror; uniform float uFloor;
varying vec2 vUv; varying float vY; varying float vEdge;
void main() {
  vUv = uv;
  float th = position.x / uR;
  vec3 bent = vec3(uR * sin(th), position.y, uR - uR * cos(th));
  vec3 p = mix(position, bent, uCurve);
  if (uMirror > 0.5) p.y = 2.0 * uFloor - p.y;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vY = w.y; vEdge = abs(uv.x - 0.5) * 2.0;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */`
uniform sampler2D uTex; uniform float uMirror; uniform float uFloor; uniform float uH; uniform float uOpen;
varying vec2 vUv; varying float vY; varying float vEdge;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb;
  c *= mix(1.0, 0.72, smoothstep(0.55, 1.0, vEdge));           // edges a touch darker, like a lit screen
  if (uMirror > 0.5) {
    float d = (uFloor - vY) / uH;
    c *= (1.0 - smoothstep(0.0, 0.55, d)) * 0.32;
    c *= vec3(0.9, 0.95, 1.05);
  }
  gl_FragColor = vec4(c * uOpen, 1.0);
}`;

export default function CurvedTheatre({ src, poster, steps, seg, kicker, title }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [flat, setFlat] = useState(false);

  // Captions follow the film
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const tick = () => setIdx(Math.min(steps.length - 1, Math.floor(v.currentTime / seg)));
    v.addEventListener('timeupdate', tick);
    return () => v.removeEventListener('timeupdate', tick);
  }, [seg, steps.length]);

  useEffect(() => {
    const el = wrap.current, cv = canvas.current, v = video.current;
    if (!el || !cv || !v) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false, cleanup = () => {};
    // Data saver or a low-memory phone: skip the 3D screen and show the flat video.
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const lite = !!nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2;

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused.current && !calm) v.play().catch(() => {});
      else if (!e.isIntersecting) v.pause();
      state.visible = e.isIntersecting;
      if (e.isIntersecting && !state.started) state.started = performance.now();
      state.kick?.();
    }, { threshold: 0.2 });
    const state: { visible: boolean; started: number; kick?: () => void } = { visible: false, started: 0 };
    io.observe(el);

    (async () => {
      if (lite) { setFlat(true); return; }
      const THREE = await import('three');
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch { setFlat(true); return; }
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      renderer.setClearColor(0x000000, 1);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 2, 0.1, 100);
      const W = 10, H = W * 9 / 21, ARC = 2.2, R = W / ARC, FLOOR = -H / 2 - 0.06;
      const tex = new THREE.VideoTexture(v); tex.colorSpace = THREE.NoColorSpace;
      const ptex = new THREE.TextureLoader().load(poster); ptex.colorSpace = THREE.NoColorSpace;
      const geo = new THREE.PlaneGeometry(W, H, 120, 1);
      const shared = { uCurve: { value: calm ? 1 : 0.25 }, uR: { value: R }, uFloor: { value: FLOOR }, uH: { value: H }, uOpen: { value: calm ? 1 : 0 } };
      const mk = (mirror: number) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
        uniforms: { ...shared, uTex: { value: calm ? ptex : tex }, uMirror: { value: mirror } } });
      const screen = new THREE.Mesh(geo, mk(0)), refl = new THREE.Mesh(geo, mk(1));
      scene.add(screen, refl);

      let w = 1, h = 1, D = 10;
      const resize = () => {
        w = el.clientWidth; h = el.clientHeight;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        // Theatre framing: the whole curved screen, ends included, spans ~96% of the width, so the bend reads.
        const ex = R * Math.sin(ARC / 2), ez = R - R * Math.cos(ARC / 2);
        D = ez + ex / (0.96 * camera.aspect * t);
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(el);
      const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
      const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1; };
      const onLeave = () => { mouse.x = 0; mouse.y = 0; };
      el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave);
      const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

      let raf = 0;
      const frame = () => {
        raf = 0;
        if (!state.visible) return;
        const k = calm ? 1 : ease(state.started ? (performance.now() - state.started) / 1800 : 0);
        // poster until the film has a frame to show
        const live = !calm && v.readyState >= 2 ? tex : ptex;
        (screen.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms.uTex.value = live;
        (refl.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms.uTex.value = live;
        shared.uCurve.value = 0.25 + 0.75 * k;
        shared.uOpen.value = calm ? 1 : Math.min(1, k * 1.6);
        mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
        const par = calm ? 0 : 1;
        camera.position.set(mouse.sx * 0.6 * par, 0.2 - mouse.sy * 0.25 * par, D * (1.3 - 0.3 * k));
        camera.lookAt(0, -0.35, 0);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };
      state.kick = () => { if (state.visible && !raf) raf = requestAnimationFrame(frame); };
      state.kick();

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect();
        el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave);
        geo.dispose(); (screen.material as InstanceType<typeof THREE.ShaderMaterial>).dispose(); (refl.material as InstanceType<typeof THREE.ShaderMaterial>).dispose();
        tex.dispose(); ptex.dispose(); renderer.dispose();
      };
    })();
    return () => { disposed = true; io.disconnect(); cleanup(); };
  }, [poster]);

  const toggle = () => {
    const v = video.current; if (!v) return;
    if (v.paused) { userPaused.current = false; v.play().catch(() => {}); } else { userPaused.current = true; v.pause(); }
  };
  const jump = useCallback((i: number) => {
    const v = video.current; if (!v) return;
    v.currentTime = i * seg + 0.05; setIdx(i);
    if (v.paused && !userPaused.current) v.play().catch(() => {});
  }, [seg]);

  const s = steps[idx];
  return (
    <section className="ct s-black" aria-labelledby="ct-title">
      <style>{CSS}</style>
      <div className="ct-head">
        <p className="ct-kicker">{kicker}</p>
        <h2 id="ct-title" className="ct-title">{title}</h2>
      </div>
      <div ref={wrap} className="ct-stage">
        <canvas ref={canvas} className="ct-canvas" aria-hidden="true" style={{ display: flat ? 'none' : 'block' }} />
        <video ref={video} className={flat ? 'ct-flat' : 'ct-src'} src={src} poster={poster} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
        <button type="button" className="ct-toggle" onClick={toggle} aria-label={playing ? 'Pause film' : 'Play film'}>
          {playing
            ? <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" /><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" /></svg>
            : <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 2.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L5.7 2.1a.8.8 0 0 0-1.2.7z" fill="currentColor" /></svg>}
        </button>
      </div>
      <div className="ct-caption" aria-live="polite">
        <div className="ct-steps" role="group" aria-label="Jump to a step">
          {steps.map((st, i) => (
            <button key={st.title} type="button" className={`ct-step ${i === idx ? 'on' : ''} ${i < idx ? 'done' : ''}`} aria-label={`Step ${i + 1}: ${st.title}`} aria-current={i === idx} onClick={() => jump(i)}>
              <span style={i === idx ? { animationDuration: `${seg}s`, animationPlayState: playing ? 'running' : 'paused' } : undefined} />
            </button>
          ))}
        </div>
        <p key={idx} className="ct-now"><b>{String(idx + 1).padStart(2, '0')}</b> {s.title}<span>{s.body}</span></p>
      </div>
    </section>
  );
}

const CSS = `
/* Full screen: the curved screen fills the viewport; title and captions sit over it on soft dark fades */
.ct { position: relative; height: max(560px, 100svh); background: #000; color: #F5F5F7; overflow: clip; animation: none !important; }
.ct::after { content: ''; position: absolute; z-index: 1; left: 0; right: 0; bottom: 0; height: 42%; pointer-events: none;
  background: linear-gradient(0deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.45) 55%, rgba(0,0,0,0) 100%); }
/* Title bottom-left, captions bottom-right: nothing sits over the people in the film */
.ct-head { position: absolute; z-index: 2; left: clamp(24px, 4vw, 64px); bottom: clamp(32px, 6svh, 64px); max-width: min(52%, 720px); text-align: left; pointer-events: none; }
.ct-head .ct-title { font-size: clamp(36px, 4.4vw, 76px); text-shadow: 0 2px 30px rgba(0,0,0,.4); }
.ct-kicker { margin: 0 0 8px; font-size: 17px; font-weight: 600; color: #2997FF; }
.ct-title { margin: 0; font-size: clamp(40px, 5.6vw, 88px); line-height: 1.02; font-weight: 600; letter-spacing: -0.04em; }
.ct-stage { position: absolute; inset: 0; }
.ct-canvas { width: 100%; height: 100%; }
.ct-src { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.ct-flat { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.ct-toggle { position: absolute; z-index: 3; right: clamp(16px, 3vw, 40px); top: clamp(16px, 3svh, 28px); width: 40px; height: 40px; border-radius: 50%; border: 0; display: grid; place-items: center;
  cursor: pointer; color: #1D1D1F; background: rgba(232,232,237,.8); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.ct-toggle:focus-visible, .ct-step:focus-visible { outline: 3px solid #2997FF; outline-offset: 3px; }
.ct-caption { position: absolute; z-index: 2; right: clamp(24px, 4vw, 64px); bottom: clamp(32px, 6svh, 64px); width: min(40%, 440px); text-align: left; }
.ct-steps { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
.ct-step { position: relative; height: 18px; border: 0; padding: 0; background: none; cursor: pointer; }
.ct-step::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 3px; margin-top: -1.5px; border-radius: 2px; background: rgba(255,255,255,.22); }
.ct-step span { position: absolute; left: 0; top: 50%; height: 3px; margin-top: -1.5px; border-radius: 2px; background: #fff; width: 0; }
.ct-step.done span { width: 100%; }
.ct-step.on span { animation: ct-fill linear forwards; }
@keyframes ct-fill { from { width: 0; } to { width: 100%; } }
.ct-now { margin: 14px 0 0; font-size: clamp(20px, 1.7vw, 26px); font-weight: 600; letter-spacing: -0.02em; animation: ct-in .5s cubic-bezier(.22,1,.36,1); }
.ct-now b { color: #2997FF; font-weight: 600; margin-right: 6px; font-variant-numeric: tabular-nums; }
.ct-now span { display: block; margin-top: 8px; font-size: 17px; font-weight: 400; line-height: 1.45; letter-spacing: 0; color: #A1A1A6; }
@keyframes ct-in { from { opacity: 0; transform: translateY(8px); } }
@media (max-width: 734px) {
  .ct { height: max(520px, 100svh); }
  .ct::after { display: none; }
  .ct-head { left: 0; right: 0; bottom: auto; top: 0; max-width: none; text-align: center; padding: calc(var(--nav-h, 52px) + 28px) 20px 0; }
  .ct-caption { left: 0; right: 0; width: auto; bottom: 28px; padding: 0 20px; text-align: center; }
  .ct-toggle { top: auto; bottom: 150px; }
  .ct-now span { font-size: 15px; }
}
@media (prefers-reduced-motion: reduce) { .ct-now { animation: none; } .ct-step.on span { animation: none; width: 100%; } }
`;
