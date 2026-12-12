    varying vec2 vUv;
    varying float vElevation;
    uniform float uTime;
    uniform vec2 uSources[8]; 
    uniform vec2 uSourceConfig[8]; 
    uniform int uSourceCount;

    void main() {
        vUv = uv;
        vec3 pos = position;
        
        float elevation = 0.0;
        
        for(int i = 0; i < 8; i++) {
            if (i >= uSourceCount) break;
            
            vec2 worldPos = (uv - 0.5) * 30.0; 
            vec2 sourcePos = (uSources[i] - 0.5) * 30.0;
            
            float dist = distance(worldPos, sourcePos);
            float freq = uSourceConfig[i].x;
            float amp = uSourceConfig[i].y;
            
            float decay = 1.0 / (1.0 + dist * 0.2); 
            float wave = sin(dist * 2.0 - uTime * freq) * amp * decay;
            
            elevation += wave;
        }
        
        pos.z += elevation * 0.5; 
        vElevation = elevation;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
