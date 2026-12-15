import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { resolve } from 'path'

export default defineConfig(({ mode }) => {
  // Читаем все переменные окружения (включая секреты из GitHub Actions)
  const env = loadEnv(mode, process.cwd(), '')

  const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL || ''
  const supabaseKey = env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || ''

  return {
    plugins: [react()],

    // Фикс для simple-peer (WebRTC), чтобы при звонке не вылетал черный экран
    define: {
      global: 'window',
      // Вшиваем ключи Supabase в сборку под ОБА варианта имён:
      // так заработает и код с VITE_-префиксом, и без него
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supabaseKey),
      'import.meta.env.SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.SUPABASE_ANON_KEY': JSON.stringify(supabaseKey),
    },

    // Умные пути: для ветки dev - /dev/, для main - корень (без изменений)
    base: process.env.GITHUB_REF === 'refs/heads/dev' ? '/Fluxgrams/dev/' : '/Fluxgrams/',

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },

    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          dev: resolve(__dirname, 'dev.html')
        }
      }
    },
  }
})
