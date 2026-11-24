/**
 * src/loaders/loadStory.ts
 * 
 * Dynamic story loader — enables multi-project rendering.
 * 
 * USAGE:
 *   const story = await loadStory('tho-sua-xe-dem-mua');
 *   story.storyboard.scenes[0].subtitle; // "Đêm nào trời mưa,"
 *   story.metadata.title; // "Thợ Sửa Xe Đêm Mưa"
 */

import type {Storyboard} from '../types/storyboard';

/**
 * Story metadata — stored in stories/[slug]/metadata.json
 * 
 * This metadata is READ-ONLY after story creation.
 * Updates (lastRender, viewCount, etc.) happen through external tools.
 */
export interface StoryMetadata {
  slug: string;
  title: string;
  voiceId?: string;
  voiceSettings?: {
    stability: number;
    similarity_boost: number;
  };
  createdDate: string;
  lastRender?: string;
  version: number;
  status: 'draft' | 'review' | 'published';
  youtubeUrl?: string;
  hashtags?: string[];
  viewCount?: number;
  characters?: string[];
  backgrounds?: string[];
  duration?: number;
}

/**
 * Complete story context — combines data + metadata
 */
export interface StoryContext {
  slug: string;
  storyboard: Storyboard;
  metadata: StoryMetadata;
  audioPath: string;
}

/**
 * Load a story by slug
 * 
 * THROWS: Error if story not found or invalid
 */
export async function loadStory(slug: string): Promise<StoryContext> {
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid story slug: "${slug}" (must be lowercase alphanumeric + hyphens)`);
  }

  try {
    // Dynamic import of story storyboard
    // Path: stories/[slug]/storyboard.ts
    const storyboardModule = await import(
      /* webpackIgnore: true */
      `../../stories/${slug}/storyboard.ts`
    );
    const storyboard = storyboardModule.storyboard as Storyboard;

    // Dynamic import of story metadata
    // Path: stories/[slug]/metadata.json
    const metadataModule = await import(
      /* webpackIgnore: true */
      `../../stories/${slug}/metadata.json`
    );
    const metadata = metadataModule as unknown as StoryMetadata;

    // Audio path: /stories/[slug]/voice/audio.mp3
    const audioPath = `/stories/${slug}/voice/audio.mp3`;

    return {
      slug,
      storyboard,
      metadata,
      audioPath,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to load story "${slug}": ${message}`);
  }
}

/**
 * Get the active story slug from environment
 * 
 * ENVIRONMENT VARIABLE: ACTIVE_STORY
 * DEFAULT: 'tho-sua-xe-dem-mua' (first story)
 */
export function getActiveStory(): string {
  // In Remotion, process.env is available during render time
  // Set via: ACTIVE_STORY=new-story-slug npx remotion render MainVideo
  return process.env.ACTIVE_STORY || 'tho-sua-xe-dem-mua';
}

/**
 * List all available stories
 * 
 * This is a placeholder — in production, would scan stories/ directory
 * or fetch from a manifest file.
 * 
 * HARDCODED for now (Phase 4 adds automation)
 */
export const AVAILABLE_STORIES = [
  'tho-sua-xe-dem-mua',
  'loi-nhan-gui-vo',
  'bat-chao',
  'banh-mi-trong-mua',
  // Add new stories here as they're created
] as const;

export type StorySlug = typeof AVAILABLE_STORIES[number];

/**
 * Validate that a slug exists in AVAILABLE_STORIES
 */
export function isValidStory(slug: string): slug is StorySlug {
  return AVAILABLE_STORIES.includes(slug as StorySlug);
}
