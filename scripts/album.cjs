// Offline review of all twelve scenes, using the same source as the app.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const layout = fs.readFileSync(path.join(root, 'src/illustrations/album.html'), 'utf8')
const art = require('../src/illustrations/source.cjs')
fs.mkdirSync(path.join(root, 'build'), {recursive: true})
fs.writeFileSync(path.join(root, 'build/album.html'), layout.replace('/*art*/', art))
