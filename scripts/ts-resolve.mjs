// Lets `node --experimental-strip-types` run repo scripts that import extensionless or '@/…' TypeScript paths.
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
import { pathToFileURL } from 'node:url';
const root = ${JSON.stringify(new URL('../src/', import.meta.url).href)};
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('@/')) spec = root + spec.slice(2);
  try { return await next(spec, ctx); }
  catch (e) { if (/^(\\.|file:)/.test(spec) && !/\\.[a-z]+$/.test(spec)) return next(spec + '.ts', ctx); throw e; }
}`));
