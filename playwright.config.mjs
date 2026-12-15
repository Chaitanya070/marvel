import {defineConfig} from '@playwright/test'
export default defineConfig({
  testDir:'tests', workers:1, timeout:30000,
  use:{baseURL:'http://127.0.0.1:4180',channel:'chrome',actionTimeout:5000},
  webServer:{command:'node server.mjs',env:{PORT:'4180',SITE_URL:'http://127.0.0.1:4180'},url:'http://127.0.0.1:4180',reuseExistingServer:true}
})
