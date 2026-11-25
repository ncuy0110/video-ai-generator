import {Config} from '@remotion/cli/config';
import * as fs from 'fs';
import * as path from 'path';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

/**
 * Read `.env` into `process.env` (without overwriting variables that are
 * already set).
 *
 * WHY THIS IS HERE: the Remotion CLI evaluates this config file BEFORE it
 * loads the `.env` file, so `process.env.REMOTION_BROWSER_EXECUTABLE` would
 * be undefined at this point even when the value lives in `.env`. Parsing it
 * here means the browser override works from either place.
 */
const readDotEnv = (file: string): Record<string, string> => {
  const out: Record<string, string> = {};
  if (!fs.existsSync(file)) return out;
  for (const rawLine of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) out[key] = value;
  }
  return out;
};

const root = path.resolve(__dirname);
const dotEnv = readDotEnv(path.join(root, '.env'));
for (const [key, value] of Object.entries(dotEnv)) {
  if (!process.env[key]) process.env[key] = value;
}

/**
 * PLATFORM-NEUTRAL BROWSER RESOLUTION (Linux migration).
 *
 * This project used to hardcode a Windows Chrome path in every npm script,
 * which made the whole toolchain Windows-only.
 *
 * Now Remotion resolves the browser ITSELF:
 *   - on Linux it downloads and uses its own Chrome Headless Shell,
 *   - on macOS/Windows it uses the system browser if one is found.
 *
 * If you need to point at a specific binary (e.g. a Chromium in a flatpak,
 * or a corporate proxy), set REMOTION_BROWSER_EXECUTABLE in your environment
 * or in `.env` — see `.env.example`. When the variable is unset we simply
 * leave the default in place, which is the portable behaviour.
 */
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE;
if (browserExecutable) {
  Config.setBrowserExecutable(browserExecutable);
}

/**
 * `.env` is read by the Remotion CLI itself, so `process.env.ACTIVE_STORY`
 * works inside the renderer. The file is git-ignored; `.env.example`
 * documents the expected variables.
 */
Config.setDotEnvLocation('.env');
