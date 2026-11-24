/**
 * src/loaders/utils.ts
 * 
 * Utilities for story loading and path resolution
 */

import {FRAME_RATE, CANVAS_W, CANVAS_H} from '../types/config';
import type {Storyboard} from '../types/storyboard';

/**
 * Calculate total video duration in frames
 * 
 * @param storyboard Storyboard data
 * @returns Total frame count at configured FPS
 */
export function getTotalFrames(storyboard: Storyboard): number {
  const totalSeconds = storyboard.scenes.reduce(
    (max, scene) => Math.max(max, scene.start + scene.duration),
    0
  );
  return Math.round(totalSeconds * FRAME_RATE);
}

/**
 * Convert seconds to frame number
 */
export function secondsToFrames(seconds: number): number {
  return Math.round(seconds * FRAME_RATE);
}

/**
 * Convert frame number to seconds
 */
export function framesToSeconds(frames: number): number {
  return frames / FRAME_RATE;
}

/**
 * Resolve audio path from slug
 * 
 * @param slug Story slug
 * @returns Full audio file path for use with Remotion's staticFile()
 */
export function resolveAudioPath(slug: string): string {
  // Pattern: /stories/[slug]/voice/audio.mp3
  return `/stories/${slug}/voice/audio.mp3`;
}

/**
 * Resolve render output path from slug
 * 
 * @param slug Story slug
 * @returns Directory path for story renders
 */
export function resolveRenderPath(slug: string): string {
  // Pattern: stories/[slug]/renders/
  return `stories/${slug}/renders`;
}

/**
 * Validate story slug format
 * 
 * @param slug Potential story slug
 * @returns true if valid (lowercase, alphanumeric, hyphens only)
 */
export function isValidSlugFormat(slug: string): boolean {
  if (!slug || slug.length === 0) return false;
  if (slug.length > 64) return false;  // sanity check
  return /^[a-z0-9-]+$/.test(slug);
}

/**
 * Compose metadata for a new story
 * 
 * @param slug Story slug
 * @param title Story display title
 * @param voiceId ElevenLabs voice ID
 * @returns Partial metadata object (ready for JSON.stringify)
 */
export function composeNewStoryMetadata(
  slug: string,
  title: string,
  voiceId: string
): Record<string, unknown> {
  return {
    slug,
    title,
    voiceId,
    voiceSettings: {
      stability: 0.55,
      similarity_boost: 0.75,
    },
    createdDate: new Date().toISOString().split('T')[0],  // YYYY-MM-DD
    version: 1,
    status: 'draft',
    characters: [],
    backgrounds: [],
    duration: 0,
  };
}

/**
 * Composition ID convention
 * 
 * Remotion compositions are named with a pattern:
 * - MainVideo_{slug}
 * - CharacterSheet_{slug}
 * - Thumbnail_{slug}
 * 
 * This helper generates the convention
 */
export function composeCompositionId(type: 'MainVideo' | 'CharacterSheet' | 'Thumbnail', slug: string): string {
  return `${type}_${slug}`;
}
