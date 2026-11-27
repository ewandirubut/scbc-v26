#!/usr/bin/env node
/**
 * Runway Dev SDK — generate video, image, ad, or speech for the Deo Matrix site.
 *
 * Usage:
 *   node scripts/runway-generate.mjs video "A modern office in Colombo"
 *   node scripts/runway-generate.mjs image "Professional tax consultant at desk"
 *   node scripts/runway-generate.mjs ad --product-image ./public/images/posters/crp.webp
 *   node scripts/runway-generate.mjs speech "Welcome to Deo Matrix"
 *
 * Requires RUNWAYML_API_SECRET in .env.local.
 * Each call is BILLABLE. See https://docs.dev.runwayml.com/guides/pricing.md
 */

import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { writeFile } from 'fs/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

if (!process.env.RUNWAYML_API_SECRET) {
  console.error('Error: RUNWAYML_API_SECRET not set in .env.local');
  console.error('Get your key at https://dev.runway.com → Developer Portal → API Keys');
  process.exit(1);
}

const RunwayML = (await import('@runwayml/sdk')).default;
const { TaskFailedError } = await import('@runwayml/sdk');
const client = new RunwayML();

const [command, ...rest] = process.argv.slice(2);

if (!command) {
  console.error('Usage: node scripts/runway-generate.mjs <video|image|ad|speech> [options]');
  process.exit(1);
}

async function generateVideo(prompt) {
  console.log('Generating video...');
  console.log('Prompt:', prompt);
  const task = await client.textToVideo
    .create({
      model: 'gen4_turbo',
      promptText: prompt,
      ratio: '1280:720',
      duration: 5,
    })
    .waitForTaskOutput();
  console.log('Video URL:', task.output?.[0]);
  return task;
}

async function generateImage(prompt) {
  console.log('Generating image...');
  console.log('Prompt:', prompt);
  const task = await client.textToImage
    .create({
      model: 'gen4_image',
      promptText: prompt,
      ratio: '16:9',
    })
    .waitForTaskOutput();
  console.log('Image URL:', task.output?.[0]);
  return task;
}

async function generateSpeech(text) {
  console.log('Generating speech...');
  console.log('Text:', text);
  const task = await client.textToSpeech
    .create({
      model: 'eleven_v4',
      text,
    })
    .waitForTaskOutput();
  console.log('Audio URL:', task.output?.[0]);
  return task;
}

try {
  let result;
  switch (command) {
    case 'video':
      result = await generateVideo(rest.join(' ') || 'A professional consulting office in Colombo, Sri Lanka');
      break;
    case 'image':
      result = await generateImage(rest.join(' ') || 'Professional business consultant reviewing tax documents');
      break;
    case 'speech':
      result = await generateSpeech(rest.join(' ') || 'Welcome to Deo Matrix. Strategy, Solutions, Success.');
      break;
    case 'ad':
      console.log('For ad recipes, use the Runway MCP tools: create_ad, localize_ad');
      console.log('Or see https://docs.dev.runwayml.com/_llms-txt/recipes.txt');
      break;
    default:
      console.error('Unknown command:', command);
      console.error('Use: video, image, ad, or speech');
      process.exit(1);
  }
  if (result?.output?.[0]) {
    console.log('\nOutput URL (temporary — download to keep):');
    console.log(result.output[0]);
  }
} catch (err) {
  if (err instanceof TaskFailedError) {
    console.error('Task failed:', err.taskDetails);
  } else {
    console.error('Error:', err.message || err);
  }
  process.exit(1);
}
