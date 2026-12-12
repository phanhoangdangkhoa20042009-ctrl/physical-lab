// wave.worker.ts
// Physics worker for Standing Wave simulation

let sabState: SharedArrayBuffer | undefined;
let sabPoints: SharedArrayBuffer | undefined;
let stateBuffer: Float32Array | null = null;
let pointsBuffer: Float32Array | null = null;
let time = 0;

self.onmessage = (e) => {
    const { type, payload } = e.data;

    if (type === 'INIT') {
        sabState = payload.sabState;
        sabPoints = payload.sabPoints;
        
        if (sabState) stateBuffer = new Float32Array(sabState);
        if (sabPoints) pointsBuffer = new Float32Array(sabPoints);
        
        time = 0;
        return;
    }

    if (type === 'TICK_RIPPLE') {
        const { speed, dtReal } = payload;
        time += dtReal * speed;

        if (stateBuffer) {
            stateBuffer[0] = time;
        } else {
            self.postMessage({
                type: 'STATE_UPDATE',
                time
            });
        }
        return;
    }

    if (type === 'TICK_STANDING_WAVE') {
        const { n, amplitude, speed, numPoints, dtReal } = payload;
        time += dtReal * speed;

        const k = (n * Math.PI) / 10; // L=10 (from -5 to 5)
        const w = speed;

        const useSAB = !!pointsBuffer;
        const points = useSAB ? pointsBuffer : new Float32Array(numPoints);

        for (let i = 0; i < numPoints; i++) {
            const x = (i / (numPoints - 1)) * 10; // 0 to 10
            // Standing wave equation: y(x,t) = 2A * sin(kx) * cos(wt)
            points[i] = amplitude * Math.sin(k * x) * Math.cos(w * time);
        }

        if (useSAB && stateBuffer) {
            stateBuffer[0] = time;
        } else {
            self.postMessage({
                type: 'STATE_UPDATE',
                time,
                points
            });
        }
    }
};
