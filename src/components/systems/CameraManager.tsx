import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';
import * as THREE from 'three';

export const CameraManager = () => {
    const { cameraView } = useGeneratorStore();
    const { camera, controls } = useThree();
    const vec = new THREE.Vector3();

    // Target positions for each view
    const views = {
        overview: { pos: [8, 5, 12], target: [2, 0, 0] },
        generator: { pos: [4, 1.5, 3], target: [2.5, 1.5, 0] }, // Close to worker
        turbine: { pos: [2, -2, 4], target: [2.5, -2.5, 0] }, // Down at turbine level
        transformer: { pos: [8, 2, -2], target: [5, 1, -3] }
    };

    useFrame((state, delta) => {
        const targetConfig = views[cameraView];
        if (!targetConfig) return;

        // Smoothly interpolate camera position
        const targetPos = new THREE.Vector3(...targetConfig.pos);
        camera.position.lerp(targetPos, 2 * delta);

        // Smoothly interpolate controls target (lookAt)
        // We need to access OrbitControls target if available
        if (controls) {
            const orbit = controls as any;
            const targetLook = new THREE.Vector3(...targetConfig.target);
            orbit.target.lerp(targetLook, 2 * delta);
            orbit.update();
        }
    });

    return null;
};
