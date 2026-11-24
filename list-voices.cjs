const fs = require('fs');
const path = require('path');
const envRaw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
const m = envRaw.match(/ELEVENLABS_API_KEY\s*=\s*(\S+)/);
const key = m ? m[1].trim() : '';
if (!key) { console.error('NO_KEY'); process.exit(1); }
fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } })
  .then(async (r) => {
    const t = await r.text();
    if (!r.ok) { console.error('HTTP', r.status, t.slice(0, 500)); process.exit(1); }
    const j = JSON.parse(t);
    const rows = (j.voices || []).map((v) => ({
      id: v.voice_id, name: v.name, labels: v.labels,
    }));
    console.log(JSON.stringify(rows, null, 2));
  })
  .catch((e) => { console.error('ERR', e.message); process.exit(1); });
