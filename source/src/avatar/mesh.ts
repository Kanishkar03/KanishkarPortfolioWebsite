// Coordinates are on a 600 × 900 portrait plane. Each look has its own
// landmarks. Positive Z points towards the viewer, with the ears near Z=0.
type Landmarks = {
  face: number
  eyeY: number
  eyes: number[]
  chin: number
  radius: number
  nose: number
}
const atlas: Landmarks[] = [
  { face: 303, eyeY: 218, eyes: [259, 349], chin: 366, radius: 102, nose: 268 },
  { face: 295, eyeY: 187, eyes: [260, 338], chin: 316, radius: 87, nose: 228 },
]
function ease(a: number, b: number, n: number) {
  const t = Math.max(0, Math.min(1, (n - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const bump = (x: number, y: number) => Math.exp(-x * x - y * y)
function sculpt(x: number, y: number, look: number) {
  const { face, eyeY, eyes, chin, radius: r, nose } = atlas[look]
  const u = (x - face) / r,
    v = (y - eyeY) / r,
    side = Math.abs(u)
  const hair = 1 - ease(-1.2, -0.25, v)
  const jaw = chin - r * (0.4 * u * u + 0.21 * u ** 4)
  const skullRadius = 1.08 + hair * 0.39
  const skull = (u / skullRadius) ** 2 + ((y - chin * 0.47) / (chin * 0.59)) ** 2
  // A rounded skull, fringe, cheeks, brow ridge, orbital cavities and nose.
  let z = 15 + r * 0.89 * Math.sqrt(Math.max(0.025, 1 - skull))
  z += 10 * bump(u / 0.8, (v + 1.23) / 0.55)
  z += 9 * bump((side - 0.49) / 0.27, (v - 0.38) / 0.24)
  z += 6 * bump((side - 0.41) / 0.36, (v + 0.24) / 0.14)
  z -= 7 * bump((side - 0.43) / 0.22, v / 0.14)
  z += 14 * bump(u / 0.128, (v - 0.28) / 0.33) + 17 * bump(u / 0.19, (y - nose) / (0.17 * r))
  z += 16 * bump(u / 0.39, (v - 0.85) / 0.26) + 23 * bump(u / 0.45, (v - 1.19) / 0.34)
  const head = 1 - ease(0, 63, y - Math.max(chin - 66, jaw - 3))
  const eye = eyes.reduce(
    (w, ex) =>
      w + bump((x - ex) / (look ? 11 : 15), (y - eyeY - (ex > face && look ? 2 : 0)) / (look ? 6 : 9)),
    0,
  )
  return { x, y, z, head, eye }
}
export function makeMesh(look: number) {
  const points: ReturnType<typeof sculpt>[] = []
  const tris: number[] = [],
    tex: number[] = []
  const { face, eyeY } = atlas[look]
  // Denser triangulation through the eyes and hair. Sparse torso vertices.
  const rows: number[] = [],
    cols: number[] = []
  for (let i = 0; i < 900; i += i < 425 ? (i > eyeY - 23 && i < eyeY + 23 ? 2 : 5) : 25) rows.push(i)
  rows.push(900)
  for (let i = 0; i < 600; i += i < 145 || i > 453 ? 14 : 4) cols.push(i)
  cols.push(600)
  const n = cols.length
  for (const y of rows)
    for (const x of cols) {
      const i = points.length
      points.push(sculpt(x, y, look))
      tex.push(x / 600, y / 900)
      if (x && y) tris.push(i - n - 1, i - n, i, i - n - 1, i, i - 1)
    }
  const positions = new Float32Array(points.length * 3)
  function pose(ax: number, ay: number, breath: number) {
    const yaw = ax * 0.176,
      pitch = ay * 0.096,
      roll = 0.025 * ax
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch),
      cr = Math.cos(roll),
      sr = Math.sin(roll)
    let i = 0
    for (const p of points) {
      const { x, y, z, head: h, eye } = p
      const dx = x - face,
        dy = y - eyeY
      const rx = dx * cy + z * sy,
        rz = z * cy - dx * sy,
        ry = dy * cp + rz * sp
      const bob = breath * 1.65 * (1 - ease(440, 750, y))
      positions[i++] = x + h * (rx * cr - ry * sr - dx + ax * 4) + eye * ax * 3
      positions[i++] = y + h * (rx * sr + ry * cr - dy) + eye * ay * 1.7 + bob
      positions[i++] = h * (rz * cp - dy * sp)
    }
    return positions
  }
  return { pose, uv: new Float32Array(tex), indices: new Uint16Array(tris) }
}
export type Mesh = ReturnType<typeof makeMesh>
