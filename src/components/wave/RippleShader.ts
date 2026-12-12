import { shaderMaterial } from '@react-three/drei';
import { Vector2, Color } from 'three';
import vertexShader from './rippleVertex.glsl?raw';
import fragmentShader from './rippleFragment.glsl?raw';

export const RippleMaterial = shaderMaterial(
    {
        uTime: 0,
        uColor: new Color('#22d3ee'),
        uSources: new Array(8).fill(0).map(() => new Vector2(0, 0)), // Max 8 sources
        uSourceConfig: new Array(8).fill(0).map(() => new Vector2(0, 0)), // x: freq, y: amp
        uSourceCount: 0,
        uDamping: 0.98,
        uHighContrast: 0.0 // 0 = Standard, 1 = High Contrast
    },
    vertexShader,
    fragmentShader
);
