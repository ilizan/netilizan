import { colours } from './shapes'

const tau = 2 * Math.PI

export function dot(ctx, x, y, r, colour) {
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fill()
}

export function glint(ctx, x, y, r, colour) {
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.quadraticCurveTo(x + .08*r, y - .07*r, x + .72*r, y)
  ctx.quadraticCurveTo(x + .09*r, y + .07*r, x, y + r)
  ctx.quadraticCurveTo(x - .08*r, y + .07*r, x - .72*r, y)
  ctx.quadraticCurveTo(x - .09*r, y - .07*r, x, y - r)
  ctx.fill()
}

// Prepaint soft additive lights. Avoid canvas shadowBlur for moving particles.
const lights = new Map()
export function glow(ctx, x, y, size, colour) {
  if (!lights.has(colour)) {
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 128
    const c = sprite.getContext('2d')
    const fill = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    fill.addColorStop(0, colour)
    fill.addColorStop(.17, colour + '99')
    fill.addColorStop(.47, colour + '37')
    fill.addColorStop(1, colour + '00')
    c.fillStyle = fill
    c.fillRect(0, 0, 128, 128)
    lights.set(colour, sprite)
  }
  ctx.drawImage(lights.get(colour), x - size, y - size, 2*size, 2*size)
}

function moon(ctx, x, y, r) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(r, r)
  glow(ctx, 0, 0, 3.1, '#e99374')
  ctx.fillStyle = '#fff1af'
  ctx.strokeStyle = '#ffcf7e'
  ctx.lineWidth = .04
  ctx.beginPath()
  ctx.arc(0, 0, 1, .23, 4.45)
  ctx.bezierCurveTo(-.76, -.26, .12, .68, .975, .228)
  ctx.fill()
  ctx.stroke()
  ctx.strokeStyle = '#ffebaf88'
  ctx.lineWidth = .023
  for (const [x, h] of [[-.61, 1.56], [-.15, 2.03], [.41, 1.42]]) {
    ctx.beginPath()
    ctx.moveTo(x, .72)
    ctx.lineTo(x, h)
    ctx.stroke()
    dot(ctx, x, h - .22, .043, '#ffda84')
    glint(ctx, x, h, .19, '#ffefa6')
  }
  glint(ctx, .35, -.48, .36, '#fffbc7')
  ctx.restore()
}

export function landscape(ctx, art, w, h, withMoon = true) {
  const unit = Math.min(w, h)
  const imageWidth = Math.max(w, h * 1.55)
  if (art?.naturalWidth) ctx.drawImage(art, (w - imageWidth)/2, 0, imageWidth, h)
  else {
    const gradient = ctx.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, '#070e30')
    gradient.addColorStop(.74, '#463582')
    gradient.addColorStop(1, '#142453')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)
  }
  // A stable sky, including on rotation and in the saved picture.
  let seed = 73
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < Math.min(1240, w*h / 820); i++) {
    const x = random() * w, y = random() * h * .67, r = random() ** 5
    ctx.globalAlpha = .22 + random() * .59
    dot(ctx, x, y, .42 + r * unit / 640, i % 4 ? '#d6dfff' : '#ffedb5')
    if (r > .87) glow(ctx, x, y, unit * .012, '#5695ff')
  }
  ctx.restore()
  if (withMoon) moon(ctx, w * .144, h * .207, unit * .048)
}

