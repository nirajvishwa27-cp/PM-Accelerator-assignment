/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0b1221', soft: '#1a2436' },
        cloud: { DEFAULT: '#f4efe6', dim: '#e8e1d3' },
        coral: { DEFAULT: '#ff8552', soft: '#ffb088' },
        sky: { DEFAULT: '#5b8def', deep: '#3a63c4' },
        gold: '#ffd166',
        mist: '#94a3b8',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: { md2: '14px', lg2: '22px' },
      boxShadow: { soft: '0 8px 30px rgba(11, 18, 33, 0.35)' },
    },
  },
  plugins: [],
};
