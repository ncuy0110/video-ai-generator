const fs = require('fs');
const path = require('path');
const {loadEnv, requireEnv} = require('./scripts/load-env.cjs');

loadEnv();
const key = requireEnv(
  'ELEVENLABS_API_KEY',
  'Get one at https://elevenlabs.io/app/settings/api-keys',
);

const TEXT = `90% mộ vô danh không bao giờ được nhận lại. Ông Tư nhận một ngôi về mình, suốt 30 năm. Cả làng bảo ông điên. Chiều nào ông cũng quét lá, thắp nhang, ngồi kể chuyện như với người sống. Hỏi thờ ai, ông chỉ cười: người nợ tui một mạng. Hôm đó tấm bia được lật lại. Trên đó khắc đúng tên ông. Năm xưa đơn vị tưởng ông đã chết. Người nằm dưới đó là thằng bạn đã đẩy ông khỏi làn đạn. Ông giữ mộ này để trả một mạng sống.`;

// The voice ID — override with ELEVENLABS_VOICE_ID when it differs.
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'TSQmL8GUTyX83rgaewuP';

fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
  method: 'POST',
  headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: TEXT,
    model_id: 'eleven_multilingual_v2',
    voice_settings: { stability: 0.55, similarity_boost: 0.75 },
  }),
})
  .then(async (r) => {
    if (!r.ok) {
      const t = await r.text();
      console.error('HTTP', r.status, t.slice(0, 500));
      process.exit(1);
    }
    const buf = Buffer.from(await r.arrayBuffer());
    // The narration belongs to its story, not to public/.
    const slug = process.env.ACTIVE_STORY || 'banh-mi-trong-mua';
    const out = path.join(__dirname, 'stories', slug, 'voice', 'audio.mp3');
    fs.mkdirSync(path.dirname(out), {recursive: true});
    fs.writeFileSync(out, buf);
    console.log('WROTE', out, buf.length, 'bytes');
  })
  .catch((e) => { console.error('ERR', e.message); process.exit(1); });
