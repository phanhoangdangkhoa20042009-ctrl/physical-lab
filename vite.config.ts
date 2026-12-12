import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  return {
    server: {
      port: 3005,
      host: '0.0.0.0',
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        'three/webgpu': path.resolve(__dirname, './src/core/mocks/three-webgpu-mock.ts'),
        'three': path.resolve(__dirname, './node_modules/three'),
      }
    },
    optimizeDeps: {
      exclude: ['@dimforge/rapier3d-compat', '@react-three/rapier']
    },
    build: {
      sourcemap: false,
      target: 'esnext',
      cssCodeSplit: true,
      minify: 'esbuild', // Enable minification for production
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');

            // Grade Data splitting (Sổ học tập) - pure data, zero circular deps
            if (normalized.includes('src/domain/data/grade10')) return 'grade-10-data';
            if (normalized.includes('src/domain/data/grade11')) return 'grade-11-data';
            if (normalized.includes('src/domain/data/grade12')) return 'grade-12-data';

            // Granular Lab Domain Chunks - pure feature components, zero circular deps
            if (normalized.includes('src/modules/lab-mechanics')) return 'lab-mechanics';
            if (normalized.includes('src/modules/lab-electromagnetism')) return 'lab-electromagnetism';
            if (normalized.includes('src/modules/lab-optics')) return 'lab-optics';
            if (normalized.includes('src/modules/lab-thermodynamics')) return 'lab-thermodynamics';
            if (normalized.includes('src/modules/lab-wave')) return 'lab-wave';
            if (normalized.includes('src/modules/lab-capacitor')) return 'lab-capacitor';
            if (normalized.includes('src/modules/lab-circuit')) return 'lab-circuit';
          }
        }
      }
    }
  };
});
