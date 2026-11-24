const fs = require('fs');
const path = require('path');

// Read API key from .env
const envRaw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
const m = envRaw.match(/ELEVENLABS_API_KEY\s*=\s*(\S+)/);
const key = m ? m[1].trim() : '';
if (!key) {
  console.error('NO API KEY FOUND');
  process.exit(1);
}

// Voiceover for "Chiếc Bánh Mì Trong Mưa"
const TEXT = `Đêm mưa bão năm ấy, túi cậu sinh viên nghèo chỉ còn vừa đủ tiền mua một ổ bánh mì lót dạ. Nhưng nhìn thấy người đàn ông run rẩy nơi góc tối, cậu đã bẻ đôi phần ăn duy nhất của mình. Mười năm sau, cậu tốt nghiệp, bươn chải khắp nơi nhưng liên tục thất bại. Đây là buổi phỏng vấn cuối cùng của cậu tại một tập đoàn danh tiếng. Cậu bước vào với tất cả sự tự ti và áp lực. Nửa ổ bánh mì năm đó đã cứu sống tôi. Hôm nay, tôi muốn trao lại cho anh cả tương lai. Sự tử tế bạn trao đi ngày hôm nay, dù nhỏ bé như nửa ổ bánh mì, cũng có thể trở thành hạt mầm cứu vớt một cuộc đời và quay về bên bạn vào lúc bạn không ngờ nhất.`;

// Voice ID: Use same as other stories (warm, male voice)
const VOICE_ID = 'UsgbMVmY3U59ijwK5mdh';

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
    const out = path.join(__dirname, 'stories', 'banh-mi-trong-mua', 'voice', 'audio.mp3');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, buf);
    console.log('✓ Voice generated:', out, `(${buf.length} bytes)`);
    console.log('Duration: ~59 seconds');
  })
  .catch((e) => {
    console.error('ERROR:', e.message);
    process.exit(1);
  });
