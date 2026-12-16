import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Violin Academy｜小提琴自学课堂',
        short_name: '小提琴课堂',
        description: '零基础小提琴系统自学互动 PWA：持琴持弓、虚拟小提琴、麦克风调音器、五线谱识谱、把位指法、弓法与完整曲目练习。',
        theme_color: '#1A120D',
        background_color: '#FAF6EE',
        display: 'standalone',
        orientation: 'any',
        lang: 'zh-CN',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          vexflow: ['vexflow'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
