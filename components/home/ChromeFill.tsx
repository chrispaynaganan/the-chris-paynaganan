"use client";

import { ShaderFill } from "@figma/expressive-components";
import {
  setup,
  render,
  manifest,
} from "@/lib/custom-effects/CodeComponentId_7a92dc2250c94ec92589c77727c65853b81aa172_cefcd1eaf457e7825511230c245fc83c9835f8bf";

/**
 * The "Liquid chrome" shader behind the business panel, exactly as authored in Figma.
 * Rendered with WebGPU; browsers without it show the panel's plain black instead.
 */
// Defined once, outside the component: ShaderFill restarts the GPU device whenever this object
// changes identity, so it must not be rebuilt on every render.
const shader = {
  setup,
  render,
  params: {
    grainSize: 0.3499999940395355,
    stretch: 1,
    warpStrength: 0.8299999833106995,
    swirl: -1.5299999713897705,
    sharpness: 1,
    reflectionDensity: 1.1200000047683716,
    foldDetail: 0,
    brightness: 0,
    shadowColor: {
      r: 0.017999999225139618,
      g: 0.017999999225139618,
      b: 0.017999999225139618,
      a: 1,
    },
    highlightColor: { r: 1, g: 1, b: 1, a: 1 },
    contrast: 2.5,
    softness: 0.5,
    grainAmount: 0.13499999046325684,
    zoom: 1.8299999237060547,
    rotation: 0,
    highlightWidth: 0.41999998688697815,
    seed: 265,
    position: { x: 50, y: 50 },
  },
  manifest,
} as const;

export default function ChromeFill({ className }: { className?: string }) {
  return <ShaderFill className={className} shader={shader} />;
}
