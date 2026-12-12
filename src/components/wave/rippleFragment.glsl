    varying vec2 vUv;
    varying float vElevation;
    uniform vec3 uColor;
    uniform float uHighContrast;

    void main() {
        float height = vElevation;
        vec3 finalColor;

        if (uHighContrast > 0.5) {
            // High Contrast Mode: Red (Peaks) / Blue (Troughs) / Black (Zero)
            vec3 posColor = vec3(1.0, 0.0, 0.0); // Red
            vec3 negColor = vec3(0.0, 0.0, 1.0); // Blue
            vec3 zeroColor = vec3(0.0, 0.0, 0.0); // Black

            float t = clamp(height, -1.0, 1.0);
            if (t > 0.0) {
                finalColor = mix(zeroColor, posColor, t);
            } else {
                finalColor = mix(zeroColor, negColor, -t);
            }
            
            // Add contours for interference pattern visibility
            float level = abs(height);
            float contour = step(0.1, abs(sin(level * 20.0))); // Stripes
            // finalColor += vec3(0.2) * (1.0 - contour); 

        } else {
            // Standard Mode
            vec3 baseColor = mix(uColor, vec3(0.0, 0.1, 0.3), -height * 0.5);
            float highlight = smoothstep(0.2, 0.6, height);
            float shadow = smoothstep(-0.6, -0.2, height);
            
            finalColor = baseColor;
            finalColor += vec3(0.8) * highlight; 
            finalColor -= vec3(0.5) * shadow;    
            
            float grid = step(0.98, fract(vUv.x * 30.0)) + step(0.98, fract(vUv.y * 30.0));
            finalColor += vec3(0.1) * grid;
        }

        gl_FragColor = vec4(finalColor, 0.9);
    }
