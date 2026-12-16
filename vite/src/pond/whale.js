const { sin, cos, PI } = Math

function paint(ctx, d, fill, stroke, width = 1) {
  const path = typeof d === 'string' ? new Path2D(d) : d
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill(path)
  }
  if (stroke) {
    ctx.lineWidth = width
    ctx.strokeStyle = stroke
    ctx.stroke(path)
  }
  return path
}

function blend(ctx, x, y, x2, y2, ...colors) {
  const g = ctx.createLinearGradient(x, y, x2, y2)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

function haze(ctx, x, y, w, h, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(w, h)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  const opacity = parseInt(color.slice(7) || 'ff', 16)
  g.addColorStop(.48, color.slice(0, 7) + Math.round(opacity * .27).toString(16).padStart(2, '0'))
  g.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = g
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

function dot(ctx, x, y, radius, color) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}

let glint
function star(ctx, x, y, size, color) {
  glint ??= new Path2D('M0 -1 Q.06 -.1 .68 0 Q.06 .1 0 1 Q-.06 .1 -.68 0 Q-.06 -.1 0 -1')
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  paint(ctx, glint, color)
  ctx.restore()
}

// Pre-render the fine details once. The spine and the trailing edges move independently.
function texture(x, y, width, height, draw) {
  const image = document.createElement('canvas')
  image.width = width * 1.5
  image.height = height * 1.5
  const ctx = image.getContext('2d')
  ctx.scale(1.5, 1.5)
  ctx.translate(-x, -y)
  draw(ctx)
  return target => target.drawImage(image, x, y, width, height)
}

function stardust(ctx, count, left, top, width, height) {
  for (let i = 0; i < count; i++) {
    const x = left + Math.random() * width
    const y = top + Math.random() * height
    const r = Math.random() ** 5
    dot(ctx, x, y, .4 + 1.4 * r, i % 3 ? '#b6faff80' : '#fbdeffc0')
    if (r > .953) {
      haze(ctx, x, y, 17, 15, '#74edffad')
      star(ctx, x, y, i % 2 ? 6 : 10, '#fffef4')
    }
  }
}

function skin(ctx) {
  ctx.fillStyle = blend(ctx, 0, -140, 40, 148, '#58f4ff', '#267ab6', '#151f72', '#453899', '#a68bed')
  ctx.fillRect(-444, -200, 1000, 448)
  haze(ctx, 352, -124, 273, 116, '#84fff4ed')
  haze(ctx, 297, -44, 118, 102, '#112051eb')
  haze(ctx, -316, -56, 225, 251, '#9780f7be')
  haze(ctx, 99, -37, 260, 109, '#2d79e0ac')
  // A winding luminous nebula rather than a uniform scatter of points.
  for (let i = 0; i < 860; i++) {
    const x = 911 * Math.random() - 410
    const y = -x * .16 + 22 * sin(x / 60) + (Math.random() - .5) * (58 + 30 * cos(x / 24))
    const r = 1 + Math.random() ** 3 * 47
    haze(ctx, x, y, r * 1.36, r, ['#70e6ff47', '#726eff72', '#f5a2fd52'][i % 3])
  }
  stardust(ctx, 1600, -430, -155, 970, 340)
  // Backlight across the rostrum and the ridges of the snout.
  paint(ctx, 'M-146 -7 C-7 6 218 -172 503 -80 C280 -181 98 -135 -146 -7',
    blend(ctx, 145, -134, 160, -43, '#d9ffffb8', '#37edff00'))
  paint(ctx, 'M-105 -3 C89 -32 141 -149 407 -103', null, '#caffff68', 1.5)
  paint(ctx, 'M242 -109 Q364 -139 494 -77 Q348 -119 242 -109', '#d0ffff9c')
  texture(-244, -84, 768, 242, throat)(ctx)
  paint(ctx, 'M492 -83 Q349 -90 272 -17 Q343 -70 492 -83', '#527edd9b')
  paint(ctx, 'M452 -74 Q383 -74 336 -43', null, '#abf5ffc9', 2)
  for (let i = 0; i < 18; i++) {
    const x = 493 - i * 8.3
    const y = -83 - 17 * sin(i * .2) - (i % 2) * 9
    const size = 2.2 + sin(i * 1.78)
    dot(ctx, x, y, size, '#2d77aaab')
    dot(ctx, x, y - 1.7, size * .74, '#b4fff5')
  }
  // Eye and brow.
  haze(ctx, 243, -13, 48, 35, '#111864f5')
  paint(ctx, 'M198 -9 Q226 -10 239 -20 Q248 -26 265 -15 Q248 -35 225 -21Z', '#6391cf')
  paint(ctx, 'M209 -6 Q235 -5 255 -13 Q247 4 209 -6', '#8eecef')
  dot(ctx, 244, -12, 9, '#0b164e')
  dot(ctx, 244, -12, 6.9, '#fed692')
  dot(ctx, 244, -13, 5.3, '#130e43')
  dot(ctx, 246, -16, 2.6, '#fffdfa')
  haze(ctx, 245, -13, 19, 19, '#ffcf9948')
  haze(ctx, 85, 52, 140, 69, '#342b8ee8')
}

// Pleated throat, with narrow grooves fanning out towards the abdomen.
function throat(ctx) {
  const belly = 'M513 -78 C461 -61 312 -27 277 -9 C188 61 -5 104 -241 83'
  paint(ctx, belly + ' L-188 241 H530 Z', blend(ctx, 252, -42, 292, 120,
    '#5c5fd1', '#d9feff', '#8cd4fc', '#9494ea', '#7558da'))
  for (let i = 0; i < 13; i++) {
    const u = i / 12
    const d = `M${503 - 211 * u} ${-70 + 60 * u}
      C${361 - 100 * u} ${45 - 28 * u} ${142 - 112 * u} ${152 - 61 * u} -234 ${121 - 34 * u}`
    paint(ctx, d, null, '#325bab8f', 2.1)
    ctx.translate(0, -2.4)
    paint(ctx, d, null, '#e8fffba6', 1.6)
    ctx.translate(0, 2.4)
  }
  paint(ctx, belly, null, '#1c3275', 4)
  paint(ctx, 'M511 -75 C432 -52 305 -28 275 -2', null, '#edffff', 3)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = blend(ctx, -200, 0, 65, 0, '#0000', '#000')
  ctx.fillRect(-244, -84, 768, 242)
}

function flipper(ctx) {
  const wing = paint(ctx, 'M27 -12 C6 -23 -31 -5 -58 11 C-108 36 -144 70 -153 82 Q-164 86 -167 94 Q-191 107 -194 115 Q-217 130 -224 138 C-251 153 -278 181 -317 184 Q-268 209 -204 177 Q-182 175 -156 160 Q-122 155 -97 136 Q-62 125 -45 103 Q-13 89 -7 71 C15 57 31 28 32 4',
    blend(ctx, -156, 35, -102, 146, '#302776', '#375fbb', '#82d5ff', '#f8faff'), '#9af6ffb7', 2.1)
  ctx.clip(wing)
  haze(ctx, -253, 183, 109, 88, '#d08fff')
  haze(ctx, -78, 88, 114, 55, '#70feff8c')
  for (let i = 0; i < 11; i++) {
    paint(ctx, `M${7 - i * 4} ${i * 3} Q${-82 - i * 7} ${113 - i * 6} -275 191`,
      null, i % 3 ? '#e3ffff5b' : '#09287951', 1 + i * .15)
  }
  stardust(ctx, 320, -314, -19, 350, 215)
  paint(ctx, 'M-298 186 Q-131 129 6 40 Q-108 171 -298 186', '#ecfaff77')
}

function flukes(ctx) {
  const path = paint(ctx, 'M-13 30 C-49 -19 -143 -4 -190 -64 Q-146 -51 -110 -64 Q-89 -72 -67 -69 Q-40 -73 -21 -62 Q-7 -60 0 -46 Q8 -61 19 -62 Q45 -75 70 -72 Q94 -77 116 -67 Q145 -62 186 -67 C122 -17 61 -25 14 30',
    blend(ctx, -10, -74, 1, 26, '#eddbff', '#7579e6', '#2454a4', '#5b6bce'), '#a5f5ff', 2.2)
  ctx.clip(path)
  haze(ctx, 111, -54, 163, 68, '#8dfdf9d6')
  haze(ctx, -152, -57, 109, 84, '#de9affba')
  for (const side of [1, -1]) {
    ctx.scale(side, 1)
    for (let i = 0; i < 12; i++) {
      paint(ctx, `M0 34 Q${9 + i * 3} ${-44 + i * 3} ${14 + i * 14} ${-69 - i}`,
        null, i % 3 ? '#ecffff83' : '#3a4b9e82', 1.7)
    }
  }
  stardust(ctx, 240, -170, -76, 340, 106)
}

function swim(ctx, beat, body, fin, tail) {
  const wave = sin(beat)
  const y = -46 + wave * 53
  const rise = 30 * sin(beat + .9)
  const waist = 97 + wave * 12 + rise * .44
  const back = `M-389 ${y + 6} C-331 ${y + 84} -270 ${91 + rise} -142 6
    Q-114 -12 -134 -22 Q-103 -27 -81 -17 Q-59 -10 -15 -34
    C120 -110 217 -151 326 -130 Q351 -132 374 -125 Q423 -120 457 -108
    Q463 -112 469 -104 Q482 -103 488 -98 Q498 -98 501 -92 Q516 -89 514 -74`
  const outline = back + ` C481 2 300 103 111 123 Q72 131 25 124
    C-87 117 -150 ${waist + 26} -238 ${waist}
    C-295 ${waist - 18} -355 ${y + 103} -410 ${y + 21} Z`
  ctx.save()
  ctx.translate(102, 77)
  ctx.rotate(-.85 + .12 * cos(beat))
  ctx.scale(.53, .53)
  ctx.globalAlpha *= .58
  fin(ctx)
  ctx.restore()
  ctx.save()
  const shape = new Path2D(outline)
  ctx.clip(shape)
  body(ctx)
  paint(ctx, shape, null, '#c0faff80', 11)
  ctx.restore()
  paint(ctx, shape, null, '#e8e1ffca', 2)
  paint(ctx, back, null, '#aeffff', 3.4)
  ctx.save()
  ctx.translate(-407, y + 3)
  ctx.rotate(-.58 + .16 * cos(beat))
  ctx.scale(1, .88 + .19 * sin(beat - .8))
  tail(ctx)
  ctx.restore()
  ctx.save()
  ctx.translate(139, 45)
  ctx.rotate(-.12 + .13 * cos(beat + .4))
  fin(ctx)
  ctx.restore()
  ctx.globalCompositeOperation = 'screen'
  paint(ctx, 'M-129 55 L-79 24 L-8 26 L32 -11 L83 -5 L146 -55 L196 -53', null, '#e2f7ff60', 1.2)
  for (const [x, y] of [[-129, 55], [-79, 24], [-8, 26], [32, -11], [83, -5], [146, -55], [196, -53]]) {
    const r = 9 + 6 * sin(beat * 1.8 - x * .04)
    haze(ctx, x, y, 2 * r, 2 * r, '#67ceffc0')
    star(ctx, x, y, r, '#fffdf2')
  }
}

export function createWhale() {
  let body, fin, tail
  const stars = Array.from({ length: 112 }, () => ({
    u: Math.random(), drift: Math.random() * 2 * PI, size: Math.random() ** 3,
  }))
  return (ctx, width, height, t) => {
    if (t <= 0 || t >= 1) return
    body ??= texture(-444, -200, 1000, 448, skin)
    fin ??= texture(-325, -30, 370, 244, flipper)
    tail ??= texture(-200, -86, 400, 126, flukes)
    const u = t - .45
    const beat = u * PI * 4.8
    const portrait = width < height
    const angle = portrait ? -.86 : -.19
    const zoom = Math.min(width / (portrait ? 934 : 1330), height / (portrait ? 1160 : 850))
    const travel = 1100 * u + 4750 * u ** 3
    ctx.save()
    ctx.translate(width / 2, height / 2)
    ctx.rotate(angle)
    ctx.scale(zoom, zoom)
    ctx.translate(travel + 30, (portrait ? 10 : -16) + 28 * sin(beat - .6))
    ctx.rotate(.075 * sin(beat - 1.1))
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.globalAlpha *= Math.min(1, t * 6, (1 - t) * 5)
    ctx.globalCompositeOperation = 'screen'
    haze(ctx, 0, 0, 775, 395, '#225dfa8c')
    haze(ctx, -289, 51, 450, 243, '#993ef766')
    haze(ctx, 244, -40, 380, 199, '#1ae5ff99')
    for (let i = 0; i < 5; i++) {
      const y = 70 * sin(beat - i * .34)
      paint(ctx, `M-1140 ${y * 2} C-836 ${-243 + i * 48} -601 ${204 + y} -352 ${y} S87 -188 380 -38`,
        null, ['#68d9ff70', '#97ceff68', '#b992ff78', '#88f8ff57', '#d6a0ff4a'][i], 1.2)
    }
    for (const { u, drift, size } of stars) {
      const distance = (u + t * .6) % 1
      const fade = Math.min(1, distance * 12, (1 - distance) * 8)
      const x = 644 - 1690 * distance
      const y = sin(distance * PI * 3 + beat) * 69 + sin(drift) * (144 + 103 * distance)
      const r = size * (6 + 5 * sin(drift * 5 + beat * 2)) * fade
      dot(ctx, x, y, 1.7 * fade, '#a8faffb6')
      if (r > 2) {
        haze(ctx, x, y, r * 4, r * 4, '#8ceaff9c')
        star(ctx, x, y, r * 1.8, '#fffef1')
      }
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha *= .93
    swim(ctx, beat, body, fin, tail)
    ctx.restore()
  }
}
