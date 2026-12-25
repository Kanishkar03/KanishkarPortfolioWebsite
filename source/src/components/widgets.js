import land from '../data/coastlines.json'
export function activateWidgets(motion) {
  const $ = (s) => document.querySelector(s),
    isLight = () => document.documentElement.dataset.theme === 'light'

  // k-nearest neighbors, Euclidean distance in plot coordinates.
  const plot = $('#knn'),
    pen = plot.getContext('2d')
  const samples = [
    [60, 81, 0],
    [113, 187, 0],
    [170, 141, 0],
    [240, 236, 0],
    [280, 115, 0],
    [345, 143, 0],
    [205, 58, 0],
    [410, 52, 0],
    [361, 232, 1],
    [481, 121, 1],
    [561, 87, 1],
    [510, 244, 1],
    [620, 220, 1],
    [743, 188, 1],
    [693, 57, 1],
    [576, 156, 1],
  ]
  let query = [399, 174]
  function paintPlot() {
    const tone = isLight() ? '#141635' : '#fafaff'
    const colors = isLight() ? ['#6443c9', '#006e78'] : ['#ba9bff', '#63e9ea']
    pen.clearRect(0, 0, 800, 310)
    pen.fillStyle = isLight() ? '#33367a33' : '#c1caff38'
    for (let i = 16; i < 800; i += 32) for (let j = 10; j < 310; j += 32) pen.fillRect(i, j, 2, 2)
    const distance = (p) => Math.hypot(p[0] - query[0], p[1] - query[1])
    const nearest = [...samples].sort((a, b) => distance(a) - distance(b)).slice(0, 3)
    const votes = nearest.reduce((sum, p) => sum + p[2], 0),
      winner = Number(votes >= 2)
    pen.lineWidth = 3
    pen.setLineDash([7, 6])
    for (const [x, y, c] of nearest) {
      pen.strokeStyle = colors[c]
      pen.beginPath()
      pen.moveTo(x, y)
      pen.lineTo(...query)
      pen.stroke()
    }
    pen.setLineDash([])
    for (const point of samples) {
      const [x, y, c] = point,
        r = nearest.includes(point) ? 12 : 9
      pen.fillStyle = colors[c]
      pen.beginPath()
      if (c) pen.rect(x - r, y - r, 2 * r, 2 * r)
      else pen.arc(x, y, r, 0, Math.PI * 2)
      pen.fill()
    }
    pen.beginPath()
    pen.arc(...query, 19, 0, Math.PI * 2)
    pen.fillStyle = colors[winner]
    pen.strokeStyle = tone
    pen.lineWidth = 5
    pen.fill()
    pen.stroke()
    const msg = (winner ? 'Square' : 'Circle') + ' · ' + Math.max(votes, 3 - votes) + ' of 3 votes'
    if ($('output').textContent !== msg) $('output').textContent = msg
  }
  const bound = (n, a, b) => Math.min(b, Math.max(n, a))
  function positionQuery(x, y) {
    query = [bound(x, 24, 776), bound(y, 24, 286)]
    paintPlot()
  }
  function pointMove(e) {
    const r = plot.getBoundingClientRect()
    positionQuery(((e.clientX - r.left) * 800) / r.width, ((e.clientY - r.top) * 310) / r.height)
  }
  plot.onpointerdown = (e) => {
    plot.setPointerCapture(e.pointerId)
    pointMove(e)
  }
  plot.onpointermove = (e) => {
    if (plot.hasPointerCapture(e.pointerId)) pointMove(e)
  }
  plot.onkeydown = (e) => {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    positionQuery(
      query[0] + (e.key === 'ArrowLeft' ? -16 : e.key === 'ArrowRight' ? 16 : 0),
      query[1] + (e.key === 'ArrowUp' ? -16 : e.key === 'ArrowDown' ? 16 : 0),
    )
  }
  $('#reset-ml').onclick = () => positionQuery(399, 174)
  paintPlot()

  // Natural Earth coastlines are projected in 3D, clipping the hidden hemisphere.
  const globe = $('#globe'),
    brush = globe.getContext('2d'),
    rad = Math.PI / 180

  let longitude = 78.15,
    latitude = 11.65,
    grabbed,
    drag = 0,
    earthFrame
  function plotWorld() {
    const W = globe.width,
      H = globe.height,
      X = W * 0.5,
      Y = H * 0.5,
      R = Math.min(W * 0.4, H * 0.38)
    const sin = Math.sin,
      cos = Math.cos,
      c = cos(latitude * rad),
      s = sin(latitude * rad)
    function project(lon, lat) {
      const a = (lon - longitude) * rad,
        b = lat * rad
      const z = cos(a) * cos(b),
        y = sin(b)
      return [X + R * sin(a) * cos(b), Y - R * (c * y - s * z), c * z + s * y]
    }
    function trace(points) {
      let visible = false
      for (let i = 0; i < points.length; i += 2) {
        const [x, y, z] = project(points[i] / 10, points[i + 1] / 10)
        if (z >= 0) {
          if (visible) brush.lineTo(x, y)
          else brush.moveTo(x, y)
        }
        visible = z >= 0
      }
    }
    brush.clearRect(0, 0, W, H)
    const grad = brush.createRadialGradient(X - R * 0.18, Y + R * 0.15, 0, X, Y, R)
    grad.addColorStop(0, '#0e1034')
    grad.addColorStop(0.68, '#191c50')
    grad.addColorStop(0.95, '#51488f')
    grad.addColorStop(1, '#99adff')
    brush.beginPath()
    brush.arc(X, Y, R, 0, Math.PI * 2)
    brush.fillStyle = grad
    brush.shadowBlur = R * 0.26
    brush.shadowColor = '#856dff88'
    brush.fill()
    brush.shadowBlur = 0
    brush.lineWidth = R / 270
    brush.strokeStyle = '#cacaff45'
    brush.beginPath()
    for (let a = -180; a < 180; a += 15) {
      const points = []
      for (let b = -90; b <= 90; b += 3) points.push(a * 10, b * 10)
      trace(points)
      if (Math.abs(a) < 90) {
        points.length = 0
        for (let b = -180; b <= 180; b += 3) points.push(b * 10, a * 10)
        trace(points)
      }
    }
    brush.stroke()
    brush.beginPath()
    brush.strokeStyle = '#d5dbff'
    brush.lineWidth = R / 180
    land.forEach(trace)
    brush.stroke()
    const [x, y, z] = project(78.15, 11.65)
    if (z > 0) {
      brush.fillStyle = '#7affda'
      brush.shadowColor = '#43ffdc'
      brush.shadowBlur = 18
      brush.beginPath()
      brush.arc(x, y, R * 0.036, 0, Math.PI * 2)
      brush.fill()
      brush.shadowBlur = 0
      brush.beginPath()
      brush.arc(x, y, R * 0.084, 0, Math.PI * 2)
      brush.strokeStyle = '#7affdabf'
      brush.lineWidth = R / 130
      brush.stroke()
    }
  }
  function centerEarth() {
    cancelAnimationFrame(earthFrame)
    longitude = 78.15
    latitude = 11.65
    plotWorld()
  }
  $('#locate').onclick = centerEarth
  globe.onpointerdown = (e) => {
    cancelAnimationFrame(earthFrame)
    globe.setPointerCapture(e.pointerId)
    grabbed = e
    drag = 0
  }
  globe.onpointermove = (e) => {
    if (!grabbed) return
    drag = (grabbed.clientX - e.clientX) * 0.43
    longitude += drag
    latitude = bound(latitude + (e.clientY - grabbed.clientY) * 0.3, -88, 88)
    grabbed = e
    plotWorld()
  }
  globe.onlostpointercapture = () => {
    grabbed = null
    function step() {
      longitude += drag
      drag *= 0.91
      plotWorld()
      if (motion && Math.abs(drag) > 0.025) earthFrame = requestAnimationFrame(step)
    }
    if (motion) step()
  }
  globe.onkeydown = (e) => {
    if (e.key === 'Home') {
      e.preventDefault()
      centerEarth()
      return
    }
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    longitude += e.key === 'ArrowLeft' ? -12 : e.key === 'ArrowRight' ? 12 : 0
    latitude = bound(latitude + (e.key === 'ArrowDown' ? -10 : e.key === 'ArrowUp' ? 10 : 0), -88, 88)
    plotWorld()
  }
  const observer = new ResizeObserver(() => {
    globe.width = globe.clientWidth * 1.7
    globe.height = globe.clientHeight * 1.7
    plotWorld()
  })
  observer.observe(globe)

  return () => {
    observer.disconnect()
    cancelAnimationFrame(earthFrame)
  }
}
