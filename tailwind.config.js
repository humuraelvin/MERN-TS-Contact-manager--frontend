/** @type {import('tailwindcss').Config} */
export default {
  content: ["index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#effaf7",
          100: "#d6f3ea",
          200: "#aee6d6",
          300: "#7ad2bd",
          400: "#45b79f",
          500: "#229c85",
          600: "#167d6c",
          700: "#146458",
          800: "#135047",
          900: "#12423c",
          950: "#072622",
        },
        ink: {
          50: "#f7f7f5",
          100: "#edece8",
          200: "#dcdad3",
          300: "#c3c0b6",
          400: "#a29e92",
          500: "#857f72",
          600: "#6b665a",
          700: "#55514a",
          800: "#3b3833",
          900: "#28261f",
          950: "#191814",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(25,24,20,0.06), 0 8px 24px -12px rgba(25,24,20,0.18)",
        pop: "0 24px 60px -20px rgba(25,24,20,0.35)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: { rise: "rise .25s ease-out both", fade: "fade .2s ease-out both" },
    },
  },
  plugins: [],
};
