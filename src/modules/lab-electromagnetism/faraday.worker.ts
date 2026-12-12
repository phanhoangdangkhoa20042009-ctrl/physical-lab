// Physical Constants
const MU_0 = 4 * Math.PI * 1e-7; 
const SCALE_FACTOR = 1000; 

function getBField(pos: {x: number, y: number}, dipole: {x: number, y: number, moment: number, angle: number}) {
    let dx = pos.x - dipole.x;
    let dy = pos.y - dipole.y;
    const distSq = dx * dx + dy * dy;
    if (distSq < 400) return { x: 0, y: 0 };

    const dist = Math.sqrt(distSq);
    const uRx = dx / dist;
    const uRy = dy / dist;

    const mx = dipole.moment * Math.cos(dipole.angle);
    const my = dipole.moment * Math.sin(dipole.angle);

    const dot = mx * uRx + my * uRy;
    const pre = (SCALE_FACTOR * 100000) / (distSq * dist);

    const Bx = pre * (3 * dot * uRx - mx);
    const By = pre * (3 * dot * uRy - my);

    return { x: Bx, y: By };
}

function calculateFlux(dipole: any, params: any) {
    const { coilX, coilY, loopArea, numLoops } = params;
    const r = Math.sqrt(loopArea) * 5; 
    const segments = 10;
    let totalBx = 0;

    for (let i = 0; i <= segments; i++) {
        const yOffset = (i / segments - 0.5) * 2 * r;
        const py = coilY + yOffset;
        const B = getBField({ x: coilX, y: py }, dipole);
        totalBx += B.x;
    }

    const avgBx = totalBx / (segments + 1);
    const effectiveArea = loopArea * 10;
    return avgBx * effectiveArea * numLoops;
}

function calculateFieldGrid(dipole: any, params: any) {
    const grid = [];
    const rows = 20;
    const cols = 30;
    const stepX = params.width / cols;
    const stepY = params.height / rows;

    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            const px = i * stepX + stepX / 2;
            const py = j * stepY + stepY / 2;
            const B = getBField({ x: px, y: py }, dipole);
            const mag = Math.sqrt(B.x * B.x + B.y * B.y);
            if (mag > 0.1) {
                grid.push({ x: px, y: py, bx: B.x, by: B.y, mag });
            }
        }
    }
    return grid;
}

self.onmessage = (e) => {
    const { type, payload } = e.data;
    
    if (type === 'CALC_PHYSICS') {
        const { dipole, params, calcGrid } = payload;
        
        // Compute Flux
        const currentFlux = calculateFlux(dipole, params);
        let grid = null;
        if (calcGrid) {
            grid = calculateFieldGrid(dipole, params);
        }
        
        self.postMessage({
            type: 'PHYSICS_RESULT',
            payload: {
                flux: currentFlux,
                grid: grid
            }
        });
    }
};
