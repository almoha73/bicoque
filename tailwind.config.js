/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Carnet de voyage : papier, encre, mousse, rouille, ocre
        paper: { DEFAULT: "#f6eedc", dark: "#ebdfc3", deep: "#dccaa3" },
        ink: { DEFAULT: "#3a2c1d", soft: "#6b5a45", faint: "#9a8a72" },
        moss: { DEFAULT: "#5e7a3a", dark: "#3f5528", light: "#dfe6cf" },
        rust: { DEFAULT: "#b4532a", dark: "#8c3d1d" },
        ochre: { DEFAULT: "#d99a1e", light: "#f3d58a" }
      },
      fontFamily: {
        hand: ['Caveat', 'cursive'],
        serif: ['Lora', 'Georgia', 'serif'],
      },
      boxShadow: {
        photo: "0 1px 2px rgba(58,44,29,.15), 0 6px 16px -4px rgba(58,44,29,.35)",
        "photo-lift": "0 2px 4px rgba(58,44,29,.15), 0 16px 30px -8px rgba(58,44,29,.45)",
      },
    },
  },
  plugins: [
    require('@tailwindcss/container-queries'),
  ],
}
