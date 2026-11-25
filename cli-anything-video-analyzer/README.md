# CLI-Anything Video Analyzer

AI-powered video analyzer using Google's Gemini API.

## Installation

```bash
cd cli-anything-video-analyzer
pip install -e .
```

## Setup

```bash
# Set your Gemini API key
$env:GEMINI_API_KEY = "your-gemini-api-key"
```

## Usage

### Detailed Analysis

```bash
cli-anything-video-analyzer analyze --video out/video.mp4 --json
```

Output:
```json
{
  "status": "success",
  "video": "out/video.mp4",
  "feedback": "Video quality feedback here...",
  "model": "gemini-2.0-flash"
}
```

### Quick Pass/Fail Check

```bash
cli-anything-video-analyzer quick-check --video out/video.mp4
```

Output:
```json
{
  "status": "PASS",
  "video": "out/video.mp4"
}
```

## Commands

### analyze
Provides detailed feedback on video quality

```bash
cli-anything-video-analyzer analyze \
  --video <path> \
  --api-key <key> \
  --json \
  --output <output.json>
```

Options:
- `--video, -v`: Path to video file (required)
- `--api-key`: Gemini API key (default: $GEMINI_API_KEY)
- `--json`: Output as JSON
- `--output, -o`: Save results to file

### quick-check
Quick PASS/FAIL quality check

```bash
cli-anything-video-analyzer quick-check \
  --video <path> \
  --api-key <key>
```

Options:
- `--video, -v`: Path to video file (required)
- `--api-key`: Gemini API key (default: $GEMINI_API_KEY)

## Integration with video-review-loop

The CLI is designed to integrate with the video review loop:

```javascript
// In video-review-loop.cjs
const { execSync } = require('child_process');

const result = JSON.parse(
  execSync('cli-anything-video-analyzer analyze --video out/video.mp4 --json', {
    env: { ...process.env, GEMINI_API_KEY: process.env.GEMINI_API_KEY }
  }).toString()
);

console.log(result.feedback);
```

## Requirements

- Python 3.8+
- Google Generative AI API key
- google-generativeai>=0.3.0
- click>=8.0
