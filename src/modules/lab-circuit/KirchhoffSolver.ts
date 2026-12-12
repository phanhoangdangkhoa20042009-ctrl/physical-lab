/**
 * KirchhoffSolver.ts
 * Modified Nodal Analysis (MNA) engine
 * Giải hệ phương trình mạch điện: [G][V] = [I]
 *
 * Hỗ trợ: R, L, C (DC bias), nguồn áp, nguồn dòng
 * Nguồn: SGK Vật Lý 11 & Giáo trình Mạch Điện ĐH Bách Khoa
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type NodeId = string;

export type ComponentType = 'R' | 'L' | 'C' | 'V' | 'I' | 'Wire' | 'Switch';

export interface CircuitComponent {
  id: string;
  type: ComponentType;
  nodeA: NodeId; // Terminal dương / đầu vào
  nodeB: NodeId; // Terminal âm / đầu ra
  value: number; // Ω / H / F / V / A
  /** Chỉ cho Switch: true = đóng (kết nối) */
  closed?: boolean;
  label?: string;
}

/** Kết quả giải mạch */
export interface SolvedCircuit {
  /** Điện thế tại từng nút [nodeId → V] */
  nodeVoltages: Record<NodeId, number>;
  /** Dòng điện qua từng phần tử [componentId → A] */
  branchCurrents: Record<string, number>;
  /** Công suất tiêu tán [componentId → W] */
  power: Record<string, number>;
  /** Tổng trở mạch (nếu tính được) */
  totalResistance?: number;
}

// ─── LU Decomposition (Doolittle) ────────────────────────────────────────────

/**
 * Giải hệ Ax = b bằng Gaussian Elimination với partial pivoting
 * Trả về x hoặc null nếu ma trận kỳ dị
 */
function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  // Deep copy để không làm thay đổi input
  const M = A.map(row => [...row]);
  const rhs = [...b];

  for (let col = 0; col < n; col++) {
    // Partial pivoting: tìm hàng có giá trị lớn nhất
    let maxRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > maxVal) {
        maxVal = Math.abs(M[row][col]);
        maxRow = row;
      }
    }
    if (maxVal < 1e-12) return null; // Ma trận kỳ dị

    // Hoán vị hàng
    [M[col], M[maxRow]] = [M[maxRow], M[col]];
    [rhs[col], rhs[maxRow]] = [rhs[maxRow], rhs[col]];

    // Khử Gaussian
    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / M[col][col];
      for (let k = col; k < n; k++) {
        M[row][k] -= factor * M[col][k];
      }
      rhs[row] -= factor * rhs[col];
    }
  }

  // Back substitution
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    x[i] = rhs[i];
    for (let j = i + 1; j < n; j++) {
      x[i] -= M[i][j] * x[j];
    }
    x[i] /= M[i][i];
  }
  return x;
}

// ─── Core Solver ─────────────────────────────────────────────────────────────

/**
 * Giải mạch điện DC bằng Modified Nodal Analysis (MNA)
 *
 * Thuật toán:
 * 1. Thu thập tất cả các nút (nodes)
 * 2. Chọn nút tham chiếu (ground, 0V)
 * 3. Xây dựng ma trận dẫn nạp [G] và vector nguồn dòng [I]
 * 4. Giải [G][V] = [I]
 * 5. Tính dòng điện qua từng nhánh từ [V]
 */
