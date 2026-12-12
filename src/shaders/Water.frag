
varying vec2 vUv;

uniform float uTime;

void main() {
    vec3 waterColor = vec3(0.0, 0.5, 1.0);
    float alpha = 0.8;
    
    // Simple fresnel/caustic fake
    float shimmer = sin(vUv.x * 10.0 + uTime) * cos(vUv.y * 10.0 + uTime);
    
    gl_FragColor = vec4(waterColor + shimmer * 0.2, alpha);
}
