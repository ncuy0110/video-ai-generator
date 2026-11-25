#!/usr/bin/env node
/**
 * scripts/verify-fonts.cjs
 *
 * Vietnamese glyph coverage gate.
 *
 * The project renders Vietnamese captions. If the bundled font lacks the
 * extended Vietnamese code points (ệ, ộ, ố, ữ, ằ, ầ, ẫ, ậ, ọ, ỗ...), the
 * text silently renders as tofu boxes — and only on the machine that renders
 * it, which makes the bug very hard to catch.
 *
 * This script parses the TrueType `cmap` table of every font referenced by
 * src/fonts/fonts.css and asserts that the full Vietnamese set is present.
 * It reads the font FILES, so the result is identical on every OS — the
 * render never depends on a font installed in the host's font directory.
 *
 * Usage:  node scripts/verify-fonts.cjs
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CSS = path.join(ROOT, 'src', 'fonts', 'fonts.css');
const FONT_DIR = path.join(ROOT, 'src', 'fonts');

/**
 * The Vietnamese alphabet as Unicode code points.
 *
 * This is the CHÍNH TẢ set: the 29 base Vietnamese letters plus every
 * precomposed tone variant (U+1EA0–U+1EF9) and the precomposed Latin-1 /
 * Latin-Extended letters Vietnamese uses (Ă Ă Đ Đ Ĩ Ĩ Ơ Ơ Ư Ư ...).
 *
 * Deliberately EXCLUDED: Ģ/ģ (U+0122/U+0123). It is a valid Unicode
 * character but it is NOT part of Vietnamese orthography, and even the
 * upstream Google Fonts "vietnamese" subset omits it — so requiring it
 * would fail on a perfectly good font.
 */
const VIETNAMESE_CODEPOINTS = [
  // Latin-1 letters used by Vietnamese
  0x00c0, 0x00c1, 0x00c2, 0x00c3, 0x00c4, 0x00c5, 0x00c6, // À Á Â Ã Ä Å
  0x00c7, 0x00c8, 0x00c9, 0x00ca, 0x00cb, // Ç È É Ê Ë
  0x00cc, 0x00cd, 0x00ce, 0x00cf, // Ì Í Î Ï
  0x00d0, 0x00d1, 0x00d2, 0x00d3, 0x00d4, 0x00d5, 0x00d6, // Ð Ñ Ò Ó Ô Õ Ö
  0x00d9, 0x00da, 0x00db, 0x00dc, // Ù Ú Û Ü
  0x00dd, 0x00de, 0x00df, // Ý Þ ß
  0x00e0, 0x00e1, 0x00e2, 0x00e3, 0x00e4, 0x00e5, 0x00e6, // à á â ã ä å
  0x00e7, 0x00e8, 0x00e9, 0x00ea, 0x00eb, // ç è é ê ë
  0x00ec, 0x00ed, 0x00ee, 0x00ef, // ì í î ï
  0x00f0, 0x00f1, 0x00f2, 0x00f3, 0x00f4, 0x00f5, 0x00f6, // ð ñ ò ó ô õ ö
  0x00f8, 0x00f9, 0x00fa, 0x00fb, 0x00fc, // ø ù ú û ü
  0x00fd, 0x00fe, 0x00ff, // ý þ ÿ
  // Latin-Extended letters used by Vietnamese
  0x0102, 0x0103, // Ă Ă
  0x010a, 0x010b, // Ċ Ċ
  0x0110, 0x0111, // Đ Đ
  0x0128, 0x0129, // Ĩ Ĩ
  0x0168, 0x0169, // Ũ Ũ
  0x01a0, 0x01a1, // Ơ Ơ
  0x01af, 0x01b0, // Ư Ư
];

/** Every precomposed Vietnamese tone variant (Ạ Ả Ấ Ầ Ẩ Ẫ Ậ Ắ Ằ Ẳ Ẵ Ặ ... ỿ). */
const VIETNAMESE_TONE_RANGE = [0x1ea0, 0x1ef9];

