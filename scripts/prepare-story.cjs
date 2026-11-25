#!/usr/bin/env node
/**
 * scripts/prepare-story.cjs
 *
 * Pre-render step: copies the selected story into src/data/storyboard.ts so
 * Remotion can bundle it at build time.
 *
 * ── SCHEMA GUARD (refactor/lean-pipeline) ───────────────────────────────────
 * The engine is now FROZEN and every storyboard uses the same schema:
 *   - every scene has a `layout: 'solo_center' | 'two_shot' | 'desk_interview'`
 *   - every actor has a `look` object, and NO pixel coordinates
 *
 * An old storyboard that still uses `who: 'protagonist'` / `groundY: 1510`
 * would compile but render garbage. This script therefore VALIDATES the
 * schema before copying and fails loudly with a migration hint.
 *
 * Usage:
 *   node scripts/prepare-story.cjs banh-mi-trong-mua
 *   OR
 *   ACTIVE_STORY=banh-mi-trong-mua node scripts/prepare-story.cjs
 */

const fs = require('fs');
const path = require('path');

const storySlug = process.argv[2] || process.env.ACTIVE_STORY || 'banh-mi-trong-mua';

console.log(`📖 Preparing story: ${storySlug}`);

// Map slug to source file
const storyMap = {
  'banh-mi-trong-mua': 'stories/banh-mi-trong-mua/storyboard.ts',
  'loi-nhan-gui-vo': 'stories/loi-nhan-gui-vo/storyboard.ts',
  'bat-chao': 'stories/bat-chao/storyboard.ts',
  'tho-sua-xe-dem-mua': 'stories/tho-sua-xe-dem-mua/storyboard.ts',
};

const srcFile = storyMap[storySlug];
if (!srcFile) {
  console.error(`❌ Unknown story: ${storySlug}`);
  console.error(`   Valid slugs: ${Object.keys(storyMap).join(', ')}`);
  process.exit(1);
}

const srcPath = path.join(__dirname, '..', srcFile);
const dstPath = path.join(__dirname, '..', 'src', 'data', 'storyboard.ts');

// If source is already in src/data, skip
if (srcPath === dstPath) {
  console.log('✓ Story already in src/data/storyboard.ts');
  process.exit(0);
}

if (!fs.existsSync(srcPath)) {
  console.error(`❌ Story file not found: ${srcFile}`);
  process.exit(1);
}

const content = fs.readFileSync(srcPath, 'utf8');

/* ── schema validation ───────────────────────────────────────────────────── */

const VALID_LAYOUTS = ['solo_center', 'two_shot', 'desk_interview'];
const problems = [];

if (!/layout:\s*'(solo_center|two_shot|desk_interview)'/.test(content)) {
  problems.push('no scene declares a `layout: "solo_center" | "two_shot" | "desk_interview"`');
}
if (/\bwho:\s*'/.test(content)) {
  problems.push("scenes still use `who: '...'` — the frozen engine has no `who` field");
}
if (/\bgroundY:\s*\d/.test(content)) {
  problems.push(
    'scenes still hardcode `groundY: <number>` — positions now come from the LAYOUT PRESET',
  );
}
if (/\bx:\s*\d/.test(content)) {
  problems.push('scenes still hardcode `x: <number>` — positions now come from the LAYOUT PRESET');
}
if (!/\blook:\s*\{/.test(content)) {
  problems.push('actors have no `look: { hairStyle, hairColor, shirtColor, outfit }` block');
}

if (problems.length > 0) {
  console.error(`\n❌ Story schema check FAILED for \`${storySlug}\`:`);
  for (const p of problems) console.error(`   - ${p}`);
  console.error(
    '\nFix: migrate this story to the frozen-engine schema — each scene picks a\n' +
      'layout preset, each actor declares only its LOOK / POSE / FACING / PROP.\n' +
      `Valid layouts: ${VALID_LAYOUTS.join(', ')}\n`,
  );
  process.exit(1);
}

/* ── copy ────────────────────────────────────────────────────────────────── */

try {
  fs.writeFileSync(dstPath, content, 'utf8');
  console.log(`✓ Copied: ${srcFile} → src/data/storyboard.ts`);
  console.log('  Next: npm run prep && npm run check:grid');
} catch (e) {
  console.error('❌ Error copying story:', e.message);
  process.exit(1);
}
