import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        whiskey: {
          50: '#fdf8f3',
          100: '#f9ede1',
          200: '#f3d9c2',
          300: '#eabf9a',
          400: '#df9e6f',
          500: '#d4824f',
          600: '#c66c44',
          700: '#a5563a',
          800: '#854736',
          900: '#6c3c2f',
        },
      },
    },
  },
  plugins: [],
};

export default config;
