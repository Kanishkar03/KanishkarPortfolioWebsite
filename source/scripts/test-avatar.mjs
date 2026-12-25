import { build } from 'esbuild'
import { strict as assert } from 'node:assert'

const bundle = await build({ entryPoints: ['src/avatar/mesh.ts'], format: 'esm', write: false })
const { makeMesh } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
for (const look of [0, 1]) {
  const { pose, indices, uv } = makeMesh(look)
  // A neutral head should match the artwork, with no change in proportions.
  const neutral = pose(0, 0, 0)
  for (let i = 0; i < uv.length / 2; i++) {
    assert.ok(Math.abs(neutral[i * 3] - uv[2 * i] * 600) < 0.001)
    assert.ok(Math.abs(neutral[i * 3 + 1] - uv[2 * i + 1] * 900) < 0.001)
  }
  // Check triangle winding, including the limits of rotation and breathing.
  for (const x of [-1.02, -0.5, 0, 0.5, 1.02])
    for (const y of [-1.02, 0, 1.02])
      for (const b of [-1, 1]) {
        const v = pose(x, y, b)
        for (let k = 0; k < indices.length; k += 3) {
          const a = indices[k] * 3,
            m = indices[k + 1] * 3,
            n = indices[k + 2] * 3
          const area = (v[m] - v[a]) * (v[n + 1] - v[a + 1]) - (v[m + 1] - v[a + 1]) * (v[n] - v[a])
          assert.ok(area > 0.01 && Number.isFinite(area), 'Folded triangle ' + k / 3)
        }
      }
  console.log('Portrait ' + (look + 1) + ' passed · ' + indices.length / 3 + ' triangles')
}
