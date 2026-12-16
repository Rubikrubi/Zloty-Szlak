import { defineConfig } from 'vite'

// A classic deferred bundle can be opened from disk as well as over HTTP.
export default defineConfig({
  base: './',
  server: { watch: { ignored: ['**/wydania/**', '**/Windows/**', '**/screenshots/**'] } },
  build: {
    modulePreload: false,
    assetsInlineLimit: 100000,
    chunkSizeWarningLimit: 2100,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
  },
  plugins: [
    {
      name: 'offline-entry',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler: (html) => html.replace('type="module" crossorigin', 'defer').replaceAll(' crossorigin', ''),
      },
    },
  ],
})
