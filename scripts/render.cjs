// Recreate the shared template in memory. No generated HTML is needed in Git.
const fs = require('node:fs')
const path = require('node:path')
const web = name => fs.readFileSync(path.join(__dirname, '../src/web', name), 'utf8')
const artwork = require('../src/illustrations/source.cjs')
const marks = fs.readFileSync(path.join(__dirname, '../src/illustrations/marks.js'), 'utf8')
const monthly = web('monthly.js').replace('/*monthly-art*/', artwork)
const header = web('page.html').replace('</style>', () =>
  ['format.css', 'layout.css', 'daytip.css', 'topics.css'].map(web).join('') + '</style>')
const markup = [header, monthly, marks, ...['format.js', 'tasks.js', 'data.js', 'topics.js', 'actions.js'].map(web)]
  .join('\n') + '\n</script></body></html>'
const html = require('../src/macos/prepare.cjs')(markup)
const dir = path.resolve(__dirname, '../build')
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(path.join(dir, 'index.html'), html)
