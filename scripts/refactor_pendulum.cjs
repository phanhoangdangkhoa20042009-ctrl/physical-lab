const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../src/modules/lab-mechanics/PendulumLab.tsx');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Imports
content = content.replace(
  `import { Play, Pause, RotateCcw, Activity, Move, TrendingUp, Timer, Ruler as RulerIcon, ArrowDown, GitCommitVertical, Link2 } from 'lucide-react';\nimport { usePendulumPhysics, PendulumMode, DampingType } from '@/src/core/hooks/usePendulumPhysics';`,
  `import { usePendulumPhysics, PendulumMode, DampingType } from '@/src/core/hooks/usePendulumPhysics';\nimport { usePendulumStore } from '@/src/core/store/pendulumStore';\nimport { PendulumControls } from './ui/PendulumControls';`
);

// 2. State replacements
const stateBlockRegex = /\/\/ --- STATE MANAGEMENT ---\s+const \[labType, setLabType\] = useState<LabType>\('Simple'\);[\s\S]*?const \[drivingFreq, setDrivingFreq\] = useState\(0\);/m;

const newStateBlock = `// --- STATE MANAGEMENT ---
    const store = usePendulumStore();
    const { labType, scenario, initialTheta1, initialTheta2 } = store;

    useEffect(() => {
        return () => {
            usePendulumStore.getState().reset();
        };
    }, []);`;

content = content.replace(stateBlockRegex, newStateBlock);

// 3. resetPhysics replacements
content = content.replace(/setIsPlaying\(false\);/g, `usePendulumStore.getState().setIsPlaying(false);`);
content = content.replace(/setDamping\(0\); setLength2\(1\.0\);/g, `usePendulumStore.getState().setDamping(0); usePendulumStore.getState().setLength2(1.0);`);
content = content.replace(/setDamping\(0\.2\);/g, `usePendulumStore.getState().setDamping(0.2);`);
content = content.replace(/setLength2\(0\.8\); setMass2\(0\.8\);/g, `usePendulumStore.getState().setLength2(0.8); usePendulumStore.getState().setMass2(0.8);`);

// 4. useEffect render loop
const renderLoopStartRegex = /const render = \(now: number\) => {\s+const dtReal = \(now - lastTimePerf\) \/ 1000;/m;
const renderLoopStartReplacement = `const render = (now: number) => {
            const sStore = usePendulumStore.getState();
            const { isPlaying, simSpeed, labType, pivotDriving, pivotAmp, pivotFreq, g, mass1, mass2, length1, length2, k, couplingK, damping, dampingType, drivingAmp, drivingFreq, showTrace, showStrobe, showVectors, showDragVector, showEnergyPie, showPhaseSpace, showGraph, stopwatchRunning, rulerVisible } = sStore;
            
            const dtReal = (now - lastTimePerf) / 1000;`;
content = content.replace(renderLoopStartRegex, renderLoopStartReplacement);

// 5. toolsRef replacements in render loop
content = content.replace(/toolsRef\.current\.stopwatch\.running/g, 'stopwatchRunning');
content = content.replace(/if \(toolsRef\.current\.ruler\.visible\)/g, 'if (rulerVisible)');

// 6. useEffect dependencies
content = content.replace(/}, \[labType, isPlaying, simSpeed, g, mass1, mass2, length1, length2, k, couplingK, damping, showTrace\]\);/g, '}, []);');

// 7. handle interactions
content = content.replace(/const r = toolsRef\.current\.ruler;/g, 'const r = { visible: usePendulumStore.getState().rulerVisible, x: toolsRef.current.ruler.x, y: toolsRef.current.ruler.y };');

// 8. Return JSX
const jsxRegex = /\{\/\* LEFT SIDEBAR - CONTROLS \*\/\}[\s\S]*?\{\/\* CANVAS \*\/\}/m;
const newJsx = `<PendulumControls onReset={resetPhysics} stopwatchTime={toolsRef.current.stopwatch.time} />

            {/* CANVAS */}`;
content = content.replace(jsxRegex, newJsx);

// Update simSpeed inside CANVAS
content = content.replace(/value=\{simSpeed\}/g, `value={store.simSpeed}`);
content = content.replace(/setSimSpeed\(Number\(e\.target\.value\)\)/g, `store.setSimSpeed(Number(e.target.value))`);

// Remove unused constants if needed, but not strictly necessary

fs.writeFileSync(targetFile, content, 'utf8');
console.log('PendulumLab.tsx refactored successfully!');
