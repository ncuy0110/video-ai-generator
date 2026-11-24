import type {Storyboard} from '../types/storyboard';

// LOI NHAN GUI VO (TIENG VIET, VOICE v3, SPEED 1.4x) — 16 beats mapped to public/audio.mp3 (37.14s, voice TSQmL8GUTyX83rgaewuP, eleven_v3 + language_code vi, atempo=1.4).
// Original clause timings: 9.36 / 6.48 / 12.88 / 9.76 / 6.56 / 6.96 (52.00s) — all start/duration/talk scaled by /1.4.
// Subtitles 3-6 words, verbatim Vietnamese. 3 soldiers = soldier rig + 2 comrade rigs (all soldier outfit). Wife = mother rig + ao_ba_ba.
// Scale locked: soldiers 1.5, wife 1.25.
// Original 1.0x audio kept at public/audio_loi-nhan_1.0x.mp3.

export const FPS = 30;
export const W = 1080;
export const H = 1920;

const OLD = 1.5;
const MOM = 1.25;

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: 'audio.mp3',
  scenes: [
    {
      id: 's01-knock',
      start: 0,
      duration: 2.23,
      bg: 'courtyard',
      mood: 'cool',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Ba người lính gõ cửa',
      actors: [
        {who: 'soldier', x: 420, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'knock_door', talk: {from: 0.14, to: 2.07}},
        {who: 'comrade', x: 620, groundY: 1440, scale: 1.4, view: 'threeQuarterLeft', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
        {who: 'comrade', x: 800, groundY: 1440, scale: 1.35, view: 'threeQuarterLeft', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's02-wife',
      start: 2.23,
      duration: 2.23,
      bg: 'courtyard',
      mood: 'cool',
      camera: {kind: 'pan', fromX: 30, toX: -30},
      subtitle: 'Vợ mang bầu mở cửa',
      actors: [
        {who: 'soldier', x: 330, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle', talk: {from: 0.14, to: 2.07}},
        {who: 'comrade', x: 500, groundY: 1440, scale: 1.4, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
        {who: 'mother', x: 760, groundY: 1440, scale: MOM, view: 'threeQuarterLeft', pose: 'stand', expression: 'surprised', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's03-tremble',
      start: 4.46,
      duration: 2.23,
      bg: 'courtyard',
      mood: 'cool',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'tay còn run run',
      actors: [
        {who: 'soldier', x: 380, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle', talk: {from: 0.14, to: 2.07}},
        {who: 'mother', x: 700, groundY: 1440, scale: MOM, view: 'front', pose: 'stand', expression: 'cry', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's04-notbad',
      start: 6.69,
      duration: 2.31,
      bg: 'courtyard',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Không phải tin dữ',
      actors: [
        {who: 'soldier', x: 380, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle', talk: {from: 0.14, to: 2.14}},
        {who: 'comrade', x: 600, groundY: 1440, scale: 1.4, view: 'front', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
        {who: 'mother', x: 800, groundY: 1440, scale: MOM, view: 'threeQuarterLeft', pose: 'stand', expression: 'sad', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's05-promise',
      start: 9.0,
      duration: 2.31,
      bg: 'courtyard',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'giữ một lời hứa',
      actors: [
        {who: 'soldier', x: 380, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'hold_hand', talk: {from: 0.14, to: 2.14}},
        {who: 'mother', x: 700, groundY: 1440, scale: MOM, view: 'threeQuarterLeft', pose: 'stand', expression: 'cry', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's06-blood',
      start: 11.31,
      duration: 2.3,
      bg: 'war_night',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'Mất máu quá nhiều',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: OLD, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'soldier', arm: 'hold_hand'},
        {who: 'comrade', x: 640, groundY: 1460, scale: 1.4, view: 'front', pose: 'lie', expression: 'sad', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's07-breath',
      start: 13.61,
      duration: 2.3,
      bg: 'war_night',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'trút hơi thở trên tay',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: OLD, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'soldier', arm: 'hold_hand'},
        {who: 'comrade', x: 640, groundY: 1460, scale: 1.4, view: 'front', pose: 'lie', expression: 'cry', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's08-daughter',
      start: 15.91,
      duration: 2.3,
      bg: 'war_night',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      subtitle: 'không gặp mặt con gái',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: OLD, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'soldier', arm: 'hold_hand', talk: {from: 0.14, to: 2.14}},
        {who: 'comrade', x: 640, groundY: 1460, scale: 1.4, view: 'front', pose: 'lie', expression: 'cry', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's09-lastwords',
      start: 18.21,
      duration: 2.3,
      bg: 'war_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'câu cuối cùng của anh',
      actors: [
        {who: 'soldier', x: 420, groundY: 1480, scale: OLD, view: 'threeQuarterRight', pose: 'kneel', expression: 'cry', outfit: 'soldier', arm: 'hold_hand', talk: {from: 0.14, to: 2.14}},
        {who: 'comrade', x: 640, groundY: 1460, scale: 1.4, view: 'front', pose: 'lie', expression: 'sad', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's10-gift',
      start: 20.51,
      duration: 2.32,
      bg: 'dinner_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Món quà cuối cùng',
      actors: [
        {who: 'soldier', x: 350, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'hold_hand', talk: {from: 0.14, to: 2.14}},
        {who: 'comrade', x: 540, groundY: 1440, scale: 1.4, view: 'front', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
        {who: 'mother', x: 790, groundY: 1440, scale: MOM, view: 'threeQuarterLeft', pose: 'stand', expression: 'cry', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's11-heart',
      start: 22.83,
      duration: 2.32,
      bg: 'dinner_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'Một trái tim',
      actors: [
        {who: 'soldier', x: 380, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'hold_hand', talk: {from: 0.14, to: 2.14}},
        {who: 'mother', x: 700, groundY: 1440, scale: MOM, view: 'front', pose: 'stand', expression: 'cry', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's12-loveyou',
      start: 25.15,
      duration: 2.33,
      bg: 'dinner_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'Gửi vợ con món quà',
      bubble: {text: 'MÃI YÊU EM', who: 'soldier'},
      actors: [
        {who: 'soldier', x: 380, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'hold_hand', talk: {from: 0, to: 2.14}},
        {who: 'mother', x: 700, groundY: 1440, scale: MOM, view: 'front', pose: 'stand', expression: 'cry', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's13-cry',
      start: 27.48,
      duration: 2.34,
      bg: 'dinner_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'Vợ ôm mặt khóc',
      actors: [
        {who: 'soldier', x: 350, groundY: 1440, scale: OLD, view: 'threeQuarterRight', pose: 'stand', expression: 'cry', outfit: 'soldier', arm: 'idle'},
        {who: 'mother', x: 700, groundY: 1440, scale: MOM, view: 'front', pose: 'kneel', expression: 'cry', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's14-kick',
      start: 29.82,
      duration: 2.34,
      bg: 'dinner_interior',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      subtitle: 'con đạp như nghe cha',
      actors: [
        {who: 'mother', x: 540, groundY: 1440, scale: MOM, view: 'front', pose: 'stand', expression: 'cry', outfit: 'ao_ba_ba', arm: 'idle', talk: {from: 0.14, to: 2.14}},
        {who: 'soldier', x: 300, groundY: 1440, scale: 1.3, view: 'threeQuarterRight', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
        {who: 'comrade', x: 800, groundY: 1440, scale: 1.3, view: 'threeQuarterLeft', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
      ],
    },
    {
      id: 's15-neverback',
      start: 32.16,
      duration: 2.49,
      bg: 'courtyard',
      mood: 'cool',
      camera: {kind: 'pull_out', from: 1.08, to: 1.0},
      subtitle: 'Lính không trở về',
      actors: [
        {who: 'soldier', x: 330, groundY: 1440, scale: OLD, view: 'front', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle', talk: {from: 0.14, to: 2.29}},
        {who: 'comrade', x: 540, groundY: 1440, scale: 1.4, view: 'front', pose: 'stand', expression: 'sad', outfit: 'soldier', arm: 'idle'},
        {who: 'mother', x: 760, groundY: 1440, scale: MOM, view: 'front', pose: 'stand', expression: 'sad', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
    {
      id: 's16-promisehome',
      start: 34.65,
      duration: 2.49,
      bg: 'courtyard',
      mood: 'warm',
      camera: {kind: 'pull_out', from: 1.1, to: 1.0},
      subtitle: 'lời hứa về nhà',
      actors: [
        {who: 'soldier', x: 330, groundY: 1440, scale: OLD, view: 'front', pose: 'stand', expression: 'happy', outfit: 'soldier', arm: 'idle', talk: {from: 0, to: 2.29}},
        {who: 'comrade', x: 540, groundY: 1440, scale: 1.4, view: 'front', pose: 'stand', expression: 'happy', outfit: 'soldier', arm: 'idle'},
        {who: 'mother', x: 760, groundY: 1440, scale: MOM, view: 'front', pose: 'stand', expression: 'happy', outfit: 'ao_ba_ba', arm: 'idle'},
      ],
    },
  ],
};
