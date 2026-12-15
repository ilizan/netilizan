import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  optimizeDeps: { entries: ['index.html'] },
  plugins: [
    vue(),
    {
      // Static hosts such as GitHub Pages need a physical entry on direct visits.
      name: 'cmd-static-entry',
      apply: 'build',
      writeBundle({ dir }) {
        mkdirSync(join(dir, 'cmd'), { recursive: true })
        copyFileSync(join(dir, 'index.html'), join(dir, 'cmd/index.html'))
      },
    },
  ],
})
