/**
 * src/types/config.ts
 * 
 * Global configuration for all stories:
 * - Character scales (consistent across all videos)
 * - Color palette (SVG fills)
 * - Canvas dimensions
 * - Frame rate
 * - Safe zones (YouTube Shorts overlay)
 * 
 * IMPORTANT: All stories use these values UNLESS explicitly overridden per-scene.
 * This ensures visual consistency across the channel.
 */

// ===== CHARACTER SCALES =====
// Scale multiplier relative to base rig (100% = 1.0)
// Use these in storyboard data files
export const SCALES = {
  SOLDIER: 1.5,
  MOTHER: 1.25,
  VILLAGER: 1.3,
  COMRADE: 1.5,
  YOUNG: 1.3,
  ONG_BA: 1.5,
  SON: 1.3,
  STUDENT: 1.3,
  PASSERBY: 1.25,
} as const;

// ===== COLOR PALETTE =====
export const COLORS = {
  // Skin & face
  SKIN: '#F6F3EC',
  
  // Outlines
  OUTLINE: '#111111',
  OUTLINE_DARK: '#3c1414',
  
  // Clothing
  OLIVE: '#6B7745',
  SOLDIER_OLIVE: '#6B7745',
  MECHANIC_SHIRT: '#36454F',
  JACKET_GREY: '#5C6B73',
  RAINCOAT: '#4A4A4A',
  TUNIC_OLIVE: '#46543A',
  TUNIC_BROWN: '#a89968',
  HOODIE_RUST: '#c26c48',
  SHIRT_WHITE: '#e8e4d8',
  HOODIE_BLUE: '#4a7c8c',
  
  // Hair
  HAIR_BLACK: '#1c1410',
  HAIR_GREY: '#7A828A',  // elder
  HAIR_GREY_LIGHT: '#B8BDC2',  // very light
  
  // Props & effects
  WOOD_DARK: '#7a5230',
  WOOD_MID: '#8a6138',
  METAL: '#c8c8c8',
  
  // Backgrounds
  BACKGROUND_BLACK: '#000000',
  
  // VFX
  TEAR: '#8ecae6',
  BLAST_ORANGE: '#e8451a',
  BLAST_YELLOW: '#ffd54a',
  SMOKE_DARK: '#3a3a3e',
  SMOKE_LIGHT: '#5a5a60',
  LIGHT_BULB: '#ffb703',
  
  // Mood tints
  MOOD_WARM_TINT: 'rgba(255, 183, 3, 0.08)',   // warm indoor
  MOOD_COOL_TINT: 'rgba(100, 150, 200, 0.06)',  // cool outdoor
  MOOD_NIGHT_TINT: 'rgba(50, 70, 150, 0.15)',  // night
} as const;

// ===== CANVAS & RENDERING =====
export const FRAME_RATE = 30;  // FPS
export const CANVAS_W = 1080;  // px
export const CANVAS_H = 1920;  // px (9:16 vertical)
export const OVERSCAN = 1.2;   // Camera overscan multiplier

// ===== SAFE ZONES (YouTube Shorts) =====
export const SAFE_ZONES = {
  // Bottom 20% of frame is reserved for YouTube title/description overlay
  // NEVER place characters, feet, subtitles, bubbles, or hero props below this
  BOTTOM_RESERVED_Y: 1536,  // 80% from top = y > 1536
  
  // Subtitle safe zone (22% from bottom)
  SUBTITLE_Y: 1750,  // Subtitles sit here, over lower legs/floor
  
  // Ground line safe zone (safe for character feet)
  GROUND_Y_MIN: 1380,   // Minimum ground line (characters won't go below)
  GROUND_Y_MAX: 1480,   // Maximum ground line (wide shots)
  
  // Camera pan/shake clamp (prevent edge artifacts)
  CAMERA_CLAMP_X: 108,   // ±10% of canvas width
  CAMERA_CLAMP_Y: 192,   // ±10% of canvas height
} as const;

// ===== CHARACTER RIG CONSTANTS =====
export const RIG_CONSTANTS = {
  // Head dimensions (all rigs use circle or ellipse heads)
  HEAD_RADIUS: 62,  // pixels at base scale (1.0)
  
  // Breathing animation
  BREATH_AMPLITUDE: 1.5,  // pixel oscillation
  BREATH_SPEED: 0.12,     // relative to frame time
  
  // Lip-sync (talking mouth open/close cycle)
  LIPSYNC_FREQUENCY: 3.5,  // Hz
  LIPSYNC_JAW_OPEN: 0.15,  // % of mouth height
  
  // Arm swing (walk, idle, point)
  WALK_LEG_SWING: 14,      // degrees max
  WALK_ARM_SWING: 14,      // degrees max
  POINT_ARM_ANGLE: 85,     // degrees (horizontal + slight up)
  POINT_ARM_TIP: 24,       // px from shoulder
  
  // Kneeling offset
  KNEEL_DROP: 60,  // pixels below standing height
  
  // Sitting offset
  SIT_DROP: 90,    // pixels below standing height
} as const;

// ===== POSTPROCESSING =====
export const POSTPROCESS = {
  // Vignette (darkening at edges)
  VIGNETTE_RADIUS_PERCENT: 55,  // from center
  VIGNETTE_COLOR: 'rgba(0, 0, 0, 0.42)',
  
  // Film grain
  GRAIN_DOTS: 300,
  GRAIN_OPACITY: 0.05,
  
  // Mood tints (opacity)
  TINT_OPACITY: {
    warm: 0.08,
    cool: 0.06,
    night: 0.15,
  },
} as const;

// ===== ANIMATION TIMING =====
export const TIMING = {
  // Speech bubble pop-in
  BUBBLE_POP_DURATION_FRAMES: 7,  // frames to settle spring
  
  // Camera transitions
  CAMERA_SPRING_DAMPING: 0.65,
  CAMERA_SPRING_MASS: 1,
  
  // Rain/overlay fade
  RAIN_FADE_DURATION_FRAMES: 15,
} as const;

// ===== EXPORT ALL CONSTANTS =====
export const CONFIG = {
  SCALES,
  COLORS,
  FRAME_RATE,
  CANVAS_W,
  CANVAS_H,
  OVERSCAN,
  SAFE_ZONES,
  RIG_CONSTANTS,
  POSTPROCESS,
  TIMING,
} as const;
