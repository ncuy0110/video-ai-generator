#!/usr/bin/env node
/**
 * scripts/video-review-loop.cjs
 * 
 * Video Review Orchestrator
 * 
 * Monitors out/video.mp4 for changes, calls Gemini review on completion,
 * tracks state in review_state.json, logs to review_log.jsonl.
 * 
 * Manual workflow:
 *   1. Run this script: node scripts/video-review-loop.cjs
 *   2. Script watches for video changes
 *   3. When video appears or changes: Gemini reviews it
 *   4. If Gemini says "pass": Done! 🎉
 *   5. If Gemini says "feedback": Script pauses and waits
 *   6. You manually edit storyboard.ts, re-render: npm run render
 *   7. Script detects new video, re-reviews automatically
 *   8. Max 3 cycles or until "pass"
 * 
 * Usage:
 *   node scripts/video-review-loop.cjs
 *   node scripts/video-review-loop.cjs --max-cycles 5
 *   node scripts/video-review-loop.cjs --video-path out/video_banh_mi.mp4
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

// --- CONSTANTS ---
const ROOT = path.join(__dirname, '..');
const VIDEO_PATH = path.join(ROOT, 'out', 'video.mp4');
const STATE_FILE = path.join(ROOT, 'out', 'review_state.json');
const LOG_FILE = path.join(ROOT, 'out', 'review_log.jsonl');
const MAX_CYCLES_DEFAULT = 3;
const WATCH_INTERVAL = 2000; // 2 seconds
const RENDER_WAIT_TIMEOUT = 180000; // 3 minutes

// --- UTILS ---
const log = (event, data = {}) => {
  const timestamp = new Date().toISOString();
  const entry = { time: timestamp, event, ...data };
  fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n');
  console.log(`[${timestamp.split('T')[1].slice(0, 8)}] ${event}:`, JSON.stringify(data, null, 2));
};

const getFileHash = (filePath) => {
  if (!fs.existsSync(filePath)) return null;
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

const getFileSize = (filePath) => {
  if (!fs.existsSync(filePath)) return 0;
  return fs.statSync(filePath).size;
};

const readState = () => {
  if (!fs.existsSync(STATE_FILE)) {
    return { cycle: 0, video_hash: null, verdict: null, awaiting_user_edit: false };
  }
  return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
};

const writeState = (state) => {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
};

const parseArgs = () => {
  const args = process.argv.slice(2);
  const opts = { maxCycles: MAX_CYCLES_DEFAULT, videoPath: VIDEO_PATH };
  
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--max-cycles' && args[i + 1]) {
      opts.maxCycles = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--video-path' && args[i + 1]) {
      opts.videoPath = args[i + 1];
      i++;
    }
  }
  
  return opts;
};

// --- GEMINI REVIEW ---
const reviewWithGemini = (videoPath) => {
  return new Promise((resolve, reject) => {
    const psScript = path.join(ROOT, 'scripts', 'review-with-gemini.ps1');
    
    if (!fs.existsSync(psScript)) {
      reject(new Error(`PowerShell script not found: ${psScript}`));
      return;
    }
    
    log('gemini_request', { video: path.relative(ROOT, videoPath) });
    
    // Spawn PowerShell process
    const ps = spawn('powershell.exe', [
      '-NoProfile',
      '-ExecutionPolicy', 'Bypass',
      '-File', psScript,
      '-VideoPath', path.relative(ROOT, videoPath)
    ], {
      cwd: ROOT,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    let stdout = '';
    let stderr = '';
    
    ps.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    ps.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    ps.on('close', (code) => {
      if (code !== 0) {
        log('gemini_error', { code, stderr: stderr.slice(0, 500) });
        reject(new Error(`PowerShell exited with code ${code}: ${stderr}`));
        return;
      }
      
      try {
        // Extract JSON from stdout (may contain log lines before/after)
        const jsonMatch = stdout.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error(`No JSON found in output: ${stdout.slice(0, 200)}`);
        }
        
        const result = JSON.parse(jsonMatch[0]);
        log('gemini_response', {
          pass: result.pass,
          issues_count: (result.issues || []).length,
          verdict: result.pass ? 'pass' : 'feedback'
        });
        
        resolve(result);
      } catch (e) {
        log('gemini_parse_error', { error: e.message });
        reject(e);
      }
    });
  });
};

// --- MAIN LOOP ---
async function main() {
  const opts = parseArgs();
  const { maxCycles, videoPath } = opts;
  
  console.log('\n🎬 Video Review Loop Started');
  console.log(`   Max cycles: ${maxCycles}`);
  console.log(`   Watching: ${path.relative(ROOT, videoPath)}`);
  console.log(`   State: ${path.relative(ROOT, STATE_FILE)}`);
  console.log(`   Log: ${path.relative(ROOT, LOG_FILE)}\n`);
  
  log('loop_start', { maxCycles, videoPath: path.relative(ROOT, videoPath) });
  
  let state = readState();
  let lastVideoHash = null;
  let watchTimeout = null;
  
  // State machine
  const run = async () => {
    state = readState();
    
    // Check cycle limit
    if (state.cycle >= maxCycles) {
      console.log(`\n⏹️  Max cycles (${maxCycles}) reached. Exiting.`);
      log('loop_end_max_cycles', { final_cycle: state.cycle });
      process.exit(0);
    }
    
    // Check if user edited and re-rendered
    const currentHash = getFileHash(videoPath);
    const currentSize = getFileSize(videoPath);
    
    if (currentHash === null) {
      console.log('\n⏳ Waiting for video render...');
      log('waiting_for_render');
      scheduleNextCheck(WATCH_INTERVAL);
      return;
    }
    
    if (currentHash === lastVideoHash) {
      // No change since last check
      if (state.awaiting_user_edit) {
        console.log('⏸️  Waiting for you to edit and re-render...');
      }
      scheduleNextCheck(WATCH_INTERVAL);
      return;
    }
    
    // Video changed!
    console.log(`\n✅ Video detected: ${(currentSize / 1024 / 1024).toFixed(1)} MB`);
    lastVideoHash = currentHash;
    
    // Increment cycle and review
    state.cycle++;
    state.video_hash = currentHash;
    state.awaiting_user_edit = false;
    writeState(state);
    
    try {
      console.log(`📋 Cycle ${state.cycle}/${maxCycles}: Reviewing...`);
      const result = await reviewWithGemini(videoPath);
      
      if (result.verdict === 'error' && result.reason) {
        throw new Error(result.reason);
      }
      
      // Extract the right fields depending on response format
      const passed = result.pass === true;
      const issues = result.issues || [];
      const suggestions = result.suggestions || '';
      const summary = result.summary || '';
      
      // Update state
      state.verdict = passed ? 'pass' : 'feedback';
      state.gemini_response = result;
      state.last_updated = new Date().toISOString();
      writeState(state);
      
      if (passed) {
        console.log('\n🎉 VIDEO PASSED REVIEW!\n');
        console.log('Summary:', summary);
        log('loop_end_success', { cycle: state.cycle, verdict: 'pass' });
        process.exit(0);
      } else {
        console.log('\n📝 FEEDBACK FROM GEMINI:\n');
        console.log('Summary:', summary);
        console.log('\nIssues:');
        issues.forEach((issue, i) => console.log(`  ${i + 1}. ${issue}`));
        console.log('\nSuggestions:');
        console.log(' ', suggestions);
        
        state.awaiting_user_edit = true;
        writeState(state);
        
        console.log('\n⏸️  MANUAL REVIEW REQUIRED');
        console.log('   1. Read the feedback above');
        console.log('   2. Edit src/data/storyboard.ts (or related files)');
        console.log('   3. Run: npm run render');
        console.log('   4. This script will auto-detect and re-review\n');
        
        log('awaiting_user_edit', { cycle: state.cycle });
        scheduleNextCheck(WATCH_INTERVAL);
      }
    } catch (error) {
      console.error('\n❌ Review failed:', error.message);
      log('review_error', { cycle: state.cycle, error: error.message });
      
      if (state.cycle < maxCycles) {
        console.log(`   Retrying in ${WATCH_INTERVAL / 1000}s...\n`);
        scheduleNextCheck(WATCH_INTERVAL);
      } else {
        console.log(`   Max cycles reached. Exiting.\n`);
        log('loop_end_error', { final_cycle: state.cycle, error: error.message });
        process.exit(1);
      }
    }
  };
  
  const scheduleNextCheck = (delay) => {
    if (watchTimeout) clearTimeout(watchTimeout);
    watchTimeout = setTimeout(run, delay);
  };
  
  // Start the loop
  await run();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\n⏹️  Stopped by user');
    log('loop_stopped_by_user', { cycle: state.cycle });
    process.exit(0);
  });
}

main().catch((err) => {
  console.error('Fatal error:', err);
  log('fatal_error', { error: err.message });
  process.exit(1);
});
