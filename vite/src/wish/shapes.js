export const starsNeeded = 5

export const colours = [
  ['#ff689a', '#ff9bcc', '#ffe8a2'],
  ['#51e8ff', '#76a9ff', '#bcfaff'],
  ['#ffd058', '#ff895f', '#ffefab'],
  ['#81f5cb', '#41d6f6', '#e2ffc1'],
  ['#c69bff', '#fa88f3', '#ffe8fc'],
]

const tau = Math.PI * 2
const clamp = (x, min, max) => Math.max(min, Math.min(x, max))

// Evenly spaced sparks keep slow parts of a drawing from becoming a white blob.
export function sample(points, count) {
  if (count <= 1) return points.slice(0, Math.max(0, count))
  const lengths = [0]
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i], [u, v] = points[i - 1]
    lengths.push(lengths[i - 1] + Math.hypot(x - u, y - v))
  }
  if (!lengths.at(-1)) return points.slice(0, 1)
  let j = 1
  return Array.from({ length: count }, (_, i) => {
    const distance = i / (count - 1) * lengths.at(-1)
    while (j < points.length - 1 && lengths[j] < distance) j++
    const fraction = (distance - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1)
    return points[j - 1].map((v, axis) => v + (points[j][axis] - v) * fraction)
  })
}

function bounds(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1])
  const x = Math.min(...xs), y = Math.min(...ys)
  const width = Math.max(...xs) - x, height = Math.max(...ys) - y
  return { x: x + width / 2, y: y + height / 2, radius: Math.max(width, height) / 2 }
}

function normalize(points, { x, y, radius }) {
  return sample(points.map(([u, v]) => [(u - x) / radius, (v - y) / radius]), 106)
}

function outline(fn, steps = 180) {
  const points = Array.from({ length: steps + 1 }, (_, i) => fn(tau * i / steps, i))
  return normalize(points, bounds(points))
}

const polar = (t, r) => [Math.sin(t) * r, -Math.cos(t) * r]

export const shapes = [
  outline(t => [16 * Math.sin(t) ** 3, -13 * Math.cos(t) + 5 * Math.cos(2*t) + 2 * Math.cos(3*t) + Math.cos(4*t)]),
  outline((t, i) => polar(t, i % 2 ? .48 : 1), 10),
  outline(t => polar(t, .75 + .25 * Math.cos(6*t))),
  outline(t => [Math.sin(t) * (1 - .52 * Math.cos(4*t)), -.95 * Math.sin(2*t)]),
  outline(t => polar(t * 2, .1 + .9 * t / tau)),
]

// Both position and diameter are independent of screen orientation for the encore.
export function drawing(points, width, height, index) {
  if (!points.length) points = [[width / 2, height / 2]]
  const box = bounds(points)
  const small = box.radius < 10
  const unit = Math.min(width, height)
  const radius = small ? .16 : clamp(box.radius / unit, .12, .25)
  const rx = radius * unit / width, ry = radius * unit / height
  return {
    path: small ? shapes[index % shapes.length] : normalize(points, box),
    colour: index % colours.length,
    x: clamp(box.x / width, rx + .02, .98 - rx),
    y: clamp(box.y / height, .2 + ry, .82 - ry),
    radius,
  }
}

// The show uses a fixed sequence so a quiet song and silent mode work too.
export const showCues = [
  [0, .26, .4], [2.25, .74, .38], [4.5, .29, .46], [6.75, .7, .45], [9, .5, .38],
]
export const showLength = 13
