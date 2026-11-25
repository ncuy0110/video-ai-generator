import React from 'react';
import type {SceneActor} from '../types/storyboard';
import {StickActor} from './characters/StickActor';
import type {LayoutActor} from './layouts';

/**
 * CharacterRenderer — the ONLY bridge between the storyboard DATA and the
 * frozen `StickActor` engine.
 *
 * It does three things and nothing else:
 *   1. resolves the actor's staged slot (x / groundY / scale / facing / pose)
 *      from the scene's LAYOUT PRESET — never from hand-written pixels,
 *   2. derives the lip-sync "talking" flag from the actor's talk window,
 *   3. renders `<StickActor />`.
 *
 * There is exactly ONE character rig in the project. A new story NEVER adds
 * a rig file — it only picks a look / pose / prop from the closed vocabulary.
 */
export const CharacterRenderer: React.FC<{
  actor: SceneActor;
  /** the resolved staging slot for this actor */
  slot: LayoutActor;
  localTime: number;
  globalFrame: number;
  /** DEBUG ONLY — paint the whole actor magenta for geometry verification. */
  debugTint?: boolean;
}> = ({actor, slot, localTime, globalFrame, debugTint}) => {
  const talking = actor.talk
    ? localTime >= actor.talk.from && localTime <= actor.talk.to
    : false;
  // 3.5Hz jaw cycle while talking: alternate Face talking on/off for natural motion
  const jawOpen = talking ? Math.abs(Math.sin(localTime * Math.PI * 2 * 3.5)) > 0.33 : false;
  const breathe = Math.sin(globalFrame * 0.12) * 1.5;
  const walkPhase = localTime * 7;

  return (
    <StickActor
      x={slot.x}
      groundY={slot.groundY}
      scale={slot.scale}
      facing={slot.facing}
      pose={slot.pose}
      expression={actor.expression ?? 'neutral'}
      hairStyle={actor.look.hairStyle}
      hairColor={actor.look.hairColor}
      shirtColor={actor.look.shirtColor}
      outfit={actor.look.outfit}
      tieColor={actor.look.tieColor}
      backpack={actor.look.backpack}
      ageLines={actor.look.ageLines}
      heldProp={actor.heldProp ?? 'none'}
      gesture={actor.gesture ?? 'idle'}
      talking={jawOpen}
      walkPhase={walkPhase}
      breathe={breathe}
      debugTint={debugTint}
    />
  );
};
