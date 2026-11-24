#!/usr/bin/env node

/**
 * Verification script for multi-project architecture
 * Run after each phase to ensure everything is working
 */

import * as fs from 'fs';
import * as path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const checks: {name: string; pass: boolean; message: string}[] = [];

function check(name: string, fn: () => boolean, message: string) {
  try {
    const pass = fn();
    checks.push({name, pass, message: pass ? '✓' : `✗ ${message}`});
  } catch (error) {
    checks.push({
      name,
      pass: false,
      message: `✗ ${error instanceof Error ? error.message : String(error)}`,
    });
  }
}

// Phase 1: Directory Structure
check('Phase 1: Story directories', () => {
  const stories = ['tho-sua-xe-dem-mua', 'loi-nhan-gui-vo', 'bat-chao'];
  return stories.every((s) => fs.existsSync(path.join(REPO_ROOT, 'stories', s, 'storyboard.ts')));
}, 'Story directories not found');

check('Phase 1: Docs directory', () => {
  return fs.existsSync(path.join(REPO_ROOT, 'docs'));
}, 'docs/ directory not found');

// Phase 2: Type System
check('Phase 2: config.ts exists', () => {
  return fs.existsSync(path.join(REPO_ROOT, 'src', 'types', 'config.ts'));
}, 'config.ts not found');

check('Phase 2: loadStory.ts exists', () => {
  return fs.existsSync(path.join(REPO_ROOT, 'src', 'loaders', 'loadStory.ts'));
}, 'loadStory.ts not found');

check('Phase 2: utils.ts exists', () => {
  return fs.existsSync(path.join(REPO_ROOT, 'src', 'loaders', 'utils.ts'));
}, 'utils.ts not found');

// Phase 3: Refactored Components
check('Phase 3: Root.tsx refactored', () => {
  const content = fs.readFileSync(path.join(REPO_ROOT, 'src', 'Root.tsx'), 'utf-8');
  return (
    content.includes('loadStory') && content.includes('ACTIVE_STORY') && content.includes('StoryContext')
  );
}, 'Root.tsx not refactored');

check('Phase 3: MainVideo.tsx refactored', () => {
  const content = fs.readFileSync(path.join(REPO_ROOT, 'src', 'MainVideo.tsx'), 'utf-8');
  return (
    content.includes('MainVideoProps') && content.includes('story') && content.includes('StoryContext')
  );
}, 'MainVideo.tsx not refactored');

// Documentation
check('Documentation: ARCHITECTURE.md', () => {
  return (
    fs.existsSync(path.join(REPO_ROOT, 'docs', 'ARCHITECTURE.md')) &&
    fs.statSync(path.join(REPO_ROOT, 'docs', 'ARCHITECTURE.md')).size > 10000
  );
}, 'ARCHITECTURE.md not found or too small');

check('Documentation: QUICKSTART.md', () => {
  return (
    fs.existsSync(path.join(REPO_ROOT, 'docs', 'QUICKSTART.md')) &&
    fs.statSync(path.join(REPO_ROOT, 'docs', 'QUICKSTART.md')).size > 5000
  );
}, 'QUICKSTART.md not found or too small');

// Metadata
check('Story metadata: tho-sua-xe-dem-mua', () => {
  const meta = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'stories', 'tho-sua-xe-dem-mua', 'metadata.json'), 'utf-8')
  );
  return meta.slug === 'tho-sua-xe-dem-mua' && meta.title && meta.voiceId;
}, 'Story metadata invalid');

// Results
console.log('\n' + '='.repeat(60));
console.log('PHASE 1-3 VERIFICATION REPORT');
console.log('='.repeat(60) + '\n');

const passed = checks.filter((c) => c.pass).length;
const total = checks.length;

checks.forEach((c) => {
  console.log(`${c.message.padEnd(45)} ${c.name}`);
});

console.log('\n' + '='.repeat(60));
console.log(`${passed}/${total} checks passed`);
console.log('='.repeat(60) + '\n');

if (passed === total) {
  console.log('✓ All systems GO! Ready for Phase 4.');
  process.exit(0);
} else {
  console.log('✗ Some checks failed. See above.');
  process.exit(1);
}
