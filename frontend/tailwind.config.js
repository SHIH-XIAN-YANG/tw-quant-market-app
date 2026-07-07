/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Noto Sans TC", "Segoe UI", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#22211f",
        paper: "#f7f5ef",
        panel: "#fffdf7",
        line: "#ded8ca",
        gain: "#15803d",
        loss: "#c2410c",
        brass: "#b7791f",
        teal: "#0f766e",
      },
      boxShadow: {
        soft: "0 14px 40px rgba(43, 38, 31, 0.08)",
      },
    },
  },
  plugins: [],
};
