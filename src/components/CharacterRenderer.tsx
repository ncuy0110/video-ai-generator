import React from 'react';
import type {ActorPlacement} from '../types/storyboard';
import {Soldier} from './characters/Soldier';
import {Mother} from './characters/Mother';
import {Villager} from './characters/Villager';
import {Comrade} from './characters/Comrade';
import {OngBa} from './characters/OngBa';
import {Son} from './characters/Son';
import {Student} from './characters/Student';
import {Passerby} from './characters/Passerby';
import {Protagonist} from './characters/Protagonist';
import {BeneficiaryCEO} from './characters/BeneficiaryCEO';
import {OUTLINE, SKIN} from './characters/Face';
import {RIG} from './characters/rig';
import type {ProtagonistOutfit, BeneficiaryCEOOutfit} from '../types/storyboard';

// Maps storyboard actor -> SVG rig, locked to groundY + scale.
// talking derived from scene-local time vs talk window -> lip-sync open/close.
export const CharacterRenderer: React.FC<{
  actor: ActorPlacement;
  localTime: number;
  globalFrame: number;
}> = ({actor, localTime, globalFrame}) => {
  const talking = actor.talk ? localTime >= actor.talk.from && localTime <= actor.talk.to : false;
  // 3.5Hz jaw cycle while talking: alternate Face talking on/off for natural motion
  const jawOpen = talking ? Math.abs(Math.sin(localTime * Math.PI * 2 * 3.5)) > 0.33 : false;
  const breathe = Math.sin(globalFrame * 0.12) * 1.5;
  const walkPhase = localTime * 7;

  const rig =
    actor.who === 'soldier' ? (
      <Soldier
        outfit={(actor.outfit as 'soldier' | 'civilian' | 'elder_civilian') ?? 'soldier'}
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'neutral'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
      />
    ) : actor.who === 'mother' ? (
      <Mother
        outfit={(actor.outfit as 'ao_ba_ba' | 'ill') ?? 'ao_ba_ba'}
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'neutral'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
      />
    ) : actor.who === 'villager' ? (
      <Villager
        outfit={(actor.outfit as 'non_la' | 'elder_beard') ?? 'non_la'}
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'neutral'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
      />
    ) : actor.who === 'ongba' ? (
      <OngBa
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'sad'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
        repairPhase={localTime * 9}
      />
    ) : actor.who === 'son' ? (
      <Son
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'sad'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
      />
    ) : actor.who === 'student' ? (
      <Student
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'sad'}
        outfit={actor.outfit ?? 'hoodie_blue'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
      />
    ) : actor.who === 'passerby' ? (
      <Passerby
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'neutral'}
        outfit={actor.outfit ?? 'non_la'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
      />
    ) : actor.who === 'protagonist' ? (
      <Protagonist
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'neutral'}
        outfit={(actor.outfit as ProtagonistOutfit) ?? 'poor_student'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
        tremble={actor.tremble ?? 0}
        slumped={actor.slumped ?? false}
      />
    ) : actor.who === 'beneficiary_ceo' ? (
      <BeneficiaryCEO
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'neutral'}
        outfit={(actor.outfit as BeneficiaryCEOOutfit) ?? 'homeless_man'}
        arm={actor.arm ?? 'idle'}
        pointDir={actor.pointDir ?? 'right'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
        tremble={actor.tremble ?? 0}
      />
    ) : (
      <Comrade
        view={actor.view ?? 'front'}
        pose={actor.pose ?? 'stand'}
        expression={actor.expression ?? 'neutral'}
        arm={actor.arm ?? 'idle'}
        talking={jawOpen}
        walkPhase={walkPhase}
        breathe={breathe}
      />
    );

  const isLying = actor.pose === 'lie_in_bed' || actor.pose === 'lie' || actor.pose === 'collapse_roadside';
  const boxW = (isLying ? 420 : 300) * actor.scale;
  const boxH = (isLying ? 340 : 340) * actor.scale;
  // GROUNDING CONTRACT (25/11/2026 — rewritten):
  // `groundY` IS the shoe baseline, in absolute frame pixels. The rig draws
  // its shoes at local y = RIG.footY (252), so the SVG's local y=0 must sit
  // at frame y = groundY - RIG.footY * scale.
  //
  // Previously the div was placed at `groundY - boxH + 20*scale`, which put
  // local y=0 at frame `groundY - 320*scale` and therefore dropped the shoes
  // at `groundY - 68*scale` — i.e. ~85px ABOVE the requested ground line.
  // The old comment claiming "feet render 252*s below groundY" was wrong for
  // that formula.
  //
  // Now:  div top = groundY - RIG.footY*scale  →  shoes land exactly on groundY.
  const standTop = actor.groundY - RIG.footY * actor.scale;
  // Contact shadow: a soft ellipse ON the ground line, drawn UNDER the rig so
  // the character never looks like it is floating in mid-air.
  const shadowY = actor.groundY + 6 * actor.scale;
  const contactShadow =
    actor.pose === 'lie' || actor.pose === 'lie_in_bed' || actor.pose === 'collapse_roadside' ? null : (
      <ellipse
        cx={0}
        cy={shadowY}
        rx={62 * actor.scale}
        ry={11 * actor.scale}
        fill="#000"
        opacity={0.26}
      />
    );

  // collapse_roadside: son slumped naturally on wet shoulder — perfect circle head
  // rotated ~60° resting on ground/arm, torso horizontal curved, bent legs,
  // eyes closed (— —), ZERO tears. Same groundY plane as rescuer.
  // Div top = groundY - 334*s keeps shadow (~y130) at groundY - ~20px, above title zone.
  if (actor.pose === 'collapse_roadside' && actor.who === 'son') {
    return (
      <div
        style={{
          position: 'absolute',
          left: actor.x - boxW / 2,
          top: actor.groundY - 334 * actor.scale,
          width: boxW,
          height: boxH,
        }}
      >
        <svg viewBox="-210 -180 420 340" width="100%" height="100%" style={{overflow: 'visible'}}>
          <g transform={`translate(0 ${breathe * 0.3})`}>
            <ellipse cx={0} cy={130} rx={170} ry={24} fill="#000" opacity={0.35} />
            {/* torso: curved horizontal */}
            <path
              d="M -60 60 Q 20 40 110 70 Q 120 90 100 105 Q 20 120 -60 100 Z"
              fill="#5C6B73"
              stroke={OUTLINE}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* bent legs */}
            <line x1={100} y1={80} x2={160} y2={90} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            <line x1={160} y1={90} x2={150} y2={125} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            <ellipse cx={150} cy={128} rx={11} ry={6} fill="#191512" />
            <line x1={95} y1={95} x2={150} y2={108} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            <line x1={150} y1={108} x2={142} y2={138} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            {/* arm resting on ground */}
            <line x1={-40} y1={80} x2={-100} y2={120} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            <circle cx={-100} cy={120} r={9} fill="#191512" />
            {/* head: perfect circle rotated ~60°, resting on ground */}
            <g transform="translate(-120 55) rotate(60)">
              <circle cx={0} cy={0} r={67} fill={OUTLINE} />
              <circle cx={0} cy={0} r={62} fill={SKIN} />
              <path d="M -56 -22 Q -38 -62 4 -62 Q 42 -60 56 -22 L 46 -16 Q 26 -42 0 -44 Q -28 -42 -46 -16 Z" fill="#232a30" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
              {/* closed eyes — —, no tears */}
              <line x1={-28} y1={2} x2={-10} y2={2} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
              <line x1={10} y1={2} x2={28} y2={2} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
              <line x1={-10} y1={24} x2={10} y2={24} stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: actor.x - boxW / 2,
        top: isLying ? actor.groundY - 334 * actor.scale : standTop,
        width: boxW,
        height: boxH,
      }}
    >
      <svg
        viewBox={isLying ? '-210 -180 420 340' : '-150 -320 300 340'}
        width="100%"
        height="100%"
        style={{overflow: 'visible'}}
      >
        {/* contact shadow — ellipse on ground (soft dark, only for stand/walk/sit) */}
        {contactShadow}
        {rig}
        {/* hand prop: hoe/plow when farming */}
        {actor.arm === 'carry_plow' && !isLying && (
          <g transform="translate(34 96)">
            <line x1={0} y1={0} x2={-52} y2={118} stroke="#111" strokeWidth={7} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-52} y2={118} stroke="#8a5a30" strokeWidth={4} strokeLinecap="round" />
            <path d="M -62 112 L -42 124 L -46 138 L -66 126 Z" fill="#5a5a5e" stroke="#111" strokeWidth={3} />
          </g>
        )}
      </svg>
    </div>
  );
};
