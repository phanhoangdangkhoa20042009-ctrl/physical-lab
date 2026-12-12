import { PlacedComponent, CanvasWire, getResistance, isSource } from './types';

// Graph-based physics solver using Modified Nodal Analysis (MNA) for DC circuits
export interface WireConnection {
  id: string;
  fromComp: string;
  fromPin: number; // 0 or 1 usually
  toComp: string;
  toPin: number;
  blown?: boolean;
}

export function solveCircuit(
  components: PlacedComponent[], 
  wires: WireConnection[], 
  dt: number = 0.1, 
  prevSim: PlacedComponent[] | null = null
): { components: PlacedComponent[], wires: CanvasWire[] } {
  if (components.length === 0) return { components: [], wires: [] };

  // 1. Assign a distinct Node ID to every component pin
  // Wires will be treated as physical resistors between these nodes.
  let nodeCount = 0;
  const nodeMap: Record<string, number> = {};
  const getNode = (compId: string, pin: number) => {
    const key = `${compId}:${pin}`;
    if (nodeMap[key] === undefined) {
      nodeMap[key] = nodeCount++;
    }
    return nodeMap[key];
  };

  // Build a list of nodes for each component
  const compNodes = components.map(c => {
    return {
      comp: c,
      n1: getNode(c.id, 0),
      n2: getNode(c.id, 1)
    };
  });

  // We have nodeCount nodes. Node 0 is Ground (0V).
  // MNA matrix: G * V = I
  // G is size (N-1 + M) x (N-1 + M) where N = nodeCount, M = number of voltage sources.
  // Wait, if a node is completely isolated, it might not connect to node 0.
  // For safety, add a tiny conductance from every node to ground.
  const G_SIZE = nodeCount;
  
  // Find voltage sources
  const vSources = compNodes.filter(c => isSource(c.comp.type));
  const numVSources = vSources.length;
  
  const size = G_SIZE + numVSources;
  
  // If there are no nodes, return empty (or 0s)
  if (size === 0) {
    return {
      components: components.map(c => ({ ...c, current: 0, voltage: 0, power: 0 })),
      wires: wires.map(w => ({ ...w, current: 0, voltage: 0, power: 0 }))
    };
  }

  // Define iteration variables for Newton-Raphson nonlinear solver
  const hasNonLinear = compNodes.some(c => c.comp.type === 'diode');
  const maxIters = hasNonLinear ? 15 : 1;
  let V = new Array(G_SIZE).fill(0);
  let I_src = new Array(numVSources).fill(0);
  let x: number[] | null = null;

  for (let iter = 0; iter < maxIters; iter++) {
    // Initialize matrix A and vector B
    const A: number[][] = Array(size).fill(0).map(() => Array(size).fill(0));
    const B: number[] = Array(size).fill(0);

    // Minimum conductance for unconnected nodes to prevent singularity
    const G_MIN = 1e-9;
    for (let i = 0; i < G_SIZE; i++) {
      A[i][i] += G_MIN;
    }

    // Inject Wire Resistances (Phase 1: Real-world Wire Resistivity)
    wires.forEach(w => {
      if (w.blown) return; // Mạch hở, điện trở vô cực (không thêm Conductance)

      const fromComp = components.find(c => c.id === w.fromComp);
      const toComp = components.find(c => c.id === w.toComp);
      if (!fromComp || !toComp) return;

      const dx = fromComp.x - toComp.x;
      const dy = fromComp.y - toComp.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      // Minimum length 100px, base resistance 0.005 ohm per 100px
      const R_wire = Math.max(0.001, (dist / 100) * 0.005);
      const G = 1 / R_wire;

      const n1 = getNode(w.fromComp, w.fromPin);
      const n2 = getNode(w.toComp, w.toPin);
      
      if (n1 !== undefined && n2 !== undefined) {
        A[n1][n1] += G;
        A[n2][n2] += G;
        A[n1][n2] -= G;
        A[n2][n1] -= G;
      }
    });

    // Populate MNA matrix for Components
    compNodes.forEach(c => {
      const n1 = c.n1;
      const n2 = c.n2;

      if (!isSource(c.comp.type)) {
        let g: number;
        let i_eq = 0; // Equivalent current source for transient (Backward Euler)
        
        if (c.comp.type === 'diode') {
          // Newton-Raphson Companion Model for Diode
          const v1 = V[n1];
          const v2 = V[n2];
          const Vd = v1 - v2; // Anode = n1, Cathode = n2
          
          const Vt = 0.026; // Thermal voltage at room temp
          const Is = 1e-12; // Saturation current
          
          // Cap Vd to prevent Math.exp(Infinity) blowing up the matrix
          const Vd_capped = Math.max(-100, Math.min(Vd, 0.8));
          
          // Exponential diode equation: I = Is * (e^(Vd/Vt) - 1)
          // Conductance: g = dI/dV = (Is/Vt) * e^(Vd/Vt)
          g = (Is / Vt) * Math.exp(Vd_capped / Vt) + 1e-6; // Add 1uS base conductance to avoid singular matrix when OFF
          const I_diode = Is * (Math.exp(Vd_capped / Vt) - 1);
          
          // Equivalent current source for linearization
          i_eq = I_diode - g * Vd_capped;
          
        } else if (c.comp.type === 'capacitor') {
          // C in uF (microfarads)
          const C = Number(c.comp.params.capacitance ?? 100) * 1e-6;
          g = C / dt;
          const prevC = prevSim?.find(p => p.id === c.comp.id);
          const prevV = prevC?.voltage ?? 0;
          i_eq = g * prevV; // I_eq flows from n1 to n2
        } else if (c.comp.type === 'inductor') {
          // L in mH (millihenrys)
          const L = Number(c.comp.params.inductance ?? 10) * 1e-3;
          g = dt / L;
          const prevC = prevSim?.find(p => p.id === c.comp.id);
          const prevI = prevC?.current ?? 0;
          i_eq = -prevI; // I_eq flows from n1 to n2
        } else {
          // Normal resistor or other load
          let R = getResistance(c.comp);
          if (isNaN(R) || R == null) R = 1e9;
          if (R < 1e-4) R = 1e-4;
          if (R > 1e9) R = 1e9;
          g = 1 / R;
        }

        // Add conductance to matrix
        A[n1][n1] += g;
        A[n2][n2] += g;
        A[n1][n2] -= g;
        A[n2][n1] -= g;

        // Add equivalent current source to B vector
        // i_eq flows from n1 to n2, meaning it leaves n1 and enters n2
        B[n1] -= i_eq;
        B[n2] += i_eq;
      }
    });

    // Add Voltage Sources
    vSources.forEach((c, index) => {
      const n1 = c.n1; // Negative terminal
      const n2 = c.n2; // Positive terminal
      
      let v = Number(c.comp.params.voltage ?? 0);
      if (c.comp.type === 'solar_cell') {
        const intensity = Number(c.comp.params.intensity ?? 100);
        const maxV = Number(c.comp.params.maxVoltage ?? 5);
        v = (intensity / 100) * maxV;
      } else if (c.comp.type === 'generator') {
        const rpm = Number(c.comp.params.rpm ?? 1000);
        const maxV = Number(c.comp.params.maxVoltage ?? 12);
        v = (rpm / 1000) * maxV;
      }

      const mRow = G_SIZE + index;

      // Equation for the voltage source with internal resistance (R_int = 0.01 ohm)
      // V(n2) - V(n1) + I_m * R_int = V_source
      const rInt = 0.01;
      A[mRow][n2] += 1;
      A[mRow][n1] -= 1;
      A[mRow][mRow] += rInt;
      
      // Currents leaving the nodes
      A[n2][mRow] += 1;
      A[n1][mRow] -= 1;

      B[mRow] = v;
    });

    // Solve A * x = B using Gaussian Elimination
    // Node 0 is Ground, so we force V0 = 0
    for (let i = 0; i < size; i++) {
      A[0][i] = 0;
    }
    A[0][0] = 1;
    B[0] = 0;

    x = gaussianElimination(A, B);
    if (!x) {
      break; // Matrix is singular. Abort iteration.
    }

    // Update V and I_src for next iteration or final extraction
    for (let i = 0; i < G_SIZE; i++) V[i] = x[i];
    for (let i = 0; i < numVSources; i++) I_src[i] = x[G_SIZE + i];
  }

  if (!x) {
    // Matrix is singular (e.g. ideal short circuit). Return 0s for safety or handle it.
    // Let's fallback to 0.
    return {
      components: components.map(c => ({ ...c, current: 0, voltage: 0, power: 0 })),
      wires: wires.map(w => ({ ...w, current: 0, voltage: 0, power: 0 }))
    };
  }

  // Calculate currents and power for each component
  const outComponents = compNodes.map((c, index) => {
    const v1 = V[c.n1];
    const v2 = V[c.n2];
    // Voltage drop from n1 to n2
    const voltageDrop = v1 - v2;

    if (isSource(c.comp.type)) {
      const srcIndex = vSources.findIndex(vs => vs.comp.id === c.comp.id);
      // Current flowing through the voltage source (from n2 to n1 inside the source)
      // I_src is the current injected from n2 to n1 by the MNA augmented variable
      const current = I_src[srcIndex];
      
      let v = Number(c.comp.params.voltage ?? 0);
      if (c.comp.type === 'solar_cell') {
        v = (Number(c.comp.params.intensity ?? 100) / 100) * Number(c.comp.params.maxVoltage ?? 5);
      } else if (c.comp.type === 'generator') {
        v = (Number(c.comp.params.rpm ?? 1000) / 1000) * Number(c.comp.params.maxVoltage ?? 12);
      }

      return {
        ...c.comp,
        voltage: v,
        current: current,
        power: Math.abs(v * current)
      };
    } else {
      let g: number;
      let i_eq = 0;
      
      if (c.comp.type === 'capacitor') {
        const C = Number(c.comp.params.capacitance ?? 100) * 1e-6;
        g = C / dt;
        const prevC = prevSim?.find(p => p.id === c.comp.id);
        const prevV = prevC?.voltage ?? 0;
        i_eq = g * prevV;
      } else if (c.comp.type === 'inductor') {
        const L = Number(c.comp.params.inductance ?? 10) * 1e-3;
        g = dt / L;
        const prevC = prevSim?.find(p => p.id === c.comp.id);
        const prevI = prevC?.current ?? 0;
        i_eq = -prevI;
      } else if (c.comp.type === 'diode') {
        // Evaluate non-linear current
        const Vd = Math.max(-100, Math.min(voltageDrop, 0.8));
        const Vt = 0.026;
        const Is = 1e-12;
        g = (Is / Vt) * Math.exp(Vd / Vt) + 1e-6;
        const I_diode = Is * (Math.exp(Vd / Vt) - 1);
        i_eq = I_diode - g * Vd;
      } else {
        let R = getResistance(c.comp);
        if (isNaN(R) || R == null) R = 1e9;
        if (R < 1e-4) R = 1e-4;
        if (R > 1e9) R = 1e9;
        g = 1 / R;
      }
      
      // I = V_drop * G - I_eq
      // In the loop, B[n1] -= i_eq, B[n2] += i_eq
      // That means i_eq flows from n1 to n2.
      // So current flowing from n1 to n2 is: I = voltageDrop * g - i_eq
      // Wait, let's look at BE equations again:
      // Capacitor: I = C dv/dt = C (v - prevV) / dt = (C/dt)*v - (C/dt)*prevV. Here g = C/dt, i_eq = (C/dt)*prevV
      // I = v*g - i_eq. This matches perfectly.
      // Inductor: V = L di/dt = L (i - prevI) / dt. So i = (dt/L)*V + prevI. Here g = dt/L, i_eq = -prevI.
      // I = v*g - (-prevI) = v*g + prevI. Matches.
      // Diode: i_eq = I_diode - g*Vd. I = v*g + I_diode - g*Vd = I_diode.
      // So I = v*g + i_eq? Wait!
      // If i_eq = I_diode - g*Vd, then I = v*g + i_eq.
      // Let's verify for Cap: if I = v*g + i_eq, then i_eq for cap should be -(C/dt)*prevV.
      // Let's change the formula to ALWAYS be: I = voltageDrop * g + i_eq.
      // And we adjust the definitions in the loop:
      // For cap: i_eq = -(g * prevV)
      // For ind: i_eq = prevI
      // For diode: i_eq = I_diode - g*Vd
      // In the matrix loop:
      // B[n1] -= i_eq means it subtracts current leaving n1. Which is correct since i_eq is an independent current source from n1 to n2.
      // This is perfectly consistent!
      
      let final_i_eq = 0;
      if (c.comp.type === 'capacitor') {
        const C = Number(c.comp.params.capacitance ?? 100) * 1e-6;
        final_i_eq = -((C / dt) * (prevSim?.find(p => p.id === c.comp.id)?.voltage ?? 0));
      } else if (c.comp.type === 'inductor') {
        final_i_eq = prevSim?.find(p => p.id === c.comp.id)?.current ?? 0;
      } else if (c.comp.type === 'diode') {
        const Vd = Math.max(-100, Math.min(voltageDrop, 0.8));
        const Vt = 0.026;
        const Is = 1e-12;
        const g_d = (Is / Vt) * Math.exp(Vd / Vt) + 1e-6;
        const I_diode = Is * (Math.exp(Vd / Vt) - 1);
        final_i_eq = I_diode - g_d * Vd;
      }
      
      const current = voltageDrop * g + final_i_eq;
      
      return {
        ...c.comp,
        voltage: voltageDrop,
        current: current,
        power: Math.abs(voltageDrop * current)
      };
    }
  });

  const outWires = wires.map(w => {
    if (w.blown) {
      return { ...w, current: 0, voltage: 0, power: 0 };
    }

    const fromComp = components.find(c => c.id === w.fromComp);
    const toComp = components.find(c => c.id === w.toComp);
    if (!fromComp || !toComp) return { ...w, current: 0, voltage: 0, power: 0 };

    const n1 = getNode(w.fromComp, w.fromPin);
    const n2 = getNode(w.toComp, w.toPin);
    
    let R_wire = 0.001;
    if (fromComp && toComp) {
      const dx = fromComp.x - toComp.x;
      const dy = fromComp.y - toComp.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      R_wire = Math.max(0.001, (dist / 100) * 0.005);
    }

    const v1 = V[n1];
    const v2 = V[n2];
    const voltageDrop = v1 - v2;
    const current = voltageDrop / R_wire;

    return {
      ...w,
      voltage: voltageDrop,
      current: current,
      power: Math.abs(voltageDrop * current)
    };
  });

  return { components: outComponents, wires: outWires };
}

