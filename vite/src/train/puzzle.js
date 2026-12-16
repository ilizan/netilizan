export const shapes = {
  circle: {
    name: '圆形',
    colors: ['#ff916c', '#ff4c48', '#d92c38', '#a52527'],
    path: 'M64 10 A50 50 0 1 1 64 110 A50 50 0 1 1 64 10Z',
  },
  triangle: {
    name: '三角形',
    colors: ['#fff69a', '#ffcf29', '#f89c16', '#d36519'],
    path: 'M55 15 Q64 1 73 15 L119 94 Q125 108 109 108 H19 Q3 108 9 94 Z',
  },
  square: {
    name: '正方形',
    colors: ['#80f7cf', '#2bd6a6', '#0aa688', '#127264'],
    path: 'M28 14 H100 Q111 14 111 25 V97 Q111 108 100 108 H28 Q17 108 17 97 V25 Q17 14 28 14Z',
  },
  star: {
    name: '小星星',
    colors: ['#efa3ff', '#bf7bf5', '#9354e3', '#7636a8'],
    path: 'M56 12 Q64 -2 72 12 L85 37 L113 41 Q130 45 118 57 L97 78 L102 104 Q104 119 89 113 L64 100 L39 113 Q24 119 26 104 L31 78 L10 57 Q-2 45 15 41 L43 37Z',
  },
  heart: {
    name: '爱心',
    colors: ['#ffb9de', '#ff71a5', '#e93679', '#af355f'],
    path: 'M64 32 C34 -6 1 23 11 57 C16 77 44 99 57 109 Q64 113 71 109 C85 99 113 77 117 57 C127 23 94 -6 64 32Z',
  },
  semicircle: {
    name: '半圆形',
    colors: ['#9beaff', '#4abdfa', '#327de2', '#2755a7'],
    path: 'M8 81 A56 56 0 0 1 120 81 Q120 87 113 87 H15 Q8 87 8 81Z',
  },
}

function shuffle(items) {
  const pool = [...items]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const previous = pool[i]
    pool[i] = pool[j]
    pool[j] = previous
  }
  return pool
}

// Each pair of bridges introduces all six shapes, in a new order each time.
export function nextBridge(previous) {
  const all = Object.keys(shapes)
  let holes = all.slice(0, 3)
  if (previous) {
    const remaining = all.filter(id => !previous.holes.includes(id))
    holes = previous.round % 2 ? shuffle(remaining) : shuffle(all).slice(0, 3)
    if (holes.every(id => previous.holes.includes(id))) holes[0] = remaining[0]
  }
  const offset = Math.random() < .5 ? 1 : 2
  const blocks = holes.map((_, i) => holes[(i + offset) % 3])
  return { round: (previous?.round ?? 0) + 1, holes, blocks, fitted: [] }
}

export function fitBlock(bridge, id) {
  if (!bridge.holes.includes(id) || bridge.fitted.includes(id)) return bridge
  return { ...bridge, fitted: [...bridge.fitted, id] }
}
