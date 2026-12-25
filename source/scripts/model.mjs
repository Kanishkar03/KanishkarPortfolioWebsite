import { build } from 'esbuild'
await build({
  entryPoints: ['src/HeadphoneModel.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  outfile: 'public/viewer/studio.js',
})
