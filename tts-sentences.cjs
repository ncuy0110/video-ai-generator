const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const envRaw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
const m = envRaw.match(/ELEVENLABS_API_KEY\s*=\s*(\S+)/);
const key = m ? m[1].trim() : '';
if (!key) { console.error('NO_KEY'); process.exit(1); }

const SENTENCES = [
  'Ba người lính gõ cửa một ngôi nhà nhỏ. Người vợ đang mang bầu, bụng đã vượt mặt, ra mở cửa mà tay còn run.',
  'Họ không đến để báo tin dữ. Họ đến để giữ một lời hứa với người đồng đội đã ngã xuống.',
  'Anh ấy bị mất máu quá nhiều, trút hơi thở cuối cùng trên tay chúng tôi. Câu cuối cùng anh nói, là không được gặp mặt con gái mình nữa rồi.',
  'Anh nhờ chúng tôi gửi lại cho vợ con món quà cuối cùng. Một trái tim, với dòng chữ mãi yêu em.',
  'Người vợ ôm mặt khóc nức nở. Nhưng đứa bé trong bụng đạp mạnh, như thể cũng nghe được lời cha.',
  'Có những người lính không bao giờ trở về. Nhưng lời hứa của họ, thì luôn tìm được đường về nhà.',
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
