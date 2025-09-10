/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(220, 15%, 98%)',
        text: 'hsl(220, 15%, 20%)',
        muted: 'hsl(220, 15%, 60%)',
        accent: 'hsl(170, 70%, 50%)',
        primary: 'hsl(220, 85%, 55%)',
        surface: 'hsl(0, 0%, 100%)',
        dark: {
          bg: 'hsl(220, 15%, 8%)',
          surface: 'hsl(220, 15%, 12%)',
          text: 'hsl(220, 15%, 85%)',
          muted: 'hsl(220, 15%, 60%)',
        }
      },
      borderRadius: {
        'sm': '6px',
        'md': '10px',
        'lg': '16px',
        'xl': '24px',
      },
      boxShadow: {
        'card': '0 4px 16px hsla(220, 15%, 20%, 0.10)',
        'outline': '0 0 0 3px hsl(220, 85%, 55%, 0.6)',
      },
      spacing: {
        'sm': '8px',
        'md': '12px',
        'lg': '20px',
        'xl': '32px',
      }
    },
  },
  plugins: [],
}