// Fragment Shader for Electron Flow
uniform float uTime;
uniform float uCurrent; // Giá trị cường độ dòng điện (-10 đến 10)
varying vec2 vUv;

void main() {
  // Hướng chạy phụ thuộc dấu của uCurrent
  float speed = uCurrent * 2.0;
  
  // Tạo pattern sọc chạy dọc theo dây (UV.x)
  // Dùng fract để lặp lại pattern
  float pattern = step(0.5, fract(vUv.x * 10.0 - uTime * speed));
  
  // Màu: Xanh (Âm) - Cam (Dương)
  // Mix màu dựa trên chiều dòng điện, nhưng ở đây ta chỉ cần hiệu ứng sáng chạy
  vec3 wireColor = vec3(0.1, 0.1, 0.1); // Màu dây gốc
  vec3 electronColor = vec3(0.0, 0.8, 1.0); // Màu electron (Cyan)
  
  if (uCurrent < 0.0) electronColor = vec3(1.0, 0.5, 0.0); // Màu ngược chiều (Cam)

  // Độ phát sáng (Intensity)
  float intensity = smoothstep(0.1, 2.0, abs(uCurrent));
  
  vec3 finalColor = mix(wireColor, electronColor * 2.0, pattern * intensity);
  
  gl_FragColor = vec4(finalColor, 1.0);
}
