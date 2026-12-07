import { defineConfig } from 'wxt';
import pkg from './package.json'

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-svelte'],
  manifest: {
    web_accessible_resources: [
      {
        resources: ['ranks/*.png'],
        matches: ['*://*.geoguessr.com/*']
      },
    ],
    permissions: ['storage'],
    host_permissions: ['*://*.geoguessr.com/*', 'http://localhost:8000/*', 'https://62.83.119.212.nip.io/*'],
  },
  vite: () => ({
    define: {
      __EXT_NAME__: JSON.stringify(pkg.name).replaceAll(' ', '-').toLowerCase()
    }
  })
});
