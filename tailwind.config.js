/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Space Grotesk', 'Pretendard', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Pretendard', 'Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        korean: ['Pretendard', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: {
          DEFAULT: '#070708',
          deep: '#0B0B0D',
          surface: '#111114',
          elevated: '#17171B',
          active: '#1E1E23',
        },
        ink: {
          DEFAULT: '#F4F2EE',
          dark: '#0A0A0B',
        },
        studio: {
          DEFAULT: '#5322FF',
          light: '#7A54FF',
        },
        void: '#070708',
        surface: {
          panel: '#111114',
          elevated: '#17171B',
        },
        cad: {
          border: 'rgba(255, 255, 255, 0.08)',
          subtle: 'rgba(255, 255, 255, 0.14)',
          muted: 'rgba(244, 242, 238, 0.56)',
        },
        cyan: {
          DEFAULT: '#00E5FF',
          glow: '#00E5FF',
          950: '#031E2B',
        },
        violet: {
          DEFAULT: '#5322FF',
          core: '#5322FF',
        },
        satellite: {
          DEFAULT: '#10B981',
          green: '#10B981',
        },
      },
      boxShadow: {
        'cyan-glow': '0 0 35px rgba(0, 229, 255, 0.25)',
        'cyan-border': '0 0 15px rgba(0, 229, 255, 0.4)',
        'violet-glow': '0 0 35px rgba(83, 34, 255, 0.28)',
        'hud-glass': 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 22px 60px -24px rgba(0, 0, 0, 0.78)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
    },
  },
  plugins: [],
};
