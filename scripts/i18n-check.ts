// Lists the English strings each translation namespace needs and reports any that a language is missing.
// Run: npm run i18n:check  (add --missing <lang> <ns> to print the missing keys as JSON)
import { readFileSync } from 'node:fs';
import { primaryNav, companyNav, legalNav } from '../src/lib/nav.ts';
import { divisions, journeySteps, whyChoose } from '../src/content/services-catalog.ts';
import { company, offices } from '../src/content/site.ts';
import { otherLocales, readyRoutes } from '../src/i18n/config.ts';

const literalKeys = (files: string[]) => {
  const out = new Set<string>();
  for (const f of files) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/\bt\(\s*(?:open \? )?(['"])((?:\\.|(?!\1).)+)\1/g)) out.add(m[2].replace(/\\(['"])/g, '$1'));
    for (const m of src.matchAll(/\bt\(open \? '([^']+)' : '([^']+)'/g)) { out.add(m[1]); out.add(m[2]); }
  }
  return out;
};
const firstSentence = (b: string) => b.split('. ')[0].replace(/\.?$/, '.');

/** Which source files and data strings belong to each namespace. */
export const namespaces: Record<string, () => Set<string>> = {
  common: () => new Set([
    ...literalKeys(['src/components/Header.tsx', 'src/components/Footer.tsx', 'src/components/MobileBar.tsx']),
    'Home', ...primaryNav.map((n) => n.label), ...companyNav.map((n) => n.label), ...legalNav.map((n) => n.label),
    ...divisions.map((d) => d.shortName), ...offices.map((o) => o.name), company.tagline,
  ]),
  home: () => new Set([
    ...literalKeys(['src/views/HomeView.tsx', 'src/components/home/SkylineHero.tsx', 'src/components/home/WaterCarousel.tsx', 'src/app/[lang]/page.tsx']),
    ...divisions.flatMap((d) => [d.name, d.card]), ...whyChoose.flatMap((w) => [w.title, w.body]),
    ...[journeySteps[0], journeySteps[1], journeySteps[5]].flatMap((s) => [s.title, firstSentence(s.body)]), 'Delivery and support', company.promise,
    'Who we are', 'All 35 services', 'How we check', 'About Matrix', // Why Matrix card links
  ]),
};
/** Namespaces each published route needs. */
const routeNamespaces: Record<string, string[]> = { '/': ['common', 'home'] };

const [, , flag, mLang, mNs] = process.argv;
if (flag === '--missing') {
  const dict = JSON.parse(readFileSync(new URL(`../src/i18n/messages/${mLang}.json`, import.meta.url), 'utf8'))[mNs] ?? {};
  const miss = [...namespaces[mNs]()].filter((k) => !dict[k]);
  console.log(JSON.stringify(Object.fromEntries(miss.map((k) => [k, ''])), null, 1));
  process.exit(0);
}
let bad = 0;
for (const [route, langs] of Object.entries(readyRoutes)) {
  for (const lang of langs) {
    const file = JSON.parse(readFileSync(new URL(`../src/i18n/messages/${lang}.json`, import.meta.url), 'utf8'));
    for (const ns of routeNamespaces[route] ?? []) {
      const dict = file[ns] ?? {};
      const miss = [...namespaces[ns]()].filter((k) => !dict[k]);
      if (miss.length) { bad++; console.log(`${lang} ${route} [${ns}] missing ${miss.length}:\n  ${miss.join('\n  ')}`); }
      for (const [k, v] of Object.entries(dict) as [string, string][]) {
        const need = (k.match(/\{\w+\}/g) ?? []).sort().join();
        if ((v.match(/\{\w+\}/g) ?? []).sort().join() !== need) { bad++; console.log(`${lang} [${ns}] placeholder mismatch: ${k}`); }
      }
    }
  }
}
console.log(bad ? `i18n: ${bad} problem(s)` : `i18n: all ${otherLocales.length} languages complete for ${Object.keys(readyRoutes).length} route(s)`);
process.exit(bad ? 1 : 0);
