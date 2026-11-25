#!/usr/bin/env node
/**
 * scripts/transcribe.cjs
 *
 * Speech-to-Text alignment for narration audio.
 * Produces word-level timestamps (ElevenLabs scribe_v1, language vi)
 * which are then grouped into 3-6 word subtitle lines.
 *
 * Usage:
 *   node scripts/transcribe.cjs [audioPath] [outJsonPath]
 *
 * Default audio : stories/banh-mi-trong-mua/voice/audio.mp3
 * Default output: out/stt_banh_mi.json
 */

const fs = require('fs');
const path = require('path');
const {loadEnv, requireEnv} = require('./load-env.cjs');

const ROOT = path.join(__dirname, '..');

loadEnv();
const apiKey = requireEnv(
  'ELEVENLABS_API_KEY',
  'Get one at https://elevenlabs.io/app/settings/api-keys',
);

const DEFAULT_STORY = process.env.ACTIVE_STORY || 'banh-mi-trong-mua';
const DEFAULT_AUDIO = path.join('stories', DEFAULT_STORY, 'voice', 'audio.mp3');

const audioPath = path.resolve(ROOT, process.argv[2] || DEFAULT_AUDIO);
const outPath = path.resolve(ROOT, process.argv[3] || 'out/stt_banh_mi.json');

if (!fs.existsSync(audioPath)) {
  console.error('❌ Audio not found:', audioPath);
  process.exit(1);
}

(async () => {
  console.log('🎧 Transcribing:', path.relative(ROOT, audioPath));

  const buf = fs.readFileSync(audioPath);
  const form = new FormData();
  form.append('file', new Blob([buf], { type: 'audio/mpeg' }), path.basename(audioPath));
  form.append('model_id', 'scribe_v1');
  form.append('language_code', 'vi');
  form.append('timestamps_granularity', 'word');

  const response = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
    method: 'POST',
    headers: { 'xi-api-key': apiKey },
    body: form,
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('❌ HTTP', response.status);
    console.error(error.slice(0, 800));
    process.exit(1);
  }

  const result = await response.json();

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf8');

  const words = result.words || [];
  console.log('✅ Words:', words.length);
  console.log('✅ Saved:', path.relative(ROOT, outPath));
  console.log('---');
  console.log(result.text);
})().catch((err) => {
  console.error('❌ ERROR:', err.message);
  process.exit(1);
});
