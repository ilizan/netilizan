import { drawKoi } from './koi'
import { makeSchool, fishSize, swim } from './school'
import { light, sparkle, sprite, ring } from './art/sprites'
import { drawGarden, reflections } from './scenery'
import { createWhale } from './whale'

const { sin, cos, hypot, PI, random } = Math
const colors = { star: '#ffdc73', bubble: '#99faff', flower: '#ffbde5' }
const max = 5
const clamp = (min, value, max) => Math.min(max, Math.max(min, value))

export function createPond(canvas, music, playVoice, updateStars) {
  const ctx = canvas.getContext('2d')
  const whale = createWhale()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let w, h, unit, school, frame, previous
  let time = 0, sung = 0, reward = 0, active = 'star', untouched = true
  const melody = []
  let lastBloom = -1, lastPet = -10, lastDrop = -1
  const food = [], blossoms = [], bubbles = [], ripples = [], sparks = []

  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height) return
    const ratio = Math.min(devicePixelRatio || 1, 2, 2160 / Math.max(width, height))
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    for (const p of [...food, ...blossoms, ...bubbles, ...ripples, ...sparks]) {
      p.x *= width / w
      p.y *= height / h
    }
    if (!school || (width < height) !== (w < h)) school = makeSchool(width, height)
    else {
      for (const fish of school) {
        fish.x *= width / w
        fish.y *= height / h
      }
    }
    w = width
    h = height
    unit = clamp(44, Math.min(w, h) * .09, 95)
  }

  function ripple(x, y) {
    ripples.push({ x, y, age: 0 })
    if (ripples.length > 20) ripples.shift()
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = 2 * PI * i / count
      const v = (random() + .5) * unit
      sparks.push({ x, y, color, dx: v * cos(angle), dy: v * sin(angle), age: 0, r: 4 + random() * 7 })
    }
    if (sparks.length > 110) sparks.splice(0, sparks.length - 110)
  }

  function collect(x, y, color, note) {
    burst(x, y, color, 11)
    if (reward) return
    melody.push(note)
    updateStars(melody.length)
    if (melody.length === max) {
      // Koi can eat out of order. Echo the notes in the order the child played them.
      melody.sort((a, b) => a.at - b.at)
      reward = .001
      music.finale()
      playVoice('whale')
    }
  }

  function addBubble(x, y) {
    const r = (random() * .38 + .68) * unit
    bubbles.push({ x, y, r, age: 0, drift: random() * PI * 2 })
    if (bubbles.length > 12) bubbles.shift()
  }

  function select(mode) {
    active = mode
    untouched = false
    bubbles.length = 0
    if (mode === 'bubble') {
      for (let i = 0; i < 7; i++) addBubble((.12 + .76 * (i * .39 % 1)) * w, (.31 + .085 * i) * h)
    }
    playVoice(mode)
  }

  function touch(x, y, first = true) {
    untouched = false
    const note = { pitch: clamp(0, Math.floor(x / w * 8), 7), at: performance.now() }
    if (first || time - lastDrop > .065) {
      ripple(x, y)
      music.drop(note.pitch)
      lastDrop = time
    }
    const color = colors[active]
    if (active === 'star') {
      if (first) {
        const hit = school.find(fish => {
          const mid = fishSize(w, h) * fish.size * .42
          return hypot(fish.x - cos(fish.angle) * mid - x, fish.y - sin(fish.angle) * mid - y) < mid * .88
        })
        if (hit && time - lastPet > 1) {
          hit.pet = 1
          music.pet()
          if (!reward && time - lastPet > 8) playVoice('pet')
          lastPet = time
        }
      }
      if (food.length < 12) food.push({ x, y, age: 0, note })
    } else if (active === 'flower') {
      const flower = { x, y, angle: random() * 6.28, r: unit * (.93 + random() * .62), age: 0 }
      blossoms.push(flower)
      if (blossoms.length > 18) blossoms.shift()
      if (time - lastBloom > .5) music.bloom()
      lastBloom = time
      collect(x, y, color, note)
    } else {
      const index = bubbles.findIndex(b => hypot(b.x - x, b.y - y) < b.r * .8 + 10)
      if (index < 0) addBubble(x, y)
      else {
        const [b] = bubbles.splice(index, 1)
        collect(b.x, b.y, color, note)
        addBubble(w * (.1 + .8 * random()), h * (.62 + .19 * random()))
      }
    }
  }

  function eat(piece, fish) {
    music.nibble()
    ripple(fish.x, fish.y)
    collect(fish.x, fish.y, colors.star, piece.note)
  }

  function drawStar(x, y, size, clock) {
    light(ctx, x, y, 1.3 * size, '#fca43b89')
    sprite(ctx, 'star', x, y, size, .17 * sin(clock * 3))
    sparkle(ctx, x - size * .34, y - size * .39, size * .22, '#fffee0')
  }

  function paint(dt) {
    const t = reduced.matches ? 0 : time
    ctx.clearRect(0, 0, w, h)
    swim(school, food, w, h, dt, time, reduced.matches, eat)
    const length = fishSize(w, h)
    for (const fish of school) drawKoi(ctx, fish, fish.size * length)
    reflections(ctx, w, h, t)
    drawGarden(ctx, w, h, t)
    for (const p of ripples) {
      const radius = (1 - (1 - p.age / 1.6) ** 2) * unit * 1.85
      const alpha = (1 - p.age / 1.6) ** 2
      ring(ctx, p.x, p.y, radius, alpha * .93)
      ring(ctx, p.x, p.y, radius * .73, alpha * .59)
    }
    for (const p of blossoms) {
      ctx.save()
      const opening = Math.min(1, p.age * 1.7)
      const d = p.r * (1 - (1 - opening) ** 3)
      ctx.globalAlpha = Math.min(1, 9 - p.age)
      light(ctx, p.x, p.y, d, '#f66fa688')
      sprite(ctx, 'mint', p.x - .17 * d, p.y + d * .12, d * 1.2, p.angle)
      sprite(ctx, 'flower', p.x, p.y, d, p.angle + opening * .52 + .04 * t)
      ctx.restore()
    }
    for (const b of bubbles) {
      b.x += cos(t + b.drift) * dt * 12
      b.y -= dt * (reduced.matches ? 0 : h * .035)
      if (b.y < h * .16) b.y = h * .82
      sprite(ctx, 'bubble', b.x, b.y, b.r * (1 + .05 * sin(t * 2 + b.drift)), .16 * sin(t + b.drift))
    }
    for (const s of food) {
      s.age += dt
      drawStar(s.x, s.y, unit * .53, t + s.x)
    }
    if (untouched) {
      const x = w / 2, y = h * .485
      const wave = (t * .53 + .36) % 1
      for (let i = 0; i < 3; i++) {
        const phase = (wave + i / 3) % 1
        ring(ctx, x, y, unit * (.55 + phase * 1.2), .62 * (1 - phase), '#ffeda3')
      }
      drawStar(x, y, unit * (.81 + .055 * sin(t * 2.8)), t)
    }
    if (reward) {
      reward += dt
      if (sung < max && reward >= 2.9 + sung * .69) {
        music.sing(melody[sung].pitch)
        updateStars(max, ++sung)
      }
      ctx.fillStyle = 'rgba(1,12,44,' + .68 * clamp(0, Math.min(reward, 9 - reward), 1) + ')'
      ctx.fillRect(0, 0, w, h)
      whale(ctx, w, h, reduced.matches ? .45 : reward / 9)
      if (reward >= 9) {
        reward = sung = melody.length = 0
        updateStars(0)
      }
    }
    for (const p of sparks) {
      const x = p.x + p.dx * p.age, y = p.y + p.dy * p.age + 37 * p.age ** 2
      const r = p.r * (1 - p.age)
      light(ctx, x, y, r * 2, p.color + '66')
      sparkle(ctx, x, y, r, p.color)
    }
    for (const [list, duration] of [[sparks, 1], [blossoms, 9], [ripples, 1.6]]) {
      for (let i = list.length - 1; i >= 0; i--) {
        list[i].age += dt
        if (list[i].age >= duration) list.splice(i, 1)
      }
    }
  }

  function tick(now) {
    const dt = previous ? Math.min(.06, (now - previous) / 1000) : 0
    time += dt
    previous = now
    paint(dt)
    frame = requestAnimationFrame(tick)
  }

  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  frame = requestAnimationFrame(tick)
  return {
    touch, select,
    destroy() {
      observer.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