export function solveCircuitDC(components: CircuitComponent[]): SolvedCircuit {
  // ── Bước 1: Thu thập nodes ──────────────────────────────────────────────
  const nodeSet = new Set<NodeId>();
  for (const c of components) {
    // Switch hở mạch → bỏ qua cả hai đầu nối
    if (c.type === 'Switch' && !c.closed) continue;
    nodeSet.add(c.nodeA);
    nodeSet.add(c.nodeB);
  }

  // Gnd phải có trong mạch
  if (!nodeSet.has('gnd')) nodeSet.add('gnd');

  // Loại gnd ra khỏi danh sách để ẩn điện thế của nó (= 0)
  const nodes = Array.from(nodeSet).filter(n => n !== 'gnd');
  const nodeIndex: Record<NodeId, number> = {};
  nodes.forEach((n, i) => { nodeIndex[n] = i; });

  const N = nodes.length;
  if (N === 0) {
    return { nodeVoltages: { gnd: 0 }, branchCurrents: {}, power: {} };
  }

  // ── Bước 2: Xây dựng ma trận G và vector J ──────────────────────────────
  // Phần tử thuần trở (R, C, L) → thêm vào G
  // Nguồn áp V → MNA: thêm biến phụ (dòng qua nguồn)
  // Nguồn dòng I → thêm vào J

  // Đếm số nguồn áp để mở rộng ma trận
  const vSources = components.filter(c => c.type === 'V');
  const totalVars = N + vSources.length;

  // Ma trận vuông [totalVars × totalVars]
  const G: number[][] = Array.from({ length: totalVars }, () => new Array(totalVars).fill(0));
  const J: number[] = new Array(totalVars).fill(0);

  const getIdx = (n: NodeId): number => (n === 'gnd' ? -1 : nodeIndex[n] ?? -1);

  // ── Điền phần tử thụ động (R / C-DC / L-DC) ────────────────────────────
  for (const c of components) {
    if (c.type === 'Switch' && !c.closed) continue;
    if (c.type === 'Wire') {
      // Wire = điện trở rất nhỏ (0.001 Ω)
      const g = 1 / 0.001;
      const a = getIdx(c.nodeA), b = getIdx(c.nodeB);
      if (a >= 0) G[a][a] += g;
      if (b >= 0) G[b][b] += g;
      if (a >= 0 && b >= 0) { G[a][b] -= g; G[b][a] -= g; }
      continue;
    }

    if (c.type === 'R') {
      if (c.value <= 0) continue;
      const g = 1 / c.value;
      const a = getIdx(c.nodeA), b = getIdx(c.nodeB);
      if (a >= 0) G[a][a] += g;
      if (b >= 0) G[b][b] += g;
      if (a >= 0 && b >= 0) { G[a][b] -= g; G[b][a] -= g; }
    }

    // C và L trong phân tích DC tĩnh:
    // C → hở mạch (bỏ qua)
    // L → ngắn mạch (wire ~0Ω)
    if (c.type === 'L') {
      const g = 1 / 0.001; // inductance as short-circuit in DC
      const a = getIdx(c.nodeA), b = getIdx(c.nodeB);
      if (a >= 0) G[a][a] += g;
      if (b >= 0) G[b][b] += g;
      if (a >= 0 && b >= 0) { G[a][b] -= g; G[b][a] -= g; }
    }

    if (c.type === 'I') {
      // Nguồn dòng: dòng vào nodeA, ra nodeB
      const a = getIdx(c.nodeA), b = getIdx(c.nodeB);
      if (a >= 0) J[a] += c.value;
      if (b >= 0) J[b] -= c.value;
    }
  }

  // ── Điền nguồn áp (MNA stamp) ───────────────────────────────────────────
  vSources.forEach((vs, k) => {
    const vsIdx = N + k; // biến phụ: dòng qua nguồn áp
    const a = getIdx(vs.nodeA), b = getIdx(vs.nodeB);

    // Ràng buộc áp: V_a - V_b = vs.value
    if (a >= 0) { G[vsIdx][a] = 1;  G[a][vsIdx] = 1; }
    if (b >= 0) { G[vsIdx][b] = -1; G[b][vsIdx] = -1; }

    // RHS cho hàng nguồn áp
    J[vsIdx] = vs.value;
  });

  // ── Bước 3: Giải hệ ────────────────────────────────────────────────────
  const solution = solveLinear(G, J);

  const nodeVoltages: Record<NodeId, number> = { gnd: 0 };
  if (solution) {
    nodes.forEach((n, i) => {
      nodeVoltages[n] = solution[i];
    });
  } else {
    // Mạch không giải được (hở mạch, cô lập)
    nodes.forEach(n => { nodeVoltages[n] = 0; });
  }

  // ── Bước 4: Tính dòng điện và công suất ──────────────────────────────
  const branchCurrents: Record<string, number> = {};
  const power: Record<string, number> = {};

  for (const c of components) {
    const Va = nodeVoltages[c.nodeA] ?? 0;
    const Vb = nodeVoltages[c.nodeB] ?? 0;
    const dV = Va - Vb;

    switch (c.type) {
      case 'R':
        branchCurrents[c.id] = c.value > 0 ? dV / c.value : 0;
        power[c.id] = c.value > 0 ? (dV * dV) / c.value : 0;
        break;
      case 'L':
        branchCurrents[c.id] = dV / 0.001;
        power[c.id] = 0;
        break;
      case 'V':
        // Dòng qua nguồn áp lấy từ biến phụ
        const vsIdx = vSources.indexOf(c);
        branchCurrents[c.id] = solution ? (solution[N + vsIdx] ?? 0) : 0;
        power[c.id] = -c.value * (solution ? (solution[N + vsIdx] ?? 0) : 0); // nguồn cung cấp
        break;
      case 'I':
        branchCurrents[c.id] = c.value;
        power[c.id] = -dV * c.value;
        break;
      case 'Switch':
        branchCurrents[c.id] = c.closed ? dV / 0.001 : 0;
        power[c.id] = 0;
        break;
      default:
        branchCurrents[c.id] = 0;
        power[c.id] = 0;
    }
  }

  return { nodeVoltages, branchCurrents, power };
}

