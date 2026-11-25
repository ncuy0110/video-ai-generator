# Video Review Loop Documentation

## Overview

The **Video Review Loop** is an automated quality-assurance system that monitors your Remotion video renders, feeds them to Google Gemini for AI-powered review, and guides you through iterative fixes.

**Key features:**
- ✅ Automatically detects when `out/video.mp4` is rendered
- ✅ Runs AI review using Gemini CLI (agentic video understanding)
- ✅ Provides structured feedback: issues, suggestions, severity
- ✅ Manual workflow: you edit → re-render → auto-review (up to 3 cycles)
- ✅ Logs all events for debugging and analysis

## Quick Start

### 1. Prerequisites

- **Gemini CLI** installed globally: `npm install -g @google/gemini-cli`
- **Gemini API Key** configured (see Setup below)
- **Node.js** v14+ (for the orchestrator)

### 2. Setup

#### Set Your Gemini API Key

This is **required** before running any reviews.

**Option A: Interactive setup (Recommended)**
```powershell
# Launch Gemini CLI and authenticate interactively
gemini
# Follow prompts to log in with your Google account and set up API key
```

**Option B: Environment variable**
```powershell
# Set for current PowerShell session only:
$env:GEMINI_API_KEY = "your-api-key-here"
node scripts/video-review-loop.cjs

# Or set permanently in Windows (CMD):
setx GEMINI_API_KEY "your-api-key-here"
# Then restart PowerShell
```

**Option C: Config file**
```powershell
# Gemini CLI will create ~/.gemini/settings.json on first run
# Just run 'gemini' once and follow prompts
```

