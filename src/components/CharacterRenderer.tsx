import React from 'react';
import type {ActorPlacement} from '../types/storyboard';
import {Soldier} from './characters/Soldier';
import {Mother} from './characters/Mother';
import {Villager} from './characters/Villager';
import {Comrade} from './characters/Comrade';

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

  const isLying = actor.pose === 'lie_in_bed' || actor.pose === 'lie';
  const boxW = (isLying ? 420 : 300) * actor.scale;
  const boxH = (isLying ? 340 : 340) * actor.scale;

  return (
    <div
      style={{
        position: 'absolute',
        left: actor.x - boxW / 2,
        top: actor.groundY - boxH + (isLying ? 110 * actor.scale : 20 * actor.scale),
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
