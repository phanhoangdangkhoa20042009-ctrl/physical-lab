export const ElectronShader = {
    vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
    fragmentShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uCurrent;

    void main() {
      float speed = uCurrent * 15.0;
      float pattern = step(0.5, fract(vUv.x * 20.0 - uTime * speed));
      
      vec3 cyan = vec3(0.0, 0.9, 1.0);
      vec3 orange = vec3(1.0, 0.5, 0.0);
      vec3 flowColor = uCurrent > 0.0 ? cyan : orange;
      
      float glow = smoothstep(0.0, 3.0, abs(uCurrent)) + 0.5;
      vec3 copper = vec3(0.72, 0.45, 0.2);
      float mixFactor = min(1.0, abs(uCurrent) * 0.5);
      
      vec3 finalColor = mix(copper, flowColor * pattern * glow, mixFactor);
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

export const WaterShader = {
    vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    }
  `,
    fragmentShader: `
    varying vec2 vUv;
    uniform float uTime;
    void main() {
        vec3 waterColor = vec3(0.0, 0.6, 1.0);
        float alpha = 0.7;
        float shimmer = sin(vUv.x * 20.0 + uTime * 2.0) * cos(vUv.y * 20.0 + uTime);
        gl_FragColor = vec4(waterColor + shimmer * 0.1, alpha);
    }
  `
};