// ─── Transient Solver (RC/RL/RLC) ─────────────────────────────────────────────

export interface TransientState {
  t: number;
  /** Điện áp trên tụ (V) */
  V_C: number;
  /** Dòng điện qua cuộn cảm (A) */
  I_L: number;
}

/**
 * Giải mạch RC/RL/RLC theo thời gian bằng RK4
 * Mạch series: V_in → R → L → C → GND
 *
 * Phương trình trạng thái:
 *   dV_C/dt = I_L / C
 *   dI_L/dt = (V_in - I_L*R - V_C) / L
 *
 * Nếu L=0 (RC thuần): V_C(t) = V_in·(1 - e^(-t/RC))
 * Nguồn: SGK VL11 tr.144 (Mạch RC) & tr.150 (Mạch RLC)
 */
export function solveTransient(
  params: {
    V_in: number; // V — nguồn điện
    R: number;    // Ω
    L: number;    // H (0 nếu chỉ RC)
    C: number;    // F (0 nếu chỉ RL)
    dt: number;   // s — bước thời gian
    switchClosed: boolean;
  },
  state: TransientState
): TransientState {
  if (!params.switchClosed) return state;

  const { V_in, R, L, C, dt } = params;

  // Trường hợp RC thuần (L=0): dùng công thức giải tích
  if (L < 1e-9) {
    if (C < 1e-12) return state;
    // I_L thực ra là I qua R
    const tau = R * C; // Hằng số thời gian τ = RC
    // Euler step cho V_C
    const I = (V_in - state.V_C) / R;
    const dVc = I / C;
    return {
      t: state.t + dt,
      V_C: state.V_C + dVc * dt,
      I_L: I,
    };
  }

  // Trường hợp RLC: RK4
  const derivs = (vc: number, il: number) => {
    const dVc_dt = C > 1e-12 ? il / C : 0;
    const dIl_dt = (V_in - il * R - vc) / L;
    return { dVc_dt, dIl_dt };
  };

  const { V_C: vc, I_L: il, t } = state;

  const k1 = derivs(vc, il);
  const k2 = derivs(vc + k1.dVc_dt * dt / 2, il + k1.dIl_dt * dt / 2);
  const k3 = derivs(vc + k2.dVc_dt * dt / 2, il + k2.dIl_dt * dt / 2);
  const k4 = derivs(vc + k3.dVc_dt * dt, il + k3.dIl_dt * dt);

  return {
    t: t + dt,
    V_C: vc + (dt / 6) * (k1.dVc_dt + 2 * k2.dVc_dt + 2 * k3.dVc_dt + k4.dVc_dt),
    I_L: il + (dt / 6) * (k1.dIl_dt + 2 * k2.dIl_dt + 2 * k3.dIl_dt + k4.dIl_dt),
  };
}

// ─── Circuit Presets ──────────────────────────────────────────────────────────

export type PresetId = 'RC' | 'RL' | 'RLC' | 'Wheatstone' | 'Parallel_R';

