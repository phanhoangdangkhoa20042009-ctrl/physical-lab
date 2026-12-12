const fs = require('fs');
const path = require('path');
const dir = './src/app/pages';

if (fs.existsSync(dir)) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (file.endsWith('.tsx') || file.endsWith('.ts')) {
            const filePath = path.join(dir, file);
            let content = fs.readFileSync(filePath, 'utf8');
            
            // Fix components path
            content = content.replace(/import\((['"])\.\.\/\.\.\/components/g, 'import($1../../../components');
            content = content.replace(/from (['"])\.\.\/\.\.\/components/g, 'from $1../../../components');
            
            // Fix types path
            content = content.replace(/from (['"])\.\.\/types/g, 'from $1../../../types');
            
            // Fix data path
            content = content.replace(/from (['"])\.\.\/data/g, 'from $1../../../data');

            // Fix constants path
            content = content.replace(/from (['"])\.\.\/constants/g, 'from $1../../../constants');
            
            // Some static imports might still use ./ui or ./library, change them to ../../../components/...
            content = content.replace(/from (['"])\.\/(ui|library|second_brain)\//g, 'from $1../../../components/$2/');
            
            // Also fix imports like import('./MiniSim') to import('../../../components/MiniSim')
            content = content.replace(/import\((['"])\.\/([a-zA-Z0-9_]+)['"]/g, (match, p1, p2) => {
                // If it's importing a page that is still in pages, we don't touch it.
                // But wait, the pages we moved are HomeView, Dashboard, etc.
                // Things like MiniSim, ProjectileSim, etc are still in components.
                const pages = ['HomeView', 'HistoryView', 'SecondBrainView', 'SimulationsView', 'FormulasView', 'AIChatView', 'StressTestView'];
                if (pages.includes(p2)) return match;
                return `import(${p1}../../../components/${p2}${p1}`;
            });

            // Replace from './HistoryParts' -> from '../../../components/HistoryParts'
            content = content.replace(/from (['"])\.\/([a-zA-Z0-9_]+)['"]/g, (match, p1, p2) => {
                const pages = ['HomeView', 'HistoryView', 'SecondBrainView', 'SimulationsView', 'FormulasView', 'AIChatView', 'StressTestView'];
                if (pages.includes(p2)) return match;
                return `from ${p1}../../../components/${p2}${p1}`;
            });
            
            fs.writeFileSync(filePath, content);
        }
    }
    console.log('Imports fixed in src/app/pages.');
}

// Fix App.tsx
const appPath = './src/app/App.tsx';
if (fs.existsSync(appPath)) {
    let appContent = fs.readFileSync(appPath, 'utf8');
    appContent = appContent.replace(/from (['"])\.\.\/\.\.\/components/g, 'from $1../../components');
    fs.writeFileSync(appPath, appContent);
}

// Fix index.tsx
const indexPath = './src/app/index.tsx';
if (fs.existsSync(indexPath)) {
    let indexContent = fs.readFileSync(indexPath, 'utf8');
    indexContent = indexContent.replace(/import (['"])\.\.\/index\.css/g, 'import $1../../index.css');
    fs.writeFileSync(indexPath, indexContent);
}
