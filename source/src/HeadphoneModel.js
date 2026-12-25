import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js'

const PI = Math.PI,
  clamp = (x, a, b) => Math.min(b, Math.max(a, x))
function headphones(segments) {
  const rig = new THREE.Group(),
    parts = []
  const finish = (color, metalness, roughness) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness })
  const shell = finish(0x393a40, 0.38, 0.39),
    soft = finish(0x19191d, 0.03, 0.68),
    trim = finish(0x696a70, 0.87, 0.2),
    dark = finish(0x111216, 0.23, 0.55),
    copper = finish(0xd29266, 0.75, 0.31),
    foam = finish(0x282931, 0.01, 0.85)
  function mesh(group, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat)
    group.add(m)
    m.position.set(x, y, z)
    return m
  }
  // Sweatband and an aluminum extension rail, swept along an elliptical arch.
  function band(start, height, width, depth, mat) {
    const v = [],
      t = [],
      n = segments / 2,
      m = 12
    const curve = (u) => Math.sign(u) * Math.pow(Math.abs(u), 0.54)
    for (let i = 0; i <= n; i++)
      for (let j = 0; j < m; j++) {
        const a = ((2 * i) / n - 1) * start,
          b = (2 * PI * j) / m
        const radius = 1.36 + height + width * curve(Math.cos(b))
        v.push(radius * Math.sin(a), 0.04 + radius * Math.cos(a) * 1.16, depth * curve(Math.sin(b)))
        if (i < n) {
          const A = i * m + j,
            B = i * m + ((j + 1) % m)
          t.push(A, B, A + m, B, B + m, A + m)
        }
      }
    for (let j = 2; j < m; j++) {
      t.push(0, j - 1, j, n * m, n * m + j, n * m + j - 1)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    g.setIndex(t)
    g.computeVertexNormals()
    mesh(rig, g, mat)
  }
  band(1.63, 0, 0.041, 0.115, trim)
  band(1.36, 0.006, 0.072, 0.174, shell)
  band(1.19, -0.079, 0.077, 0.17, soft)
  for (const sign of [-1, 1]) {
    const ear = new THREE.Group()
    rig.add(ear)
    ear.position.set(sign * 1.17, -0.77, 0)
    ear.rotation.z = -sign * 0.19
    ear.rotation.y = -sign * 0.08
    // Lathed profiles for each cushion, transducer assembly and enclosure.
    function form(profile, material, offset = 0, zscale = 0.816) {
      const g = new THREE.LatheGeometry(
        profile.map(([r, h]) => new THREE.Vector2(r, h)),
        segments,
      )
      const o = mesh(ear, g, material)
      o.rotation.z = -sign * PI * 0.5
      o.scale.z = zscale
      parts.push({ o, delta: offset * sign })
      return o
    }
    function disk(r, b, h, mat, k) {
      return form(
        [
          [0, b],
          [r * 0.94, b],
          [r, b + 0.006],
          [r, h - 0.006],
          [r * 0.97, h],
          [0, h],
        ],
        mat,
        k,
      )
    }
    form(
      [
        [0, -0.075],
        [0.73, -0.075],
        [0.79, -0.045],
        [0.82, 0.02],
        [0.82, 0.14],
        [0.79, 0.21],
        [0.75, 0.248],
        [0.65, 0.284],
        [0.4, 0.31],
        [0, 0.318],
      ],
      shell,
      0.5,
    )
    disk(0.815, 0.002, 0.046, trim, 0.5)
    disk(0.776, -0.12, -0.055, dark, 0)
    disk(0.766, -0.1, -0.073, copper, 0)
    disk(0.55, -0.15, -0.116, foam, 0)
    disk(0.335, -0.17, -0.148, trim, 0)
    disk(0.275, -0.184, -0.165, dark, 0)
    form(
      [
        [0.48, -0.145],
        [0.45, -0.2],
        [0.44, -0.37],
        [0.45, -0.43],
        [0.49, -0.479],
        [0.57, -0.495],
        [0.666, -0.486],
        [0.735, -0.45],
        [0.784, -0.39],
        [0.8, -0.29],
        [0.798, -0.21],
        [0.765, -0.15],
        [0.68, -0.131],
        [0.48, -0.145],
      ],
      soft,
      -0.39,
    )
    form(
      [
        [0.5, -0.139],
        [0.75, -0.139],
        [0.75, -0.122],
        [0.5, -0.122],
        [0.5, -0.139],
      ],
      shell,
      -0.39,
    )
    for (let i = 0; i < 2; i++) {
      const y = 0.072 - i * 0.295
      const m = mesh(
        rig,
        new THREE.CylinderGeometry(0.116, 0.116, 0.32, segments / 2),
        shell,
        sign * 1.36,
        y,
      )
      m.scale.z = 1.44
      const cap = mesh(
        rig,
        new THREE.CylinderGeometry(0.119, 0.119, 0.029, segments / 2),
        i ? trim : copper,
        sign * 1.36,
        y + 0.15,
      )
      cap.scale.z = 1.44
    }
    for (const j of [-1, 1]) {
      const button = mesh(
        ear,
        new THREE.CylinderGeometry(0.043, 0.043, 0.042, 12),
        j === 1 ? trim : dark,
        0.14 * sign,
        -0.2 + j * 0.08,
        0.632,
      )
      button.rotation.x = PI / 2
      parts.push({ o: button, base: 0.14 * sign, delta: 0.5 * sign })
    }
    const jack = mesh(ear, new THREE.SphereGeometry(0.046, 10, 6), dark, sign * 0.113, -0.813)
    jack.scale.set(1, 0.6, 2)
    parts.push({ o: jack, base: sign * 0.113, delta: 0.5 * sign })
  }
  return {
    rig,
    expand(k) {
      parts.forEach((p) => (p.o.position.x = (p.base || 0) + k * p.delta))
    },
    color(i) {
      shell.color.set([0x393a40, 0xe6d6c0, 0x304674][i])
      soft.color.set([0x191a20, 0xc8b8a4, 0x142038][i])
      trim.color.set([0x797982, 0xceb58b, 0x718ab8][i])
    },
  }
}

