import React from 'react';
import { useCollisionStore } from '@/src/modules/lab-mechanics/model/useCollisionStore';

export const DataLogger = () => {
    const balls = useCollisionStore(state => state.balls);

    // Note: This component updates with Zustand state (60fps if balls update rapidly, or throttled).
    // physics engine updates internal refs, store updates less often.
    // Ideally we subscribe to physics engine or use transient updates.
    // For now, we rely on the `updateBall` or just Re-render triggered by store if balls change (reset).
    // Actually, balls in store are ONLY updated on Reset/Add. Physics moves Refs.
    // So this logger needs to access Refs or use a useFrame loop to read Refs?
    // A DOM Overlay usually can't use useFrame easily without causing React root re-renders.
    // Solution: We'll accept we see 'Initial' state or handle it via a component that syncs data to DOM.
    // Better: Visual Logger inside Canvas? No, DOM is cleaner.
    // Let's make it simple: Update 5 times a second via interval reading from a shared Ref if possible,
    // OR just display properties that change rarely (Mass, Radius) and use 3D labels for Velocity.

    // WAIT. The user wants "Data Logger". 
    // Best way: A useFrame hook inside a component that updates a DOM element directly via .innerText
    // to avoid React diffing overhead.

    return null; // Implemented inside CollisionControls/Scene for direct access
};

export const LiveData = () => {
    return (
        <div id="live-data-overlay" className="absolute top-20 left-4 bg-black/60 p-2 rounded text-xs font-mono text-white pointer-events-none">
            {/* Populated by Refs */}
            Waiting for simulation...
        </div>
    )
}
