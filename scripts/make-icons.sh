#!/usr/bin/env bash
# Regenerates logo/icon assets from assets-src/logo-matrix.png. Needs ImageMagick 6 (convert) and potrace.
set -euo pipefail
cd "$(dirname "$0")/.."
T=$(mktemp -d); SRC=assets-src/logo-matrix.png
convert "$SRC" -colorspace gray -fuzz 10% -trim +repage "$T/trim.png"
convert "$T/trim.png" -threshold 50% "$T/mark.pbm" && potrace -s --tight -o "$T/mark.svg" "$T/mark.pbm"
python3 - "$T/mark.svg" <<'PY'
import re,sys
s=open(sys.argv[1]).read()
vb=re.search(r'viewBox="([^"]+)"',s).group(1); tr=re.search(r'<g transform="([^"]+)"',s).group(1)
d=' '.join(' '.join(p.split()) for p in re.findall(r'<path d="([^"]+)"',s,re.S))
mk=lambda f:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><g transform="{tr}" fill="{f}"><path d="{d}"/></g></svg>\n'
open('public/logo-mark.svg','w').write(mk('#1D1D1F')); open('public/logo-mark-white.svg','w').write(mk('#F5F5F7'))
w,h=[float(x) for x in vb.split()[2:]]; side=max(w,h)+120; ox=(side-w)/2; oy=(side-h)/2
open('public/favicon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {side:.0f} {side:.0f}"><style>path{{fill:#1D1D1F}}@media (prefers-color-scheme:dark){{path{{fill:#F5F5F7}}}}</style><g transform="translate({ox:.1f},{oy:.1f})"><g transform="{tr}"><path d="{d}"/></g></g></svg>\n')
open('src/components/logo-path.ts','w').write(f"// Traced from assets-src/logo-matrix.png (potrace). Official Matrix mark.\nexport const LOGO_VIEWBOX = '{vb}';\nexport const LOGO_TRANSFORM = '{tr}';\nexport const LOGO_PATH = '{d}';\n")
PY
icon(){ convert "$T/trim.png" -resize $(( $1*$2/100 ))x$(( $1*$2/100 )) -background white -gravity center -extent ${1}x${1} -strip PNG24:public/$3; }
icon 180 70 apple-touch-icon.png; icon 192 66 icon-192.png; icon 512 66 icon-512.png; icon 512 52 icon-maskable-512.png
convert "$T/trim.png" -resize 256x256 \( +clone -negate \) -alpha off -compose copy_opacity -composite -fill '#1D1D1F' -colorize 100 -strip public/logo-mark.png
for s in 16 32 48; do convert "$T/trim.png" -resize $((s*84/100))x$((s*84/100)) -background white -gravity center -extent ${s}x${s} "$T/f$s.png"; done
convert "$T/f16.png" "$T/f32.png" "$T/f48.png" public/favicon.ico
convert "$T/trim.png" -negate -resize x300 "$T/white.png"
convert -size 1200x630 xc:black "$T/white.png" -gravity center -geometry +0-70 -compose lighten -composite -compose over \
  -font Liberation-Sans-Bold -pointsize 64 -fill '#F5F5F7' -annotate +0+150 'Deo Matrix' \
  -font Liberation-Sans -pointsize 30 -fill '#A1A1A6' -annotate +0+215 'Company registration, accounting, tax and audit in Sri Lanka' -strip public/og-image.png
rm -rf "$T"; echo "Icons regenerated in public/"
