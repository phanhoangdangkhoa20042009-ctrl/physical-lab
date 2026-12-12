// hooks/useCollisionSolver.ts

type Vector3 = [number, number, number];

/**
 * Giải quyết va chạm đàn hồi 3D giữa 2 vật thể cầu
 */
/**
 * Giải quyết va chạm đàn hồi 3D giữa 2 vật thể cầu
 */
export const resolveElasticCollision = (
    p1: Vector3, v1: Vector3, m1: number,
    p2: Vector3, v2: Vector3, m2: number,
    radius1: number, radius2: number,
    elasticity: number = 1.0
): { v1_new: Vector3, v2_new: Vector3, p1_corr: Vector3, p2_corr: Vector3 } | null => {

    // Vector khoảng cách
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const dz = p2[2] - p1[2];
    const distSq = dx * dx + dy * dy + dz * dz;
    const dist = Math.sqrt(distSq);

    // Kiểm tra va chạm: Khoảng cách < tổng bán kính
    if (dist > (radius1 + radius2) || dist === 0) return null;

    // Vector pháp tuyến đơn vị (Normal vector) - Hướng từ 1 sang 2
    const nx = dx / dist;
    const ny = dy / dist;
    const nz = dz / dist;

    // --- 1. POSITIONAL CORRECTION (Chống dính/Xuyên tường) ---
    // Đẩy 2 vật ra xa nhau sao cho vừa đủ chạm (hoặc hở một chút)
    const overlap = (radius1 + radius2) - dist;

    // SAFETY: Clamp overlap correction to avoid explosive separation if deeply stuck
    // Max correction per frame = 0.5 unit (avoids teleportation)
    const effectiveOverlap = Math.min(overlap, 0.5);

    const correctionAmount = effectiveOverlap / 2.0;


    // Correction Vector
    const cx = nx * correctionAmount;
    const cy = ny * correctionAmount;
    const cz = nz * correctionAmount;

    // p1 lùi lại, p2 tiến lên
    const p1_corr: Vector3 = [p1[0] - cx, p1[1] - cy, p1[2] - cz];
    const p2_corr: Vector3 = [p2[0] + cx, p2[1] + cy, p2[2] + cz];


    // --- 2. VELOCITY RESOLUTION (Xung lượng) ---
    // Vận tốc tương đối theo phương pháp tuyến
    const vRel = (v1[0] - v2[0]) * nx + (v1[1] - v2[1]) * ny + (v1[2] - v2[2]) * nz;

    // Nếu đang tách ra xa nhau (vRel < 0) thì chỉ cần sửa vị trí, không cần tính xung lượng
    // Lưu ý: vRel ở đây tính theo hướng n (1->2). v1 - v2.
    // Nếu v1 đang lao vào v2 thì vRel > 0 (nếu v1 > v2 cùng chiều n) hoặc vRel < 0? 
    // Dot(v1-v2, n). Nếu 2 vật lao vào nhau, khoảng cách giảm -> vRel < 0.
    // Wait, let's recheck formulation.
    // vRel = (v2 - v1) . n  < 0 means moving together.
    // My code: (v1 - v2) . n. So vRel > 0 means moving together (closing in). Correct.

    if (vRel <= 0) {
        // Đã va chạm nhưng đang tách ra? Chỉ correct vị trí
        return { v1_new: v1, v2_new: v2, p1_corr, p2_corr };
    }

    // Tính xung lượng (Impulse J) cho va chạm đàn hồi (e=1)
    // Công thức: J = -(1+e) * vRel / (1/m1 + 1/m2)
    // Ở đây vRel đang là (v1-v2).n, công thức chuẩn là J = -(1+e) * ((v1-v2).n) / ...
    // Dấu trừ là đúng.
    const j = -(1 + elasticity) * vRel / ((1 / m1) + (1 / m2));

    // Cập nhật vận tốc mới
    // v1' = v1 + (J * n) / m1
    const v1_new: Vector3 = [
        v1[0] + (j * nx) / m1,
        v1[1] + (j * ny) / m1,
        v1[2] + (j * nz) / m1
    ];

    // v2' = v2 - (J * n) / m2
    const v2_new: Vector3 = [
        v2[0] - (j * nx) / m2,
        v2[1] - (j * ny) / m2,
        v2[2] - (j * nz) / m2
    ];

    return { v1_new, v2_new, p1_corr, p2_corr };
};
