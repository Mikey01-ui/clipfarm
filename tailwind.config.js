/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#00f2ff",
        "background-dark": "#0a0a0f",
        surface: "#16161d",
        "border-color": "#22222e",
        // Brand design tokens
        "brand-background": "#0a0a0f",
        "brand-surface": "#16161d",
        "brand-primary": "#00f2ff",
        "brand-secondary": "#7C3AED",
        "brand-muted": "#8a8a98",
      },
      fontFamily: {
        display: ["Inter", "sans-serif"]
      }
    },
  },
  plugins: [],
}
