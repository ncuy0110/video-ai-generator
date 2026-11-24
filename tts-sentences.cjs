const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const envRaw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
const m = envRaw.match(/ELEVENLABS_API_KEY\s*=\s*(\S+)/);
const key = m ? m[1].trim() : '';
if (!key) { console.error('NO_KEY'); process.exit(1); }

const SENTENCES = [
  'Đêm nào trời mưa, ông Ba thợ sửa xe vẫn mở tiệm, vá miễn phí cho sinh viên dắt bộ qua đèo.',
  'Ai cũng bảo ông khờ, sửa không lấy tiền thì lấy gì mà ăn, mà nuôi tiệm.',
  'Ông chỉ cười hiền, tay vẫn thoăn thoắt vá, bảo tụi nhỏ đi học xa nhà, giúp được thì giúp.',
  'Mãi sau này người ta mới biết, con trai ông từng chết vì hết xăng giữa đèo, dắt bộ cả chục cây số không ai dừng lại giúp.',
  'Đêm đó mưa lớn lắm, cậu ấy ướt sũng, kiệt sức mà gục bên vệ đường, khi người ta tìm thấy thì đã muộn.',
  'Từ ngày đó ông thề, đêm mưa nào cũng mở tiệm, để không ai phải dắt bộ một mình như con trai ông nữa.',
];

const VOICE_ID = 'UsgbMVmY3U59ijwK5mdh';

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
