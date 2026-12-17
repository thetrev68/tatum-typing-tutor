import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const pwaManifest = {
  name: 'Critter Rescue',
  short_name: 'Critter Rescue',
  description: 'Type eight words to follow the trail and rescue a critter.',
  display: 'standalone',
  display_override: ['standalone', 'browser'],
  background_color: '#eff8ee',
  theme_color: '#07513b',
  orientation: 'portrait',
  categories: ['education', 'games', 'kids'],
  icons: [
    {
      src: 'icons/icon-192.png',
      sizes: '192x192',
      type: 'image/png',
    },
    {
      src: 'icons/icon-512.png',
      sizes: '512x512',
      type: 'image/png',
    },
    {
      src: 'icons/icon-512-maskable.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
}

export default defineConfig(({ mode }) => {
  const ranch = mode === 'ranch'
  const base = ranch ? '/critter-rescue/' : '/tatum-typing-tutor/'

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg'],
        manifest: { ...pwaManifest, id: base, start_url: base, scope: base },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
          ...(ranch && {
            inlineWorkboxRuntime: true,
            modifyURLPrefix: { 'index.html': base },
            navigateFallback: base,
            navigateFallbackAllowlist: [/^\/critter-rescue\/$/],
          }),
        },
        devOptions: { enabled: !ranch },
      }),
    ],
  }
})
