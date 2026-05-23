/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Metallic Grays (Primary)
        'metal': {
          50: '#f5f5f6',
          100: '#e5e6e8',
          200: '#cfd1d4',
          300: '#acafb5',
          400: '#83878f',
          500: '#686c74',
          600: '#585b62',
          700: '#4a4d53',
          800: '#414347',
          900: '#393a3e',
        },
        // Deep Blacks (Backgrounds)
        'dark': {
          50: '#3a3b3f',
          100: '#2f3034',
          200: '#27282c',
          300: '#1f2023',
          400: '#18191c',
          500: '#131417',
          600: '#0f1012',
          700: '#0b0c0e',
          800: '#08090a',
          900: '#050506',
        },
        // Deep Blue (Accents)
        'blue': {
          50: '#e6f0ff',
          100: '#b3d4ff',
          200: '#80b8ff',
          300: '#4d9cff',
          400: '#1a80ff',
          500: '#0066e6',
          600: '#0052b8',
          700: '#003d8a',
          800: '#00295c',
          900: '#001a3d',
        },
        'accent': {
          light: '#00d4ff',
          DEFAULT: '#0066e6',
          dark: '#003d8a',
        },
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(0, 102, 230, 0.4), 0 0 40px rgba(0, 102, 230, 0.2)',
        'glow-blue-sm': '0 0 10px rgba(0, 102, 230, 0.3)',
        'card': '0 8px 32px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'pulse-blue': 'pulse-blue 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-blue': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
    },
  },
  plugins: [],
}
