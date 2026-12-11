import { EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

/**
 * Post-processing chain:
 *   1. N8AO  – screen-space ambient occlusion: soft contact shadows in
 *              corners, under furniture and where walls meet floors/ceilings
 *   2. ACES filmic tone mapping of the HDR frame to the display
 *
 * Mounted only while "Ambient occlusion" is switched on; without it the
 * renderer's built-in ACES tone mapping is used instead.
 */
export function Effects(): JSX.Element {
  return (
    <EffectComposer multisampling={2} enableNormalPass={false}>
      <N8AO aoRadius={0.7} distanceFalloff={1} intensity={2.4} quality="medium" halfRes color="#1a120c" />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
