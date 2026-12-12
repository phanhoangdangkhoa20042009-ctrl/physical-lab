import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Global WebGL Garbage Collector
 * Prevent memory leaks and "WebGL context lost" errors when unmounting 3D Laboratory Modules.
 */
export const useWebGLCleanup = () => {
    const { scene, gl } = useThree();

    useEffect(() => {
        const handleContextLost = (event: Event) => {
            event.preventDefault();
            console.error("⚠️ CRITICAL: WebGL Context Lost detected in Laboratory Scene!");
            if (typeof (window as any).__onWebGLContextLost === 'function') {
                (window as any).__onWebGLContextLost();
            }
        };

        const canvasEl = gl?.domElement;
        if (canvasEl) {
            canvasEl.addEventListener('webglcontextlost', handleContextLost);
        }

        return () => {
            if (canvasEl) {
                canvasEl.removeEventListener('webglcontextlost', handleContextLost);
            }
            if (!scene) return;

            // 1. Clear internal renderer render lists (lightweight, safe)
            if (gl && gl.renderLists) {
                gl.renderLists.dispose();
            }

            // 2. Dispose the renderer — frees GPU buffers but keeps context alive
            if (gl) {
                gl.dispose();
            }
        };
    }, [scene, gl]);
};


/**
 * Helper: Release material and its corresponding textures
 */
const disposeMaterial = (material: THREE.Material | any) => {
    if (!material) return;

    // Check for textures attached to the material (e.g. map, normalMap, roughnessMap)
    Object.keys(material).forEach((prop) => {
        if (!material[prop]) return;
        const value = material[prop];
        if (value.isTexture && typeof value.dispose === 'function') {
            value.dispose();
        }
    });

    // Dispose the material itself
    if (typeof material.dispose === 'function') {
        material.dispose();
    }
};

/**
 * A renderless component to inject the garbage collector directly into a R3F Canvas.
 * Usage: Place <WebGLGarbageCollector /> anywhere inside the <Canvas>
 */
export const WebGLGarbageCollector: React.FC = () => {
    useWebGLCleanup();
    return null;
};