// Simple Gaussian Elimination
function gaussianElimination(A: number[][], B: number[]): number[] | null {
  const n = A.length;
  for (let i = 0; i < n; i++) {
    // Search for maximum in this column
    let maxEl = Math.abs(A[i][i]);
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > maxEl) {
        maxEl = Math.abs(A[k][i]);
        maxRow = k;
      }
    }

    if (maxEl < 1e-12) {
      // Singular matrix
      return null;
    }

    // Swap maximum row with current row
    const tmpA = A[maxRow];
    A[maxRow] = A[i];
    A[i] = tmpA;
    const tmpB = B[maxRow];
    B[maxRow] = B[i];
    B[i] = tmpB;

    // Make all rows below this one 0 in current column
    for (let k = i + 1; k < n; k++) {
      const c = -A[k][i] / A[i][i];
      for (let j = i; j < n; j++) {
        if (i === j) {
          A[k][j] = 0;
        } else {
          A[k][j] += c * A[i][j];
        }
      }
      B[k] += c * B[i];
    }
  }

  // Solve equation Ax=B for an upper triangular matrix A
  const x: number[] = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    x[i] = B[i] / A[i][i];
    for (let k = i - 1; k >= 0; k--) {
      B[k] -= A[k][i] * x[i];
    }
  }
  return x;
}