**Get Your API Key:**
1. Go to [Google AI Studio](https://aistudio.google.com)
2. Click "Get API Key" (top-left)
3. Create new API key or copy existing one
4. Use in `$env:GEMINI_API_KEY` or config file

**Verify setup:**
```powershell
$env:GEMINI_API_KEY = "your-key"
gemini -p "Say hello" --output-format json
# Should return JSON with response, not an error
```

### 3. Run the Review Loop

```bash
# Start watching for video changes
node scripts/video-review-loop.cjs

# Optional: custom settings
node scripts/video-review-loop.cjs --max-cycles 5
node scripts/video-review-loop.cjs --video-path out/my_video.mp4
```

The script will:
1. 🔄 Watch for `out/video.mp4` changes
2. 📋 When it appears/changes: Call Gemini for review
3. 📝 Display feedback if issues found
4. ⏸️  Pause and wait for you to edit and re-render
5. 🔄 Automatically re-review the new render (repeat up to 3 cycles)

## Workflow

### Single Render (Pass)

```
$ node scripts/video-review-loop.cjs

🎬 Video Review Loop Started
   Max cycles: 3
   Watching: out/video.mp4
   ...

⏳ Waiting for video render...

✅ Video detected: 42.3 MB
📋 Cycle 1/3: Reviewing...
🤖 Reviewing video: video.mp4
   ...

🎉 VIDEO PASSED REVIEW!

Summary: All criteria met. Character continuity solid, audio levels perfect.
```

### Multi-Cycle Workflow (Feedback → Fix → Recheck)

```
$ npm run render &
$ node scripts/video-review-loop.cjs

🎬 Video Review Loop Started
   Max cycles: 3
   Watching: out/video.mp4

⏳ Waiting for video render...

✅ Video detected: 42.3 MB
📋 Cycle 1/3: Reviewing...
🤖 Reviewing video: video.mp4

📝 FEEDBACK FROM GEMINI:

Summary: Subtitle sync issue at 21-23s. Character scale inconsistent in scene 3.

Issues:
  1. Subtitle late at 00:21-00:23 (300ms offset)
  2. Character A: scale jumps from 1.0 to 0.95 at 00:45

Suggestions:
  Edit storyboard.ts:
  - Scene s06b: adjust startTime from 21000 to 20700 (300ms earlier)
  - Scene s07: check characterScale property in keyframes (line 142)

⏸️  MANUAL REVIEW REQUIRED
   1. Read the feedback above
   2. Edit src/data/storyboard.ts (or related files)
   3. Run: npm run render
   4. This script will auto-detect and re-review

[Script waits...]

[You manually edit storyboard.ts, fix the timing and scale issues]
[You run: npm run render]

[Script detects new video hash...]

✅ Video detected: 42.4 MB
📋 Cycle 2/3: Reviewing...
🤖 Reviewing video: video.mp4

🎉 VIDEO PASSED REVIEW!

Summary: All issues resolved. Ready for export.
```

## State Files

### `out/review_state.json`

Tracks the current review state across cycles:

```json
{
  "cycle": 2,
  "video_hash": "abc123def456...",
  "verdict": "pass",
  "gemini_response": {
    "pass": true,
    "issues": [],
    "suggestions": "",
    "summary": "All criteria met."
  },
  "last_updated": "2026-11-25T10:35:00Z",
  "awaiting_user_edit": false
}
```

**Fields:**
- `cycle`: Current iteration (1-3)
- `video_hash`: SHA256 hash of the MP4 (detects if video changed)
- `verdict`: "pass" | "feedback" | null
- `gemini_response`: Full Gemini JSON response
- `last_updated`: ISO 8601 timestamp
- `awaiting_user_edit`: Whether script is paused waiting for you

### `out/review_log.jsonl`

Append-only event log (one JSON object per line):

```jsonl
{"time":"2026-11-25T10:30:00.000Z","event":"loop_start","maxCycles":3,"videoPath":"out/video.mp4"}
{"time":"2026-11-25T10:30:05.123Z","event":"waiting_for_render"}
{"time":"2026-11-25T10:31:12.456Z","event":"video_detected","size_mb":42.3}
{"time":"2026-11-25T10:31:15.789Z","event":"gemini_request","video":"out/video.mp4"}
{"time":"2026-11-25T10:31:45.012Z","event":"gemini_response","pass":false,"issues_count":2,"verdict":"feedback"}
{"time":"2026-11-25T10:31:45.345Z","event":"awaiting_user_edit","cycle":1}
```

Use this for debugging, analytics, or integration with external systems.

## Review Criteria

Gemini checks these aspects:

| Criterion | What it checks | Failure example |
|-----------|---------------|-----------------|
| **Subtitle Sync** | Captions match narration within 100ms | Text appears 300ms after voice starts |
| **Character Continuity** | Positions, scales, outfits stay consistent | Character suddenly larger in next scene |
| **Camera Motion** | Scenes >5s have intentional motion | 10s static shot with no movement |
| **Visual Polish** | No cutoffs, black bars, or floating props | Character leg cut off by subtitle bar |
| **Audio Quality** | Narration clear, music -20dB or lower | Music drowns out dialogue |
| **Scene Pacing** | Transitions properly timed | Cut happens 500ms too early |

## Advanced Usage

### Skip Cycles on Error

By default, the script retries reviews if Gemini API fails. To stop after first error:

```bash
node scripts/video-review-loop.cjs --max-cycles 1
```

### Use Different Video Path

```bash
node scripts/video-review-loop.cjs --video-path out/my_story_v2.mp4
```

### Manual Gemini Review (One-shot)

```powershell
# Without the loop, just review a video once
.\scripts\review-with-gemini.ps1 -VideoPath out/video.mp4
```

Output (JSON):
```json
{
  "pass": false,
  "issues": ["Subtitle sync at 00:21-00:23 is 300ms late"],
  "suggestions": "Edit storyboard.ts scene s06b timing",
  "summary": "Minor sync issue in middle section.",
  "timestamp": "2026-11-25T10:35:00Z"
}
```

## Troubleshooting

### "Gemini CLI not found"

**Solution:** Install globally
```bash
npm install -g @google/gemini-cli
```

Verify:
```bash
gemini --version
```

### "API key not configured"

**Solution:** Set up Gemini API key
```bash
gemini
# Follow prompts or set environment variable:
$env:GEMINI_API_KEY = "your-key"
```

### "No JSON found in output"

**Cause:** Gemini response was not JSON (e.g., error message, timeout)

**Solution:**
1. Check Gemini API status
2. Verify video file exists: `ls out/video.mp4`
3. Check logs: `tail -f out/review_log.jsonl`
4. Try manual review: `.\scripts\review-with-gemini.ps1 -VideoPath out/video.mp4`

### "Max cycles reached"

**Meaning:** Video failed all 3 review cycles. Manual intervention needed.

**Next steps:**
1. Review the issues in `out/review_state.json`
2. Debug the video or storyboard manually
3. Run with `--max-cycles 5` for more attempts
4. Or manually export and inspect: `npx remotion render src/index.ts --output out/debug.mp4`

### "Script hangs waiting for edit"

**Meaning:** Loop is correctly paused, waiting for you to edit and re-render.

**To proceed:**
1. Edit `src/data/storyboard.ts` to fix the issues Gemini flagged
2. Run: `npm run render`
3. Script will auto-detect and continue

**To cancel:**
Press `Ctrl+C` to exit the loop.

## Logging & Debugging

### View logs in real-time

```bash
tail -f out/review_log.jsonl
# or on Windows:
Get-Content out/review_log.jsonl -Wait
```

### Export logs for analysis

```bash
# Extract all Gemini responses:
Get-Content out/review_log.jsonl | ConvertFrom-Json | Where-Object event -eq "gemini_response" | ConvertTo-Json

# Count issues by type:
Get-Content out/review_log.jsonl | ConvertFrom-Json | Where-Object event -eq "gemini_response" | ForEach-Object { $_.data.issues_count }
```

### Reset state (start fresh)

```bash
Remove-Item out/review_state.json -ErrorAction SilentlyContinue
# Script will start from cycle 0 on next run
```

## Integration Examples

### Auto-trigger from npm script

Add to `package.json`:

```json
{
  "scripts": {
    "render": "remotion render src/index.ts --output out/video.mp4",
    "render:review": "npm run render & node scripts/video-review-loop.cjs"
  }
}
```

Then: `npm run render:review`

### Export after passing review

```bash
# In a wrapper script:
node scripts/video-review-loop.cjs
if ($LASTEXITCODE -eq 0) {
  Write-Output "✅ Review passed. Exporting to YouTube..."
  npx remotion render src/index.ts --output final_video.mp4
  # Upload to YouTube, etc.
}
```

### Send review feedback to Slack

Extend `scripts/video-review-loop.cjs` to call a Slack webhook when feedback arrives:

```javascript
const webhookUrl = process.env.SLACK_WEBHOOK_URL;
const summary = result.summary;
const issues = result.issues;

await fetch(webhookUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: `🎬 Video Review Cycle ${state.cycle}`,
    attachments: [{
      text: summary,
      fields: [{ title: 'Issues', value: issues.join('\n'), short: false }]
    }]
  })
});
```

## FAQ

**Q: Does the loop auto-upload to YouTube?**
A: Not yet. The loop stops after passing review. Manual upload next.

**Q: Can I use a different AI reviewer (not Gemini)?**
A: Yes—edit `scripts/review-with-gemini.ps1` to call a different API (OpenAI, Claude, Anthropic, etc.). Return the same JSON format.

**Q: What happens if I edit storyboard.ts while the script is reviewing?**
A: Script will not interfere. After review completes, it will wait for you to re-render.

**Q: Can I run multiple loops simultaneously?**
A: Not recommended (they'll conflict on `out/video.mp4`). Use different output paths: `--video-path out/story_v1.mp4` and `--video-path out/story_v2.mp4` in separate terminals.

**Q: How long does Gemini review take?**
A: Typically 15-30 seconds per video (depends on video length and API load).

## Support

For issues or questions:
1. Check `out/review_log.jsonl` for error details
2. Test manually: `.\scripts\review-with-gemini.ps1 -VideoPath out/video.mp4`
3. Verify Gemini CLI: `gemini --version`
4. Check Gemini API key: `gemini config` (interactive mode)

---

**Happy reviewing! 🎬**
