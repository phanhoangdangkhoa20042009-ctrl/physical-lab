import { solveCircuit } from './physics';
import { PlacedComponent } from './types';
import { WireConnection } from './physics';

const comps: PlacedComponent[] = [
  { id: 'bat1', type: 'battery', x: 0, y: 0, rotation: 0, label: 'Bat', params: { voltage: 9 } },
  { id: 'vol1', type: 'voltmeter', x: 0, y: 0, rotation: 0, label: 'Vol', params: { range: 30 } },
  { id: 'res1', type: 'resistor', x: 0, y: 0, rotation: 0, label: 'Res', params: { resistance: 10 } }
];

const wires: WireConnection[] = [
  { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'res1', toPin: 0 },
  { id: 'w2', fromComp: 'res1', fromPin: 1, toComp: 'bat1', toPin: 1 },
  { id: 'w3', fromComp: 'vol1', fromPin: 0, toComp: 'res1', toPin: 0 },
  { id: 'w4', fromComp: 'vol1', fromPin: 1, toComp: 'res1', toPin: 1 }
];

const result = solveCircuit(comps, wires);
console.log(JSON.stringify(result, null, 2));
