import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  RainyAlleyShelter,
  CityStruggleRain,
  CorpLobbyExterior,
  CEOOfficeInterior,
  WarmSunriseCity,
} from './backgrounds/paintedBackgrounds';

/**
 * BackgroundSheet — a temporary Remotion composition used to rasterize the
 * five painted 9:16 backdrops into `public/backgrounds/*.png`.
 *
 * It is NOT part of the final video. Render it with:
 *   npx remotion still BackgroundSheet <index> out/bg_<name>.png
 * or use scripts/render-backgrounds.cjs which loops over all five.
 */

export const BACKGROUND_SHEETS = [
  {name: 'rainy_alley_shelter', Comp: RainyAlleyShelter},
  {name: 'city_struggle_rain', Comp: CityStruggleRain},
  {name: 'corp_lobby_exterior', Comp: CorpLobbyExterior},
  {name: 'ceo_office_interior', Comp: CEOOfficeInterior},
  {name: 'warm_sunrise_city', Comp: WarmSunriseCity},
] as const;

export const BackgroundSheet: React.FC<{index?: number}> = ({index = 0}) => {
  const entry = BACKGROUND_SHEETS[Math.min(Math.max(index, 0), BACKGROUND_SHEETS.length - 1)];
  const Comp = entry.Comp;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Comp />
    </AbsoluteFill>
  );
};
