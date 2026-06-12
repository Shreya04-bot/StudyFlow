/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#05030f',
        cosmos: '#0d0820',
        nebula: '#160d2e',
        aurora: '#1e1040',
        pulse: '#8B5CF6',
        glow: '#A78BFA',
        shimmer: '#C4B5FD',
        spark: '#7C3AED',
        ember: '#6D28D9',
        mist: '#DDD6FE',
        frost: '#F5F3FF',
        neon: '#E879F9',
        cyan: '#22D3EE',
        mint: '#34D399',
        amber: '#FBBF24',
        rose: '#FB7185',
      },
      fontFamily: {
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'galaxy': 'radial-gradient(ellipse at 20% 50%, #160d2e 0%, #05030f 60%)',
        'portal': 'radial-gradient(ellipse at 80% 20%, #1e1040 0%, #0d0820 80%)',
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(139,92,246,0.3)',
        'glow-md': '0 0 20px rgba(139,92,246,0.4)',
        'glow-lg': '0 0 40px rgba(139,92,246,0.5)',
        'glow-xl': '0 0 60px rgba(139,92,246,0.6)',
        'inner-glow': 'inset 0 0 20px rgba(139,92,246,0.2)',
        'neon-cyan': '0 0 20px rgba(34,211,238,0.4)',
        'neon-green': '0 0 20px rgba(52,211,153,0.4)',
        'neon-rose': '0 0 20px rgba(251,113,133,0.4)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
        'orbit': 'orbit 10s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(139,92,246,0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(139,92,246,0.8)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        orbit: {
          '0%': { transform: 'rotate(0deg) translateX(40px) rotate(0deg)' },
          '100%': { transform: 'rotate(360deg) translateX(40px) rotate(-360deg)' },
        }
      }
    },
  },
  plugins: [],
}
