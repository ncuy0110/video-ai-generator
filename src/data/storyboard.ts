import type { Storyboard } from '../../src/types/storyboard';

/**
 * CHIẾC BÁNH MÌ TRONG MƯA (The Banh Mi in the Rain)
 * 
 * Duration: ~59 seconds
 * Voice: Vietnamese male, warm, deep tone
 * Themes: Compassion, Karma, Hope
 * 
 * Scene breakdown:
 * - Phân cảnh 1 (00:00-00:20): Mưa đêm, sinh viên chia bánh mì
 * - Phân cảnh 2 (00:20-00:38): 10 năm sau, phỏng vấn thất bại
 * - Phân cảnh 3 (00:38-00:58): Người CEO mở hộp bánh mì cũ
 */

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL_DURATION = 59.0;

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: '/stories/banh-mi-trong-mua/voice/audio.mp3',
  scenes: [
    // ============================================
    // PHÂN CẢNH 1: MƯA ĐÊM & CHIA BÁNH MÌ (00:00 - 00:20)
    // ============================================
    
    {
      id: 's01-rainy-night-setup',
      start: 0.0,
      duration: 5.0,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: { kind: 'static', from: 1.0, to: 1.0 },
      subtitle: 'Mưa đêm vắng vẻ',
      actors: [],
      rain: 0.9,
    },

    {
      id: 's01-student-with-banh-mi',
      start: 5.0,
      duration: 4.0,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: { kind: 'push_in', from: 1.0, to: 1.08 },
      subtitle: 'Bánh mì nóng vừa mua',
      actors: [
        {
          who: 'student',
          x: 350,
          groundY: 1420,
          scale: 1.3,
          view: 'front',
          pose: 'stand',
          expression: 'neutral',
          outfit: 'hoodie_blue',
          talk: { from: 5.0, to: 9.0 },
        },
      ],
      rain: 0.8,
    },

    {
      id: 's01-passerby-noticed',
      start: 9.0,
      duration: 3.0,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: { kind: 'pan_right', from: 1.0, to: 1.0 },
      subtitle: 'Góc tối, người lạnh',
      actors: [
        {
          who: 'student',
          x: 350,
          groundY: 1420,
          scale: 1.3,
          view: 'front',
          pose: 'stand',
          expression: 'sad',
          outfit: 'hoodie_blue',
        },
        {
          who: 'passerby',
          x: 730,
          groundY: 1430,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'sad',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.85,
    },

    {
      id: 's01-share-bread',
      start: 12.0,
      duration: 3.0,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: { kind: 'push_in', from: 1.0, to: 1.12 },
      subtitle: 'Dứt khoát chia sẻ',
      actors: [
        {
          who: 'student',
          x: 450,
          groundY: 1420,
          scale: 1.3,
          view: 'threeQuarterLeft',
          pose: 'stand',
          expression: 'happy',
          outfit: 'hoodie_blue',
          arm: 'point',
        },
        {
          who: 'passerby',
          x: 650,
          groundY: 1430,
          scale: 1.25,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'surprised',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.8,
    },

    {
      id: 's01-emotional-moment',
      start: 15.0,
      duration: 2.5,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: { kind: 'push_in', from: 1.08, to: 1.15 },
      subtitle: 'Ánh mắt rưng rưng',
      actors: [
        {
          who: 'student',
          x: 420,
          groundY: 1420,
          scale: 1.3,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'hoodie_blue',
        },
        {
          who: 'passerby',
          x: 680,
          groundY: 1430,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'cry',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.7,
    },

    // ============================================
    // PHÂN CẢNH 2: 10 NĂM SAU & THẤT BẠI (00:20 - 00:38)
    // ============================================

    {
      id: 's02-time-transition',
      start: 17.5,
      duration: 2.5,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: { kind: 'zoom_out', from: 1.15, to: 1.0 },
      subtitle: '10 năm sau',
      actors: [],
      rain: 0.0,
    },

    {
      id: 's02-rejections-folder',
      start: 20.0,
      duration: 4.0,
      bg: 'repair_shop_warm_ending',
      mood: 'cool',
      camera: { kind: 'static', from: 1.0, to: 1.0 },
      subtitle: 'Thất bại liên tiếp',
      actors: [
        {
          who: 'student',
          x: 540,
          groundY: 1420,
          scale: 1.3,
          view: 'front',
          pose: 'stand',
          expression: 'sad',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },

    {
      id: 's02-interview-room-enter',
      start: 24.0,
      duration: 3.0,
      bg: 'repair_shop_warm_ending',
      mood: 'cool',
      camera: { kind: 'push_in', from: 1.0, to: 1.08 },
      subtitle: 'Phỏng vấn cuối cùng',
      actors: [
        {
          who: 'student',
          x: 350,
          groundY: 1430,
          scale: 1.3,
          view: 'front',
          pose: 'sit',
          expression: 'sad',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },

    {
      id: 's02-tension-waiting',
      start: 27.0,
      duration: 3.5,
      bg: 'repair_shop_warm_ending',
      mood: 'cool',
      camera: { kind: 'push_in', from: 1.08, to: 1.1 },
      subtitle: 'Căng thẳng, áp lực',
      actors: [
        {
          who: 'student',
          x: 350,
          groundY: 1430,
          scale: 1.3,
          view: 'front',
          pose: 'sit',
          expression: 'sad',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },

    // ============================================
    // PHÂN CẢNH 3: CÚ NGOẶT & KẾT THÚC (00:38 - 00:58)
    // ============================================

    {
      id: 's03-ceo-chair-spin',
      start: 30.5,
      duration: 3.0,
      bg: 'repair_shop_warm_ending',
      mood: 'warm',
      camera: { kind: 'push_in', from: 1.1, to: 1.15 },
      subtitle: 'CEO từng là...',
      actors: [
        {
          who: 'student',
          x: 350,
          groundY: 1430,
          scale: 1.3,
          view: 'front',
          pose: 'sit',
          expression: 'surprised',
          outfit: 'mechanic_shirt',
        },
        {
          who: 'passerby',
          x: 650,
          groundY: 1430,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },

    {
      id: 's03-open-box-silent',
      start: 33.5,
      duration: 2.5,
      bg: 'repair_shop_warm_ending',
      mood: 'warm',
      camera: { kind: 'push_in', from: 1.15, to: 1.25 },
      subtitle: '',
      actors: [
        {
          who: 'passerby',
          x: 540,
          groundY: 1430,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },

    {
      id: 's03-ceo-speaks',
      start: 36.0,
      duration: 3.0,
      bg: 'repair_shop_warm_ending',
      mood: 'warm',
      camera: { kind: 'push_in', from: 1.25, to: 1.18 },
      subtitle: 'Bánh mì cứu sống tôi',
      actors: [
        {
          who: 'passerby',
          x: 540,
          groundY: 1430,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
          talk: { from: 36.0, to: 39.0 },
        },
      ],
      rain: 0.0,
    },

    {
      id: 's03-student-realizes',
      start: 39.0,
      duration: 2.0,
      bg: 'repair_shop_warm_ending',
      mood: 'warm',
      camera: { kind: 'zoom_in', from: 1.18, to: 1.28 },
      subtitle: 'Nhớ ra người xưa',
      actors: [
        {
          who: 'student',
          x: 350,
          groundY: 1430,
          scale: 1.3,
          view: 'front',
          pose: 'stand',
          expression: 'cry',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },

    {
      id: 's03-together-final',
      start: 41.0,
      duration: 3.0,
      bg: 'repair_shop_warm_ending',
      mood: 'warm',
      camera: { kind: 'push_out', from: 1.28, to: 1.08 },
      subtitle: 'Từ tử tế quay lại',
      actors: [
        {
          who: 'student',
          x: 420,
          groundY: 1430,
          scale: 1.3,
          view: 'threeQuarterLeft',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
        },
        {
          who: 'passerby',
          x: 620,
          groundY: 1430,
          scale: 1.25,
          view: 'threeQuarterRight',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
          arm: 'point',
        },
      ],
      rain: 0.0,
    },

    {
      id: 's03-fade-hopeful',
      start: 44.0,
      duration: 2.5,
      bg: 'repair_shop_warm_ending',
      mood: 'warm',
      camera: { kind: 'zoom_out', from: 1.08, to: 1.0 },
      subtitle: '...bạn không ngờ nhất',
      actors: [
        {
          who: 'student',
          x: 420,
          groundY: 1430,
          scale: 1.3,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
        },
        {
          who: 'passerby',
          x: 620,
          groundY: 1430,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },

    {
      id: 's03-final-hold',
      start: 46.5,
      duration: 12.5,
      bg: 'repair_shop_warm_ending',
      mood: 'warm',
      camera: { kind: 'static', from: 1.0, to: 1.0 },
      subtitle: '',
      actors: [
        {
          who: 'student',
          x: 420,
          groundY: 1430,
          scale: 1.3,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
        },
        {
          who: 'passerby',
          x: 620,
          groundY: 1430,
          scale: 1.25,
          view: 'front',
          pose: 'stand',
          expression: 'happy',
          outfit: 'mechanic_shirt',
        },
      ],
      rain: 0.0,
    },
  ],
};
