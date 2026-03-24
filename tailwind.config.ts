// tailwind.config.ts  (or .js)
import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class', // or 'media' — 'class' is usually better with shadcn
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',          // ← make sure this includes routes/components
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',

        primary: {
          DEFAULT: 'hsl(210 80% 42%)',          // muted blue — your main accent
          foreground: 'hsl(0 0% 100%)',
        },

        secondary: {
          DEFAULT: 'hsl(210 40% 96%)',
          foreground: 'hsl(210 80% 42%)',
        },

        muted: {
          DEFAULT: 'hsl(210 40% 96%)',
          foreground: 'hsl(215 16.3% 46.9%)',
        },

        accent: {
          DEFAULT: 'hsl(210 40% 96%)',
          foreground: 'hsl(222.2 84% 4.9%)',
        },

        destructive: {
          DEFAULT: 'hsl(0 84.2% 60.2%)',
          foreground: 'hsl(210 40% 98%)',
        },

        // Optional — add these only if you use them
        popover: 'hsl(var(--popover))',
        popoverForeground: 'hsl(var(--popover-foreground))',
        card: 'hsl(var(--card))',
        cardForeground: 'hsl(var(--card-foreground))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')], // optional but nice for prose
} satisfies Config