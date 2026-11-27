import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(() => {
  return {
    build: {
      outDir: 'build',
    },
    plugins: [react()],
    resolve: {
      tsconfigPaths: true,
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: 'src/setup-tests.ts',
      // Node 25+ exposes its own (undefined without --localstorage-file)
      // localStorage global, which shadows jsdom's. Disable it in workers.
      execArgv: ['--no-experimental-webstorage'],
    },
  }
})
