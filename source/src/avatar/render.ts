import { makeMesh, type Mesh } from './mesh'

function gpu(canvas: HTMLCanvasElement, source: HTMLImageElement, mesh: Mesh) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: false })
  if (!gl) return
  function compile(type: number, code: string) {
    const shader = gl!.createShader(type)!
    gl!.shaderSource(shader, code)
    gl!.compileShader(shader)
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS))
      throw new Error(gl!.getShaderInfoLog(shader) || 'Shader error')
    return shader
  }
  const program = gl.createProgram()!
  const vs = compile(
    gl.VERTEX_SHADER,
    `#version 300 es
    in vec3 pos;
    in vec2 uv;
    out vec2 coords;
    void main(){
      coords=uv;
      gl_Position=vec4(pos.x/300.-1.,1.-pos.y/450.,-pos.z/200.,1.);
    }`,
  )
  const fs = compile(
    gl.FRAGMENT_SHADER,
    `#version 300 es
    precision highp float;
    in vec2 coords;
    uniform sampler2D colorMap;
    out vec4 pixel;
    void main(){ pixel=texture(colorMap,coords); }`,
  )
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Portrait program failed')
  gl.useProgram(program)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  const index = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
  const attribute = (name: string, n: number) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    const a = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, n, gl.FLOAT, false, 0, 0)
    return buffer
  }
  const uv = attribute('uv', 2)
  gl.bufferData(gl.ARRAY_BUFFER, mesh.uv, gl.STATIC_DRAW)
  const pos = attribute('pos', 3)
  gl.enable(gl.DEPTH_TEST)
  return {
    draw(x: number, y: number, b: number) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.bufferData(gl.ARRAY_BUFFER, mesh.pose(x, y, b), gl.DYNAMIC_DRAW)
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0)
    },
    dispose() {
      for (const buf of [index, pos, uv]) gl.deleteBuffer(buf)
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    },
  }
}

// For browsers without a GPU context, project the same vertices with a
// software rasterizer. Interpolate texture coordinates in each triangle.
function cpu(canvas: HTMLCanvasElement, source: HTMLImageElement, mesh: Mesh) {
  const W = (canvas.width = 720),
    H = (canvas.height = 1080)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(source, 0, 0, W, H)
  const original = ctx.getImageData(0, 0, W, H)
  const pixels = new Uint32Array(original.data.buffer)
  const frame = ctx.createImageData(W, H),
    out = new Uint32Array(frame.data.buffer)
  const { uv, indices } = mesh
  const tex = uv.map((v, i) => v * (i % 2 ? H : W))
  return {
    draw(x: number, y: number, b: number) {
      const verts = mesh.pose(x, y, b)
      out.fill(0)
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i],
          m = indices[i + 1],
          n = indices[i + 2]
        const ax = verts[a * 3] * 1.2,
          ay = verts[a * 3 + 1] * 1.2
        const bx = verts[m * 3] * 1.2,
          by = verts[m * 3 + 1] * 1.2
        const cx = verts[n * 3] * 1.2,
          cy = verts[n * 3 + 1] * 1.2
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
          x1 = Math.min(W, Math.ceil(Math.max(ax, bx, cx)))
        const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))),
          y1 = Math.min(H, Math.ceil(Math.max(ay, by, cy)))
        const ux = tex[a * 2],
          uy = tex[a * 2 + 1],
          vx = tex[m * 2] - ux,
          vy = tex[m * 2 + 1] - uy,
          wx = tex[n * 2] - ux,
          wy = tex[n * 2 + 1] - uy
        const det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if (det < 0.001) continue
        const du = (cy - ay) / det,
          dv = (ay - by) / det
        for (let j = y0; j < y1; j++) {
          let u = du * (x0 + 0.5 - ax) - ((cx - ax) * (j + 0.5 - ay)) / det
          let v = dv * (x0 + 0.5 - ax) + ((bx - ax) * (j + 0.5 - ay)) / det
          for (let k = x0; k < x1; k++, u += du, v += dv) {
            if (u >= -0.00005 && v >= -0.00005 && u + v <= 1.00005)
              out[j * W + k] =
                pixels[Math.floor(uy + vy * u + wy * v) * W + Math.floor(ux + vx * u + wx * v)]
          }
        }
      }
      ctx.putImageData(frame, 0, 0)
    },
    dispose() {},
  }
}
export function makeRenderer(canvas: HTMLCanvasElement, source: HTMLImageElement, look: number) {
  const mesh = makeMesh(look)
  canvas.width = 960
  canvas.height = 1440
  const hardware = gpu(canvas, source, mesh)
  canvas.dataset.renderer = hardware ? 'webgl' : 'software'
  return hardware || cpu(canvas, source, mesh)
}
