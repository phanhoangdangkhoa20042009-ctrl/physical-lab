import 'react';

declare global { // Use global for window extension
    interface Window {
        MathJax: {
            typesetPromise: (elements: HTMLElement[]) => Promise<void>;
        };
    }
}

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            // Allow any for other things but specify our shaders
            [elemName: string]: any;

            // Custom Shaders
            rippleMaterial: {
                ref?: any;
                transparent?: boolean;
                side?: any;
                uTime?: number;
                uColor?: any;
                uSources?: any[]; // Vector2 array
                uSourceConfig?: any[]; // Vector2 array
                uSourceCount?: number;
                uDamping?: number;
                uHighContrast?: number;
            };
            interferenceMaterial: {
                ref?: any;
                transparent?: boolean;
                side?: any; // THREE.Side
                uResolution?: any; // THREE.Vector2
                uColor?: any; // THREE.Color
                uWavelength?: number;
                uSlitDistance?: number;
                uSlitWidth?: number;
                uScreenDistance?: number;
                uIntensity?: number;
                uExperimentType?: number;
                uTime?: number;
            };
        }
    }
}

declare module 'three-spritetext';
