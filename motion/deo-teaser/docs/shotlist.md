# Deo Matrix hero teaser: shot list

Re-render (from `motion/`, after `npm i`): `node deo-teaser/render.mjs --format 16x9 --video` (and `--format 9x16`),
`--contact` for a contact sheet, `--at 7.99` for the end-card still. The web files in `public/` are re-encoded from
`out/deo-teaser/master_*.mp4` with `ffmpeg -an -c:v libx264 -crf 24 -movflags +faststart`.

Home hero only. Silent, plays once, holds the last frame (logo centred, DEO MATRIX). 8 s, 30 fps,
16:9 (1920x1080, desktop) and 9:16 (1080x1920, phone). One beat = 0.5 s (120 BPM grid, no audio).

Copy is the site's own: the services (registration, tax, audit, compliance), "35 services", the three
division names and the tagline "Strategy. Solutions. Success." Faces: Host Grotesk 700 (display),
Host Grotesk 500 (UI). Accent: #0071E3 / #2997FF on black and white.

Flash safety (WCAG 2.3.1): at most two cuts a second, and full-frame ground changes (black, blue,
white) at most once a second. The hero shows the end card as a still under reduced motion.

Safe area: the hero is the film alone, so everything centres on the frame and stays inside what
object-fit: cover keeps on a 4:3 tablet, a 16:10 laptop and a 9:19.5 phone.

| # | Beats | Seconds | Shot | Ground | Motion |
|---|-------|---------|------|--------|--------|
| 1 | 0-1 | 0.0-0.5 | Blue line scans across; an extreme close-up of the 3D metal mark | black | line wipes left to right, the mark turns through frame |
| 2 | 1-2 | 0.5-1.0 | REGISTER. | black | word slams in from 1.25x (log zoom), settles |
| 3 | 2-3 | 1.0-1.5 | FILE. | blue | words stack from below on a hard mask |
| 4 | 3-4 | 1.5-2.0 | AUDIT. | white | horizontal whip: letters slide in left, staggered |
| 5 | 4-5 | 2.0-2.5 | COMPLY. | black | split top/bottom halves close together |
| 6 | 5-6 | 2.5-3.0 | 35 / SERVICES | black | the number counts 0 to 35 |
| 7 | 6-8 | 3.0-4.0 | Corporate Legal / Income Tax / Accounts & Assurance | black | three lines cut in on each half-beat, the blue bar steps down |
| 8 | 8-9 | 4.0-4.5 | Strategy. | black | left-aligned, huge, slides up |
| 9 | 9-10 | 4.5-5.0 | Solutions. | blue | centred, tracks in |
| 10 | 10-11 | 5.0-5.5 | Success. | black | right-aligned, slides down |
| 11 | 11-13 | 5.5-6.5 | The two links join in the centre | black | 3D white metal links (logo3d.mjs) fly in from opposite corners, lock, turn to face front; gloss sweep on the lock |
| 12 | 13-16 | 6.5-8.0 | DEO MATRIX under the logo | black | letters drop in one by one, tracking settles; then the hold |
