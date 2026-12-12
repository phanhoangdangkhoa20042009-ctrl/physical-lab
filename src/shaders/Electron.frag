
varying vec2 vUv;
varying vec3 vPosition;

uniform float uTime;
uniform float uCurrent; // Amps
uniform float uDirection; // 1.0 or -1.0

void main() {
    // Flowing electron effect along the tube (assume UV.x runs along length)
    float speed = uTime * 5.0 * uDirection;
    
    // Wave pattern
    float wave = sin(vUv.x * 20.0 + speed);
    
    // Core copper color
    vec3 copper = vec3(0.72, 0.45, 0.20);
    
    // Electron glow (Blue/Cyan)
    vec3 electron = vec3(0.4, 0.8, 1.0);
    
    // Mix based on wave and current intensity
    float intensity = smoothstep(0.4, 0.6, wave) * abs(uCurrent) * 0.5;
    
    vec3 finalColor = mix(copper, electron, intensity);
    
    // Add extra glow for high current
    if (abs(uCurrent) > 2.0) {
        finalColor += electron * 0.5;
    }

    gl_FragColor = vec4(finalColor, 1.0);
}
