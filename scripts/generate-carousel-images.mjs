#!/usr/bin/env node
/**
 * Generate 3 carousel images for Deo Matrix divisions via Higgsfield Soul text-to-image.
 * BILLABLE — each call costs credits.
 */
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { writeFile } from 'fs/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const { HiggsfieldClient } = await import('@higgsfield/client');

const creds = process.env.HF_CREDENTIALS || process.env.HF_KEY;
if (!creds || !creds.includes(':')) {
  console.error('HF_CREDENTIALS not set');
  process.exit(1);
}

const [apiKey, apiSecret] = creds.split(':');
const client = new HiggsfieldClient({ apiKey, apiSecret });
const outDir = resolve(__dirname, '..', 'public', 'images', 'renders');

const cards = [
  {
    name: 'company-registration',
    prompt: 'Professional corporate registration scene, official company documents with golden embossed seals and stamps arranged on a polished mahogany desk, fountain pen, Sri Lankan corporate charter, warm amber professional studio lighting, shallow depth of field, clean minimal composition, luxury business consultancy aesthetic, portrait orientation, photorealistic',
  },
  {
    name: 'taxation',
    prompt: 'Elegant tax advisory workspace, neatly arranged financial statements and Sri Lankan tax return forms on a dark walnut desk, premium calculator, gold-rimmed reading glasses, organized filing system, warm directional side lighting creating dramatic shadows, professional editorial photography style, portrait orientation, photorealistic',
  },
  {
    name: 'auditing',
    prompt: 'Modern audit and assurance workspace, professional laptop displaying financial spreadsheets and charts, bound audit reports with official stamps, magnifying glass examining a balance sheet, clean contemporary Sri Lankan office with floor-to-ceiling windows, soft natural daylight, corporate editorial photography, portrait orientation, photorealistic',
  },
];

console.log(`Generating ${cards.length} images via Higgsfield Soul text-to-image...\n`);

for (const card of cards) {
  console.log(`→ ${card.name}...`);
  try {
    const jobSet = await client.generate('/v1/text2image/soul', {
      prompt: card.prompt,
      width_and_height: '1152x2048',
      quality: '1080p',
      batch_size: 1,
      enhance_prompt: true,
    }, { withPolling: true });

    if (jobSet.isCompleted && jobSet.jobs[0]?.results?.raw?.url) {
      const url = jobSet.jobs[0].results.raw.url;
      console.log(`  ✓ ${card.name}: ${url}`);

      const resp = await fetch(url);
      const buf = Buffer.from(await resp.arrayBuffer());
      const outPath = resolve(outDir, `${card.name}.webp`);
      await writeFile(outPath, buf);
      console.log(`  saved: ${outPath}`);
    } else if (jobSet.isNsfw) {
      console.error(`  ✗ ${card.name}: flagged NSFW`);
    } else if (jobSet.isFailed) {
      console.error(`  ✗ ${card.name}: failed`, JSON.stringify(jobSet, null, 2));
    } else {
      console.log(`  ? ${card.name}:`, JSON.stringify(jobSet, null, 2));
    }
  } catch (err) {
    console.error(`  ✗ ${card.name}: ${err.message || err}`);
  }
}

console.log('\nDone.');
