import { defineConfig } from "cypress";
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
export default defineConfig({
  video: true,
  e2e: {
    setupNodeEvents(on, config) {
      require('@cypress/code-coverage/task')(on, config)
      return config
    },
  },
});
