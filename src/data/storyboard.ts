import type {Storyboard, SceneActor} from '../../src/types/storyboard';

/**
 * NỬA Ổ BÁNH MÌ TRONG MƯA (Half a Banh Mi in the Rain)
 *
 * ── FREEZE-ENGINE DATA FILE ─────────────────────────────────────────────────
 * This file is the ONLY thing that changes when a new episode is produced.
 * It contains NO pixel coordinates: every scene names one of the 3 canonical
 * LAYOUT PRESETS (`solo_center`, `two_shot`, `desk_interview`) and every actor
 * describes only its LOOK, POSE, FACING, PROP and EXPRESSION.
 *
 * All geometry lives in `src/components/layouts.ts` + `StickActor.tsx`.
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
export const AUDIO_DURATION = 43.68; // narration length, measured by ffprobe on public/audio_banh_mi.mp3 // narration length, measured by ffprobe on public/audio_banh_mi.mp3 // measured by ffprobe on public/audio_banh_mi_mixed.mp3
/** Grace tail after the last spoken word. */
export const TAIL = 1.5;
/** Total duration in frames — no 15-second dead-air tail. */
export const TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS); // 1356

/* ── the two recurring looks ───────────────────────────────────────────────── */

/** The poor student in the rain — worn hoodie, messy hair, no shoes accent. */
const STUDENT_LOOK = {
  hairStyle: 'messy' as const,
  hairColor: '#1F2428',
  shirtColor: '#6E8FA8',
  outfit: 'casual' as const,
  backpack: true,
};

/** The same man 10 years later — a job seeker in a plain shirt. */
const SEEKER_LOOK = {
  hairStyle: 'short' as const,
  hairColor: '#23282C',
  shirtColor: '#B9BFC4',
  outfit: 'casual' as const,
};

/** The shivering man in the dark corner — gaunt, grey, older. */
const VAGRANT_LOOK = {
  hairStyle: 'parted_gray' as const,
  hairColor: '#3A3F44',
  shirtColor: '#5A6068',
  outfit: 'workwear' as const,
  ageLines: true,
};

/** The CEO — navy suit, red tie, silver hair. */
const CEO_LOOK = {
  hairStyle: 'parted_gray' as const,
  hairColor: '#3A3F44',
  shirtColor: '#E8E4D8',
  outfit: 'suit' as const,
  tieColor: '#8E2B2B',
  ageLines: true,
};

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
      layout: 'solo_center',
      actors: [
        {
          look: STUDENT_LOOK,
          expression: 'sad',
          pose: 'walk',
          heldProp: 'banh_mi',
        },
      ] as SceneActor[],
      rain: 0.95,
    },
    {
      id: 's01-checks-empty-pocket',
      start: 3.1,
      duration: 3.43,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.05, to: 1.1},
      layout: 'solo_center',
      actors: [
        {
          look: STUDENT_LOOK,
          expression: 'sad',
          pose: 'stand',
          heldProp: 'banh_mi',
        },
      ] as SceneActor[],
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
      layout: 'two_shot',
      actors: [
        {
          look: STUDENT_LOOK,
          expression: 'surprised',
          pose: 'stand',
          heldProp: 'banh_mi',
        },
        {
          look: VAGRANT_LOOK,
          expression: 'sad',
          pose: 'crouch',
        },
      ] as SceneActor[],
      rain: 0.85,
    },
    {
      id: 's02-breaking-the-loaf',
      start: 9.82,
      duration: 1.44,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.1, to: 1.15},
      layout: 'two_shot',
      actors: [
        {
          look: STUDENT_LOOK,
          expression: 'happy',
          pose: 'stand',
          gesture: 'offer',
          heldProp: 'banh_mi_half',
        },
        {
          look: VAGRANT_LOOK,
          expression: 'surprised',
          pose: 'crouch',
          gesture: 'offer',
        },
      ] as SceneActor[],
      rain: 0.8,
    },
    {
      id: 's02-handing-over-half',
      start: 11.26,
      duration: 0.82,
      bg: 'rainy_alley_shelter',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.15, to: 1.17},
      layout: 'two_shot',
      actors: [
        {
          look: STUDENT_LOOK,
          expression: 'happy',
          pose: 'stand',
          gesture: 'offer',
          heldProp: 'banh_mi_half',
        },
        {
          look: VAGRANT_LOOK,
          expression: 'cry',
          pose: 'crouch',
          gesture: 'offer',
        },
      ] as SceneActor[],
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
      layout: 'solo_center',
      actors: [] as SceneActor[],
      titleCard: '10 năm sau...',
      rain: 0.35,
    },
    {
      id: 's03-job-seeker-walking',
      start: 13.88,
      duration: 4.6,
      bg: 'city_struggle_rain',
      mood: 'cool',
      camera: {kind: 'pan', fromX: -54, toX: 48},
      layout: 'solo_center',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'sad',
          pose: 'walk',
          heldProp: 'cv_folder',
        },
      ] as SceneActor[],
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
      layout: 'solo_center',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'sad',
          pose: 'walk',
        },
      ] as SceneActor[],
      rain: 0,
    },
    {
      id: 's04-nervous-before-desk',
      start: 21.77,
      duration: 3.63,
      bg: 'ceo_office_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.05},
      layout: 'desk_interview',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'sad',
          pose: 'stand',
        },
        {
          look: CEO_LOOK,
          expression: 'neutral',
          pose: 'sit',
        },
      ] as SceneActor[],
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
      layout: 'desk_interview',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'surprised',
          pose: 'stand',
        },
        {
          look: CEO_LOOK,
          expression: 'happy',
          // The CEO stands up for this beat.
          pose: 'stand',
          gesture: 'offer',
          talk: {from: 0.0, to: 3.13},
        },
      ] as SceneActor[],
      bubble: {text: 'Nửa ổ bánh mì năm đó đã cứu sống tôi.', actorIndex: 1},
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
      layout: 'desk_interview',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'cry',
          pose: 'stand',
          heldProp: 'cv_folder',
        },
        {
          look: CEO_LOOK,
          expression: 'happy',
          pose: 'stand',
          gesture: 'shake',
          talk: {from: 0.53, to: 3.94},
        },
      ] as SceneActor[],
      bubble: {text: 'Hôm nay, tôi muốn trao lại cho anh cả tương lai.', actorIndex: 1},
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
      layout: 'desk_interview',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'happy',
          pose: 'stand',
          gesture: 'shake',
        },
        {
          look: CEO_LOOK,
          expression: 'happy',
          pose: 'stand',
          gesture: 'shake',
        },
      ] as SceneActor[],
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
      layout: 'two_shot',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'happy',
          pose: 'stand',
          gesture: 'shake',
        },
        {
          look: CEO_LOOK,
          expression: 'happy',
          pose: 'stand',
          gesture: 'shake',
        },
      ] as SceneActor[],
      rain: 0,
    },
    {
      id: 's06-final-hold',
      start: 44.18,
      duration: 1.0,
      bg: 'warm_sunrise_city',
      mood: 'warm',
      camera: {kind: 'static', from: 1.0, to: 1.0},
      layout: 'two_shot',
      actors: [
        {
          look: SEEKER_LOOK,
          expression: 'happy',
          pose: 'stand',
        },
        {
          look: CEO_LOOK,
          expression: 'happy',
          pose: 'stand',
        },
      ] as SceneActor[],
      rain: 0,
    },
  ],
};
