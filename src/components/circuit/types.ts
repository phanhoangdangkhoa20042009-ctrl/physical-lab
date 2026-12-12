// ─── Device catalogue ───────────────────────────────────────────────────────
export type DeviceType =
  | 'battery' | 'battery_pack' | 'dc_source' | 'ac_source' | 'solar_cell' | 'generator'
  | 'bulb' | 'led' | 'resistor' | 'rheostat' | 'switch' | 'push_button' | 'heater'
  | 'fuse' | 'capacitor' | 'inductor' | 'diode' | 'motor'
  | 'buzzer' | 'ammeter' | 'voltmeter' | 'photoresistor' | 'thermistor';

export interface DeviceMeta {
  type: DeviceType;
  label: string;
  group: string;
  icon: string;
  hint: string;
  defaultParams: Record<string, number | boolean | string>;
  pins: { x: number; y: number }[];
}

export const DEVICE_CATALOG: DeviceMeta[] = [
  // Nguồn điện
  { type: 'battery',      label: 'Pin',        group: 'power',   icon: '🔋', hint: 'Nguồn DC 1.5V',   defaultParams: { voltage: 1.5, maxCurrent: 2 }, pins: [{x:-42,y:0}, {x:42,y:0}] },
  { type: 'battery_pack', label: 'Bộ pin',     group: 'power',   icon: '🪫', hint: 'Nguồn DC 9V',    defaultParams: { voltage: 9,   maxCurrent: 1 }, pins: [{x:-42,y:0}, {x:42,y:0}] },
  { type: 'dc_source',    label: 'Nguồn DC',   group: 'power',   icon: '⚡', hint: 'Nguồn DC điều chỉnh', defaultParams: { voltage: 12, maxCurrent: 5 }, pins: [{x:-42,y:0}, {x:42,y:0}] },
  { type: 'ac_source',    label: 'Nguồn AC',   group: 'power',   icon: '〜', hint: 'Nguồn AC 220V',  defaultParams: { voltage: 220, frequency: 50 }, pins: [{x:-32,y:0}, {x:32,y:0}] },
  { type: 'solar_cell',   label: 'Pin mặt trời', group: 'power', icon: '🌞', hint: 'Pin quang điện', defaultParams: { voltage: 5, intensity: 100 }, pins: [{x:-32,y:0}, {x:32,y:0}] },
  { type: 'generator',    label: 'Máy phát điện',group: 'power', icon: '🌀', hint: 'Máy phát điện xoay chiều', defaultParams: { voltage: 12, rpm: 1000 }, pins: [{x:-32,y:0}, {x:32,y:0}] },
  // Linh kiện
  { type: 'bulb',         label: 'Bóng đèn',   group: 'basic',   icon: '💡', hint: 'Bóng sợi đốt',   defaultParams: { nominalV: 9,  nominalW: 10,  resistance: 8.1 }, pins: [{x:-6,y:33}, {x:6,y:33}] },
  { type: 'led',          label: 'LED',        group: 'basic',   icon: '🔴', hint: 'LED bán dẫn',    defaultParams: { color: 'red', forwardV: 2.0, maxI: 0.02 }, pins: [{x:-28,y:-3}, {x:28,y:-3}] },
  { type: 'resistor',     label: 'Điện trở',   group: 'basic',   icon: '▭',  hint: 'Điện trở cố định', defaultParams: { resistance: 100, tolerance: 5, maxW: 0.25 }, pins: [{x:-44,y:0}, {x:44,y:0}] },
  { type: 'rheostat',     label: 'Biến trở',   group: 'basic',   icon: '⊿',  hint: 'Điện trở biến thiên', defaultParams: { resistance: 50, maxResistance: 500 }, pins: [{x:-44,y:0}, {x:44,y:0}] },
  { type: 'photoresistor',label: 'Quang trở',  group: 'basic',   icon: '☀️', hint: 'Điện trở quang (LDR)', defaultParams: { lightLevel: 50, darkRes: 10000, lightRes: 100 }, pins: [{x:-36,y:0}, {x:36,y:0}] },
  { type: 'thermistor',   label: 'Nhiệt trở',  group: 'basic',   icon: '🌡️', hint: 'Điện trở nhiệt (NTC)', defaultParams: { temperature: 25, nominalRes: 10000 }, pins: [{x:-36,y:0}, {x:36,y:0}] },
  { type: 'switch',       label: 'Công tắc',   group: 'basic',   icon: '⏻',  hint: 'Công tắc đơn',   defaultParams: { closed: false }, pins: [{x:-30,y:0}, {x:30,y:0}] },
  { type: 'push_button',  label: 'Nút nhấn',   group: 'basic',   icon: '🕹️', hint: 'Nút nhấn nhả',   defaultParams: { closed: false }, pins: [{x:-30,y:0}, {x:30,y:0}] },
  { type: 'fuse',         label: 'Cầu chì',    group: 'basic',   icon: '⊃⊂', hint: 'Cầu chì bảo vệ', defaultParams: { rating: 1.0, blown: false }, pins: [{x:-38,y:0}, {x:38,y:0}] },
  { type: 'heater',       label: 'Dây mayso',  group: 'basic',   icon: '♨️', hint: 'Điện trở nhiệt', defaultParams: { resistance: 20 }, pins: [{x:-36,y:0}, {x:36,y:0}] },
  { type: 'capacitor',    label: 'Tụ điện',    group: 'advanced', icon: '⊣⊢', hint: 'Tụ điện',       defaultParams: { capacitance: 100, voltage: 0, maxV: 50 }, pins: [{x:-32,y:0}, {x:32,y:0}] },
  { type: 'inductor',     label: 'Cuộn cảm',   group: 'advanced', icon: '∿∿', hint: 'Cuộn cảm',      defaultParams: { inductance: 10 }, pins: [{x:-42,y:0}, {x:42,y:0}] },
  { type: 'diode',        label: 'Diode',      group: 'advanced', icon: '▷|', hint: 'Diode chỉnh lưu', defaultParams: { forwardV: 0.7 }, pins: [{x:-36,y:0}, {x:36,y:0}] },
  { type: 'motor',        label: 'Motor DC',   group: 'advanced', icon: '⚙',  hint: 'Động cơ DC nhỏ', defaultParams: { voltage: 6, speed: 0 }, pins: [{x:-28,y:0}, {x:28,y:0}] },
  { type: 'buzzer',       label: 'Chuông',     group: 'advanced', icon: '🔔', hint: 'Chuông điện',    defaultParams: { frequency: 440, volume: 80 }, pins: [{x:-22,y:0}, {x:22,y:0}] },
  { type: 'ammeter',      label: 'Ampe kế',    group: 'measure',  icon: '🅰',  hint: 'Đo cường độ dòng điện', defaultParams: { range: 10 }, pins: [{x:-34,y:0}, {x:34,y:0}] },
  { type: 'voltmeter',    label: 'Vôn kế',     group: 'measure',  icon: '🅥',  hint: 'Đo điện áp',    defaultParams: { range: 30 }, pins: [{x:-34,y:0}, {x:34,y:0}] },
];

