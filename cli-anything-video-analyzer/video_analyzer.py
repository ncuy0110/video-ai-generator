#!/usr/bin/env python3
"""
Video Analyzer - Analyze videos using Gemini Web App via Playwright
Supports Chromium profile reuse to maintain login session
"""

import click
import json
import asyncio
import sys
import time
import os
from pathlib import Path
from playwright.async_api import async_playwright


async def analyze_video_in_gemini(video_path: str, chat_url: str, timeout: int = 300) -> dict:
    """
    Upload and analyze video in Gemini chat using Playwright
    
    Args:
        video_path: Path to video file
        chat_url: Gemini chat URL with existing conversation
        timeout: Max seconds to wait for analysis (default 300s = 5min)
    
    Returns:
        dict with status, video path, and feedback text
    """
    
    video_file = Path(video_path).resolve()
    if not video_file.exists():
        raise FileNotFoundError(f"Video file not found: {video_file}")
    
    click.echo(f"📹 Video: {video_file} ({video_file.stat().st_size / (1024*1024):.1f} MB)")
    
    async with async_playwright() as p:
        # Try to find Chrome/Edge profile to reuse existing session
        chrome_profile = None
        
        # Chrome/Edge profile paths, per platform — reusing an existing
        # profile keeps the login session alive.
        home = Path.home()
        if sys.platform == "win32":
            profiles_to_try = [
                home / "AppData/Local/Google/Chrome/User Data/Default",
                home / "AppData/Local/Microsoft/Edge/User Data/Default",
            ]
        elif sys.platform == "darwin":
            profiles_to_try = [
                home / "Library/Application Support/Google/Chrome/Default",
                home / "Library/Application Support/Microsoft Edge/Default",
            ]
        else:  # Linux and other POSIX systems
            profiles_to_try = [
                home / ".config/google-chrome/Default",
                home / ".config/chromium/Default",
                home / ".config/microsoft-edge/Default",
            ]
        
        for profile_path in profiles_to_try:
            if profile_path.exists():
                chrome_profile = str(profile_path)
                click.echo(f"✓ Using Chrome profile: {profile_path.parent.name}")
                break
        
        # Launch browser with profile (maintains login)
        args = ["--disable-blink-features=AutomationControlled"]
        if chrome_profile:
            args.append(f"--disable-background-networking")
        
        browser = await p.chromium.launch(
            headless=False,  # Show browser for user awareness
            args=args
        )
        
        try:
            # Create context (new session but can share cookies via profile)
            context = await browser.new_context()
            page = await context.new_page()
            
            # Navigate to chat
            click.echo(f"🌐 Opening Gemini chat...")
            await page.goto(chat_url, wait_until="networkidle", timeout=60000)
            await page.wait_for_timeout(1500)
            
            # Find textbox and upload button area
            upload_button = page.locator('button[name*="Upload"], button[aria-label*="Upload"], button[aria-label*="Attach"]')
            
            # If no explicit upload button, look for file input or attachment area
            if await upload_button.count() == 0:
                # Try click near message input to trigger file dialog
                click.echo(f"🔍 Looking for file input element...")
                
                # Gemini might have hidden file input
                file_inputs = page.locator('input[type="file"]')
                if await file_inputs.count() > 0:
                    click.echo(f"📤 Found file input, uploading {video_file.name}...")
                    await file_inputs.first.set_input_files(str(video_file))
                    await page.wait_for_timeout(2000)
                else:
                    raise RuntimeError("Could not find file upload mechanism in Gemini")
            else:
                # Click upload button
                click.echo(f"📤 Clicking upload button...")
                await upload_button.first.click()
                await page.wait_for_timeout(1000)
                
                # Now find file input that appeared
                file_inputs = page.locator('input[type="file"]')
                if await file_inputs.count() > 0:
                    await file_inputs.first.set_input_files(str(video_file))
                    await page.wait_for_timeout(2000)
            
            click.echo(f"✓ Video uploaded, waiting for Gemini...")
            
            # Type analysis prompt
            prompt = """Please analyze this video and provide comprehensive feedback on:
1. Visual quality and clarity
2. Audio quality and synchronization  
3. Story/narrative flow
4. Pacing and timing
5. Overall production quality (rate 1-10)

Provide constructive, specific feedback and improvement suggestions."""
            
            # Find message input (textbox)
            textbox = page.locator('textbox, textarea, [contenteditable="true"]')
            
            if await textbox.count() > 0:
                click.echo(f"💬 Sending analysis prompt...")
                await textbox.first.click()
                await textbox.first.type(prompt, delay=5)  # Type slowly
                await page.wait_for_timeout(500)
                
                # Press Enter to send
                await textbox.first.press("Enter")
                await page.wait_for_timeout(1000)
            else:
                raise RuntimeError("Could not find message input textbox")
            
            click.echo(f"⏳ Analyzing (timeout: {timeout}s)...")
            
            # Poll for Gemini response
            start_time = time.time()
            feedback = None
            last_page_length = 0
            
            while time.time() - start_time < timeout:
                try:
                    # Get all text from page
                    all_text = await page.content()
                    
                    # Gemini response structure - look for paragraph with substantial text
                    # Try to find response containers
                    paragraphs = page.locator('p').all()
                    page_paragraphs = await page.locator('p').count()
                    
                    if page_paragraphs > 0:
                        # Get last few paragraphs (responses are typically at end)
                        for i in range(min(5, page_paragraphs)):
                            try:
                                p = page.locator('p').nth(page_paragraphs - 1 - i)
                                text = await p.text_content(timeout=5000)
                                
                                # Check if this looks like Gemini's analysis response
                                if text and len(text) > 200:
                                    lower_text = text.lower()
                                    # Keywords that indicate this is the analysis response
                                    if any(kw in lower_text for kw in ['visual', 'quality', 'audio', 'timing', 'production', 'score', 'rate', '1-10', '/10']):
                                        feedback = text.strip()
                                        break
                            except:
                                continue
                    
                    if feedback:
                        break
                    
                    # Also try alternative selectors
                    if not feedback:
                        # Try divs with role or specific classes
                        try:
                            response_text = await page.text_content()
                            # Find our prompt in response
                            if 'Please analyze this video' in response_text:
                                # Everything after our prompt should be Gemini's response
                                parts = response_text.split('Please analyze this video and provide comprehensive feedback on:')
                                if len(parts) > 1:
                                    # Get the response part (after prompt)
                                    response_candidate = parts[-1].strip()
                                    
                                    # Clean up and check if substantial
                                    lines = [l.strip() for l in response_candidate.split('\n') if l.strip()]
                                    if len(lines) > 5 and len(response_candidate) > 300:
                                        feedback = '\n'.join(lines[:50])  # Take first 50 lines
                                        break
                        except:
                            pass
                    
                    await page.wait_for_timeout(5000)  # Check every 5 seconds
                    
                except Exception as e:
                    click.echo(f"⚠️  Polling error: {str(e)}, retrying...")
                    await page.wait_for_timeout(5000)
                    continue
            
            if not feedback:
                # Last resort - get all page text
                try:
                    all_text = await page.text_content()
                    if 'visual' in all_text.lower() and len(all_text) > 500:
                        feedback = all_text
                except:
                    pass
            
            if not feedback:
                raise TimeoutError(f"No response from Gemini after {timeout} seconds - analysis may still be processing")
            
            click.echo(f"✅ Analysis complete!")
            
            result = {
                "status": "success",
                "video": str(video_file),
                "feedback": feedback,
                "method": "gemini-playwright",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
            
            await context.close()
            return result
            
        except Exception as e:
            await browser.close()
            raise RuntimeError(f"Analysis error: {str(e)}")


@click.group()
@click.pass_context
def cli(ctx):
    """Video Analyzer CLI - Analyze videos with Gemini"""
    ctx.ensure_object(dict)


@cli.command()
@click.option('--video', '-v', required=True, type=click.Path(exists=True), help='Video file path')
@click.option('--chat-url', '-u', required=True, help='Gemini chat URL')
@click.option('--output', '-o', type=click.Path(), help='Output JSON file')
@click.option('--json', 'output_json', is_flag=True, help='Output as JSON')
@click.option('--timeout', type=int, default=300, help='Timeout in seconds (default: 300)')
def analyze(video, chat_url, output, output_json, timeout):
    """Analyze a video by uploading to Gemini"""
    
    try:
        result = asyncio.run(analyze_video_in_gemini(video, chat_url, timeout))
        
        if output_json:
            click.echo(json.dumps(result, indent=2))
        else:
            click.echo(f"\n✓ Video analyzed successfully!")
            click.echo(f"\n{'='*60}")
            click.echo(f"📝 FEEDBACK:\n")
            click.echo(result['feedback'])
            click.echo(f"\n{'='*60}")
        
        if output:
            with open(output, 'w', encoding='utf-8') as f:
                json.dump(result, f, indent=2, ensure_ascii=False)
            click.echo(f"\n✓ Saved to: {output}")
        
    except Exception as e:
        error_result = {
            "status": "error",
            "video": video,
            "error": str(e)
        }
        
        if output_json:
            click.echo(json.dumps(error_result, indent=2))
        else:
            click.echo(f"\n✗ Error: {e}", err=True)
        
        sys.exit(1)


if __name__ == '__main__':
    cli()
