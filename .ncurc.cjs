const { defineConfig } = require('npm-check-updates')

module.exports = defineConfig({
  reject: [
    'ua-parser-js', // v1 is enough
    'valtio-reactive', // https://github.com/pmndrs/valtio/blob/main/docs/guides/migrating-to-v3.mdx
  ],
  dep: ['prod', 'dev', 'optional'],
  cooldown: 1, // days
})
