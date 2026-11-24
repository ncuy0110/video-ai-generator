import React from 'react';
import {Soldier} from './Soldier';
import type {Expression, Pose, View, ArmAction} from '../../types/storyboard';

// Fellow soldier: reuse Soldier rig but forced 'soldier' outfit, no scar variation needed.
export const Comrade: React.FC<{
  view?: View;
  pose?: Pose;
  expression?: Expression;
  arm?: ArmAction;
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
}> = (props) => {
  return <Soldier outfit="soldier" {...props} />;
};
