import { solveCircuit, WireConnection } from './src/components/circuit/physics';
import { PlacedComponent } from './src/components/circuit/types';

// Mock uid generator
let id = 1;
const getCid = () => `c${id++}`;
const getWid = () => `w${id++}`;

const runTests = () => {
    let allPassed = true;
    const assertEq = (desc: string, actual: number, expected: number, tol = 0.01) => {
        const pass = Math.abs(actual - expected) < tol;
        console.log(`[${pass ? 'PASS' : 'FAIL'}] ${desc} | Expected: ${expected}, Actual: ${actual}`);
        if (!pass) allPassed = false;
    }

    console.log("=== TEST 1: SHORT CIRCUIT A BATTERY ===");
    // Pin 9V bị nối đoản mạch 2 cực
    const battery: PlacedComponent = { id: getCid(), type: 'battery', x: 0, y: 0, rotation: 0, label: 'B1', params: { voltage: 9, maxCurrent: 2 } };
    const wires: WireConnection[] = [{ id: getWid(), fromComp: battery.id, fromPin: 0, toComp: battery.id, toPin: 1 }];
    
    const res1 = solveCircuit([battery], wires);
    // Dòng điện xả lý thuyết: I = V / R_int = 9V / 0.01 ohm = 900A
    const i_short = res1.components[0]?.current ?? 0;
    assertEq("Current spikes to ~900A on short circuit", i_short, 900);

    console.log("\n=== TEST 2: GENERATOR RPM SCALING ===");
    // Máy phát thiết lập 500 RPM (50% max)
    const gen: PlacedComponent = { id: getCid(), type: 'generator', x: 0, y: 0, rotation: 0, label: 'G1', params: { maxVoltage: 12, rpm: 500 } };
    const res2 = solveCircuit([gen], []);
    const v_gen = res2.components[0]?.voltage ?? 0;
    assertEq("Voltage drops to 6V at 500 RPM", v_gen, 6);

    console.log("\n=== TEST 3: SOLAR CELL INTENSITY SCALING ===");
    // Pin mặt trời 20% sáng (1V) nối với bóng đèn 10 Ohm
    const solar: PlacedComponent = { id: getCid(), type: 'solar_cell', x: 0, y: 0, rotation: 0, label: 'S1', params: { maxVoltage: 5, intensity: 20 } };
    const bulb: PlacedComponent = { id: getCid(), type: 'bulb', x: 0, y: 0, rotation: 0, label: 'L1', params: { resistance: 10 } };
    const w1: WireConnection = { id: getWid(), fromComp: solar.id, fromPin: 0, toComp: bulb.id, toPin: 0 };
    const w2: WireConnection = { id: getWid(), fromComp: solar.id, fromPin: 1, toComp: bulb.id, toPin: 1 };
    
    const res3 = solveCircuit([solar, bulb], [w1, w2]);
    const v_solar = res3.components.find((c: any) => c.type === 'solar_cell')?.voltage ?? 0;
    const v_bulb = res3.components.find((c: any) => c.type === 'bulb')?.voltage ?? 0;
    const i_bulb = res3.components.find((c: any) => c.type === 'bulb')?.current ?? 0;
    
    // Hệ phương trình: V_solar = 1V.
    // R_int = 0.01. R_bulb = 10. => R_eq = 10.01
    // I = 1V / 10.01 = 0.0999A
    // V_bulb = I * 10 = 0.999V
    assertEq("Solar outputs ~1V dynamically", v_solar, 1);
    assertEq("Bulb current is ~0.1A", i_bulb, 0.0999);
    assertEq("Bulb voltage is ~0.999V", v_bulb, 0.999);

    console.log("\n=== SUMMARY ===");
    console.log(allPassed ? "✅ ALL TESTS PASSED STRICTLY!" : "❌ SOME TESTS FAILED.");
}

runTests();
