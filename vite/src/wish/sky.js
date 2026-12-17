import { colours, shapes } from './shapes'
import { landscape, glow, dot, glint } from './painting'

const { PI, sin, cos, min, max, random } = Math
const tau = 2 * PI
const clamp = v => min(1, max(0, v))
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))

function particles(path, quiet) {
  const rays = range(quiet ? 12 : 82, i => {
    const angle = tau * (i + random() * .65) / 82
    const r = (i % 3 ? .6 : 1.1) + random() * .58
    return [cos(angle)*r, sin(angle)*r, random()]
  })
  return { path, rays }
}

function streak(ctx, x0, y0, x1, y1, colour, width) {
  ctx.lineWidth = width
  ctx.strokeStyle = colour
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1, y1)
  ctx.stroke()
}

function lantern() {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 128
  const ctx = sprite.getContext('2d')
  glow(ctx, 64, 63, 64, '#ff8832')
  const paper = ctx.createLinearGradient(0, 42, 0, 95)
  paper.addColorStop(0, '#fa6248')
  paper.addColorStop(.55, '#ffb84a')
  paper.addColorStop(.84, '#fff6b1')
  paper.addColorStop(1, '#ff9148')
  ctx.fillStyle = paper
  ctx.beginPath()
  ctx.moveTo(41, 40)
  ctx.quadraticCurveTo(64, 22, 87, 40)
  ctx.lineTo(78, 90)
  ctx.quadraticCurveTo(64, 99, 50, 90)
  ctx.closePath()
  ctx.fill()
  streak(ctx, 49, 43, 55, 83, '#ffe79a9c', 4)
  dot(ctx, 64, 87, 6, '#fffac4')
  return sprite
}

