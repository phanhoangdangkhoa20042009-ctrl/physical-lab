export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./services/**/*.{js,ts,jsx,tsx}",
        "./App.tsx"
    ],
    theme: {
        extend: {
            colors: {
                primary: "#3b82f6",
                "primary-glow": "#60a5fa",
                "background-light": "#f3f4f6",
                "background-dark": "#050505",
                "surface-light": "#ffffff",
                "surface-dark": "#121214",
                "surface-accent-dark": "#1f1f22",
                "accent-purple": "#8b5cf6",
                success: "#10b981",
                // Galaxy Theme
                "galaxy-dark": "#050510",
                "galaxy-card": "rgba(20, 20, 35, 0.6)",
                "neon-purple": "#a855f7",
                "neon-blue": "#06b6d4",
                "stardust": "#e2e8f0",
            },
            fontFamily: {
                display: ['"Space Grotesk"', 'sans-serif'],
                body: ['Geist', 'sans-serif'],
                sans: ['Geist', 'sans-serif'],
                mono: ['"JetBrains Mono"', 'monospace'],
            },
            backgroundImage: {
                'cyber-grid': 'linear-gradient(to right, rgba(0, 242, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 242, 255, 0.05) 1px, transparent 1px)',
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'nebula-gradient': 'linear-gradient(to bottom right, #2e1065, #172554, #000000)',
            },
            backgroundSize: {
                'cyber-grid': '40px 40px',
            },
            boxShadow: {
                'neon': '0 0 20px rgba(0, 242, 255, 0.5)',
                'neon-purple': '0 0 20px rgba(124, 58, 237, 0.5)',
                // Galaxy Theme Shadows
                'neon-galaxy': '0 0 10px rgba(139, 92, 246, 0.3), 0 0 20px rgba(139, 92, 246, 0.1)',
                'neon-blue': '0 0 10px rgba(6, 182, 212, 0.3), 0 0 20px rgba(6, 182, 212, 0.1)',
                'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'pulse-glow': 'pulse-glow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'spin-slow': 'spin 12s linear infinite',
                'scan': 'scan 4s linear infinite',
                'tilt': 'tilt 10s infinite linear',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                'pulse-glow': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '.5' },
                },
                scan: {
                    '0%': { transform: 'translateY(-100%)' },
                    '100%': { transform: 'translateY(100%)' },
                },
                tilt: {
                    '0%, 50%, 100%': { transform: 'rotate(0deg)' },
                    '25%': { transform: 'rotate(1deg)' },
                    '75%': { transform: 'rotate(-1deg)' },
                },
            },
        },
    },
    plugins: [],
}
