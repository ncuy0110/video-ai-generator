import type {Storyboard} from '../types/storyboard';

// THO SUA XE DEM MUA (TIENG VIET, VOICE UsgbMVmY3U59ijwK5mdh, SPEED 1.4x) — 13 beats mapped to public/audio.mp3 (29.47s, eleven_v3 + language_code vi, atempo=1.4).
// Original clause timings: 6.08 / 4.96 / 6.48 / 7.28 / 9.52 / 6.72 (41.04s) — all start/duration/talk scaled by /1.4, last beat padded to 29.47.
// Subtitles 3-6 words, verbatim Vietnamese. Ong Ba = soldier rig + elder_civilian. Sinh viên / con trai = soldier rig + civilian (young men).
// Scale locked: Ba 1.5, young 1.3.

export const FPS = 30;
export const W = 1080;
export const H = 1920;

const BA = 1.5;
const YOUNG = 1.3;

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: 'audio.mp3',
  scenes: [
    {
      id: 's01-shop',
      start: 0,
      duration: 2.17,
      bg: 'house_repair',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Đêm mưa vẫn mở tiệm',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: BA, view: 'front', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.14, to: 2.0}},
      ],
    },
    {
      id: 's02-free',
      start: 2.17,
      duration: 2.17,
      bg: 'house_repair',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'vá miễn phí sinh viên',
      actors: [
        {who: 'soldier', x: 330, groundY: 1440, scale: BA, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.14, to: 2.0}},
        {who: 'soldier', x: 620, groundY: 1440, scale: YOUNG, view: 'threeQuarterLeft', pose: 'stand', expression: 'sad', outfit: 'civilian', arm: 'idle'},
        {who: 'soldier', x: 800, groundY: 1440, scale: YOUNG, view: 'threeQuarterLeft', pose: 'stand', expression: 'sad', outfit: 'civilian', arm: 'idle'},
      ],
    },
    {
      id: 's03-khor',
      start: 4.34,
      duration: 1.77,
      bg: 'house_repair',
      mood: 'night',
      camera: {kind: 'pan', fromX: 30, toX: -30},
      subtitle: 'Ai cũng bảo ông khờ',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: BA, view: 'front', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle'},
        {who: 'villager', x: 280, groundY: 1440, scale: 1.3, view: 'threeQuarterRight', pose: 'stand', expression: 'neutral', outfit: 'non_la', arm: 'point', pointDir: 'right', talk: {from: 0.1, to: 1.6}},
        {who: 'villager', x: 800, groundY: 1440, scale: 1.3, view: 'threeQuarterLeft', pose: 'stand', expression: 'neutral', outfit: 'non_la', arm: 'point', pointDir: 'left'},
      ],
    },
    {
      id: 's04-nuoi',
      start: 6.11,
      duration: 1.77,
      bg: 'house_repair',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'không lấy tiền nuôi tiệm?',
      actors: [
        {who: 'soldier', x: 380, groundY: 1440, scale: BA, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.1, to: 1.6}},
        {who: 'villager', x: 700, groundY: 1440, scale: 1.3, view: 'threeQuarterLeft', pose: 'stand', expression: 'neutral', outfit: 'non_la', arm: 'idle'},
      ],
    },
    {
      id: 's05-cuoi',
      start: 7.89,
      duration: 2.31,
      bg: 'house_repair',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Ông chỉ cười hiền',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: BA, view: 'front', pose: 'stand', expression: 'happy', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.14, to: 2.14}},
      ],
    },
    {
      id: 's06-giup',
      start: 10.2,
      duration: 2.31,
      bg: 'house_repair',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'giúp được thì giúp',
      actors: [
        {who: 'soldier', x: 330, groundY: 1440, scale: BA, view: 'threeQuarterRight', pose: 'stand', expression: 'happy', outfit: 'elder_civilian', arm: 'hold_hand', talk: {from: 0.14, to: 2.14}},
        {who: 'soldier', x: 650, groundY: 1440, scale: YOUNG, view: 'threeQuarterLeft', pose: 'stand', expression: 'happy', outfit: 'civilian', arm: 'idle'},
      ],
    },
    {
      id: 's07-con',
      start: 12.51,
      duration: 2.6,
      bg: 'village_road',
      mood: 'night',
      camera: {kind: 'pan', fromX: 30, toX: -30},
      subtitle: 'con trai ông từng chết',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: YOUNG, view: 'front', pose: 'walk', expression: 'sad', outfit: 'civilian', arm: 'idle', talk: {from: 0.14, to: 2.4}},
      ],
    },
    {
      id: 's08-datbo',
      start: 15.11,
      duration: 2.6,
      bg: 'village_road',
      mood: 'night',
      camera: {kind: 'pan', fromX: 30, toX: -30},
      subtitle: 'dắt bộ không ai giúp',
      actors: [
        {who: 'soldier', x: 350, groundY: 1440, scale: YOUNG, view: 'threeQuarterRight', pose: 'walk', expression: 'sad', outfit: 'civilian', arm: 'idle', talk: {from: 0.14, to: 2.4}},
        {who: 'villager', x: 650, groundY: 1440, scale: 1.3, view: 'threeQuarterLeft', pose: 'walk', expression: 'neutral', outfit: 'non_la', arm: 'idle'},
        {who: 'villager', x: 830, groundY: 1440, scale: 1.25, view: 'threeQuarterLeft', pose: 'walk', expression: 'neutral', outfit: 'non_la', arm: 'idle'},
      ],
    },
    {
      id: 's09-mua',
      start: 17.71,
      duration: 2.27,
      bg: 'village_road',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'Đêm đó mưa lớn lắm',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: YOUNG, view: 'front', pose: 'stand', expression: 'cry', outfit: 'civilian', arm: 'idle', talk: {from: 0.14, to: 2.1}},
      ],
    },
    {
      id: 's10-guc',
      start: 19.98,
      duration: 2.27,
      bg: 'village_road',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'gục bên vệ đường',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: BA, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'elder_civilian', arm: 'hold_hand'},
        {who: 'soldier', x: 640, groundY: 1460, scale: YOUNG, view: 'front', pose: 'lie', expression: 'sad', outfit: 'civilian', arm: 'idle'},
      ],
    },
    {
      id: 's11-muon',
      start: 22.25,
      duration: 2.27,
      bg: 'village_road',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'tìm thấy thì đã muộn',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: BA, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'elder_civilian', arm: 'hold_hand', talk: {from: 0.14, to: 2.1}},
        {who: 'soldier', x: 640, groundY: 1460, scale: YOUNG, view: 'front', pose: 'lie', expression: 'cry', outfit: 'civilian', arm: 'idle'},
      ],
    },
    {
      id: 's12-the',
      start: 24.51,
      duration: 2.48,
      bg: 'house_repair',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'ông thề mở tiệm',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: BA, view: 'front', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.14, to: 2.3}},
      ],
    },
    {
      id: 's13-motminh',
      start: 26.99,
      duration: 2.48,
      bg: 'house_repair',
      mood: 'warm',
      camera: {kind: 'pull_out', from: 1.1, to: 1.0},
      subtitle: 'không dắt bộ một mình',
      actors: [
        {who: 'soldier', x: 330, groundY: 1440, scale: BA, view: 'front', pose: 'stand', expression: 'happy', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0, to: 2.3}},
        {who: 'soldier', x: 600, groundY: 1440, scale: YOUNG, view: 'front', pose: 'stand', expression: 'happy', outfit: 'civilian', arm: 'idle'},
        {who: 'soldier', x: 790, groundY: 1440, scale: YOUNG, view: 'front', pose: 'stand', expression: 'happy', outfit: 'civilian', arm: 'idle'},
      ],
    },
  ],
};
