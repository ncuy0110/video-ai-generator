#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Review a rendered video using Gemini CLI with agentic video understanding.
  
.DESCRIPTION
  Accepts a video file path, invokes Google Gemini CLI in headless mode,
  and returns structured JSON feedback with verdict, issues, and suggestions.
  
.PARAMETER VideoPath
  Full or relative path to the MP4 video file to review.
  
.PARAMETER MaxRetries
  Maximum retry attempts if Gemini API is temporarily unavailable.
  
.EXAMPLE
  .\scripts\review-with-gemini.ps1 -VideoPath out/video.mp4
  
.EXAMPLE
  .\scripts\review-with-gemini.ps1 out/video.mp4 -MaxRetries 2
#>

param(
  [Parameter(Mandatory=$true, Position=0)]
  [string]$VideoPath,
  
  [Parameter()]
  [int]$MaxRetries = 1
)

$ErrorActionPreference = 'Stop'

# Resolve paths
$ROOT = Split-Path -Parent $PSScriptRoot
$VideoFullPath = Join-Path $ROOT $VideoPath | Resolve-Path -ErrorAction Stop
$GEMINI_CMD = "C:\Users\Uy\AppData\Roaming\npm\gemini.cmd"

if (-not (Test-Path $GEMINI_CMD)) {
  $output = @{
    verdict = "error"
    reason = "Gemini CLI not found at $GEMINI_CMD. Run: npm install -g @google/gemini-cli"
    timestamp = (Get-Date -Format "o")
  }
  $output | ConvertTo-Json -Compress
  exit 1
}

# Check for API key
if (-not $env:GEMINI_API_KEY) {
  $settingsFile = "$env:USERPROFILE\.gemini\settings.json"
  if (-not (Test-Path $settingsFile)) {
    $output = @{
      verdict = "error"
      reason = "Gemini API key not configured. Set env variable: `$env:GEMINI_API_KEY = 'your-key-here' or run 'gemini' to configure interactively"
      timestamp = (Get-Date -Format "o")
    }
    $output | ConvertTo-Json -Compress
    exit 1
  }
}

# Review prompt for Gemini
$REVIEW_PROMPT = @"
You are a professional video QA reviewer for 2D Vietnamese animated shorts (Remotion + React + SVG).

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
    "Issue 2: ...",
    ...
  ],
  "suggestions": "Specific actionable fixes for the issues listed above. Include which files to edit (e.g., storyboard.ts scene s06b).",
  "summary": "1-2 sentence overall assessment."
}

If the video passes all criteria, set "pass": true and "issues": [].
"@

Write-Host "🤖 Reviewing video: $(Split-Path -Leaf $VideoFullPath)" -ForegroundColor Cyan
Write-Host "   Path: $VideoFullPath" -ForegroundColor DarkGray

$attempt = 0
$lastError = $null

while ($attempt -lt $MaxRetries) {
  $attempt++
  
  try {
    Write-Host "   Attempt $attempt/$MaxRetries..." -ForegroundColor DarkGray
    
    # Invoke Gemini CLI in headless mode with video file
    # Build the prompt with video reference
    $fullPrompt = "$REVIEW_PROMPT`n`n[VIDEO: $VideoFullPath]"
    
    # Run Gemini CLI and capture JSON output
    $rawOutput = & $GEMINI_CMD -p --output-format json $fullPrompt 2>&1
    
    # Try to extract JSON from the output
    # Gemini may return text before/after JSON, so we search for the JSON block
    $jsonStart = $rawOutput.IndexOf('{')
    $jsonEnd = $rawOutput.LastIndexOf('}')
    
    if ($jsonStart -ge 0 -and $jsonEnd -gt $jsonStart) {
      $jsonStr = $rawOutput.Substring($jsonStart, $jsonEnd - $jsonStart + 1)
      $result = $jsonStr | ConvertFrom-Json
      
      # Validate JSON structure
      if ($result.PSObject.Properties['pass'] -and $result.PSObject.Properties['issues'] -and $result.PSObject.Properties['suggestions']) {
        $result | Add-Member -NotePropertyName 'timestamp' -NotePropertyValue (Get-Date -Format "o") -Force
        $result | ConvertTo-Json -Compress
        exit 0
      }
    }
    
    # If JSON parse failed, fall through to retry or error
    throw "Invalid JSON response from Gemini: $rawOutput"
    
  } catch {
    $lastError = $_.Exception.Message
    Write-Host "   ❌ Error: $lastError" -ForegroundColor Yellow
    
    if ($attempt -lt $MaxRetries) {
      Write-Host "   Waiting 2s before retry..." -ForegroundColor DarkGray
      Start-Sleep -Seconds 2
    }
  }
}

# All retries exhausted
$output = @{
  verdict = "error"
  reason = "Gemini API error after $MaxRetries attempts: $lastError"
  timestamp = (Get-Date -Format "o")
}
$output | ConvertTo-Json -Compress
exit 1
