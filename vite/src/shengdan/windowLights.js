// A lit window sends its own colour across the page to the star on the tree.
const colours = ['#ffad70', '#64ffe2', '#ffda76', '#d5b2ff']
const ice = ['#56fadb', '#ffb977', '#fff2ba']
const tau = 2 * Math.PI
const flightTime = 900

// Reuse the same seven small sprites across the hundreds of sparks in a finale.
function makeSprite(colour) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 96
  const ctx = sprite.getContext('2d')
  const x = 48,
    y = 48,
    radius = 24
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 1.8)
  halo.addColorStop(0, '#fffceb')
  halo.addColorStop(0.22, colour + 'cb')
  halo.addColorStop(1, colour + '00')
  ctx.fillStyle = halo
  ctx.fillRect(x - 2 * radius, y - 2 * radius, 4 * radius, 4 * radius)
  ctx.fillStyle = '#fffdf1'
  ctx.beginPath()
  ctx.moveTo(x, y - radius)
  ctx.quadraticCurveTo(x, y, x + radius * 0.82, y)
  ctx.quadraticCurveTo(x, y, x, y + radius)
  ctx.quadraticCurveTo(x, y, x - radius * 0.82, y)
  ctx.quadraticCurveTo(x, y, x, y - radius)
  ctx.fill()
  return sprite
}

function glint(ctx, x, y, radius, sprite) {
  const r = 2 * radius
  ctx.drawImage(sprite, x - r, y - r, 2 * r, 2 * r)
}

function arc({ from, to, lift }, t) {
  const u = 1 - t
  return {
    x: from.x + (to.x - from.x) * t * t * (3 - 2 * t),
    y: from.y * u + to.y * t - 4 * lift * t * u,
  }
}

function comet(ctx, flight, t) {
  const { colour, seed, sprite } = flight
  ctx.lineCap = 'round'
  for (let i = 0; i < 36; i++) {
    const s = t - i / 100
    if (s < 0 || s > 1) continue
    const p = arc(flight, s)
    const q = arc(flight, Math.max(0, s - 0.011))
    const energy = (1 - i / 36) ** 1.5
    ctx.strokeStyle = colour
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(q.x, q.y)
    ctx.globalAlpha = 0.18 * energy
    ctx.lineWidth = 10 * energy
    ctx.stroke()
    ctx.globalAlpha = energy
    ctx.lineWidth = 2.6 * energy
    ctx.strokeStyle = '#fff6d4'
    ctx.stroke()
    ctx.fillStyle = colour
    const a = Math.floor(s * 100) * 25.8 + seed
    ctx.fillRect(p.x + Math.cos(a) * i, p.y + Math.sin(a * 7) * i, 2.6, 2.6)
  }
  ctx.globalAlpha = 1
  if (t < 1) {
    const p = arc(flight, t)
    glint(ctx, p.x, p.y, 14, sprite)
  } else {
    const { x, y } = flight.to
    const age = Math.min(1, (t - 1) * 1.75)
    glint(ctx, x, y, 36 * (1 - age) + 1, sprite)
    ctx.globalAlpha = 1 - age
    for (let i = 0; i < 12; i++) {
      const a = seed + (i * tau) / 12
      const r = (i % 2 ? 60 : 92) * Math.sqrt(age)
      glint(ctx, x + r * Math.cos(a), y + r * Math.sin(a) + 28 * age ** 2, 4, sprite)
    }
    ctx.globalAlpha = 1
  }
}

// Six arms split into smaller branches, then separate and fall like sparks.
function crystal(ctx, { x, y, size, sprite }, t) {
  const open = 1 - (1 - Math.min(1, t * 2)) ** 3
  const fall = Math.max(0, (t - 0.4) / 0.6) ** 2
  const scale = Math.min(1, size / 84)
  ctx.save()
  ctx.translate(x, y + 78 * fall)
  ctx.rotate(t * 0.38)
  ctx.globalAlpha = 1 - fall
  glint(ctx, 0, 0, 28 * (1 - t) * scale + 1, sprite)
  for (let arm = 0; arm < 6; arm++) {
    ctx.rotate(tau / 6)
    for (let i = 1; i <= 20; i++) {
      const d = i / 20
      const r = size * (open * d + 0.18 * fall)
      const shimmer = (0.65 + 0.35 * Math.sin(t * 18 + i * 4 + arm)) * scale
      glint(ctx, Math.sin(i) * 8 * fall, r, (i === 20 ? 9 : 4.2) * shimmer, sprite)
      if (i < 9) continue
      const branch = (((i - 9) % 6) + 1) * open * size * 0.035
      for (const sign of [-1, 1]) {
        glint(ctx, sign * branch, r - branch * 0.3, 3.5 * shimmer, sprite)
      }
    }
  }
  ctx.restore()
}

