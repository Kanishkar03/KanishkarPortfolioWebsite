// The bundle has no imports. A deferred classic script also works on file://.
import fs from 'node:fs'
const file = 'dist/index.html'
let page = fs
  .readFileSync(file, 'utf8')
  .replace('type="module"', 'defer')
  .replace(/ crossorigin/g, '')
if (page.includes('type="module"')) throw Error('Module output was not converted')
fs.writeFileSync(file, page)