export interface CircuitPreset {
  id: PresetId;
  label: string;
  description: string;
  formula: string;
  components: CircuitComponent[];
  /** Tham số mặc định cho transient solver */
  defaultParams?: { R: number; L: number; C: number; V_in: number };
}

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'RC',
    label: 'Mạch RC',
    description: 'Nạp/phóng điện qua tụ. τ = R·C',
    formula: 'V_C(t) = V₀·(1 − e^{−t/RC})',
    defaultParams: { R: 1000, L: 0, C: 100e-6, V_in: 5 },
    components: [
      { id: 'V1', type: 'V',    nodeA: 'n1', nodeB: 'gnd', value: 5,      label: '5V' },
      { id: 'S1', type: 'Switch', nodeA: 'n1', nodeB: 'n2', value: 0,     closed: false, label: 'K' },
      { id: 'R1', type: 'R',    nodeA: 'n2', nodeB: 'n3',  value: 1000,   label: '1kΩ' },
      { id: 'C1', type: 'C',    nodeA: 'n3', nodeB: 'gnd', value: 100e-6, label: '100µF' },
    ],
  },
  {
    id: 'RL',
    label: 'Mạch RL',
    description: 'Cuộn cảm chống biến thiên dòng. τ = L/R',
    formula: 'I(t) = (V₀/R)·(1 − e^{−Rt/L})',
    defaultParams: { R: 100, L: 0.1, C: 0, V_in: 5 },
    components: [
      { id: 'V1', type: 'V',    nodeA: 'n1', nodeB: 'gnd', value: 5,    label: '5V' },
      { id: 'S1', type: 'Switch', nodeA: 'n1', nodeB: 'n2', value: 0,   closed: false, label: 'K' },
      { id: 'R1', type: 'R',    nodeA: 'n2', nodeB: 'n3',  value: 100,  label: '100Ω' },
      { id: 'L1', type: 'L',    nodeA: 'n3', nodeB: 'gnd', value: 0.1,  label: '0.1H' },
    ],
  },
  {
    id: 'RLC',
    label: 'Mạch RLC Cộng Hưởng',
    description: 'Dao động điện. ω₀ = 1/√(LC)',
    formula: 'ω₀ = 1/√(LC), Q = (1/R)√(L/C)',
    defaultParams: { R: 10, L: 0.1, C: 100e-6, V_in: 5 },
    components: [
      { id: 'V1', type: 'V',    nodeA: 'n1', nodeB: 'gnd', value: 5,      label: '5V' },
      { id: 'S1', type: 'Switch', nodeA: 'n1', nodeB: 'n2', value: 0,     closed: false, label: 'K' },
      { id: 'R1', type: 'R',    nodeA: 'n2', nodeB: 'n3',  value: 10,     label: '10Ω' },
      { id: 'L1', type: 'L',    nodeA: 'n3', nodeB: 'n4',  value: 0.1,    label: '0.1H' },
      { id: 'C1', type: 'C',    nodeA: 'n4', nodeB: 'gnd', value: 100e-6, label: '100µF' },
    ],
  },
  {
    id: 'Wheatstone',
    label: 'Cầu Wheatstone',
    description: 'Đo điện trở chính xác. Cân bằng khi R1/R2 = R3/R4',
    formula: 'R₁/R₂ = R₃/R₄ (cân bằng khi I_G = 0)',
    components: [
      { id: 'V1', type: 'V', nodeA: 'A', nodeB: 'gnd', value: 10,  label: '10V' },
      { id: 'R1', type: 'R', nodeA: 'A', nodeB: 'B',   value: 100, label: 'R₁=100Ω' },
      { id: 'R2', type: 'R', nodeA: 'A', nodeB: 'C',   value: 200, label: 'R₂=200Ω' },
      { id: 'R3', type: 'R', nodeA: 'B', nodeB: 'gnd', value: 200, label: 'R₃=200Ω' },
      { id: 'R4', type: 'R', nodeA: 'C', nodeB: 'gnd', value: 400, label: 'R₄=400Ω' },
      { id: 'G1', type: 'R', nodeA: 'B', nodeB: 'C',   value: 1000, label: 'Galvano 1kΩ' },
    ],
  },
  {
    id: 'Parallel_R',
    label: 'Điện Trở Song Song',
    description: 'Điện trở tương đương song song. 1/R = 1/R₁ + 1/R₂',
    formula: '1/Rtd = 1/R₁ + 1/R₂ + ...',
    components: [
      { id: 'V1', type: 'V', nodeA: 'A', nodeB: 'gnd', value: 12,  label: '12V' },
      { id: 'R1', type: 'R', nodeA: 'A', nodeB: 'gnd', value: 100, label: 'R₁=100Ω' },
      { id: 'R2', type: 'R', nodeA: 'A', nodeB: 'gnd', value: 200, label: 'R₂=200Ω' },
      { id: 'R3', type: 'R', nodeA: 'A', nodeB: 'gnd', value: 300, label: 'R₃=300Ω' },
    ],
  },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Tính τ (hằng số thời gian) cho mạch RC/RL */
export function calcTimeConstant(R: number, L: number, C: number): number {
  if (C > 0 && L < 1e-9) return R * C;           // τ = RC
  if (L > 0 && C < 1e-12) return L / R;           // τ = L/R
  return Math.sqrt(L * C);                         // T = 2π/ω₀ (RLC, trả về 1/ω₀)
}

/** Tính tần số cộng hưởng ω₀ cho mạch LC/RLC */
export function calcResonanceFreq(L: number, C: number): number {
  if (L < 1e-9 || C < 1e-12) return 0;
  return 1 / Math.sqrt(L * C); // rad/s — SGK VL12 tr.60
}

/** Tính hệ số phẩm chất Q cho mạch RLC */
export function calcQFactor(R: number, L: number, C: number): number {
  if (R < 1e-9 || L < 1e-9 || C < 1e-12) return 0;
  return (1 / R) * Math.sqrt(L / C); // SGK VL12 tr.61
}
