#!/usr/bin/env node
/**
 * Seedance 2.5 text-to-video generation via Higgsfield API.
 * Usage: node scripts/generate-video.mjs "A modern office in Colombo with consultants reviewing documents"
 *
 * Requires HF_CREDENTIALS in .env.local (key-id:key-secret format).
 * This makes a BILLABLE generation request.
 */

import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const { createHiggsfieldClient } = await import('@higgsfield/client/v2');

const prompt = process.argv[2];
if (!prompt) {
  console.error('Usage: node scripts/generate-video.mjs "<prompt>"');
  process.exit(1);
}

const creds = process.env.HF_CREDENTIALS || process.env.HF_KEY;
if (!creds || !creds.includes(':')) {
  console.error('Error: HF_CREDENTIALS not set in .env.local (format: key-id:key-secret)');
  process.exit(1);
}

const client = createHiggsfieldClient({ credentials: creds });

console.log('Submitting text-to-video generation...');
console.log('Prompt:', prompt);
console.log('Model: bytedance/seedance-2.5');
console.log('');

try {
  const result = await client.subscribe('/models/bytedance/seedance-2.5/text-to-video', {
    input: { prompt },
    withPolling: true,
  });

  console.log('Status:', result.status);
  console.log('Request ID:', result.request_id);

  if (result.status === 'completed' && result.video?.url) {
    console.log('Video URL:', result.video.url);
  } else if (result.status === 'nsfw') {
    console.error('Generation blocked: content flagged as NSFW');
  } else if (result.status === 'failed') {
    console.error('Generation failed');
    console.error(JSON.stringify(result, null, 2));
  } else {
    console.log('Full response:', JSON.stringify(result, null, 2));
  }
} catch (err) {
  console.error('Error:', err.message || err);
  process.exit(1);
}
