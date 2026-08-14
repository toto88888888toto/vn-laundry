/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Primary = deep navy (the MIJI Quick Wash lettering). Used for buttons,
        // selected states and headings — strong contrast on the yellow theme.
        brand: {
          50: '#eef1fb',
          100: '#dbe1f6',
          200: '#b9c4ec',
          300: '#8b9fdf',
          400: '#5b76cd',
          500: '#2b47b0',
          600: '#21389a',
          700: '#1b2a8a',
          800: '#172270',
          900: '#131c56',
        },
        // Sunny yellow (the logo badge) — the dominant theme colour
        accent: {
          50: '#fffceb',
          100: '#fff5c2',
          200: '#ffec8a',
          300: '#ffe066',
          400: '#ffd21f',
          500: '#f5c400',
          600: '#d1a300',
        },
        // Alias of the navy for headings/emphasis
        navy: {
          600: '#2536a8',
          700: '#1b2a8a',
          800: '#182472',
          900: '#131c56',
        },
        // Logo green — small tertiary accents
        turquoise: {
          400: '#4ade80',
          500: '#22b04a',
          600: '#178a3c',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans Lao"', '"Noto Sans"', 'system-ui', 'sans-serif'],
        lao: ['"Noto Sans Lao"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(17, 74, 37, 0.08)',
        'card-hover': '0 6px 24px rgba(17, 74, 37, 0.14)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
