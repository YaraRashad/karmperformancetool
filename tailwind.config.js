/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        karm: {
          charcoal: "#58595B",
          // Exact logo colours. Use these for large headings that already
          // clear WCAG AA and for decorative bars, dots, and rings.
          red: "#F24B4B",
          blue: "#55C4EB",
          green: "#A7D542",
          orange: "#FAA626",
          // Same hues, darkened for text under 24px / 18.5px bold (4.5:1)
          // and for button fills behind white text.
          "red-ink": "#C63434",
          "blue-ink": "#2D7994",
          "green-ink": "#5D7A1F",
          "orange-ink": "#9D640E",
          // Large text (3:1) where the logo colour itself is too light.
          // Logo red already clears 3:1 on white, so it has no separate step.
          "blue-strong": "#348EAE",
          "green-strong": "#6E8F24",
          "orange-strong": "#B97611",
        },
      },
      boxShadow: {
        soft: "0 24px 70px rgba(88, 89, 91, 0.12)",
      },
    },
  },
  plugins: [],
};
