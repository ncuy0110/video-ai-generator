import type {Storyboard} from '../../src/types/storyboard';

/**
 * NỬA Ổ BÁNH MÌ TRONG MƯA (Half a Banh Mi in the Rain)
 *
 * Narration audio: 43.68s (public/audio_banh_mi.mp3)
 * Total video: 43.68 + 1.5 = 45.18s -> 1356 frames @30fps
 *
 * Every scene cut is anchored to the REAL speech timestamps taken from
 * `out/stt_banh_mi.json` (ElevenLabs scribe_v1, word-level, Vietnamese):
 *
 *   00:00.10  Đêm mưa bão năm ấy,
 *   00:06.53  Nhưng nhìn thấy người đàn ông run rẩy nơi góc tối,
 *   00:09.82  cậu đã bẻ đôi phần ăn duy nhất của mình.
 *   00:13.17  Mười năm sau, cậu tốt nghiệp, bươn chải khắp nơi...
 *   00:18.47  Đây là buổi phỏng vấn cuối cùng...
 *   00:25.40  "Nửa ổ bánh mì năm đó đã cứu sống tôi.
 *   00:29.07  Hôm nay, tôi muốn trao lại cho anh cả tương lai."
 *   00:32.83  Sự tử tế bạn trao đi ngày hôm nay...
 *   00:43.48  ...vào lúc bạn không ngờ nhất.
 *
 * CAST:
 *   - protagonist        : the poor student -> the job seeker (10 years later)
 *   - beneficiary_ceo    : the shivering man -> the CEO of the corporation
 *
 * ZERO "SỬA XE" assets, ZERO repair-shop backgrounds, ZERO rain indoors.
 */

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Exact narration length in seconds, measured with ffprobe. */
export const AUDIO_DURATION = 43.68;
/** Grace tail after the last spoken word. */
export const TAIL = 1.5;
/** Total duration in frames — no 15-second dead-air tail. */
export const TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS); // 1356

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: '/audio_banh_mi.mp3',
  scenes: [
    // ==============================================================
    // BEAT 1 — 00:00–00:06.5  "Đêm mưa bão năm ấy..."
    // Student under the awning, holding the whole bánh mì.
    // ==============================================================
    {
      id: 's01-rainy-alley-walk',
      start: 0.0,
      duration: 3.1,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.05},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 420,
          // groundY raised to 1550 (keeping feet well above subtitle zone at 89%)
          groundY: 1550,
          scale: 1.25,
          view: 'threeQuarterRight',
          pose: 'walk',
          expression: 'sad',
          outfit: 'poor_student',
          arm: 'hold_umbrella',
        },
      ],
      // bánh mì in left hand area: x = actor.x - 85*scale, y = groundY - 180*scale
      banhMi: {state: 'whole', x: 294, y: 1325, scale: 0.95, rotate: 8},
      rain: 0.95,
    },
    {
      id: 's01-checks-empty-pocket',
      start: 3.1,
      duration: 3.43,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.05, to: 1.1},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 400,
          groundY: 1550,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'sad',
          outfit: 'poor_student',
          arm: 'hold_umbrella',
        },
      ],
      // bánh mì in left hand area: x = actor.x - 85*scale
      banhMi: {state: 'whole', x: 294, y: 1345, scale: 0.95, rotate: 8},
      rain: 0.9,
    },

    // ==============================================================
    // BEAT 2 — 00:06.5–00:12.1  "Nhưng nhìn thấy người đàn ông..."
    // The dark corner is revealed; the student breaks the loaf in half
    // and hands one half to the shivering man.
    // ==============================================================
    {
      id: 's02-corner-reveal',
      start: 6.53,
      duration: 3.29,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.04, to: 1.1},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 400,
          groundY: 1550,
          scale: 1.25,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'surprised',
          outfit: 'poor_student',
          arm: 'idle',
        },
        {
          who: 'beneficiary_ceo',
          x: 790,
          groundY: 1560,
          scale: 1.22,
          view: 'threeQuarterLeft',
          pose: 'crouch_shiver',
          expression: 'sad',
          outfit: 'homeless_man',
          tremble: 2.4,
        },
      ],
      // bánh mì in left hand: x = actor.x - 85*scale
      banhMi: {state: 'whole', x: 294, y: 1305, scale: 0.95, rotate: 8},
      rain: 0.85,
    },
    {
      id: 's02-breaking-the-loaf',
      start: 9.82,
      duration: 1.44,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.1, to: 1.15},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 500,
          groundY: 1550,
          scale: 1.25,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'happy',
          outfit: 'poor_student',
          arm: 'offer',
        },
        {
          who: 'beneficiary_ceo',
          x: 780,
          groundY: 1560,
          scale: 1.22,
          view: 'threeQuarterLeft',
          pose: 'crouch_shiver',
          expression: 'surprised',
          outfit: 'homeless_man',
          tremble: 2.4,
        },
      ],
      // bánh mì breaking state - TWO halves separating
      // Left half (protagonist's side): x = actor[0].x - 60*scale
      // Right half (beneficiary's side): x = actor[1].x + 60*scale
      banhMi: {state: 'breaking', x: 575, y: 1200, scale: 1.05, rotate: 4},
      rain: 0.8,
    },
    {
      id: 's02-handing-over-half',
      start: 11.26,
      duration: 0.82,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.15, to: 1.17},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 520,
          groundY: 1515,
          scale: 1.25,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'happy',
          outfit: 'poor_student',
          arm: 'offer',
        },
        {
          who: 'beneficiary_ceo',
          x: 780,
          groundY: 1525,
          scale: 1.22,
          view: 'threeQuarterLeft',
          pose: 'crouch_shiver',
          expression: 'cry',
          outfit: 'homeless_man',
          tremble: 1.6,
        },
      ],
      // nửa bánh mì được trao - nằm giữa hai tay: x = midpoint
      banhMi: {state: 'half', x: 650, y: 1200, scale: 1.0, rotate: -6},
      rain: 0.7,
    },

    // ==============================================================
    // BEAT 3 — 00:12.1–00:18.5  "10 năm sau..."
    // Time-skip title card, then the job seeker walking past rejections.
    // ==============================================================
    {
      id: 's03-time-skip-card',
      start: 12.08,
      duration: 1.8,
      bg: 'city_struggle_rain',
      mood: 'cool',
      camera: {kind: 'static', from: 1.0, to: 1.0},
      subtitle: '',
      titleCard: '10 năm sau...',
      actors: [],
      rain: 0.35,
    },
    {
      id: 's03-job-seeker-walking',
      start: 13.88,
      duration: 4.6,
      bg: 'city_struggle_rain',
      mood: 'cool',
      camera: {kind: 'pan', fromX: -54, toX: 48},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 470,
          groundY: 1550,
          scale: 1.25,
          view: 'threeQuarterRight',
          pose: 'walk',
          expression: 'sad',
          outfit: 'job_seeker',
          arm: 'idle',
          slumped: true,
        },
      ],
      rejectionStamps: true,
      rain: 0.3,
    },

    // ==============================================================
    // BEAT 4 — 00:18.5–00:25.4  "Đây là buổi phỏng vấn cuối cùng..."
    // Entering the corporate headquarters, then the CEO office.
    // ZERO rain from here on.
    // ==============================================================
    {
      id: 's04-entering-headquarters',
      start: 18.47,
      duration: 3.3,
      bg: 'corp_lobby_exterior',
      mood: 'cool',
      camera: {kind: 'push_in', from: 1.0, to: 1.06},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 460,
          groundY: 1550,
          scale: 1.18,
          view: 'front',
          pose: 'walk',
          expression: 'sad',
          outfit: 'job_seeker',
          arm: 'idle',
          slumped: true,
        },
      ],
      rain: 0,
    },
    {
      id: 's04-nervous-before-desk',
      start: 21.77,
      duration: 3.63,
      bg: 'ceo_office_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.05},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 300,
          // standing in FRONT of the desk: raise groundY so head/shoulders are ABOVE desk surface
          groundY: 1480,
          scale: 1.18,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'sad',
          outfit: 'job_seeker',
          arm: 'idle',
          slumped: true,
        },
        {
          who: 'beneficiary_ceo',
          x: 760,
          // SEATED from the first frame: raise groundY so head is clearly ABOVE desk surface
          // With sit pose (kneelDrop=90), CEO renders at groundY - 90 ≈ 1420
          // Head at ~1420 - 95 ≈ 1325, which is well above desk-top y=1420
          groundY: 1510,
          scale: 1.2,
          view: 'threeQuarterLeft',
          pose: 'sit',
          expression: 'neutral',
          outfit: 'ceo_executive',
          arm: 'idle',
        },
      ],
      desk: true,
      rain: 0,
    },

    // ==============================================================
    // BEAT 5 — 00:25.4–00:32.8  "Nửa ổ bánh mì năm đó đã cứu sống tôi."
    // The CEO rises from behind the desk. Warm golden push-in.
    // ==============================================================
    {
      id: 's05-ceo-reveal',
      start: 25.4,
      duration: 3.13,
      bg: 'ceo_office_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.04, to: 1.1},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 300,
          groundY: 1480,
          scale: 1.18,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'surprised',
          outfit: 'job_seeker',
          arm: 'idle',
        },
        {
          who: 'beneficiary_ceo',
          x: 760,
          // Now RISING from the seat to standing: raise groundY so standing pose is at same level as Protagonist
          groundY: 1480,
          scale: 1.2,
          view: 'threeQuarterLeft',
          pose: 'stand',
          expression: 'happy',
          outfit: 'ceo_executive',
          arm: 'offer',
          talk: {from: 0.0, to: 3.13},
        },
      ],
      bubble: {text: 'Nửa ổ bánh mì năm đó đã cứu sống tôi.', who: 'beneficiary_ceo'},
      flashback: true,
      desk: true,
      rain: 0,
    },
    {
      id: 's05-offering-the-future',
      start: 28.53,
      duration: 4.3,
      bg: 'ceo_office_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.1, to: 1.14},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 330,
          groundY: 1480,
          scale: 1.18,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'cry',
          outfit: 'job_seeker',
          arm: 'hold_item',
        },
        {
          who: 'beneficiary_ceo',
          x: 740,
          groundY: 1480,
          scale: 1.2,
          view: 'threeQuarterLeft',
          pose: 'stand',
          expression: 'happy',
          outfit: 'ceo_executive',
          arm: 'shake_hand',
          talk: {from: 0.53, to: 3.94},
        },
      ],
      bubble: {text: 'Hôm nay, tôi muốn trao lại cho anh cả tương lai.', who: 'beneficiary_ceo'},
      desk: true,
      rain: 0,
    },

    // ==============================================================
    // BEAT 6 — 00:32.8–00:45.2  "Sự tử tế bạn trao đi ngày hôm nay..."
    // Handshake, then the two of them looking out at the sunrise.
    // ==============================================================
    {
      id: 's06-handshake',
      start: 32.83,
      duration: 5.0,
      bg: 'ceo_office_interior',
      mood: 'warm',
      camera: {kind: 'pull_out', from: 1.14, to: 1.05},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 420,
          groundY: 1480,
          scale: 1.18,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'happy',
          outfit: 'job_seeker',
          arm: 'shake_hand',
        },
        {
          who: 'beneficiary_ceo',
          x: 680,
          groundY: 1480,
          scale: 1.2,
          view: 'threeQuarterLeft',
          pose: 'stand',
          expression: 'happy',
          outfit: 'ceo_executive',
          arm: 'shake_hand',
        },
      ],
      desk: true,
      rain: 0,
    },
    {
      id: 's06-sunrise-outlook',
      start: 37.83,
      duration: 6.35,
      bg: 'warm_sunrise_city',
      mood: 'warm',
      camera: {kind: 'pull_out', from: 1.12, to: 1.0},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 430,
          groundY: 1555,
          scale: 1.22,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'happy',
          outfit: 'job_seeker',
          arm: 'shake_hand',
        },
        {
          who: 'beneficiary_ceo',
          x: 670,
          groundY: 1565,
          scale: 1.26,
          view: 'threeQuarterLeft',
          pose: 'stand',
          expression: 'happy',
          outfit: 'ceo_executive',
          arm: 'shake_hand',
        },
      ],
      rain: 0,
    },
    {
      id: 's06-final-hold',
      start: 44.18,
      duration: 1.0,
      bg: 'warm_sunrise_city',
      mood: 'warm',
      camera: {kind: 'static', from: 1.0, to: 1.0},
      subtitle: '',
      actors: [
        {
          who: 'protagonist',
          x: 430,
          groundY: 1555,
          scale: 1.22,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'job_seeker',
          arm: 'idle',
        },
        {
          who: 'beneficiary_ceo',
          x: 670,
          groundY: 1565,
          scale: 1.26,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'ceo_executive',
          arm: 'idle',
        },
      ],
      rain: 0,
    },
  ],
};