// Give the most colourful parts of the photograph the most say in its firework.
// Match against the game's five palettes so even dark photos produce bright light.
export function photoColour(photo, fallback) {
  if (!photo) return fallback
  const tiny = document.createElement('canvas')
  tiny.width = tiny.height = 16
  const ctx = tiny.getContext('2d')
  ctx.drawImage(photo, 0, 0, 16, 16)
  const pixels = ctx.getImageData(0, 0, 16, 16).data
  const weights = colours.map(() => 0)
  for (let i = 0; i < pixels.length; i += 4) {
    const [r,g,b,a] = pixels.subarray(i,i+4)
    const max = Math.max(r,g,b)
    const chroma = max - Math.min(r,g,b)
    if (a < 128 || chroma < 28) continue
    const hue = (360 + 60 * (r === max ? (g-b)/chroma : g === max ? 2+(b-r)/chroma : 4+(r-g)/chroma)) % 360
    const index = hue < 18 || hue >= 315 ? 0 : hue < 80 ? 2 : hue < 172 ? 3 : hue < 252 ? 1 : 4
    weights[index] += chroma ** 2
  }
  const best = Math.max(...weights)
  return best ? weights.indexOf(best) : fallback
}

export async function readPhoto(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const ratio = Math.min(1, 1080 / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio))
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function portrait(canvas, photo) {
  if (!canvas || !photo) return
  const ctx = canvas.getContext('2d')
  const size = Math.min(photo.width, photo.height)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(photo, (photo.width-size)/2, (photo.height-size)/2, size, size, 0, 0, canvas.width, canvas.height)
}

export function postcard(canvas, art, drawings, photos, greeting, message) {
  const ctx = canvas.getContext('2d')
  const { width: w, height: h } = canvas
  landscape(ctx, art, w, h, false)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  drawings.forEach(({ path, colour }, i) => {
    const [cx, cy] = [[174,214],[1266,214],[416,114],[1024,114],[720,96]][i]
    const r = [116,116,63,63,49][i]
    const [pink, white] = colours[colour]
    path.forEach(([x, y], j) => {
      const u = cx + r*x, v = cy + r*y
      glow(ctx, u, v, r*.13, pink)
      dot(ctx, u, v, 3.2, white)
      if (j % 11 === 0) glint(ctx, u, v, 12, '#fff8d2')
      const d = r * (1.15 + .22 * Math.sin(j * 43))
      dot(ctx, cx + d * Math.cos(j), cy + d * Math.sin(j), 2.1, pink)
    })
  })
  ctx.restore()
  ctx.save()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff0b5'
  ctx.shadowColor = '#cf6389'
  ctx.shadowBlur = 16
  ctx.font = '900 76px "Microsoft YaHei", "PingFang SC", sans-serif'
  ctx.fillText(greeting, w/2, 262, 766)
  ctx.font = 'bold 39px "Microsoft YaHei", "PingFang SC", sans-serif'
  ctx.fillStyle = '#fffcf4'
  ctx.fillText(message, w/2, 357, 1140)
  ctx.restore()
  const count = photos.length
  const cell = Math.min(334, 1230/count)
  photos.forEach((photo, i) => {
    const x = w/2 + (i - (count - 1)/2)*cell
    const ratio = Math.min((cell - 36) / photo.width, 208 / photo.height)
    const width = photo.width * ratio, height = photo.height * ratio
    ctx.save()
    ctx.translate(x, 520)
    ctx.rotate((i%2 ? 1 : -1)*.056)
    ctx.fillStyle = '#fff5d9'
    ctx.fillRect(-width/2-10, -height/2-10, width+20, height+31)
    ctx.drawImage(photo,-width/2,-height/2,width,height)
    glint(ctx, 0, -height/2 - 7, 32, '#ffce5c')
    ctx.restore()
  })
  if (!count) {
    for (let i = 0; i <= 46; i++) {
      const x = 110 + i * 26.5, y = 445 + 133 * Math.sin(i * Math.PI / 46)
      glow(ctx, x, y, 34, '#ff9941')
      glint(ctx, x, y, i%4 ? 10 : 23, '#fff8c8')
    }
  }
  ctx.strokeStyle = '#ffe6a08c'
  ctx.lineWidth = 3
  ctx.strokeRect(18, 18, w-36, h-36)
}

export function saveCard(canvas) {
  const link = document.createElement('a')
  link.download = '我的星愿烟花秀.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
