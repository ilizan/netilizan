const { sin, cos, atan2, hypot } = Math
const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x))
export const fishSize = (width, height) => Math.min(240, width * .245, height * .235, Math.sqrt(width * height) * .161)

export function makeSchool(width, height) {
  const portrait = width < height
  const layout = portrait ? [
    [.35, .32, .62, 0, 1.06], [.66, .61, -2.25, 2, .92],
    [.75, .34, 1.93, 3, .76], [.26, .59, -1.2, 1, .86], [.44, .69, -.45, 0, .57],
  ] : [
    [.34, .38, .54, 0, 1.11], [.62, .57, -2.48, 2, 1.03],
    [.7, .32, 2.45, 3, .83], [.32, .64, -.94, 1, .88],
    [.55, .28, 2.68, 1, .54], [.49, .67, -2.95, 0, .63],
  ]
  return layout.map(([x, y, angle, style, size], i) => ({
    x: x * width, y: y * height, angle, style, size, beat: 1.8 * i,
    speed: 0, bend: 0, seed: i * 4.1, pet: 0,
  }))
}

// The nose follows the nearest morsel. A fish already eating leaves the next
// one to a neighbour. With no food the school glides in broad, slow curves.
export function swim(school, food, width, height, dt, time, still, onEat) {
  const length = fishSize(width, height)
  const claimed = new Map()
  for (const piece of food) {
    let nearest = Infinity, chosen
    for (const fish of school) {
      if (claimed.has(fish)) continue
      const d = hypot(piece.x - fish.x, piece.y - fish.y)
      if (d < nearest) { nearest = d; chosen = fish }
    }
    if (chosen) claimed.set(chosen, piece)
  }

  for (const fish of school) {
    const piece = claimed.get(fish)
    const pace = length * (still ? .025 : .18)
    let speed = pace * (1 + .24 * sin(time + fish.seed))
    let dx = cos(fish.angle) + .22 * sin(.72 * time + fish.seed)
    let dy = sin(fish.angle) + .2 * cos(.51 * time + fish.seed)
    if (piece) {
      dx = piece.x - fish.x
      dy = piece.y - fish.y
      const d = hypot(dx, dy)
      speed = Math.min(length * 1.65, d * 2 + length * .45)
      if (d < Math.max(17, length * .125) || piece.age > 2.75) {
        food.splice(food.indexOf(piece), 1)
        onEat(piece, fish)
        speed = 0
      } else if (piece.age > 1.25) {
        const pull = Math.min(1, (piece.age - 1.25) * dt * 3)
        piece.x -= dx * pull
        piece.y -= dy * pull
      }
    } else {
      const x = fish.x / width, y = fish.y / height
      dx += (Math.max(0, .25 - x) - Math.max(0, x - .75)) * 12
      dy += (Math.max(0, .3 - y) - Math.max(0, y - .65)) * 16
      // Leave space for the middle of the pool and the trailing body of each neighbour.
      const radial = Math.hypot(x - .5, y - .48)
      const avoid = Math.max(0, .2 - radial) * 84
      dx += (x - .5) * avoid
      dy += (y - .48) * avoid
      for (const other of school) {
        if (other === fish) continue
        const mid = length * other.size * .36
        const ax = fish.x - other.x + cos(other.angle) * mid
        const ay = fish.y - other.y + sin(other.angle) * mid
        const d = hypot(ax, ay) || 1
        const force = Math.max(0, 1 - d / (length * 1.19)) * 3.5
        dx += ax / d * force
        dy += ay / d * force
      }
    }

    const delta = atan2(dy, dx) - fish.angle
    const turn = clamp(atan2(sin(delta), cos(delta)) * 3.6, piece ? 4.8 : 1.1)
    fish.pet = Math.max(0, fish.pet - dt)
    fish.angle += turn * dt
    fish.bend += (clamp(-turn * .43, 1.28) - fish.bend) * Math.min(1, dt * 4)
    fish.speed += (speed - fish.speed) * Math.min(1, dt * 5.2)
    fish.beat += dt * ((still ? .55 : 2.3) + fish.speed / length * 3.3 + fish.pet * 3)
    fish.x += cos(fish.angle) * fish.speed * dt
    fish.y += sin(fish.angle) * fish.speed * dt
    fish.x = Math.max(4, Math.min(width - 4, fish.x))
    fish.y = Math.max(4, Math.min(height - 4, fish.y))
  }
}
