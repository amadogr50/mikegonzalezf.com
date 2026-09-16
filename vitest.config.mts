import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // Integración en tests/int; los unitarios van junto a su fuente en src/.
    include: ['tests/int/**/*.int.spec.ts', 'src/**/*.test.ts'],
  },
})