// CPU rasterization with a depth buffer and interpolated lighting for browsers without WebGL.
function software(canvas, scene, camera) {
  const ctx = canvas.getContext('2d'),
    cache = new Map(),
    mat = new THREE.Matrix4(),
    normalMatrix = new THREE.Matrix3()
  const p = new THREE.Vector3(),
    n = new THREE.Vector3(),
    vp = new THREE.Matrix4()
  let frame, depth
  return () => {
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    const w = canvas.width,
      h = canvas.height
    if (frame?.width !== w || frame?.height !== h) {
      frame = ctx.createImageData(w, h)
      depth = new Float32Array(w * h)
    }
    const pix = frame.data
    pix.fill(0)
    depth.fill(Infinity)
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    scene.traverse((obj) => {
      if (!obj.isMesh) return
      const geo = obj.geometry,
        { position, normal } = geo.attributes,
        idx = geo.index.array
      const c = obj.material.color.clone().convertLinearToSRGB(),
        m = obj.material.metalness
      const v = cache.get(geo) || new Float32Array(position.count * 6)
      cache.set(geo, v)
      mat.multiplyMatrices(vp, obj.matrixWorld)
      normalMatrix.getNormalMatrix(obj.matrixWorld)
      for (let i = 0, j = 0; i < position.count; i++, j += 6) {
        p.fromBufferAttribute(position, i).applyMatrix4(mat)
        n.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).normalize()
        v[j] = ((p.x + 1) * w) / 2
        v[j + 1] = ((1 - p.y) * h) / 2
        v[j + 2] = p.z
        const l = n.y * 0.68 - n.x * 0.49 + n.z * 0.51
        const reflect =
          Math.pow(Math.max(0, n.y * 0.39 - n.x * 0.32 + n.z * 0.86), 15) * (0.05 + m * 0.8)
        const light = 0.46 + 0.58 * Math.max(l, 0) + 0.07 * Math.max(n.y, 0)
        const edge = Math.pow(Math.max(0, 1 - Math.abs(n.z)), 3) * (0.13 + m * 0.28)
        v[j + 3] = 255 * (c.r * light + reflect + edge * 0.77)
        v[j + 4] = 255 * (c.g * light + reflect + edge * 0.8)
        v[j + 5] = 255 * (c.b * light + reflect + edge)
      }
      for (let j = 0; j < idx.length; j += 3) {
        const a = 6 * idx[j],
          b = 6 * idx[j + 1],
          d = 6 * idx[j + 2]
        const x0 = v[a],
          y0 = v[a + 1],
          x1 = v[b],
          y1 = v[b + 1],
          x2 = v[d],
          y2 = v[d + 1]
        const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if (area >= -0.00001) continue
        const bx = (y2 - y0) / area,
          by = (x0 - x2) / area,
          cx = (y0 - y1) / area,
          cy = (x1 - x0) / area
        const minX = Math.max(0, Math.ceil(Math.min(x0, x1, x2))),
          maxX = Math.min(w - 1, Math.max(x0, x1, x2))
        const minY = Math.max(0, Math.ceil(Math.min(y0, y1, y2))),
          maxY = Math.min(h - 1, Math.max(y0, y1, y2))
        for (let y = minY; y <= maxY; y++) {
          let u = (minX - x0) * bx + (y - y0) * by,
            r = (minX - x0) * cx + (y - y0) * cy
          for (let x = minX, k = y * w + x; x <= maxX; x++, k++, u += bx, r += cx) {
            const s = 1 - u - r
            if (s < -0.00001 || r < -0.00001 || u < -0.00001) continue
            const z = s * v[a + 2] + u * v[b + 2] + r * v[d + 2]
            if (z >= depth[k]) continue
            depth[k] = z
            for (let f = 0; f < 3; f++)
              pix[k * 4 + f] = s * v[a + f + 3] + u * v[b + f + 3] + r * v[d + f + 3]
            pix[k * 4 + 3] = 255
          }
        }
      }
    })
    ctx.putImageData(frame, 0, 0)
  }
}
window.startStudio = function (root, motion, icon) {
  const q = (s) => root.querySelector(s)
  const view = q('.viewport'),
    stage = q('.stage'),
    modal = root.closest('dialog')
  let canvas = document.createElement('canvas')
  view.append(canvas)
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(35, 1, 0.01, 120)
  let renderer,
    env,
    pmrem,
    disposed = false,
    anim,
    arURL,
    session
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
    if (context) {
      renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
      const room = new RoomEnvironment()
      pmrem = new THREE.PMREMGenerator(renderer)
      env = pmrem.fromScene(room, 0.045)
      scene.environment = env.texture
      scene.environmentIntensity = 0.78
      room.dispose()
      pmrem.dispose()
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8))
    }
  } catch {
    renderer?.dispose()
    renderer = null
    canvas.remove()
    canvas = document.createElement('canvas')
    view.append(canvas)
  }
  const model = headphones(renderer ? 72 : 48),
    rig = model.rig
  scene.add(rig)
  for (const [color, intensity, x, y, z] of [
    [0xf0f5ff, 2.2, -3, 4, 3],
    [0xbaaaff, 3.7, 3, 2, -2],
    [0xffffff, 0.8, -1, -3, 2],
  ]) {
    const light = new THREE.DirectionalLight(color, intensity)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const paint = renderer ? () => renderer.render(scene, cam) : software(canvas, scene, cam)
  const spin = q('#spin'),
    expand = q('#explode'),
    full = q('.full')
  const finishes = [...q('#finishes').children]
  let yaw = -0.73,
    tilt = 0.16,
    velocity = 0,
    zoom = 1,
    zoomNow = 1,
    explode = 0,
    ev = 0,
    expanded = false,
    spinning = false
  let dirty = true,
    distance = 7,
    held = null,
    prev,
    mode = 0,
    scrollTilt = 0
  function setSpin(v) {
    spinning = v
    spin.setAttribute('aria-pressed', v)
    spin.innerHTML = v ? icon('pause') + 'Stop' : icon('rotate-3d') + 'Spin'
    velocity = 0
  }
  function resize() {
    const w = Math.max(2, view.clientWidth),
      h = Math.max(2, view.clientHeight)
    if (renderer) renderer.setSize(w, h, false)
    else {
      const k = Math.min(1.6, 950 / w)
      canvas.width = w * k
      canvas.height = h * k
    }
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    distance = 7.1 / Math.min(cam.aspect, 1)
    dirty = true
  }
  const obs = new ResizeObserver(resize)
  obs.observe(view)
  resize()
  function tick(t) {
    if (disposed) return
    anim = requestAnimationFrame(tick)
    if (session) return
    const dt = clamp((t - (prev || t - 16)) / 16.67, 0.05, 2)
    if (!renderer && prev && t - prev < 37) return
    prev = t
    if (!held && (spinning || Math.abs(velocity) > 0.0002)) {
      yaw += dt * (spinning ? 0.012 : velocity)
      velocity *= Math.pow(0.91, dt)
      dirty = true
    }
    const dest = Number(expanded)
    if (Math.abs(explode - dest) > 0.001 || Math.abs(ev) > 0.001 || Math.abs(zoom - zoomNow) > 0.001) {
      ev += (dest - explode) * 0.095 * dt
      ev *= Math.pow(0.64, dt)
      explode += ev * dt
      zoomNow += (zoom - zoomNow) * 0.19 * dt
      if (!motion) {
        explode = dest
        ev = 0
        zoomNow = zoom
      }
      dirty = true
    }
    if (!dirty) return
    model.expand(explode)
    rig.rotation.set(tilt + scrollTilt, yaw, -0.085, 'XYZ')
    cam.position.z = (distance * (1 + 0.13 * explode)) / zoomNow
    paint()
    stage.classList.remove('loading')
    dirty = false
  }
  function color(i) {
    mode = i
    model.color(i)
    dirty = true
    finishes.forEach((b, n) => b.setAttribute('aria-pressed', n === i))
    if (arURL) {
      URL.revokeObjectURL(arURL)
      arURL = null
      arSetup()
    }
  }
  finishes.forEach((b, n) => (b.onclick = () => color(n)))
  spin.onclick = () => setSpin(!spinning)
  expand.onclick = () => {
    expanded = !expanded
    expand.setAttribute('aria-pressed', expanded)
    dirty = true
  }
  const magnify = (d) => {
    zoom = clamp(zoom + d, 0.7, 1.72)
    dirty = true
  }
  q('#enlarge').onclick = () => magnify(0.16)
  q('#shrink').onclick = () => magnify(-0.16)
  full.onclick = () => {
    const wide = modal.classList.toggle('enlarged')
    modal.scrollTop = 0
    full.title = wide ? 'Shrink viewer' : 'Expand viewer'
    full.setAttribute('aria-label', full.title)
    full.innerHTML = icon(wide ? 'minimize' : 'maximize')
  }
  const reset = () => {
    color(0)
    yaw = -0.73
    tilt = 0.16
    zoom = 1
    setSpin(false)
    if (expanded) expand.click()
    dirty = true
  }
  q('#restore').onclick = reset
  view.onpointerdown = (e) => {
    setSpin(false)
    held = e
    view.setPointerCapture(e.pointerId)
    view.focus({ preventScroll: true })
  }
  view.onpointermove = (e) => {
    if (!held || held.pointerId !== e.pointerId) return
    const dx = (e.clientX - held.clientX) * 0.014
    yaw += dx
    tilt = clamp(tilt + (e.clientY - held.clientY) * 0.012, -1.48, 1.48)
    velocity = motion ? clamp((dx * 16) / Math.max(8, e.timeStamp - held.timeStamp), -0.12, 0.12) : 0
    held = e
    dirty = true
  }
  view.onpointercancel = view.onpointerup = (e) => {
    if (held && e.timeStamp - held.timeStamp > 80) velocity = 0
    held = null
  }
  view.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', '+', '=', '-'].includes(e.key))
      return
    e.preventDefault()
    setSpin(false)
    if (e.key === 'Home') reset()
    if (e.key === 'ArrowLeft') yaw -= 0.22
    if (e.key === 'ArrowRight') yaw += 0.22
    if (e.key === 'ArrowUp') tilt = Math.max(-1.48, tilt - 0.18)
    if (e.key === 'ArrowDown') tilt = Math.min(1.48, tilt + 0.18)
    if ('+-='.includes(e.key)) magnify(e.key === '-' ? -0.15 : 0.15)
    dirty = true
  }
  modal.onscroll = () => {
    if (motion) {
      scrollTilt = Math.min(0.18, modal.scrollTop * 0.0008)
      dirty = true
    }
  }
  function arSetup() {
    const box = q('.ar')
    box.replaceChildren()
    const a = document.createElement('a')
    if (a.relList.supports?.('ar')) {
      const b = document.createElement('button')
      b.textContent = 'Prepare AR preview'
      box.append(b)
      b.onclick = async () => {
        b.textContent = 'Preparing…'
        b.disabled = true
        try {
          const copy = new THREE.Scene(),
            m = headphones(40)
          m.color(mode)
          m.rig.scale.setScalar(0.057)
          m.rig.position.y = 0.095
          copy.add(m.rig)
          const file = await new USDZExporter().parseAsync(copy)
          if (disposed || !b.isConnected) return
          arURL = URL.createObjectURL(new Blob([file], { type: 'model/vnd.usdz+zip' }))
          a.href = arURL
          a.rel = 'ar'
          a.append(document.createElement('img'), 'View in AR')
          a.firstChild.alt = ''
          box.replaceChildren(a)
        } catch {
          b.disabled = false
          b.textContent = 'AR unavailable · Retry'
        }
      }
    } else if (renderer && navigator.xr)
      navigator.xr
        .isSessionSupported('immersive-ar')
        .then((ok) => {
          if (!ok || disposed) return
          const b = document.createElement('button')
          b.textContent = 'View in AR'
          box.append(b)
          b.onclick = async () => {
            try {
              session = await navigator.xr.requestSession('immersive-ar')
              if (disposed) {
                session.end()
                return
              }
              session.addEventListener('end', () => {
                renderer.setAnimationLoop(null)
                renderer.xr.enabled = false
                rig.scale.setScalar(1)
                rig.position.set(0, 0, 0)
                session = null
                cam.position.set(0, 0, 7)
                cam.rotation.set(0, 0, 0)
                resize()
              })
              renderer.xr.enabled = true
              renderer.xr.setReferenceSpaceType('local')
              await renderer.xr.setSession(session)
              rig.position.set(0, 0, -0.56)
              rig.scale.setScalar(0.057)
              renderer.setAnimationLoop(() => renderer.render(scene, cam))
            } catch {
              session?.end()
              session = null
              b.textContent = 'AR unavailable · Retry'
            }
          }
        })
        .catch(() => {})
  }
  arSetup()
  anim = requestAnimationFrame(tick)
  return () => {
    disposed = true
    session?.end()
    cancelAnimationFrame(anim)
    obs.disconnect()
    modal.onscroll = null
    if (arURL) URL.revokeObjectURL(arURL)
    env?.dispose()
    rig.traverse((m) => {
      m.geometry?.dispose()
      m.material?.dispose()
    })
    renderer?.dispose()
    renderer?.forceContextLoss()
  }
}
