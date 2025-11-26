module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui'],
        mono: ['"Fira Code"', 'ui-monospace', 'SFMono-Regular']
      },
      colors: {
        card: {
          surface: '#0f172a',
          surfaceAlt: '#1e293b',
          accent: '#38bdf8',
          text: '#e2e8f0'
        }
      }
    }
  },
  plugins: []
};
