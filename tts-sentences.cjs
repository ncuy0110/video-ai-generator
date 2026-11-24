const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const envRaw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
const m = envRaw.match(/ELEVENLABS_API_KEY\s*=\s*(\S+)/);
const key = m ? m[1].trim() : '';
if (!key) { console.error('NO_KEY'); process.exit(1); }

const SENTENCES = [
  'Chín mươi phần trăm những ngôi mộ vô danh, không bao giờ được người thân nhận lại. Vậy mà ông Tư, nhận một ngôi mộ về mình, suốt ba mươi năm.',
  'Cả làng bảo ông điên. Chiều nào ông cũng ra nghĩa địa, quét lá, thắp nhang, rồi ngồi kể chuyện, như đang nói với người còn sống.',
  'Ai hỏi ông thờ ai, ông chỉ cười hiền: Người nợ tôi, một mạng sống.',
  'Cho đến hôm đó, tấm bia úp mặt bao năm được lật lại. Trên bia, khắc đúng tên của ông.',
  'Năm xưa, đơn vị tưởng ông đã hy sinh. Người nằm dưới mộ đó, chính là người bạn thân, đã đẩy ông ra khỏi làn đạn.',
  'Ông giữ ngôi mộ này, để trả một món nợ mạng sống.',
];

const VOICE_ID = 'TSQmL8GUTyX83rgaewuP';

(async () => {
  const durs = [];
  for (let i = 0; i < SENTENCES.length; i++) {
    const out = path.join(__dirname, 'public', `sent_0${i + 1}.mp3`);
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: SENTENCES[i],
        model_id: 'eleven_v3',
        language_code: 'vi',
        voice_settings: { stability: 0.55, similarity_boost: 0.75 },
      }),
    });
    if (!r.ok) { console.error('HTTP', r.status, (await r.text()).slice(0, 300)); process.exit(1); }
    fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
    const d = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${out}"`).toString().trim());
    durs.push(d);
    console.log(`sent_0${i + 1}: ${d.toFixed(2)}s`);
  }
  let t = 0;
  durs.forEach((d, i) => { console.log(`s${i + 1} start=${t.toFixed(2)} dur=${d.toFixed(2)}`); t += d; });
  console.log('TOTAL', t.toFixed(2));
})();
