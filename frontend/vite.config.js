import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  server: { proxy: { "/api": "http://localhost:3000/" } },
  plugins: [react(), tailwindcss()],
  base: "/",
  resolve: {
    alias: {
      "@pages": "/src/pages",
      "@components": "/src/components",
      "@assets": "/src/assets",
      "@utils": "/src/utils",
      "@stores": "/src/stores",
      "@hooks": "/src/hooks",
    },
  },
});
