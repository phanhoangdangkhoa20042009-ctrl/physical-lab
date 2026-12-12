export const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const fragmentShader = `
uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uSources[10]; // x, y, freq (up to 10 sources)
uniform float uAmplitudes[10];
uniform int uSourceCount;
uniform float uZoom;
uniform vec2 uCenter; // 0-1 normalized
uniform bool uIs3D;

varying vec2 vUv;

void main() {
  // Normalize UV to centered coordinates (-1 to 1 based on aspect ratio)
  vec2 uv = vUv * 2.0 - 1.0;
  float aspect = uResolution.x / uResolution.y;
  uv.x *= aspect;
  
  // Apply Zoom and Pan
  uv /= uZoom;
  // uv += (uCenter * 2.0 - 1.0) * vec2(aspect, 1.0); // Simple pan

  float totalAmp = 0.0;
  
  for (int i = 0; i < 10; i++) {
    if (i >= uSourceCount) break;
    
    // Convert source position (0-100 range) to match uv space
    vec2 sPos = uSources[i].xy / 100.0; // 0-1
    sPos = sPos * 2.0 - 1.0; // -1 to 1
    sPos.x *= aspect;
    
    float freq = uSources[i].z;
    float amp = uAmplitudes[i];
    
    float dist = distance(uv, sPos);
    
    // Wave Function: A * sin(k*d - w*t) / decay
    // Decay: 1/(d+const)
    float decay = 1.0 / (dist * 2.0 + 0.1); 
    
    // Interference
    totalAmp += sin(dist * 20.0 - uTime * freq) * amp * decay * 0.05;
  }
  
  // Color Mapping
  float intensity = abs(totalAmp);
  // Clamp intensity
  intensity = clamp(intensity, 0.0, 1.0);
  
  vec3 color;
  
  if (totalAmp > 0.0) {
    // Peaks: Cyan/White
    color = mix(vec3(0.0, 0.1, 0.2), vec3(0.1, 0.8, 1.0), intensity);
    if (intensity > 0.8) color = mix(color, vec3(1.0), (intensity - 0.8) * 5.0);
  } else {
    // Troughs: Dark Blue/Purple
    color = mix(vec3(0.0, 0.05, 0.1), vec3(0.1, 0.0, 0.3), intensity);
  }

  gl_FragColor = vec4(color, 1.0);
}
`;
