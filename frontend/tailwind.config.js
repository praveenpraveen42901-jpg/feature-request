/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        background: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        secondary: 'var(--bg-secondary)',
        elevated: 'var(--bg-elevated)',
        border: {
          DEFAULT: 'var(--border-color)',
          strong: 'var(--border-strong)',
        },
        brand: {
          DEFAULT: 'var(--brand)',
          hover: 'var(--brand-hover)',
          subtle: 'var(--brand-subtle)',
          foreground: 'var(--brand-fg)',
        },
        primary: {
          DEFAULT: 'var(--brand)',
          hover: 'var(--brand-hover)',
          foreground: 'var(--brand-fg)',
        },
        accent: 'var(--brand)',
        foreground: 'var(--text-primary)',
        muted: {
          DEFAULT: 'var(--bg-secondary)',
          foreground: 'var(--text-secondary)',
        },
        subtle: 'var(--text-muted)',
      },
      borderRadius: {
        dialog: '14px',
        card: '12px',
        table: '10px',
        lg: '10px',
        md: '8px',
        sm: '6px',
      },
    },
  },
  plugins: [],
};
