const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, '../src');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

const fixImports = (filePath) => {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;

    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // A smart regex to find imports and replace them if they refer to the old locations
    // This is tricky. Let's do a more robust approach.
    // Instead of regex replacing everything randomly, we look for anything like from '../../types' and replace it based on what it is.
    // Let's replace any relative import that points to one of the moved core/domain things with an absolute `@/src/...` path.

    // List of known modules and their new absolute paths
    const _newPaths = {
        'types': '@/src/domain/types',
        'constants': '@/src/domain/constants',
        'hooks/': '@/src/core/hooks/',
        'services/': '@/src/core/services/',
        'store/': '@/src/core/store/',
        'utils/': '@/src/core/utils/',
        'lib/': '@/src/core/lib/',
        'workers/': '@/src/core/workers/',
        'data/': '@/src/domain/data/',
        'components/': '@/src/components/',
        'ui/': '@/src/components/ui/',
        'context/': '@/src/core/store/' // I don't know where context went, but let's map it later if needed
    };

    // Replace ../types, ../../types, etc.
    content = content.replace(/(import|export) (.*?) from (['"])(\.\.\/|\.\.\/\.\.\/|\.\.\/\.\.\/\.\.\/)+types(['"])/g, '$1 $2 from $3@/src/domain/types$5');
    content = content.replace(/(import|export) (.*?) from (['"])(\.\.\/|\.\.\/\.\.\/|\.\.\/\.\.\/\.\.\/)+constants(['"])/g, '$1 $2 from $3@/src/domain/constants$5');
    
    // Replace directories
    const dirs = ['hooks', 'services', 'store', 'utils', 'lib', 'workers'];
    for (const d of dirs) {
        const regex = new RegExp(`(import|export) (.*?) from (['"])(\\.\\.\\/|\\.\\.\\/\\.\\.\\/|\\.\\.\\/\\.\\.\\/\\.\\.\\/)+${d}\\/(.*?)(['"])`, 'g');
        content = content.replace(regex, `$1 $2 from $3@/src/core/${d}/$5$6`);
    }

    // Replace data
    content = content.replace(/(import|export) (.*?) from (['"])(\.\.\/|\.\.\/\.\.\/|\.\.\/\.\.\/\.\.\/)+data\/(.*?)(['"])/g, '$1 $2 from $3@/src/domain/data/$5$6');

    // Replace components
    content = content.replace(/(import|export) (.*?) from (['"])(\.\.\/|\.\.\/\.\.\/|\.\.\/\.\.\/\.\.\/)+components\/(.*?)(['"])/g, '$1 $2 from $3@/src/components/$5$6');

    // Lazy load components
    content = content.replace(/import\((['"])(\.\.\/|\.\.\/\.\.\/|\.\.\/\.\.\/\.\.\/)+components\/(.*?)(['"])\)/g, 'import($1@/src/components/$3$4)');

    // In some components, they import like from '../ui/core/Toast', which goes to components/ui.
    // If they are inside src/components, then '../ui/' means `src/components/ui`.
    // It's safer to not touch these if they resolve correctly, but let's see.

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
    }
};

walkDir(srcDir, fixImports);
console.log('Global imports fixed via regex mapping to @/src/');
