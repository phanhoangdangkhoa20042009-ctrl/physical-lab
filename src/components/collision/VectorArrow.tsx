import React from 'react';
import * as THREE from 'three';

// Draws an arrow Helper relative to a position
export const VectorArrow = ({ position, direction, length, color }: { position: THREE.Vector3, direction: THREE.Vector3, length: number, color: string }) => {
    const len = direction.length(); // Velocity magnitude

    // Minimal display if not moving - prevent NaN normalization
    if (len < 0.05) return null;

    // direction must be normalized for ArrowHelper, but we want length to represent magnitude
    const dirNormalized = direction.clone().normalize();

    return (
        <arrowHelper args={[dirNormalized, position, len * 0.5, color, 0.3, 0.2]} />
    );
};
