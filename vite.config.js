import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { visualizer } from "rollup-plugin-visualizer";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    visualizer({
      filename: "dist/stats.html", // Path where the report will be saved
      open: true, // Automatically open in browser
      template: "treemap",
      gzipSize: true, // Show gzip size
      brotliSize: true, // Show brotli size
    }),
  ],
  assetsInclude: ["**/*.lottie"],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // '@' maps to './src'
    },
  },
  build: {
    sourcemap: false, // <--- disables source maps
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react"],
          ag: ["ag-grid-react"],
          lottie: ["lottie-react"],
          scheduler: ["scheduler"],
          lodash: ["lodash"],
          exceljs: ["exceljs"],
          "react-dom-client": ["react-dom/client"],
          "dotlottie-react": ["@lottiefiles/dotlottie-react"],
          "mui-material": ["@mui/material"],
          "mui-date-pickers": ["@mui/x-date-pickers"],
          "mui-icons": ["@mui/icons-material"],
          "mui-tree-view": ["@mui/x-tree-view"],
          "antd-icons": ["@ant-design/icons"],
        },
      },
    },
  },
  server:{
    host:true
  }
});
