#!/usr/bin/env node
/**
 * scripts/review-with-gemini.cjs
 *
 * Reviews a rendered video using the Gemini CLI in headless mode, and
 * prints a structured JSON verdict (pass / issues / suggestions).
 *
 * PLATFORM-NEUTRAL: this replaces the previous `review-with-gemini.ps1`,
 * which only ran under PowerShell on Windows. This version is plain Node
 * and behaves identically on Windows, macOS and Linux.
 *
 * Usage:
 *   node scripts/review-with-gemini.cjs out/video.mp4
 *   node scripts/review-with-gemini.cjs out/video.mp4 --max-retries 2
 *
 * Requires the Gemini CLI:  npm install -g @google/gemini-cli
 */

const {spawn} = require('child_process');
const path = require('path');
const {loadEnv} = require('./load-env.cjs');
const {quoteForCmd} = require('./run-cli.cjs');

loadEnv();

const REVIEW_PROMPT = `You are a professional video QA reviewer for 2D Vietnamese animated shorts (Remotion + React + SVG).

Analyze the attached video and evaluate it against these criteria:
1. **Subtitle Synchronization**: Are captions perfectly synced with narration audio (within 100ms)?
2. **Character Continuity**: Do character positions, scales, outfits, and expressions stay consistent across scenes?
3. **Camera Motion**: Is every scene >5s static (no motion = bad)? Are pans/zooms smooth and intentional?
4. **Visual Polish**: Any black bars, cutoff legs, face slicing by subtitle overlays, or floating props?
5. **Audio Quality**: Is narration clear and dominant? Is background music at -20dB or lower?
6. **Scene Pacing**: Are scene transitions properly timed (no premature cuts)?

Respond ONLY with valid JSON (no markdown, no extra text):
{
  "pass": true or false,
  "issues": [
    "Issue 1: description and timestamp (00:MM:SS-00:MM:SS if applicable)",
    "Issue 2: ..."
  ],
  "suggestions": "Specific actionable fixes for the issues listed above. Include which files to edit (e.g., storyboard.ts scene s06b).",
  "summary": "1-2 sentence overall assessment."
}

If the video passes all criteria, set "pass": true and "issues": [].`;

/** Parse the CLI arguments. */
const parseArgs = (argv) => {
  const opts = {videoPath: null, maxRetries: 1};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--max-retries' && argv[i + 1]) {
      opts.maxRetries = parseInt(argv[i + 1], 10);
      i++;
    } else if (!opts.videoPath) {
      opts.videoPath = argv[i];
    }
  }
  return opts;
};

const opts = parseArgs(process.argv.slice(2));

if (!opts.videoPath) {
  console.error('❌ Usage: node scripts/review-with-gemini.cjs <video.mp4> [--max-retries N]');
  process.exit(1);
}

const videoFullPath = path.resolve(process.cwd(), opts.videoPath);

/**
 * Run the Gemini CLI once and return its raw stdout.
 *
 * PLATFORM-NEUTRAL: the CLI is invoked through `npx` on every platform, so
 * there is no dependency on a Windows-only `gemini.cmd` shim. On Linux and
 * macOS `npx` is spawned directly (no shell); on Windows it goes through
 * `cmd.exe` with every argument quoted, because Node cannot spawn a `.cmd`
 * batch file otherwise.
 */
const runGemini = (prompt) =>
  new Promise((resolve, reject) => {
    const args = ['--yes', '@google/gemini-cli', '-p', '--output-format', 'json', prompt];
    const isWindows = process.platform === 'win32';

    const child = isWindows
      ? spawn(
          process.env.ComSpec || 'cmd.exe',
          ['/d', '/s', '/c', ['npx', ...args].map(quoteForCmd).join(' ')],
          {stdio: ['ignore', 'pipe', 'pipe']},
        )
      : spawn('npx', args, {stdio: ['ignore', 'pipe', 'pipe']});

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));

    child.on('error', (err) =>
      reject(new Error(`Could not start the Gemini CLI: ${err.message}`)),
    );
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Gemini CLI exited with code ${code}: ${stderr.slice(0, 500)}`));
        return;
      }
      resolve(stdout);
    });
  });

/** Pull the first JSON object out of the CLI output. */
const extractJson = (raw) => {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new Error(`No JSON found in Gemini output: ${raw.slice(0, 200)}`);
  }
  return JSON.parse(raw.slice(start, end + 1));
};

(async () => {
  console.log(`🤖 Reviewing video: ${path.basename(videoFullPath)}`);

  let lastError = null;
  for (let attempt = 1; attempt <= opts.maxRetries; attempt++) {
    try {
      console.log(`   Attempt ${attempt}/${opts.maxRetries}...`);
      const raw = await runGemini(`${REVIEW_PROMPT}\n\n[VIDEO: ${videoFullPath}]`);
      const result = extractJson(raw);

      if (
        !Object.prototype.hasOwnProperty.call(result, 'pass') ||
        !Object.prototype.hasOwnProperty.call(result, 'issues')
      ) {
        throw new Error(`Gemini returned JSON without the expected fields: ${raw.slice(0, 200)}`);
      }

      result.timestamp = new Date().toISOString();
      console.log(JSON.stringify(result));
      process.exit(0);
    } catch (err) {
      lastError = err;
      console.error(`   ❌ ${err.message}`);
      if (attempt < opts.maxRetries) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }

  console.log(
    JSON.stringify({
      verdict: 'error',
      reason: `Gemini API error after ${opts.maxRetries} attempts: ${lastError?.message}`,
      timestamp: new Date().toISOString(),
    }),
  );
  process.exit(1);
})();
