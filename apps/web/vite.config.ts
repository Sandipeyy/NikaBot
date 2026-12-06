import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0" },
  preview: { allowedHosts: ["nika.is-a.bot"] },
  build: { sourcemap: false }
});
