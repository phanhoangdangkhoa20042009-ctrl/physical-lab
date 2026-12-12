import React, { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';
import * as THREE from 'three';

export const TrajectoryVisualizer = () => {
    const { waterFlow, gateOpen, gravity } = useGeneratorStore();

    const points = useMemo(() => {
        if (waterFlow <= 0 || gateOpen <= 0) return [];

        // Initial Conditions
        // Assume water starts at gate position: [0, 0.5, 0] approx from WaterSystem
        const startPos = new THREE.Vector3(0, 0.5, 0);

        // Initial Velocity
        // Derived from calculateFaradayParams or similar logic
        // v = sqrt(2gh)
        const height = (waterFlow / 100) * 0.1; // scale factor
        const vMag = Math.sqrt(2 * Math.abs(gravity) * height);

        // Direction: Down and slightly spread? 
        // WaterSystem has: speedY += 9.8*dt. Initial vy=0. vx = jitter.
        // So generally it falls straight down if no initial horizontal velocity.
        // But for visual interest, let's assume some horizontal pressure or just visualize the fall.
        // If it just falls straight, the line is a vertical line. Boring.
        // Let's visualize a "spray" arc if gate is open?
        // Or if we assume the turbine pushes it?

        // Actually, let's visualize the "Potential" fall path.
        // Just a simple vertical drop with gravity acceleration points?
        // Let's add a fake initial horizontal velocity to make it look like an arc (like water coming out of a pipe).
        const v0 = new THREE.Vector3(0.5 * (gateOpen / 100), 0, 0);

        const dt = 0.05;
        const pts = [];
        const simPos = startPos.clone();
        const simVel = v0.clone();

        for (let t = 0; t < 2.0; t += dt) {
            pts.push(simPos.clone());

            // v = v + a*dt
            simVel.y -= gravity * dt;

            // p = p + v*dt
            simPos.addScaledVector(simVel, dt);

            // Stop if hit floor/turbine
            if (simPos.y < -2.5) break;
        }
        return pts;

    }, [waterFlow, gateOpen, gravity]);

    if (points.length === 0) return null;

    return (
        <Line
            points={points}
            color="cyan"
            lineWidth={1}
            dashed
            dashScale={10}
            gapSize={5}
            opacity={0.5}
            transparent
        />
    );
};
