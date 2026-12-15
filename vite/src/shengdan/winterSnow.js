const cellWidth = 7
const between = (min, max) => min + Math.random() * (max - min)

export function createWinterSnow(canvas, field, paused) {
  const context = canvas.getContext('2d')
  if (!context) return null

  const flakes = []
  const powder = []
  let ledges = []
  let width = 0
  let height = 0
  let frame = 0
  let lastFrame = 0
  let time = 0
  let extraUntil = 0
  let previousPointer
  let visible = true

  function newFlake(scattered = false) {
    const radius = between(0.75, 2.9)
    return {
      x: between(0, width),
      y: scattered ? between(0, height) : between(-height * 0.45, -6),
      radius,
      speed: between(24, 56) + radius * 11,
      drift: between(-7, 19),
      phase: between(0, Math.PI * 2),
      opacity: between(0.38, 0.94),
    }
  }

  function seed(bank) {
    const last = bank.length - 1
    for (let i = 0; i <= last; i++) {
      bank[i] = Math.min(1, i / 3, (last - i) / 3) * (0.9 + Math.sin(i * 0.33) ** 4 * 2.4)
    }
  }

  function updateLedges() {
    const root = field.getBoundingClientRect()
    ledges = Array.from(field.querySelectorAll('[data-winter-ledge]'), (element) => {
      const rect = element.getBoundingClientRect()
      const inset = Number(element.dataset.winterLedge) || 0
      const left = rect.left - root.left + inset
      const right = rect.right - root.left - inset
      const y = rect.top - root.top
      const bank = new Float32Array(Math.max(2, Math.ceil((right - left) / cellWidth)))
      const old = ledges.find((ledge) => ledge.element === element)
      if (old) {
        bank.forEach((_, index) => {
          bank[index] = old.bank[Math.round((index / (bank.length - 1)) * (old.bank.length - 1))]
        })
      } else {
        seed(bank)
      }
      return { element, left, right, y, bank }
    }).sort((a, b) => a.y - b.y)
  }

  function resize() {
    const nextWidth = field.clientWidth
    const nextHeight = field.clientHeight
    if (!nextWidth || !nextHeight) return
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    const oldWidth = width
    width = nextWidth
    height = nextHeight
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    updateLedges()
    if (oldWidth) {
      for (const flake of flakes) flake.x *= width / oldWidth
    } else {
      reset()
    }
    paint()
  }

  function deposit(flake, before) {
    for (const { left, right, y, bank } of ledges) {
      if (flake.x <= left || flake.x >= right || flake.y < y - 16 || before > y + 2) continue
      const index = Math.min(bank.length - 1, Math.floor((flake.x - left) / cellWidth))
      const surface = y - bank[index]
      if (before > surface + 1 || flake.y < surface) continue
      bank[index] = Math.min(13, bank[index] + flake.radius * 0.65)
      if (index > 0) bank[index - 1] = Math.min(12, bank[index - 1] + flake.radius * 0.23)
      if (index < bank.length - 1)
        bank[index + 1] = Math.min(12, bank[index + 1] + flake.radius * 0.23)
      return true
    }
    return false
  }

  function scatter(x, y, count, impulse = 0) {
    for (let i = 0; i < count && powder.length < 260; i++) {
      powder.push({
        x,
        y,
        vx: between(-55, 55) + impulse,
        vy: between(-112, -25),
        life: between(0.32, 0.79),
        radius: between(0.75, 2.5),
      })
    }
  }

  function paintBank({ left, right, y, bank }) {
    if (!bank.some((depth) => depth > 0.1)) return
    const step = (right - left) / bank.length
    context.beginPath()
    context.moveTo(left, y + 0.7)
    for (let i = 0; i < bank.length; i++) {
      const next = bank[i + 1] ?? 0
      context.quadraticCurveTo(
        left + (i + 0.5) * step,
        y - bank[i],
        left + (i + 1) * step,
        y - (bank[i] + next) * 0.5,
      )
    }
    context.lineTo(right, y + 0.7)
    context.closePath()
    const snow = context.createLinearGradient(0, y - 10, 0, y + 1)
    snow.addColorStop(0, '#ffffff')
    snow.addColorStop(1, '#d4e5ff')
    context.fillStyle = snow
    context.fill()
  }

  function paint() {
    context.clearRect(0, 0, width, height)
    context.fillStyle = '#eff6ff'
    for (const flake of flakes) {
      context.globalAlpha = flake.opacity
      context.beginPath()
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
      context.fill()
    }
    for (const particle of powder) {
      context.globalAlpha = Math.min(1, particle.life * 2.5)
      context.beginPath()
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = 1
    ledges.forEach(paintBank)
  }

  function normalCount() {
    return Math.max(40, Math.min(105, Math.round((width * height) / 5900)))
  }

  function animate(now) {
    frame = 0
    const elapsed = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0
    lastFrame = now
    time += elapsed
    const target = normalCount()
    for (let i = flakes.length - 1; i >= 0; i--) {
      const flake = flakes[i]
      const before = flake.y
      flake.x += (flake.drift + Math.sin(time * 1.2 + flake.phase) * 13) * elapsed
      flake.y += flake.speed * elapsed
      if (flake.x < -5) flake.x = width + 4
      if (flake.x > width + 5) flake.x = -4
      if (flake.y < height + 5 && !deposit(flake, before)) continue
      if (flakes.length > target && time > extraUntil) flakes.splice(i, 1)
      else flakes[i] = newFlake()
    }
    while (flakes.length < target) flakes.push(newFlake())
    for (let i = powder.length - 1; i >= 0; i--) {
      const particle = powder[i]
      particle.x += particle.vx * elapsed
      particle.y += particle.vy * elapsed
      particle.vy += 250 * elapsed
      particle.life -= elapsed
      if (particle.life <= 0) powder.splice(i, 1)
    }
    paint()
    schedule()
  }

  function schedule() {
    if (!frame && !paused && visible && !document.hidden) frame = requestAnimationFrame(animate)
  }

  function updatePlayback() {
    lastFrame = 0
    if (paused || !visible || document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
      previousPointer = undefined
    } else {
      schedule()
    }
  }

  function sweep(event) {
    if (paused || (event.pointerType === 'touch' && !event.buttons)) return
    const rect = field.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const from = previousPointer ?? { x, y }
    previousPointer = { x, y }
    const dx = x - from.x
    const dy = y - from.y
    const distanceSquared = dx * dx + dy * dy
    if (distanceSquared < 1) return
    for (const ledge of ledges) {
      if (Math.min(from.y, y) > ledge.y + 21 || Math.max(from.y, y) < ledge.y - 34) continue
      const step = (ledge.right - ledge.left) / ledge.bank.length
      ledge.bank.forEach((depth, i) => {
        if (depth < 0.25) return
        const sx = ledge.left + (i + 0.5) * step
        const sy = ledge.y - depth
        const progress = Math.min(
          1,
          Math.max(0, ((sx - from.x) * dx + (sy - from.y) * dy) / distanceSquared),
        )
        if (Math.hypot(sx - from.x - progress * dx, sy - from.y - progress * dy) > 19) return
        ledge.bank[i] = 0
        scatter(sx, sy, Math.ceil(depth * 0.7), Math.max(-60, Math.min(60, dx * 3)))
      })
    }
  }

  function leave() {
    previousPointer = undefined
  }

  function reset() {
    flakes.length = 0
    powder.length = 0
    time = 0
    extraUntil = 0
    ledges.forEach(({ bank }) => seed(bank))
    for (let i = 0; i < normalCount(); i++) flakes.push(newFlake(true))
    paint()
  }

  const sizes = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    updatePlayback()
  })
  resize()
  sizes.observe(field)
  visibility.observe(field)
  field.addEventListener('pointermove', sweep, { passive: true })
  field.addEventListener('pointerleave', leave)
  field.addEventListener('pointercancel', leave)
  document.addEventListener('visibilitychange', updatePlayback)
  schedule()

  return {
    setPaused(value) {
      paused = value
      updatePlayback()
    },
    reset,
    snowburst() {
      const count = Math.min(normalCount() * 3, 225)
      while (flakes.length < count) flakes.push(newFlake(true))
      extraUntil = time + 4.5
      paint()
    },
    clear() {
      for (const { left, right, y, bank } of ledges) {
        const step = (right - left) / bank.length
        bank.forEach((depth, index) => {
          if (depth > 0.5 && !paused) scatter(left + index * step, y - depth, 2, 48)
        })
        bank.fill(0)
      }
      paint()
    },
    burstAt(element) {
      const origin = field.getBoundingClientRect()
      const rect = element.getBoundingClientRect()
      for (let i = 0; i < 5; i++) {
        scatter(rect.left + rect.width / 2 - origin.left, rect.bottom - origin.top - i * 12, 13)
      }
      paint()
    },
    dispose() {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      visibility.disconnect()
      field.removeEventListener('pointermove', sweep)
      field.removeEventListener('pointerleave', leave)
      field.removeEventListener('pointercancel', leave)
      document.removeEventListener('visibilitychange', updatePlayback)
    },
  }
}
