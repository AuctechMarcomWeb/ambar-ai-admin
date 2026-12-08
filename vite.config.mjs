import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],

      manifest: {
        id: "/",
        name: "TFMS",
        short_name: "TFMS",
        description: "TFMS Management System",
        theme_color: "#0f172a",
        background_color: "#ffffff",
        scope: "/",
        start_url: "/",
        display: "standalone",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],

  css: {
    preprocessorOptions: {
      scss: {
        api: "modern-compiler",
        silenceDeprecations: ["import", "legacy-js-api"],
      },
    },
  },

  build: {
    // Chunk size warning threshold
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Vendor libraries alag chunk me — browser cache me rehti hain
        manualChunks: {
          // React core
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          // Ant Design (sabse bada library — alag rakho)
          "vendor-antd": ["antd", "@ant-design/icons"],
          // CoreUI
          "vendor-coreui": ["@coreui/react", "@coreui/icons-react"],
          // Charts & date
          "vendor-utils": ["dayjs", "axios"],
        },
      },
    },
  },

  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://192.168.1.29:9001',
        changeOrigin: true,
        secure: false,
      }
    }
  },
});
