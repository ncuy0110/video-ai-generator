import type {Storyboard} from '../types/storyboard';

// ONG TU GIU MO (TIENG VIET, VOICE v3) — 15 beats mapped to public/audio.mp3 (46.80s, voice TSQmL8GUTyX83rgaewuP, eleven_v3 + language_code vi).
// Clause timings from tts-sentences.cjs ffprobe v3: 10.64 / 9.84 / 6.24 / 7.44 / 8.24 / 4.40.
// Long sentences split so no static room holds >5s. Subtitles 3-6 words, verbatim Vietnamese.
// Ong Tu = soldier rig + elder_civilian outfit. Scale locked 1.5.

export const FPS = 30;
export const W = 1080;
export const H = 1920;

const OLD = 1.5;

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: 'audio.mp3',
  scenes: [
    {
      id: 's01-open',
      start: 0,
      duration: 3.22,
      bg: 'cemetery',
      mood: 'cool',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: '90% mộ vô danh',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'walk', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 3.0}},
      ],
    },
    {
      id: 's02-nobody',
      start: 3.22,
      duration: 2.61,
      bg: 'cemetery',
      mood: 'cool',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'không ai nhận lại',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: OLD, view: 'front', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 2.4}},
      ],
    },
    {
      id: 's03-keep',
      start: 5.83,
      duration: 2.42,
      bg: 'cemetery',
      mood: 'cool',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Ông Tư giữ một ngôi',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 2.2}},
      ],
    },
    {
      id: 's04-years',
      start: 8.25,
      duration: 2.39,
      bg: 'cemetery',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'suốt 30 năm',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: OLD, view: 'front', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 2.1}},
      ],
    },
    {
      id: 's05-gossip',
      start: 10.64,
      duration: 1.82,
      bg: 'courtyard',
      mood: 'cool',
      camera: {kind: 'pan', fromX: 30, toX: -30},
      subtitle: 'Cả làng bảo ông điên',
      actors: [
        {who: 'villager', x: 250, groundY: 1440, scale: 1.35, view: 'threeQuarterRight', pose: 'stand', expression: 'angry', outfit: 'non_la', arm: 'point', pointDir: 'right', talk: {from: 0, to: 1.7}},
        {who: 'villager', x: 830, groundY: 1440, scale: 1.3, view: 'threeQuarterLeft', pose: 'stand', expression: 'angry', outfit: 'elder_beard', arm: 'point', pointDir: 'left'},
        {who: 'soldier', x: 540, groundY: 1440, scale: 1.2, view: 'front', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle'},
      ],
    },
    {
      id: 's06-care',
      start: 12.46,
      duration: 4.01,
      bg: 'cemetery',
      mood: 'cool',
      camera: {kind: 'pan', fromX: -30, toX: 30},
      subtitle: 'Quét lá thắp nhang mỗi chiều',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 3.8}},
      ],
    },
    {
      id: 's07-talk',
      start: 16.47,
      duration: 4.01,
      bg: 'cemetery',
      mood: 'cool',
      camera: {kind: 'pan', fromX: 30, toX: -30},
      subtitle: 'kể chuyện như người sống',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: OLD, view: 'threeQuarterLeft', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 3.8}},
      ],
    },
    {
      id: 's08-ask',
      start: 20.48,
      duration: 3.75,
      bg: 'cemetery',
      mood: 'cool',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Ai hỏi ông thờ ai',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: 1.55, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 3.5}},
      ],
    },
    {
      id: 's09-debt',
      start: 24.23,
      duration: 2.49,
      bg: 'cemetery',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Người nợ một mạng sống',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: 1.55, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0, to: 2.2}},
      ],
    },
    {
      id: 's10-reveal',
      start: 26.72,
      duration: 4.84,
      bg: 'cemetery',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.12},
      subtitle: 'Bia úp mặt được lật lại',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: 1.55, view: 'front', pose: 'kneel', expression: 'surprised', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0.2, to: 4.6}},
      ],
    },
    {
      id: 's11-name',
      start: 31.56,
      duration: 2.6,
      bg: 'cemetery',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'Khắc đúng tên ông',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: 1.55, view: 'front', pose: 'kneel', expression: 'surprised', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0, to: 2.4}},
      ],
    },
    {
      id: 's12-flashback',
      start: 34.16,
      duration: 2.85,
      bg: 'war_night',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'Tưởng ông đã hy sinh',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: OLD, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'soldier', arm: 'hold_hand'},
        {who: 'comrade', x: 640, groundY: 1460, scale: 1.4, view: 'front', pose: 'lie', expression: 'sad', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's13-friend',
      start: 37.01,
      duration: 2.69,
      bg: 'war_night',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'Người nằm dưới mộ đó',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: OLD, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'soldier', arm: 'hold_hand'},
        {who: 'comrade', x: 640, groundY: 1460, scale: 1.4, view: 'front', pose: 'lie', expression: 'sad', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's14-push',
      start: 39.7,
      duration: 2.7,
      bg: 'war_night',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'đẩy ông khỏi làn đạn',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: OLD, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'soldier', arm: 'hold_hand'},
        {who: 'comrade', x: 640, groundY: 1460, scale: 1.4, view: 'front', pose: 'lie', expression: 'sad', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's15-closing',
      start: 42.4,
      duration: 4.4,
      bg: 'cemetery',
      mood: 'warm',
      camera: {kind: 'pull_out', from: 1.1, to: 1.0},
      subtitle: 'Giữ mộ trả nợ mạng sống',
      actors: [
        {who: 'soldier', x: 540, groundY: 1440, scale: OLD, view: 'front', pose: 'stand', expression: 'happy', outfit: 'elder_civilian', arm: 'idle', talk: {from: 0, to: 4.1}},
      ],
    },
  ],
};
