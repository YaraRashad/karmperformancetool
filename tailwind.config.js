/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./privacy/index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        karm: {
          ink: "#1F1D1A",
          slate: "#5C574F",
          muted: "#514C45",
          rule: "#D8D2C8",
          paper: "#FAF9F6",
          cream: "#F1EEE6",
          parchment: "#E8E0D2",
          sand: "#E4D9C8",
          sage: "#5A6554",
          umber: "#3F3A34",
          warm: "#C8553D",
          "warm-ink": "#A44632",
          "warm-fill": "#C4533C",
        },
      },
    },
  },
  plugins: [],
};
