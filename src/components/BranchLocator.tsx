'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Map as LMap, Marker as LMarker, CircleMarker as LCircleMarker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { offices, type Office } from '@/content/site';

// Branch locator for /contact: interactive map + searchable list, Near Me, directions, copy address.
// Leaflet loads only when the section nears the viewport, so it never weighs on first paint.

type Filter = 'all' | 'Head office' | 'Branch';
type Coords = { lat: number; lng: number };

// OSM standard tiles: keyless, attribution required. Fine for this traffic level; switch to a keyed provider
// (MapTiler, Stadia) if the tile usage policy ever becomes a concern.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const fullAddress = (o: Office) => `${o.street}, ${o.locality}${o.postalCode ? ` ${o.postalCode}` : ''}, Sri Lanka`;
const directionsUrl = (o: Office) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress(o))}`;
const phoneHref = (p: Office['phones'][number]) => (p.label.startsWith('WhatsApp') ? `https://wa.me/${p.tel!.slice(1)}` : `tel:${p.tel}`);

function km(a: Coords, b: Coords) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}
const fmtKm = (d: number) => (d < 10 ? `${d.toFixed(1)} km` : `${Math.round(d)} km`);

/** Open/closed right now in Sri Lanka time (all offices keep Asia/Colombo hours). */
function openNow(o: Office, now: Date) {
  if (!o.opens || !o.closes) return null;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const hm = `${get('hour')}:${get('minute')}`;
  return o.days.includes(get('weekday')) && hm >= o.opens && hm < o.closes;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function popupHtml(o: Office) {
  return `<div class="bl-pop"><p class="bl-pop-type">${esc(o.type)}</p><p class="bl-pop-name">${esc(o.name)}</p>`
    + `<p class="bl-pop-addr">${esc(o.street)}<br>${esc(o.locality)}${o.postalCode ? ` ${esc(o.postalCode)}` : ''}</p>`
    + `<a class="bl-pop-link" href="${esc(directionsUrl(o))}" target="_blank" rel="noopener">Get directions ›</a></div>`;
}

export default function BranchLocator() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<string | null>(null);
  const [me, setMe] = useState<Coords | null>(null);
  const [geoState, setGeoState] = useState<'idle' | 'busy' | 'error'>('idle');
  const [copied, setCopied] = useState<string | null>(null);
  const [now, setNow] = useState<Date | null>(null); // client-only, avoids hydration mismatch

  const section = useRef<HTMLDivElement>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const markers = useRef<Record<string, LMarker>>({});
  const meMarker = useRef<LCircleMarker | null>(null);
  const items = useRef<Record<string, HTMLLIElement | null>>({});
  const L = useRef<typeof import('leaflet') | null>(null);

  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 60_000); return () => clearInterval(t); }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = offices
      .filter((o) => filter === 'all' || o.type === filter)
      .filter((o) => !q || [o.name, o.type, o.street, o.locality, o.postalCode ?? ''].join(' ').toLowerCase().includes(q))
      .map((o) => ({ o, dist: me ? km(me, o.pin) : null }));
    if (me) list.sort((a, b) => a.dist! - b.dist!);
    return list;
  }, [query, filter, me]);

  const fitTo = useCallback((ids: string[], withMe: boolean) => {
    const m = map.current, lf = L.current;
    if (!m || !lf) return;
    const pts: [number, number][] = offices.filter((o) => ids.includes(o.id)).map((o) => [o.pin.lat, o.pin.lng]);
    if (withMe && me) pts.push([me.lat, me.lng]);
    if (pts.length === 0) return;
    if (pts.length === 1) m.flyTo(pts[0], 15, { duration: 0.8 });
    else m.flyToBounds(lf.latLngBounds(pts), { padding: [48, 48], duration: 0.8, maxZoom: 14 });
  }, [me]);

  // Lazy-init the map when the section nears the viewport.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let cancelled = false;
    let ro: ResizeObserver | null = null;
    const init = async () => {
      if (map.current || !mapEl.current) return;
      const lf = await import('leaflet');
      if (cancelled || !mapEl.current) return;
      L.current = lf;
      const m = lf.map(mapEl.current, {
        scrollWheelZoom: false, // never hijack page scroll
        dragging: !lf.Browser.mobile, // one-finger page scroll stays page scroll on phones
        zoomControl: true, attributionControl: true,
      });
      lf.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(m);
      offices.forEach((o) => {
        const icon = lf.divIcon({
          className: 'bl-pin-wrap',
          html: `<span class="bl-pin${o.type === 'Head office' ? ' bl-pin-hq' : ''}"><span class="bl-pin-dot"></span></span>`,
          iconSize: [34, 42], iconAnchor: [17, 40], popupAnchor: [0, -36],
        });
        const mk = lf.marker([o.pin.lat, o.pin.lng], { icon, title: o.name, keyboard: true, riseOnHover: true })
          .bindPopup(popupHtml(o), { closeButton: false, offset: [0, 0] })
          .addTo(m);
        mk.on('click', () => setActive(o.id));
        markers.current[o.id] = mk;
      });
      m.fitBounds(lf.latLngBounds(offices.map((o) => [o.pin.lat, o.pin.lng] as [number, number])), { padding: [48, 48] });
      map.current = m;
      // The map follows the list height, so redraw tiles when the list grows or shrinks (search / filter).
      ro = new ResizeObserver(() => m.invalidateSize());
      ro.observe(mapEl.current);
    };
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); init(); } }, { rootMargin: '400px 0px' });
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); ro?.disconnect(); map.current?.remove(); map.current = null; markers.current = {}; };
  }, []);

  // Sync markers with search/filter results.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const ids = new Set(visible.map((v) => v.o.id));
    Object.entries(markers.current).forEach(([id, mk]) => {
      if (ids.has(id)) { if (!m.hasLayer(mk)) mk.addTo(m); } else mk.remove();
    });
  }, [visible]);

  // Highlight the active marker and bring its list card into view.
  useEffect(() => {
    Object.entries(markers.current).forEach(([id, mk]) => mk.getElement()?.classList.toggle('bl-pin-active', id === active));
  }, [active]);

  const select = (o: Office) => {
    setActive(o.id);
    const m = map.current, mk = markers.current[o.id];
    if (!m || !mk) return;
    m.flyTo([o.pin.lat, o.pin.lng], 15, { duration: 0.8 });
    m.once('moveend', () => mk.openPopup());
  };

  const nearMe = () => {
    if (!('geolocation' in navigator)) { setGeoState('error'); return; }
    setGeoState('busy');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setMe(c); setGeoState('idle');
        const m = map.current, lf = L.current;
        if (m && lf) {
          meMarker.current?.remove();
          meMarker.current = lf.circleMarker([c.lat, c.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#0071E3', fillOpacity: 1 })
            .bindTooltip('You are here').addTo(m);
          const nearest = [...offices].sort((a, b) => km(c, a.pin) - km(c, b.pin))[0];
          setActive(nearest.id);
          m.flyToBounds(lf.latLngBounds([[c.lat, c.lng], [nearest.pin.lat, nearest.pin.lng]]), { padding: [56, 56], duration: 0.8, maxZoom: 14 });
        }
      },
      () => setGeoState('error'),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const copy = async (o: Office) => {
    try { await navigator.clipboard.writeText(fullAddress(o)); setCopied(o.id); setTimeout(() => setCopied((c) => (c === o.id ? null : c)), 1800); } catch { /* clipboard blocked: ignore */ }
  };

  const reset = () => { setQuery(''); setFilter('all'); setActive(null); map.current?.closePopup(); fitTo(offices.map((o) => o.id), true); };

  return (
    <div ref={section} className="bl">
      <style>{CSS}</style>

      <div className="bl-bar">
        <label className="bl-search">
          <span className="sr-only">Search branches</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by town, road or branch" autoComplete="off" />
        </label>
        <div className="bl-chips" role="group" aria-label="Filter offices">
          {(['all', 'Head office', 'Branch'] as Filter[]).map((f) => (
            <button key={f} type="button" className="bl-chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'Branch' ? 'Branches' : f}
            </button>))}
        </div>
        <button type="button" className="bl-near" onClick={nearMe} disabled={geoState === 'busy'}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path d="M21 3 3 10.5l7.5 2.5L13 21z" fill="currentColor" /></svg>
          {geoState === 'busy' ? 'Locating…' : me ? 'Update my location' : 'Near me'}
        </button>
      </div>
      <p className="bl-status" role="status" aria-live="polite">
        {geoState === 'error' ? 'We couldn’t get your location. Allow location access or search by town instead.'
          : me ? `Sorted by distance from you. Nearest: ${visible[0]?.o.name ?? '—'}.` : ''}
      </p>

      <div className="bl-grid">
        <ul className="bl-list" aria-label="Offices">
          {visible.length === 0 && (
            <li className="bl-empty">No office matches “{query}”. <button type="button" className="bl-linkbtn" onClick={reset}>Show all offices</button></li>
          )}
          {visible.map(({ o, dist }) => {
            const open = now ? openNow(o, now) : null;
            return (
              <li key={o.id} ref={(el) => { items.current[o.id] = el; }} data-office={o.analyticsId}
                className={`bl-card${active === o.id ? ' bl-card-active' : ''}`}>
                <button type="button" className="bl-card-head" onClick={() => select(o)} aria-label={`Show ${o.name} on the map`}>
                  <span className="bl-meta">
                    <span className={`bl-type${o.type === 'Head office' ? ' bl-type-hq' : ''}`}>{o.type}</span>
                    {open !== null && <span className={`bl-open${open ? ' is-open' : ''}`}>{open ? 'Open now' : 'Closed now'}</span>}
                    {dist !== null && <span className="bl-dist">{fmtKm(dist)}</span>}
                  </span>
                  <span className="bl-name">{o.name}</span>
                </button>
                <address className="bl-addr">{o.street}<br />{o.locality}{o.postalCode ? ` ${o.postalCode}` : ''}</address>
                <p className="bl-hours">{o.hours}</p>
                <ul className="bl-phones">
                  {o.phones.filter((p) => p.tel).map((p) => <li key={p.label}><a className="link" href={phoneHref(p)}>{p.label}</a></li>)}
                </ul>
                <div className="bl-actions">
                  <a className="bl-act bl-act-primary" href={directionsUrl(o)} target="_blank" rel="noopener">Directions</a>
                  <button type="button" className="bl-act" onClick={() => copy(o)}>{copied === o.id ? 'Copied' : 'Copy address'}</button>
                  <a className="bl-act" href={o.mapUrl} target="_blank" rel="noopener">Google Maps</a>
                </div>
              </li>);
          })}
        </ul>

        <div className="bl-map-wrap">
          <div ref={mapEl} className="bl-map" role="region" aria-label="Map of Deo Matrix offices" />
          <button type="button" className="bl-fit" onClick={reset}>Show all</button>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.bl { --bl-r: 22px; }
.bl-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.bl-search { flex: 1 1 260px; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px;
  border-radius: 980px; background: var(--bg); border: 1px solid var(--border); color: var(--muted); }
.bl-search:focus-within { border-color: var(--action); box-shadow: 0 0 0 3px color-mix(in srgb, var(--action) 20%, transparent); }
.bl-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--text); font: inherit; font-size: 15px; }
.bl-chips { display: flex; gap: 4px; padding: 3px; border-radius: 980px; background: var(--bg); border: 1px solid var(--border); }
.bl-chip { min-height: 36px; padding: 0 14px; border: 0; border-radius: 980px; background: transparent; color: var(--muted);
  font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; transition: background .2s, color .2s; }
.bl-chip[aria-pressed="true"] { background: var(--text); color: var(--bg); }
.bl-near { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 18px; border-radius: 980px;
  border: 0; background: var(--action); color: #fff; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.bl-near:hover { background: var(--action-hover); }
.bl-near:disabled { opacity: .7; cursor: progress; }
.bl-status { min-height: 20px; margin: 10px 4px 6px; font-size: 13px; color: var(--muted); }

.bl-grid { display: grid; grid-template-columns: minmax(300px, 380px) 1fr; gap: 16px; align-items: stretch; }
.bl-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; align-content: start; }
.bl-card { padding: 18px 20px; border-radius: var(--bl-r); background: var(--bg); border: 1px solid transparent;
  box-shadow: 0 1px 2px rgba(0,0,0,.04);
  transition: border-color .25s, box-shadow .35s var(--ease,ease), transform .35s var(--ease,ease); }
/* Minimal depth on hover: small lift + softer, deeper shadow. No motion tied to scroll. */
@media (hover: hover) { .bl-card:hover { transform: translateY(-2px); box-shadow: 0 1px 2px rgba(0,0,0,.04), 0 12px 28px -10px rgba(0,0,0,.16); } }
.bl-card-active { border-color: var(--action); box-shadow: 0 1px 2px rgba(0,0,0,.04), 0 12px 28px -10px rgba(0,0,0,.16); }
.bl-card-head { display: block; width: 100%; padding: 0; border: 0; background: none; text-align: left; font: inherit; color: inherit; cursor: pointer; }
.bl-card-head:focus-visible { outline: 3px solid var(--action); outline-offset: 4px; border-radius: 8px; }
.bl-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.bl-type, .bl-open, .bl-dist { font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 980px; background: var(--surface); color: var(--muted); }
.bl-type-hq { background: var(--text); color: var(--bg); }
.bl-open.is-open { background: #E3F6E8; color: #1E7B3A; }
.bl-dist { background: color-mix(in srgb, var(--action) 12%, transparent); color: var(--action); }
.bl-name { display: block; margin-top: 8px; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; }
.bl-addr { margin-top: 6px; font-style: normal; font-size: 15px; line-height: 1.45; }
.bl-hours { margin: 6px 0 0; font-size: 14px; color: var(--muted); }
.bl-phones { list-style: none; margin: 8px 0 0; padding: 0; font-size: 14px; display: grid; gap: 2px; }
.bl-phones a { display: inline-flex; min-height: 32px; align-items: center; }
.bl-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.bl-act { display: inline-flex; align-items: center; min-height: 36px; padding: 0 14px; border-radius: 980px;
  border: 1px solid var(--border); background: transparent; color: var(--text); font: inherit; font-size: 13px; font-weight: 500;
  text-decoration: none; cursor: pointer; }
.bl-act:hover { border-color: var(--text); }
.bl-act-primary { background: var(--text); color: var(--bg); border-color: var(--text); }
.bl-empty { padding: 18px 20px; border-radius: var(--bl-r); background: var(--bg); color: var(--muted); font-size: 15px; }
.bl-linkbtn { border: 0; background: none; padding: 0; color: var(--action); font: inherit; cursor: pointer; }

/* Map scrolls with the page and matches the card list height (no sticky). */
.bl-map-wrap { position: relative; min-height: 420px; border-radius: var(--bl-r); overflow: hidden; background: #E8E8ED; isolation: isolate; }
.bl-map { position: absolute; inset: 0; }
.bl-fit { position: absolute; z-index: 500; top: 12px; right: 12px; min-height: 36px; padding: 0 14px; border-radius: 980px;
  border: 0; background: rgba(255,255,255,.92); color: #1D1D1F; font: inherit; font-size: 13px; font-weight: 600;
  box-shadow: 0 2px 10px rgba(0,0,0,.15); cursor: pointer; }
.bl .leaflet-container { font: inherit; }
.bl .leaflet-tile-pane { filter: grayscale(.85) contrast(.95) brightness(1.04); }
.bl .leaflet-control-attribution { font-size: 11px; line-height: 1.4; }
.bl .leaflet-control-zoom { border: 0 !important; box-shadow: 0 2px 10px rgba(0,0,0,.15) !important; border-radius: 12px !important; overflow: hidden; }
.bl .leaflet-control-zoom a { width: 36px; height: 36px; line-height: 36px; color: #1D1D1F; }

.bl-pin-wrap { background: none; border: 0; }
.bl-pin { position: relative; display: block; width: 34px; height: 34px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg);
  background: #1D1D1F; box-shadow: 0 4px 12px rgba(0,0,0,.3); transition: transform .2s, background .2s; }
.bl-pin-hq { background: #0071E3; }
.bl-pin-dot { position: absolute; inset: 11px; border-radius: 50%; background: #fff; }
.bl-pin-active .bl-pin { transform: rotate(-45deg) scale(1.18); background: #0071E3; }
.bl .leaflet-popup-content-wrapper { border-radius: 16px; box-shadow: 0 8px 30px rgba(0,0,0,.18); }
.bl .leaflet-popup-content { margin: 14px 16px; }
.bl-pop-type { margin: 0; font-size: 12px; font-weight: 600; color: #6E6E73; }
.bl-pop-name { margin: 2px 0 4px; font-size: 16px; font-weight: 600; color: #1D1D1F; }
.bl-pop-addr { margin: 0 0 8px; font-size: 13px; line-height: 1.4; color: #1D1D1F; }
.bl-pop-link { font-size: 13px; font-weight: 600; color: #0071E3 !important; text-decoration: none; }

@media (max-width: 899px) {
  .bl-grid { grid-template-columns: 1fr; }
  .bl-map-wrap { order: -1; height: 340px; min-height: 0; }
  .bl-chips { flex: 1 1 auto; }
  .bl-chip { flex: 1; }
  .bl-near { flex: 1 1 auto; justify-content: center; }
}
@media (prefers-reduced-motion: reduce) { .bl-pin, .bl-card, .bl-chip { transition: none; } .bl-card:hover { transform: none; } }
`;
