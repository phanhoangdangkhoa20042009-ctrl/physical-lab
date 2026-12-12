import { BallData } from '@/src/modules/lab-mechanics/model/useCollisionStore';

export class SpatialGrid {
    private cellSize: number;
    private cells: Map<string, number[]>;

    constructor(cellSize: number) {
        this.cellSize = cellSize;
        this.cells = new Map();
    }

    private getKey(x: number, y: number, z: number): string {
        const kx = Math.floor(x / this.cellSize);
        const ky = Math.floor(y / this.cellSize);
        const kz = Math.floor(z / this.cellSize);
        return `${kx},${ky},${kz}`;
    }

    clear() {
        this.cells.clear();
    }

    insert(ballIndex: number, ball: BallData) {
        // Optimization: Balls can span multiple cells if they are large, 
        // but for simplicity and small balls, we just index by center.
        // For strict correctness with large balls, we'd check bounds.
        // Given our use case (small balls relative to wall), center point is often enough
        // unless they are exactly on the edge. To be safe, let's just use center for now 
        // and query neighbors.
        const key = this.getKey(ball.position[0], ball.position[1], ball.position[2]);

        let list = this.cells.get(key);
        if (!list) {
            list = [];
            this.cells.set(key, list);
        }
        list.push(ballIndex);
    }

    // Get potential collision candidates for a ball
    query(ball: BallData): number[] {
        const candidates: number[] = [];

        // Check center cell and all 26 neighbors (3x3x3 grid)
        // Optimization: We could reduce this if we knew direction, vs just static overlap
        const kx = Math.floor(ball.position[0] / this.cellSize);
        const ky = Math.floor(ball.position[1] / this.cellSize);
        const kz = Math.floor(ball.position[2] / this.cellSize);

        for (let x = kx - 1; x <= kx + 1; x++) {
            for (let y = ky - 1; y <= ky + 1; y++) {
                for (let z = kz - 1; z <= kz + 1; z++) {
                    const key = `${x},${y},${z}`;
                    const cell = this.cells.get(key);
                    if (cell) {
                        for (let idx of cell) {
                            candidates.push(idx);
                        }
                    }
                }
            }
        }
        return candidates;
    }
}
