import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Expression, Pose} from './types/storyboard';
import {Soldier} from './components/characters/Soldier';
import {Mother} from './components/characters/Mother';
import {Villager} from './components/characters/Villager';
import {Comrade} from './components/characters/Comrade';

const EXPRESSIONS: Expression[] = ['neutral', 'sad', 'cry', 'happy', 'surprised', 'angry'];
const POSES: Pose[] = ['stand', 'walk', 'kneel', 'sit', 'lie', 'lie_in_bed'];

// Diagnostic grid: all outfits x poses x expressions. Verify in Remotion Studio before rendering.
export const CharacterSheet: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#222', padding: 40}}>
      <h1 style={{color: '#fff', fontFamily: 'sans-serif'}}>CharacterSheet — outfits / poses / expressions</h1>
      <div style={{display: 'flex', gap: 24, flexWrap: 'wrap'}}>
        <SheetCard title="Soldier / soldier">
          <Soldier outfit="soldier" expression="sad" />
        </SheetCard>
        <SheetCard title="Soldier / civilian">
          <Soldier outfit="civilian" expression="happy" />
        </SheetCard>
        <SheetCard title="Soldier / elder_civilian">
          <Soldier outfit="elder_civilian" expression="sad" />
        </SheetCard>
        <SheetCard title="Mother / ao_ba_ba">
          <Mother outfit="ao_ba_ba" expression="cry" />
        </SheetCard>
        <SheetCard title="Mother / ill lie">
          <Mother outfit="ill" pose="lie" expression="sad" />
        </SheetCard>
        <SheetCard title="Villager / non_la">
          <Villager outfit="non_la" expression="angry" arm="point" />
        </SheetCard>
        <SheetCard title="Villager / elder_beard">
          <Villager outfit="elder_beard" expression="angry" />
        </SheetCard>
        <SheetCard title="Comrade">
          <Comrade expression="neutral" />
        </SheetCard>
      </div>
      <h2 style={{color: '#fff', fontFamily: 'sans-serif'}}>Soldier expressions</h2>
      <div style={{display: 'flex', gap: 12}}>
        {EXPRESSIONS.map((e) => (
          <SheetCard key={e} title={e}>
            <Soldier outfit="soldier" expression={e} />
          </SheetCard>
        ))}
      </div>
      <h2 style={{color: '#fff', fontFamily: 'sans-serif'}}>Soldier poses</h2>
      <div style={{display: 'flex', gap: 12}}>
        {POSES.map((p) => (
          <SheetCard key={p} title={p}>
            <Soldier outfit="soldier" pose={p} expression="neutral" walkPhase={0.8} />
          </SheetCard>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SheetCard: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <div style={{background: '#f5f0e4', borderRadius: 16, padding: 12, width: 220}}>
    <div style={{fontFamily: 'sans-serif', fontWeight: 700, marginBottom: 8}}>{title}</div>
    <svg viewBox="-150 -320 300 340" width="100%" height={260} style={{overflow: 'visible', background: '#fff', borderRadius: 12}}>
      {children}
    </svg>
  </div>
);
