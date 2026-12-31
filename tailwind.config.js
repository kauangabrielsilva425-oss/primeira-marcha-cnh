/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0C0E',
        cockpit: '#121418',
        elevated: '#181B22',
        ivory: '#F4F3EE',
        amberSignal: '#F59E0B',
        amberDim: '#D97706',
        signalGreen: '#10B981',
        stopRed: '#EF4444',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