export function createSky(canvas, art, quiet) {
  const ctx = canvas.getContext('2d')
  const sky = document.createElement('canvas')
  const light = lantern()
  const stars = range(57, i => [random(), random() * .61, 1 + random() * 5, i])
  const lanterns = range(12, i => [i/12, random(), random()*.7+.4])
  let w, h, unit, weather, time = 0
  let fireworks = []
  let lastBeat = -1
  let peak = 0
  let preview = 0

  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    unit = min(w, h)
    const ratio = min(devicePixelRatio || 1, 2, Math.sqrt(2500000 / (w*h)))
    sky.width = canvas.width = Math.round(w * ratio)
    sky.height = canvas.height = Math.round(h * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.lineCap = 'round'
    weather = null
    landscape(sky.getContext('2d'), art, sky.width, sky.height)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  art.addEventListener('load', resize)
  resize()

  function launch(drawing, callback, delay = 0, age = 0) {
    if (fireworks.length > 16) fireworks.shift()
    fireworks.push({
      ...drawing, ...particles(drawing.path, quiet),
      born: time + delay - age, callback,
      tail: (random() - .5) * .35,
    })
  }

  function air(level) {
    const t = quiet ? 0 : time
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    // A pair of slow, folded aurora ribbons across the sky.
    if (!weather) {
      weather = ctx.createLinearGradient(0, 0, 0, h * .6)
      weather.addColorStop(0, '#162e78')
      weather.addColorStop(.5, '#27c4ce')
      weather.addColorStop(1, '#9467ea')
    }
    for (let i = 0; i < 10; i++) {
      const k = i/10, d = .04 * sin(t * .36 + k)
      ctx.globalAlpha = (.04 + .035*level) * (1-k)
      ctx.fillStyle = weather
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, h * (.48 - k*.21 + d))
      ctx.bezierCurveTo(.22*w, h*(.18-k*.25+d), .44*w, h*(.5-k*.36), w, h*(.12-k*.1-d))
      ctx.lineTo(w, 0)
      ctx.fill()
    }
    for (const [u,v,size,i] of stars) {
      const r = (size + level*1.6) * (.83 + .23 * sin(t*2+i*3))
      ctx.globalAlpha = .68 + .28 * cos(t*1.6+i)
      glow(ctx, u*w, v*h, r*3, i%2 ? '#9068e3' : '#6380f9')
      glint(ctx, u*w, v*h, r*1.32, '#fffde0')
    }
    // A small flight of distant lanterns, kept away from the drawing guide.
    for (const [pos, start, scale] of lanterns) {
      const u = (pos + .05 * sin(start*22 + t*.17))
      const age = (start + t*.031*scale) % 1
      const x = (u < .5 ? .03 + .64*u : .97 - (1-u)*.64) * w
      const y = (.84 - age * .6)*h
      const size = max(16, scale * .055*unit)
      ctx.globalAlpha = clamp(min(age,1-age)*6)
      ctx.drawImage(light, x-size/2, y-size/2, size, size)
    }
    // A shooting star crosses once every few seconds.
    const p = (t % 5.3) * .87
    if (p < 1 && !quiet) {
      const x = (time % 10.6 < 5.3 ? .81 : .39) * w - p*unit*.38
      const y = h*(.04 + p*.28)
      ctx.globalAlpha = sin(p*PI)
      for (let i = 0; i < 12; i++) {
        ctx.globalAlpha *= .82
        streak(ctx, x, y, x+unit*.016*i, y-h*.012*i, '#a2bdff', 2)
      }
      ctx.globalAlpha = sin(p*PI)
      glow(ctx, x, y, 17, '#87a6ff')
      glint(ctx, x, y, 8, '#ffffee')
    }
    ctx.restore()
  }

  // The shell leaves the castle before the sparks expand into the recorded path.
  function paint(f, level) {
    const life = time - f.born
    if (life < 0) return
    const cx = f.x*w, cy = f.y*h, r = f.radius*unit
    const [colour, accent, highlight] = colours[f.colour]
    const flight = quiet ? .06 : .54
    if (life < flight) {
      if (quiet) return
      const originX = w/2 + f.tail * unit, originY = h*.816
      for (let i=0; i<27; i++) {
        const k = life/flight - i*.015
        if (k < 0) break
        const x = originX + (cx-originX)*k + sin(PI*k)*f.tail*r + i*.15*sin(i*76 + life*30)
        const y = originY + (cy-originY)*k*(1.52-.52*k)
        ctx.globalAlpha = 1-i/27
        glow(ctx, x, y, i ? 7 : 21, colour)
        dot(ctx, x, y, i ? 1.5 : 3.1, highlight)
        if (!i) glint(ctx,x,y,11,'#fff9dd')
      }
      return
    }
    if (f.callback) {
      f.callback()
      f.callback = null
    }
    const t = life - flight
    const fade = clamp((2.25-t)*.95)
    const expand = quiet ? 1 : 1-Math.exp(-6*t)
    const fall = quiet ? 0 : max(0,t-.52)**2 * r*.16
    ctx.globalAlpha = .33*fade
    glow(ctx, cx, cy, r*1.85, colour)
    if (!quiet && t < .35) {
      ctx.globalAlpha = .8 - t*2.2
      glow(ctx, cx, cy, r*.59, highlight)
    }
    // Break the reflection into ripples on the lake.
    for (let i=0; i<11; i++) {
      const x = cx + r*.1*sin(i*58+time*3), y = h*(.86 + i*.009)
      ctx.globalAlpha = fade * .24 * (1-i/12)
      streak(ctx,x-r*.29,y,x+r*.27,y,accent,2.4)
    }
    if (!quiet) f.rays.forEach(([dx,dy,k],i) => {
      const far = (1 - Math.exp(-2.72*t)) * r
      const near = far * (.37 + .55*clamp(t*1.3))
      const drop = t*t*r*(.09+k*.09)
      const x = cx + dx*far, y = cy + dy*far + drop
      const ink = i%4 ? colour : highlight
      ctx.globalAlpha = clamp(1 - t/(1.24+k)) * (f.path ? .57 : .93)
      streak(ctx, cx+dx*near, cy+dy*near+drop*.5, x, y, ink, 1.4)
      if (i%2) glow(ctx, x, y, 6, ink)
      dot(ctx, x, y, 1.5, highlight)
    })
    if (!f.path) return
    ctx.globalAlpha = .8 * fade
    ctx.lineWidth = max(1.2, r*.013)
    ctx.strokeStyle = accent
    ctx.beginPath()
    f.path.forEach(([u,v]) => ctx.lineTo(cx+u*r*expand,cy+v*r*expand+fall))
    ctx.stroke()
    f.path.forEach(([u,v], i) => {
      const x = cx+u*r*expand, y = cy+v*r*expand+fall
      const size = max(1.4, unit*.0032) * (1 + level*.16)
      ctx.globalAlpha = fade * (.76 + .22*sin(i*9 + time*10))
      glow(ctx, x, y, size*6, i%4 ? colour : accent)
      dot(ctx, x, y, size, highlight)
      if (!(i%9)) glint(ctx,x,y,size*4.3,'#fffbc7')
    })
  }

  function trail(points, guide) {
    const originY = h*.434
    const r = min(h*.156, w*.226)
    const path = guide ? shapes[0].map(([x,y]) => [w*.5 + r*x, originY + r*y]) : points
    const lead = guide ? (quiet ? 21 : Math.floor(time * 30) % path.length) : path.length-1
    if (!path.length) return
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    if (!guide) {
      ctx.beginPath()
      path.forEach(([x,y]) => ctx.lineTo(x,y))
      ctx.lineWidth = 3
      ctx.strokeStyle = '#ffce86'
      ctx.stroke()
    }
    const step = max(1, Math.floor(path.length/112))
    for (let j=0; j<path.length; j+=step) {
      const [x,y] = path[j]
      const gap = (lead-j+path.length)%path.length
      const bright = guide ? .92*clamp(1-gap/35) : 1
      const large = guide && j%9===0
      if (guide && j%3 && !bright) continue
      ctx.globalAlpha = min(1, (large ? .91 : .51)+bright*.48)
      const size = large ? 3.4 : 1.6
      glow(ctx,x,y,large?22:11,guide?'#ff8b6b':'#ffbb4f')
      if (large) glint(ctx,x,y,10,'#fff6ad')
      dot(ctx,x,y,size,'#fff6bd')
    }
    ctx.globalAlpha = 1
    const [x, y] = path[lead]
    glow(ctx,x,y,33,'#ffc127')
    glint(ctx,x,y,19,'#fffbd4')
    ctx.restore()
  }

  function render(now, level, stroke, guide, showing) {
    time = now
    if (!w || !h) return
    if (guide && time >= preview && !quiet) {
      launch({ x: .77, y: .37, radius: .103, colour: 0 }, null, 0, 1.02)
      launch({ x: .23, y: .48, radius: .086, colour: 1 }, null, 0, .81)
      preview = time + 4.4
    }
    if (showing && !quiet && time-lastBeat > .41 && ((level > .53 && level > peak+.08) || time-lastBeat > 1.28)) {
      launch({ x: .08 + .84*random(), y: .21 + .37*random(), radius: .065+random()*.07, colour: Math.floor(random()*5) })
      lastBeat = time
    }
    peak = level
    ctx.drawImage(sky,0,0,w,h)
    air(level)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    fireworks = fireworks.filter(f => time - f.born < 2.8)
    for (const f of fireworks) paint(f,level)
    ctx.restore()
    if (guide || stroke.length) trail(stroke,guide)
  }

  return {
    render, launch,
    clear() { fireworks = []; preview = 0 },
    destroy() {
      observer.disconnect()
      art.removeEventListener('load',resize)
      sky.width = sky.height = 0
      fireworks = []
    },
  }
}
