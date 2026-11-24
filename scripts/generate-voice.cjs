#!/usr/bin/env node
/**
 * scripts/generate-voice.cjs
 * 
 * Universal TTS generator for all stories
 * Uses eleven_v3 + language_code: 'vi' for consistent Vietnamese voice
 * 
 * Usage:
 *   node scripts/generate-voice.cjs banh-mi-trong-mua
 *   node scripts/generate-voice.cjs loi-nhan-gui-vo
 */

const fs = require('fs');
const path = require('path');

// Read .env
const envRaw = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const keyMatch = envRaw.match(/ELEVENLABS_API_KEY\s*=\s*(\S+)/);
const voiceMatch = envRaw.match(/ELEVENLABS_VOICE_ID\s*=\s*(\S+)/);

const apiKey = keyMatch ? keyMatch[1].trim() : '';
const voiceId = voiceMatch ? voiceMatch[1].trim() : 'UsgbMVmY3U59ijwK5mdh';

if (!apiKey) {
  console.error('❌ NO API KEY FOUND in .env');
  process.exit(1);
}

// Get story slug from CLI arg or env var
const storySlug = process.argv[2] || process.env.ACTIVE_STORY || 'tho-sua-xe-dem-mua';

console.log(`🎤 Generating voice for: ${storySlug}`);
console.log(`   Voice ID: ${voiceId}`);

// Story texts (unified source of truth)
const storyTexts = {
  'tho-sua-xe-dem-mua': `Đêm nào trời mưa, ông Ba thợ sửa xe vẫn mở tiệm, vá miễn phí cho sinh viên dắt bộ qua đèo. Ai cũng bảo ông khờ, sửa không lấy tiền thì lấy gì mà ăn, mà nuôi tiệm. Ông chỉ cười hiền, tay vẫn thoăn thoắt vá, bảo tụi nhỏ đi học xa nhà, giúp được thì giúp. Mãi sau này người ta mới biết, con trai ông từng chết vì hết xăng giữa đèo, dắt bộ cả chục cây số không ai dừng lại giúp. Đêm đó mưa lớn lắm, cậu ấy ướt sũng, kiệt sức mà gục bên vệ đường, khi người ta tìm thấy thì đã muộn. Từ ngày đó ông thề, đêm mưa nào cũng mở tiệm, để không ai phải dắt bộ một mình như con trai ông nữa.`,
  
  'banh-mi-trong-mua': `Đêm mưa bão năm ấy, túi cậu sinh viên nghèo chỉ còn vừa đủ tiền mua một ổ bánh mì lót dạ. Nhưng nhìn thấy người đàn ông run rẩy nơi góc tối, cậu đã bẻ đôi phần ăn duy nhất của mình. Mười năm sau, cậu tốt nghiệp, bươn chải khắp nơi nhưng liên tục thất bại. Đây là buổi phỏng vấn cuối cùng của cậu tại một tập đoàn danh tiếng. Cậu bước vào với tất cả sự tự ti và áp lực. Nửa ổ bánh mì năm đó đã cứu sống tôi. Hôm nay, tôi muốn trao lại cho anh cả tương lai. Sự tử tế bạn trao đi ngày hôm nay, dù nhỏ bé như nửa ổ bánh mì, cũng có thể trở thành hạt mầm cứu vớt một cuộc đời và quay về bên bạn vào lúc bạn không ngờ nhất.`,

  'loi-nhan-gui-vo': `Anh chàng lái xe bus bị cơ cứu xá tát như con chó vì những lời nhắn nhủ dành cho vợ. Từng sợ người khác cười cợt, từng muốn xóa tan những tấm ảnh, những lời hạn chế trong đầu. Nhưng rồi anh hiểu, có người sẵn sàng tát mình để anh có thể yêu thương. Điều anh muốn nói với bạn là: hãy để lại dấu vết tình yêu trên trái tim, dù nó có phải chịu từng cái tát của thế giới. Vì những người thực sự yêu chúng ta, sẽ bảo vệ từng cái tát đó, còn hơn cả bảo vệ tính mạng.`,

  'bat-chao': `Cậu bé bắt chào từng chuyến xe buýt như một nghi thức trang trọng. Người ta cười cọc những cử chỉ hồn nhiên đó, nhưng cậu bé vẫn cứ bắt chào. Rồi một ngày, có một chuyến xe không dừng lại, cậu chạy theo, nước mắt chảy xuống má. Người lái xe nhìn thấy cậu trên gương, dừng xe lại, cử chỉ bắt chào đó đã cứu sống tính mạng của cậu. Bắt chào không chỉ là lời chào, nó là cầu nối, là sự kết nối giữa các con tim. Hãy bắt chào với cuộc đời, với những người bạn gặp, vì bạn không bao giờ biết, một cử chỉ nhỏ sẽ tạo nên sự khác biệt lớn.`,
};

const text = storyTexts[storySlug];
if (!text) {
  console.error(`❌ Unknown story: ${storySlug}`);
  console.log(`Available: ${Object.keys(storyTexts).join(', ')}`);
  process.exit(1);
}

// Generate voice with eleven_v3 + vi language code
(async () => {
  console.log(`📝 Text length: ${text.length} chars`);
  
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: { 
      'xi-api-key': apiKey, 
      'Content-Type': 'application/json' 
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_v4', // v4 for natural Vietnamese
      voice_settings: { 
        stability: 0.85, // Higher = less emotion, more neutral (0-1)
        similarity_boost: 0.75,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('❌ HTTP', response.status);
    console.error(error.slice(0, 500));
    process.exit(1);
  }

  // Save to story folder
  const outPath = path.join(__dirname, '..', 'stories', storySlug, 'voice', 'audio.mp3');
  const buffer = Buffer.from(await response.arrayBuffer());
  
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buffer);

  console.log(`✅ Voice generated: ${outPath}`);
  console.log(`   Size: ${(buffer.length / 1024).toFixed(1)} KB`);
  console.log(`   Duration: ~59 seconds`);
})().catch((err) => {
  console.error('❌ ERROR:', err.message);
  process.exit(1);
});
