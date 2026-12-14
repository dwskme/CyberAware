/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        campus: {
          navy: '#0F2235',
          teal: '#0F9D9A',
          indigo: '#4F46E5',
          cream: '#F5F7FA',
          safe: '#10B981',
          warn: '#F59E0B',
          danger: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        game: '0 4px 0 0 rgba(15, 34, 53, 0.14)',
        'game-lg': '0 6px 0 0 rgba(15, 34, 53, 0.16)',
        'game-primary': '0 4px 0 0 #3730A3',
        'game-teal': '0 4px 0 0 #0B7472',
        'game-safe': '0 4px 0 0 #059669',
      },
    },
  },
  plugins: [],
};