function center(el, box) {
  const r = el.getBoundingClientRect()
  return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }
}

export function createWindowLights(canvas, onTreeHit) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const host = canvas.parentElement
  const star = host.querySelector('.topper')
  const stage = host.querySelector('.tree-stage')
  const moon = host.querySelector('.moon')
  const sky = host.querySelector('.night')
  if (!star || !stage || !moon || !sky) return
  const sprites = new Map()
  let frame, width, height
  let flights = []
  let crystals = []

  function sprite(colour) {
    if (!sprites.has(colour)) sprites.set(colour, makeSprite(colour))
    return sprites.get(colour)
  }

  // The topper can be clipped by the zoomed tree as well as the viewport.
  function target(box) {
    const bounds = stage.getBoundingClientRect()
    const top = center(star, box)
    const x = top.x + box.left,
      y = top.y + box.top
    const tree =
      !stage.closest('[inert]') &&
      x > Math.max(0, bounds.left) &&
      x < Math.min(innerWidth, bounds.right) &&
      y > Math.max(0, bounds.top) &&
      y < Math.min(innerHeight, bounds.bottom)
    if (tree) return { tree, to: top }
    const to = center(moon, box)
    // Keep a landing point in the village on short landscape screens.
    to.y = Math.min(sky.getBoundingClientRect().bottom - box.top - 20, Math.max(to.y, 24 - box.top))
    return { tree, to }
  }

  function finale(to, start, box) {
    const town = sky.getBoundingClientRect()
    const lunar = center(moon, box)
    // On narrow layouts, frame the three crystals over one scene instead of two.
    const span = lunar.x - to.x
    const wide = span > town.width * 0.5
    const radius = Math.min(128, town.width * (wide ? 0.24 : 0.16), innerHeight * 0.15)
    const middle = wide ? to.x + span / 2 : to.x
    const spread = wide ? span * 0.46 : town.width * 0.27
    const high = Math.max(1.25 * radius - box.top, to.y - (wide ? 0.62 : 0) * radius)
    crystals = [-1, 1, 0].map((side, i) => ({
      x: middle + side * spread,
      y: high + (side ? radius * (wide ? 0.65 : 1.45) : 0),
      size: radius * (side ? 0.8 : 1.15),
      sprite: sprite(ice[i]),
      start: start + i * 340,
    }))
  }

  function draw(now) {
    const box = canvas.getBoundingClientRect()
    if (box.width !== width || box.height !== height) {
      width = box.width
      height = box.height
      const ratio = Math.min(1.5, Math.max(1, devicePixelRatio))
      canvas.width = Math.ceil(width * ratio)
      canvas.height = Math.ceil(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.globalCompositeOperation = 'lighter'
      crystals = []
    }
    ctx.clearRect(0, 0, width, height)
    let aim
    flights = flights.filter((flight) => {
      const t = (now - flight.start) / flightTime
      if (t < 0) return true
      if (!flight.arrived) {
        // Follow scrolling, zoom and resize, then leave the sparks where they landed.
        aim ??= target(box)
        flight.from = center(flight.pane, box)
        flight.to = aim.to
        const lift = aim.tree ? Math.min(180, width * 0.11) + 28 * Math.sin(flight.seed) : 54
        // The arc can rise above the target, but should not leave a short viewport.
        const room = Math.max(0, aim.to.y + box.top - 14)
        flight.lift = Math.min(lift, room + Math.max(0, flight.from.y - aim.to.y) / 4)
        if (t >= 1) {
          flight.arrived = true
          if (aim.tree) onTreeHit?.(flight.colour)
          if (flight.finale) finale(aim.to, flight.start + flightTime, box)
        }
      }
      if (t < 1.58) comet(ctx, flight, t)
      return t < 1.58
    })
    crystals = crystals.filter((flake) => {
      const t = (now - flake.start) / 1700
      if (t >= 0 && t < 1) crystal(ctx, flake, t)
      return t < 1
    })
    frame = flights.length || crystals.length ? requestAnimationFrame(draw) : null
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = null
    flights = []
    crystals = []
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  function send(day, finale = false, delay = 0) {
    const pane = host.querySelector(`[data-day="${day}"]`)
    if (!pane) return
    const start = performance.now() + delay
    const colour = colours[Math.floor((day - 1) / 6)]
    flights.push({ pane, start, colour, seed: day, sprite: sprite(colour), finale })
    if (flights.length > 10) flights.shift()
    if (!frame) frame = requestAnimationFrame(draw)
  }
  return { send, clear }
}
