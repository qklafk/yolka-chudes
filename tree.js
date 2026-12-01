// Keep the tree and its interactive decorations in the same coordinate system.
function paintCalendarTree(canvas, ornaments) {
  const stage = canvas.parentElement
  const { width: stageWidth, height: stageHeight } = stage.getBoundingClientRect()
  if (!stageWidth || !stageHeight) return

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  const width = 640
  const height = 576
  const panel = stage.parentElement
  const expanded = document.fullscreenElement === panel || panel.classList.contains('tree-expanded')
  const scale = Math.min(stageWidth / (expanded ? 568 : width), stageHeight / height)
  const insetX = (stageWidth - width * scale) / 2
  const insetY = (stageHeight - height * scale) / 2
  const leftEdge = -insetX / scale
  const rightEdge = width - leftEdge
  const topEdge = -insetY / scale
  const bottomEdge = height - topEdge

  ornaments.style.setProperty('--scene-width', width * scale + 'px')
  ornaments.style.setProperty('--scene-height', height * scale + 'px')
  canvas.width = Math.round(stageWidth * pixelRatio)
  canvas.height = Math.round(stageHeight * pixelRatio)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(canvas.width / stageWidth, canvas.height / stageHeight)
  ctx.translate(insetX, insetY)
  ctx.scale(scale, scale)
  let seed = 164303
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function path(points) {
    ctx.beginPath()
    ctx.moveTo(...points[0])
    for (const point of points.slice(1)) ctx.lineTo(...point)
    ctx.closePath()
  }

  function dot(x, y, radius, color) {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }

  function star(x, y, radius, fill, inner = .44) {
    const points = Array.from({ length: 10 }, (_, index) => {
      const angle = index * Math.PI / 5 - Math.PI / 2
      const length = index % 2 ? radius * inner : radius
      return [x + Math.cos(angle) * length, y + Math.sin(angle) * length]
    })
    path(points)
    ctx.fillStyle = fill
    ctx.fill()
  }

  const sky = ctx.createRadialGradient(320, 276, 12, 320, 276, 410)
  sky.addColorStop(0, '#28503d')
  sky.addColorStop(.55, '#153d32')
  sky.addColorStop(1, '#0b2a25')
  ctx.fillStyle = sky
  ctx.fillRect(leftEdge, topEdge, rightEdge - leftEdge, bottomEdge - topEdge)

  for (let index = Math.floor(leftEdge / 18); index < Math.ceil(rightEdge / 18) + 2; index++) {
    const x = index * 18 + random() * 18 - 12
    const base = 517 + random() * 29
    const size = 38 + random() * 116
    const half = size * .29
    path([[x, base - size], [x + half * .5, base - size * .65], [x + half * .39, base - size * .66], [x + half * .77, base - size * .32], [x + half * .58, base - size * .35], [x + half, base], [x - half, base], [x - half * .58, base - size * .35], [x - half * .77, base - size * .32], [x - half * .39, base - size * .66], [x - half * .5, base - size * .65]])
    ctx.fillStyle = index % 2 ? '#0d2f29b0' : '#1f4a3db0'
    ctx.fill()
  }
  const flakes = Math.min(1400, Math.round(310 * (rightEdge - leftEdge) * (bottomEdge - topEdge) / (width * height)))
  for (let index = 0; index < flakes; index++) {
    const x = leftEdge + random() * (rightEdge - leftEdge)
    const y = topEdge + random() * (bottomEdge - topEdge)
    dot(x, y, .35 + random() * 1.65, index % 6 === 0 ? '#f5e1afae' : '#dfe9c54a')
  }
  for (const [x, y, r] of [[152, 135, 8], [481, 99, 11], [541, 211, 7], [113, 270, 10], [525, 335, 6], [91, 371, 6], [223, 71, 5], [400, 47, 5], [578, 126, 5]]) {
    star(x, y, r, '#ebcc83c0', .2)
  }

  ctx.beginPath()
  const snowLeft = Math.min(0, leftEdge)
  const snowRight = Math.max(width, rightEdge)
  ctx.moveTo(snowLeft, 516)
  ctx.bezierCurveTo(snowLeft * .7, 505, snowLeft * .24, 540, 0, 532)
  ctx.bezierCurveTo(117, 502, 192, 510, 289, 524)
  ctx.bezierCurveTo(439, 542, 500, 485, 640, 513)
  ctx.bezierCurveTo(width + (snowRight - width) * .35, 523, width + (snowRight - width) * .7, 494, snowRight, 513)
  ctx.lineTo(snowRight, bottomEdge)
  ctx.lineTo(snowLeft, bottomEdge)
  const snow = ctx.createLinearGradient(0, 500, 0, Math.max(height, bottomEdge))
  snow.addColorStop(0, '#b8cdb5')
  snow.addColorStop(1, '#477261')
  ctx.fillStyle = snow
  ctx.fill()

  ctx.fillStyle = '#856045'
  ctx.fillRect(303, 449, 34, 79)
  ctx.fillStyle = '#b08a55'
  ctx.fillRect(310, 460, 7, 62)

  function bough(top, bottom, spread) {
    const branchHeight = bottom - top
    const rightEdge = Array.from({ length: 25 }, (_, index) => {
      const progress = (index + 1) / 25
      const edge = spread * Math.pow(progress, 1.18)
      const needle = .78 + random() * .23
      return [320 + edge * needle, top + progress * branchHeight]
    })
    const hem = Array.from({ length: 31 }, (_, index) => {
      const progress = (index + 1) / 31
      return [320 + spread * (1 - 2 * progress), bottom + Math.sin(progress * Math.PI) * 18 + random() * 11]
    })
    const leftEdge = rightEdge.slice().reverse().map(([x, y]) => [640 - x, y + random() * 5])
    path([[320, top], ...rightEdge, ...hem, ...leftEdge])
    const gradient = ctx.createLinearGradient(270, top, 425, bottom)
    gradient.addColorStop(0, '#609259')
    gradient.addColorStop(.48, '#386f4b')
    gradient.addColorStop(1, '#174532')
    ctx.fillStyle = gradient
    ctx.shadowColor = '#071e15b0'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 8
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.save()
    ctx.clip()
    for (let index = 0; index < 1800; index++) {
      const y = top + random() * (branchHeight + 20)
      const limit = spread * Math.min(1, (y - top) / branchHeight)
      const x = 320 + (random() * 2 - 1) * limit
      const length = 2 + random() * 18
      ctx.strokeStyle = ['#d4d49031', '#a8cf7941', '#092f253d', '#132e264d'][index % 4]
      ctx.lineWidth = .55 + random() * 1.2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (x < 320 ? -1 : 1) * length, y + length * .46)
      ctx.stroke()
    }
    ctx.restore()
  }

  for (const [top, bottom, spread] of [[255, 478, 238], [212, 423, 209], [169, 366, 176], [132, 309, 145], [104, 253, 115], [80, 196, 81], [71, 145, 53]]) {
    bough(top, bottom, spread)
  }

  for (const [left, y, arc] of [[284, 151, 24], [254, 200, 30], [223, 253, 31], [186, 307, 30], [152, 364, 35], [120, 420, 40]]) {
    const right = 640 - left
    ctx.beginPath()
    ctx.moveTo(left, y)
    ctx.quadraticCurveTo(320, y + arc * 1.6, right, y - 10)
    ctx.strokeStyle = '#ecc67c88'
    ctx.lineWidth = 1.6
    ctx.stroke()
    const lights = Math.round((right - left) / 16)
    for (let index = 1; index < lights; index++) {
      const t = index / lights
      const lx = left + (right - left) * t
      const ly = y + 3.2 * (1 - t) * t * arc - 10 * t * t
      ctx.shadowColor = '#ffd36e'
      ctx.shadowBlur = 10
      dot(lx, ly, 1.5 + random() * 1.5, ['#fedb8b', '#e88d63', '#fdf1bc'][index % 3])
      ctx.shadowBlur = 0
    }
  }

  const halo = ctx.createRadialGradient(320, 66, 4, 320, 66, 45)
  halo.addColorStop(0, '#ffe29a86')
  halo.addColorStop(1, '#ffe29a00')
  dot(320, 66, 45, halo)
  ctx.shadowColor = '#ffcb5d'
  ctx.shadowBlur = 20
  star(320, 67, 27, '#eab963')
  ctx.shadowBlur = 0
  star(320, 65, 20, '#ffebad')

  const gifts = [
    [83, 521, 53, 46, '#9d3632'], [162, 527, 60, 42, '#b68046'],
    [241, 521, 62, 54, '#ad4d3e'], [320, 530, 63, 49, '#3b7560'],
    [399, 521, 60, 52, '#a57b43'], [478, 527, 61, 43, '#a63e39'],
    [557, 521, 54, 45, '#3e7762'],
  ]
  for (const [x, y, w, h, color] of gifts) {
    const top = y - h / 2
    const left = x - w / 2
    ctx.fillStyle = '#123b2e58'
    ctx.fillRect(left + 3, top + 6, w, h)
    ctx.fillStyle = color
    ctx.fillRect(left, top, w, h)
    ctx.fillStyle = '#ffe3a689'
    ctx.fillRect(x - 4, top, 8, h)
    ctx.fillRect(left - 2, top + 4, w + 4, 5)
    ctx.strokeStyle = '#e9c278'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, top + 2)
    ctx.bezierCurveTo(x - 26, top - 7, x - 11, top - 25, x, top + 2)
    ctx.bezierCurveTo(x + 25, top - 7, x + 12, top - 25, x, top + 2)
    ctx.stroke()
  }
}

const treeCanvas = document.getElementById('tree')
const treeOrnaments = document.getElementById('ornaments')
const redrawCalendarTree = () => paintCalendarTree(treeCanvas, treeOrnaments)
new ResizeObserver(redrawCalendarTree).observe(treeCanvas.parentElement)
redrawCalendarTree()
