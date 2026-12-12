/**
 * Phase 3 Migration Script — Physical Lab FSD
 * Di dời các Lab Modules từ src/components/capacitor/lab/ vào src/modules/
 * Sau đó fix toàn bộ imports trong codebase.
 * 
 * KHÔNG ĐƯỢC CHẠY HAI LẦN (idempotent check included)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

// ============================
// STEP 1: DEFINE MIGRATION MAP
// ============================
// Format: { from: relative to src/components, to: relative to src/modules }
const MOVES = [
  // Lab Mechanics
  { from: 'capacitor/lab/mechanics', to: 'lab-mechanics' },
  { from: 'capacitor/lab/PendulumLab.tsx', to: 'lab-mechanics/PendulumLab.tsx' },
  { from: 'capacitor/lab/AirTrackLab.tsx', to: 'lab-mechanics/AirTrackLab.tsx' },
  { from: 'capacitor/lab/ArchimedesLab.tsx', to: 'lab-mechanics/ArchimedesLab.tsx' },

  // Lab Optics
  { from: 'capacitor/lab/optics', to: 'lab-optics' },

  // Lab Capacitor
  { from: 'capacitor/lab/CapacitorLab.tsx', to: 'lab-capacitor/CapacitorLab.tsx' },
  { from: 'capacitor/lab/CapacitorLabPro.tsx', to: 'lab-capacitor/CapacitorLabPro.tsx' },
  { from: 'capacitor/lab/OscilloscopeHUD.tsx', to: 'lab-capacitor/OscilloscopeHUD.tsx' },
  { from: 'capacitor/lab/RotaryKnob.tsx', to: 'lab-capacitor/RotaryKnob.tsx' },
  { from: 'capacitor/lab/visuals', to: 'lab-capacitor/visuals' },

  // Lab Electromagnetism
  { from: 'capacitor/lab/FaradayLab.tsx', to: 'lab-electromagnetism/FaradayLab.tsx' },
  { from: 'capacitor/lab/FaradayScene3D.tsx', to: 'lab-electromagnetism/FaradayScene3D.tsx' },
  { from: 'capacitor/lab/faraday.worker.ts', to: 'lab-electromagnetism/faraday.worker.ts' },
  { from: 'capacitor/lab/ElectrostaticsLab.tsx', to: 'lab-electromagnetism/ElectrostaticsLab.tsx' },
  { from: 'capacitor/lab/shaders', to: 'lab-electromagnetism/shaders' },

  // Lab Wave / Interference
  { from: 'capacitor/lab/interference', to: 'lab-wave/interference' },
  { from: 'capacitor/lab/InterferenceLab.tsx', to: 'lab-wave/InterferenceLab.tsx' },
  { from: 'capacitor/lab/ThinFilm.tsx', to: 'lab-wave/ThinFilm.tsx' },

  // Lab Thermodynamics
  { from: 'capacitor/lab/ThermodynamicsLab.tsx', to: 'lab-thermodynamics/ThermodynamicsLab.tsx' },

  // Lab Circuit
  { from: 'capacitor/lab/CircuitWorkbench.tsx', to: 'lab-circuit/CircuitWorkbench.tsx' },

  // Lab Solar (special)
  { from: 'capacitor/lab/solar', to: 'lab-solar' },
];

// ============================
// STEP 2: COPY FILES
// ============================
function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`  ⚠️  Source not found: ${src}`);
    return false;
  }
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const child of fs.readdirSync(src)) {
      copyRecursive(path.join(src, child), path.join(dest, child));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
  return true;
}

const COMPONENTS = path.join(SRC, 'components');
const MODULES = path.join(SRC, 'modules');

console.log('\n🚀 PHASE 3 MIGRATION START\n');

let moved = 0;
let skipped = 0;

for (const { from, to } of MOVES) {
  const srcPath = path.join(COMPONENTS, from);
  const destPath = path.join(MODULES, to);

  if (!fs.existsSync(srcPath)) {
    console.log(`  ⏭️  SKIP (not found): ${from}`);
    skipped++;
    continue;
  }

  if (fs.existsSync(destPath)) {
    console.log(`  ⏭️  SKIP (already exists in modules): ${to}`);
    skipped++;
    continue;
  }

  const ok = copyRecursive(srcPath, destPath);
  if (ok) {
    console.log(`  ✅ COPIED: ${from} → modules/${to}`);
    moved++;
  }
}

console.log(`\n📦 Copied: ${moved}, Skipped: ${skipped}\n`);

// ============================
// STEP 3: FIX IMPORTS GLOBALLY
// ============================
// Old path patterns → New path patterns (as @/src/modules/...)
const IMPORT_REMAP = [
  // Mechanics
  [/@\/src\/components\/capacitor\/lab\/mechanics\/MechanicsBuilder/g, '@/src/modules/lab-mechanics/MechanicsBuilder'],
  [/@\/src\/components\/capacitor\/lab\/mechanics\/MechanicsMeter/g, '@/src/modules/lab-mechanics/MechanicsMeter'],
  [/@\/src\/components\/capacitor\/lab\/mechanics\/ErrorBoundary/g, '@/src/modules/lab-mechanics/ErrorBoundary'],
  [/@\/src\/components\/capacitor\/lab\/mechanics\/experiments\/PendulumLab/g, '@/src/modules/lab-mechanics/experiments/PendulumLab'],
  [/@\/src\/components\/capacitor\/lab\/mechanics\/experiments\/PulleySystemLab/g, '@/src/modules/lab-mechanics/experiments/PulleySystemLab'],
  [/@\/src\/components\/capacitor\/lab\/mechanics\/experiments\/ChaosBacktester/g, '@/src/modules/lab-mechanics/experiments/ChaosBacktester'],
  [/@\/src\/components\/capacitor\/lab\/PendulumLab/g, '@/src/modules/lab-mechanics/PendulumLab'],
  [/@\/src\/components\/capacitor\/lab\/AirTrackLab/g, '@/src/modules/lab-mechanics/AirTrackLab'],
  [/@\/src\/components\/capacitor\/lab\/ArchimedesLab/g, '@/src/modules/lab-mechanics/ArchimedesLab'],

  // Optics
  [/@\/src\/components\/capacitor\/lab\/optics\/OpticsLab/g, '@/src/modules/lab-optics/OpticsLab'],
  [/@\/src\/components\/capacitor\/lab\/optics\//g, '@/src/modules/lab-optics/'],

  // Capacitor
  [/@\/src\/components\/capacitor\/lab\/CapacitorLabPro/g, '@/src/modules/lab-capacitor/CapacitorLabPro'],
  [/@\/src\/components\/capacitor\/lab\/CapacitorLab([^P])/g, '@/src/modules/lab-capacitor/CapacitorLab$1'],
  [/@\/src\/components\/capacitor\/lab\/OscilloscopeHUD/g, '@/src/modules/lab-capacitor/OscilloscopeHUD'],
  [/@\/src\/components\/capacitor\/lab\/RotaryKnob/g, '@/src/modules/lab-capacitor/RotaryKnob'],
  [/@\/src\/components\/capacitor\/lab\/visuals\//g, '@/src/modules/lab-capacitor/visuals/'],

  // Electromagnetism
  [/@\/src\/components\/capacitor\/lab\/FaradayLab/g, '@/src/modules/lab-electromagnetism/FaradayLab'],
  [/@\/src\/components\/capacitor\/lab\/FaradayScene3D/g, '@/src/modules/lab-electromagnetism/FaradayScene3D'],
  [/@\/src\/components\/capacitor\/lab\/faraday\.worker/g, '@/src/modules/lab-electromagnetism/faraday.worker'],
  [/@\/src\/components\/capacitor\/lab\/ElectrostaticsLab/g, '@/src/modules/lab-electromagnetism/ElectrostaticsLab'],
  [/@\/src\/components\/capacitor\/lab\/shaders\//g, '@/src/modules/lab-electromagnetism/shaders/'],

  // Wave/Interference
  [/@\/src\/components\/capacitor\/lab\/InterferenceLab/g, '@/src/modules/lab-wave/InterferenceLab'],
  [/@\/src\/components\/capacitor\/lab\/ThinFilm/g, '@/src/modules/lab-wave/ThinFilm'],
  [/@\/src\/components\/capacitor\/lab\/interference\//g, '@/src/modules/lab-wave/interference/'],

  // Thermodynamics
  [/@\/src\/components\/capacitor\/lab\/ThermodynamicsLab/g, '@/src/modules/lab-thermodynamics/ThermodynamicsLab'],

  // Circuit
  [/@\/src\/components\/capacitor\/lab\/CircuitWorkbench/g, '@/src/modules/lab-circuit/CircuitWorkbench'],

  // Solar
  [/@\/src\/components\/capacitor\/lab\/solar\//g, '@/src/modules/lab-solar/'],
];

function walkDir(dir, callback) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      walkDir(p, callback);
    } else {
      callback(p);
    }
  }
}

let fixedFiles = 0;
walkDir(SRC, (filePath) => {
  if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;

  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  for (const [pattern, replacement] of IMPORT_REMAP) {
    content = content.replace(pattern, replacement);
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    fixedFiles++;
    console.log(`  🔧 FIXED imports: ${path.relative(ROOT, filePath)}`);
  }
});

console.log(`\n✅ Import fix complete: ${fixedFiles} files updated`);
console.log('\n⚡ Run: npx tsc --noEmit\n');