/** Read the Unicode code points a TrueType font can render. */
const readCodepoints = (buffer) => {
  const numTables = buffer.readUInt16BE(4);
  let cmapOffset = 0;
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    if (buffer.toString('ascii', rec, rec + 4) === 'cmap') {
      cmapOffset = buffer.readUInt32BE(rec + 8);
    }
  }
  if (!cmapOffset) throw new Error('no cmap table');

  const numSubtables = buffer.readUInt16BE(cmapOffset + 2);
  const codepoints = new Set();

  for (let i = 0; i < numSubtables; i++) {
    const rec = cmapOffset + 4 + i * 8;
    const platformId = buffer.readUInt16BE(rec);
    const encodingId = buffer.readUInt16BE(rec + 2);
    const subOffset = buffer.readUInt32BE(rec + 4);
    const abs = cmapOffset + subOffset;
    const format = buffer.readUInt16BE(abs);

    // Prefer Unicode subtables (platform 0 or platform 3 with a Unicode
    // encoding). Symbolic (3,0) subtables are font-internal and are skipped.
    const isUnicode =
      platformId === 0 || (platformId === 3 && (encodingId === 1 || encodingId === 10));
    if (!isUnicode) continue;

    if (format === 4) {
      const segCountX2 = buffer.readUInt16BE(abs + 6);
      const segCount = segCountX2 / 2;
      const endO = abs + 14;
      const startO = endO + segCountX2 + 2;
      for (let s = 0; s < segCount; s++) {
        const end = buffer.readUInt16BE(endO + s * 2);
        const start = buffer.readUInt16BE(startO + s * 2);
        if (start === 0xffff) continue;
        for (let c = start; c <= end && c !== 0x10000; c++) codepoints.add(c);
      }
    } else if (format === 12) {
      const numGroups = buffer.readUInt32BE(abs + 12);
      for (let g = 0; g < numGroups; g++) {
        const o = abs + 16 + g * 12;
        const start = buffer.readUInt32BE(o);
        const end = buffer.readUInt32BE(o + 4);
        for (let c = start; c <= end; c++) codepoints.add(c);
      }
    } else if (format === 6) {
      const first = buffer.readUInt16BE(abs + 6);
      const count = buffer.readUInt16BE(abs + 8);
      for (let c = 0; c < count; c++) codepoints.add(first + c);
    } else if (format === 0) {
      for (let c = 0; c < 256; c++) codepoints.add(c);
    }
  }

  return codepoints;
};

/* ── read the @font-face declarations ────────────────────────────────────── */

const css = fs.readFileSync(CSS, 'utf8');
const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => {
  const block = m[1];
  const family = /font-family:\s*['"]([^'"]+)['"]/.exec(block)?.[1];
  const weight = /font-weight:\s*(\d+)/.exec(block)?.[1];
  const url = /url\(\s*['"]?\.?\/([^'")]+)['"]?\s*\)/.exec(block)?.[1];
  return {family, weight, url};
});

if (faces.length === 0) {
  console.error('❌ No @font-face rules found in src/fonts/fonts.css');
  process.exit(1);
}

const problems = [];
let checked = 0;

for (const face of faces) {
  if (!face.url) {
    problems.push(`@font-face "${face.family}" has no src url() pointing at a local file`);
    continue;
  }
  const fontPath = path.join(FONT_DIR, face.url);
  if (!fs.existsSync(fontPath)) {
    problems.push(`@font-face "${face.family}" points at a missing file: src/fonts/${face.url}`);
    continue;
  }

  const codepoints = readCodepoints(fs.readFileSync(fontPath));
  checked++;

  const required = [
    ...VIETNAMESE_CODEPOINTS,
    ...Array.from(
      {length: VIETNAMESE_TONE_RANGE[1] - VIETNAMESE_TONE_RANGE[0] + 1},
      (_, i) => VIETNAMESE_TONE_RANGE[0] + i,
    ),
  ];

  const missing = required.filter((cp) => !codepoints.has(cp));
  if (missing.length > 0) {
    const shown = missing.map((cp) => String.fromCodePoint(cp)).join(' ');
    problems.push(
      `src/fonts/${face.url} (${face.family} ${face.weight}) is missing ${missing.length} ` +
        `Vietnamese code points: ${shown}`,
    );
  } else {
    console.log(
      `✅ ${face.url} — ${face.family} ${face.weight}: full Vietnamese coverage ` +
        `(${codepoints.size} code points).`,
    );
  }
}

/* ── report ──────────────────────────────────────────────────────────────── */

if (problems.length > 0) {
  console.error('\n❌ Vietnamese font coverage check FAILED:\n');
  for (const p of problems) console.error(`   - ${p}`);
  console.error(
    '\nSubtitles would render as empty boxes on a machine without the font installed.\n' +
      'The font must be bundled in src/fonts/ and declared with @font-face.\n',
  );
  process.exit(1);
}

console.log(`\n✅ Font check passed — ${checked} bundled font(s), all self-hosted (no OS font dependency).`);
