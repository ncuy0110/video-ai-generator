import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Expression, Pose, Storyboard} from './types/storyboard';
import {OngBa} from './components/characters/OngBa';
import {Son} from './components/characters/Son';
import {Student} from './components/characters/Student';
import {Passerby} from './components/characters/Passerby';
import {Soldier} from './components/characters/Soldier';
import {Mother} from './components/characters/Mother';

const EXPRESSIONS: Expression[] = ['neutral', 'sad', 'cry', 'happy', 'surprised', 'angry'];
const POSES: Pose[] = ['stand', 'walk', 'kneel', 'sit', 'lie', 'lie_in_bed'];

interface CharacterSheetProps {
  storyboard?: Storyboard;
}

// Diagnostic grid: all characters with key outfits/poses/expressions
export const CharacterSheet: React.FC<CharacterSheetProps> = ({storyboard}) => {
  return (
    <AbsoluteFill style={{background: '#222', padding: 40}}>
      <h1 style={{color: '#fff', fontFamily: 'sans-serif'}}>
        Character Sheet — Thợ Sửa Xe Đêm Mưa
      </h1>
      <div style={{display: 'flex', gap: 24, flexWrap: 'wrap'}}>
        <SheetCard title="OngBa / mechanic_shirt">
          <OngBa expression="sad" pose="stand" />
        </SheetCard>
        <SheetCard title="Son / jacket">
          <Son expression="sad" pose="stand" />
        </SheetCard>
        <SheetCard title="Student / hoodie_blue">
          <Student expression="sad" pose="stand" />
        </SheetCard>
        <SheetCard title="Passerby / raincoat">
          <Passerby expression="sad" pose="stand" />
        </SheetCard>
      </div>
    </AbsoluteFill>
  );
};

interface SheetCardProps {
  title: string;
  children: React.ReactNode;
}

const SheetCard: React.FC<SheetCardProps> = ({title, children}) => {
  return (
    <div
      style={{
        padding: 20,
        border: '1px solid #666',
        borderRadius: 8,
        background: '#1a1a1a',
        minWidth: 180,
        minHeight: 240,
      }}
    >
      <div style={{color: '#aaa', fontSize: 12, marginBottom: 12, fontFamily: 'monospace'}}>
        {title}
      </div>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: 180}}>
        {children}
      </div>
    </div>
  );
};
