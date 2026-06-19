/** @type {import('tailwindcss').Config} */

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        soy: {
          jiang: '#7A3E1F',
          jiangDark: '#5A2E17',
          jiangLight: '#A35B33',
          bamboo: '#E8D4A8',
          bambooLight: '#F7E9CA',
          clay: '#C65D2B',
          clayLight: '#E8A165',
          leaf: '#2E5946',
          leafLight: '#3A7B5C',
          warn: '#B03A2E',
          warnLight: '#E86B5D',
          board: '#F5E6C4',
        },
      },
      fontFamily: {
        display: ['"ZCOOL XiaoWei"', '"Ma Shan Zheng"', '"STKaiti"', 'serif'],
        body: ['"Noto Serif SC"', '"Source Han Serif SC"', '"SimSun"', 'serif'],
      },
      boxShadow: {
        'soy-board': '0 1px 0 rgba(122, 62, 31, 0.08), 0 20px 40px -20px rgba(90, 46, 23, 0.35)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'zoom-in-95': {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'pulse-ring': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(46, 89, 70, 0.45)' },
          '50%': { boxShadow: '0 0 0 8px rgba(46, 89, 70, 0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'zoom-in-95': 'zoom-in-95 0.2s ease-out',
        'pulse-ring': 'pulse-ring 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
