/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6', // Bright Royal Blue
          600: '#2563eb', // Electric Vibrant Blue
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        accent: {
          purple: '#8b5cf6',
          violet: '#7c3aed',
          fuchsia: '#d946ef',
          pink: '#ec4899',
          teal: '#14b8a6',
          cyan: '#06b6d4',
        },
        fintech: {
          emerald: '#10b981',
          emeraldDark: '#047857',
          emeraldLight: '#ecfdf5',
          amber: '#f59e0b',
          amberDark: '#b45309',
          amberLight: '#fffbeb',
          rose: '#f43f5e',
          roseDark: '#be123c',
          roseLight: '#fff1f2',
          blue: '#2563eb',
          blueLight: '#eff6ff',
          indigo: '#4f46e5',
          indigoLight: '#eef2ff',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.02)',
        'card-hover': '0 12px 30px -4px rgba(37, 99, 235, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.04)',
        'vibrant-blue': '0 10px 25px -5px rgba(37, 99, 235, 0.35)',
        'vibrant-emerald': '0 10px 25px -5px rgba(16, 185, 129, 0.35)',
        'vibrant-amber': '0 10px 25px -5px rgba(245, 158, 11, 0.35)',
        'vibrant-purple': '0 10px 25px -5px rgba(124, 58, 237, 0.35)',
      }
    },
  },
  plugins: [],
}