export const GROUPS = [
  { id: 'power',    label: 'Nguồn điện' },
  { id: 'basic',    label: 'Linh kiện cơ bản' },
  { id: 'measure',  label: 'Thiết bị đo' },
  { id: 'advanced', label: 'Linh kiện nâng cao' },
];

// ─── Placed component on canvas ─────────────────────────────────────────────
export interface PlacedComponent {
  id: string;
  type: DeviceType;
  x: number;
  y: number;
  rotation: number;
  label: string;
  params: Record<string, number | boolean | string>;
  // computed by physics engine
  current?: number;
  voltage?: number;
  power?: number;
  blown?: boolean;
}

// ─── Wire ────────────────────────────────────────────────────────────────────
export interface CanvasWire {
  id: string;
  fromComp: string;
  fromPin: number;
  toComp: string;
  toPin: number;
  current?: number;
  voltage?: number;
  power?: number;
  blown?: boolean;
}

// ─── Physics result ──────────────────────────────────────────────────────────
export interface PhysicsResult {
  totalVoltage: number;
  totalResistance: number;
  totalCurrent: number;
  totalPower: number;
  status: 'open' | 'closed' | 'short' | 'overload';
  componentResults: Record<string, { current: number; voltage: number; power: number }>;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
export function getResistance(comp: PlacedComponent): number {
  if (comp.params.broken || comp.params.blown) return Infinity;

  switch (comp.type) {
    case 'resistor':  return Number(comp.params.resistance);
    case 'rheostat':  return Number(comp.params.resistance);
    case 'photoresistor': {
      const lux = Number(comp.params.lightLevel ?? 50);
      const Rdark = Number(comp.params.darkRes ?? 10000);
      const Rlight = Number(comp.params.lightRes ?? 100);
      return Rdark - (Rdark - Rlight) * (lux / 100);
    }
    case 'thermistor': {
      const temp = Number(comp.params.temperature ?? 25);
      return Number(comp.params.nominalRes ?? 10000) * Math.exp(-0.05 * (temp - 25));
    }
    case 'heater':    return Number(comp.params.resistance ?? 20);
    case 'bulb':      return Number(comp.params.resistance);
    case 'led':       return 50;
    case 'fuse':      return 0.01;
    case 'switch':
    case 'push_button':
      return comp.params.closed ? 0.01 : Infinity;
    case 'ammeter':   return 0.01;
    case 'voltmeter': return 1e6;
    case 'diode':     return 10;
    case 'motor':     return Number(comp.params.voltage) / 0.5 || 12;
    case 'buzzer':    return 8;
    case 'capacitor': return 1e6; // simplified DC block
    case 'inductor':  return 0.1;
    default:          return 0;
  }
}

export function isSource(type: DeviceType): boolean {
  return ['battery','battery_pack','dc_source','ac_source','solar_cell','generator'].includes(type);
}
