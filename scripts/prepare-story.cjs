#!/usr/bin/env node
/**
 * scripts/prepare-story.cjs
 * 
 * Pre-render step: Copies selected story into src/data/storyboard.ts
 * So Remotion can bundle it at build time.
 * 
 * Usage:
 *   node scripts/prepare-story.cjs banh-mi-trong-mua
 *   OR
 *   ACTIVE_STORY=banh-mi-trong-mua node scripts/prepare-story.cjs
 */

const fs = require('fs');
const path = require('path');

const storySlug = process.argv[2] || process.env.ACTIVE_STORY || 'tho-sua-xe-dem-mua';

console.log(`📖 Preparing story: ${storySlug}`);

// Map slug to source file
const storyMap = {
  'banh-mi-trong-mua': 'stories/banh-mi-trong-mua/storyboard.ts',
  'loi-nhan-gui-vo': 'stories/loi-nhan-gui-vo/storyboard.ts',
  'bat-chao': 'stories/bat-chao/storyboard.ts',
  'tho-sua-xe-dem-mua': 'src/data/storyboard.ts', // Already in src/data
};

const srcFile = storyMap[storySlug];
if (!srcFile) {
  console.error(`❌ Unknown story: ${storySlug}`);
  process.exit(1);
}

const srcPath = path.join(__dirname, '..', srcFile);
const dstPath = path.join(__dirname, '..', 'src', 'data', 'storyboard.ts');

// If source is already in src/data, skip
if (srcPath === dstPath) {
  console.log(`✓ Story already in src/data/storyboard.ts`);
  process.exit(0);
}

// Copy file
if (!fs.existsSync(srcPath)) {
  console.error(`❌ Story file not found: ${srcPath}`);
  process.exit(1);
}

try {
  const content = fs.readFileSync(srcPath, 'utf8');
  fs.writeFileSync(dstPath, content);
  console.log(`✓ Copied: ${srcFile} → src/data/storyboard.ts`);
} catch (e) {
  console.error(`❌ Error copying story:`, e.message);
  process.exit(1);
}
