import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  corePlugins: { preflight: false }, // gaya dasar kerajaan sudah ada di styles.css
  theme: { extend: {} },
  plugins: [],
};

export default config;
