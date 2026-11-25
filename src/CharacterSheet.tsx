import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Expression} from './types/storyboard';
import {StickActor, type HairStyle, type StickOutfit, type StickPose} from './components/characters/StickActor';

/**
 * CharacterSheet — the diagnostic rig grid for the ONE frozen engine.
 *
 * It renders `StickActor` across every combination the storyboard data can
 * express: 4 hair styles × 4 outfits × 4 poses × 6 expressions. If a cell
 * in this grid looks wrong, the engine is wrong — the storyboard has no way
 * to express anything else.
 */

const EXPRESSIONS: Expression[] = ['neutral', 'sad', 'cry', 'happy', 'surprised', 'angry'];
const POSES: StickPose[] = ['stand', 'walk', 'sit', 'crouch'];
const HAIR: HairStyle[] = ['short', 'bun', 'messy', 'parted_gray'];
const OUTFITS: StickOutfit[] = ['casual', 'suit', 'workwear', 'ao_ba_ba'];

const HAIR_COLOR: Record<HairStyle, string> = {
  short: '#23282C',
  bun: '#3A2A20',
  messy: '#1F2428',
  parted_gray: '#3A3F44',
};

export const CharacterSheet: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#1a1d21', padding: 24, overflow: 'hidden'}}>
      <div style={{color: '#fff', fontFamily: 'sans-serif', fontSize: 26, marginBottom: 16, fontWeight: 700}}>
        Character Sheet — StickActor (the ONE frozen engine)
      </div>

      {/* ROW 1 — every hair style */}
      <Row title="HAIR STYLES">
        {HAIR.map((h) => (
          <Card key={h} title={h}>
            <StickActor x={150} groundY={340} scale={0.62} hairStyle={h} hairColor={HAIR_COLOR[h]} expression="neutral" />
          </Card>
        ))}
      </Row>

      {/* ROW 2 — every outfit */}
      <Row title="OUTFITS">
        {OUTFITS.map((o) => (
          <Card key={o} title={o}>
            <StickActor
              x={150}
              groundY={340}
              scale={0.62}
              outfit={o}
              hairStyle="short"
              hairColor={HAIR_COLOR.short}
              tieColor="#8E2B2B"
              expression="neutral"
            />
          </Card>
        ))}
      </Row>

      {/* ROW 3 — every pose */}
      <Row title="POSES">
        {POSES.map((p) => (
          <Card key={p} title={p}>
            <StickActor x={150} groundY={340} scale={0.62} pose={p} expression="neutral" />
          </Card>
        ))}
      </Row>

      {/* ROW 4 — every expression */}
      <Row title="EXPRESSIONS">
        {EXPRESSIONS.map((e) => (
          <Card key={e} title={e}>
            <StickActor x={150} groundY={340} scale={0.62} expression={e} />
          </Card>
        ))}
      </Row>
    </AbsoluteFill>
  );
};

const Row: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <div style={{marginBottom: 18}}>
    <div style={{color: '#7d8894', fontSize: 13, fontFamily: 'monospace', marginBottom: 6, letterSpacing: 2}}>
      {title}
    </div>
    <div style={{display: 'flex', gap: 14}}>{children}</div>
  </div>
);

const Card: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <div
    style={{
      position: 'relative',
      padding: 10,
      border: '1px solid #39404a',
      borderRadius: 8,
      background: '#24282e',
      width: 300,
      height: 400,
      boxSizing: 'border-box',
    }}
  >
    <div style={{color: '#8d97a2', fontSize: 12, marginBottom: 4, fontFamily: 'monospace'}}>{title}</div>
    {children}
  </div>
);
