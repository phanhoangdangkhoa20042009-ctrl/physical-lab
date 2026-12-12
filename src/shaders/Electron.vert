
varying vec2 vUv;
varying vec3 vPosition;

uniform float uTime;
uniform float uCurrent; // Amps (controls brightness & speed)
uniform float uDirection; // 1.0 or -1.0

void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
