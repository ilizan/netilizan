export const categories = [
  { id: 'scoop', label: '口味', items: ['pinkScoop', 'mintScoop', 'mangoScoop', 'cocoaScoop', 'grapeScoop'] },
  { id: 'fruit', label: '水果', items: ['strawberry', 'blueberry', 'orange', 'cherry', 'kiwi'] },
  { id: 'decorate', label: '装饰', items: ['wafer', 'star', 'heart', 'rainbow', 'flower'] },
]

export const labels = {
  pinkScoop: '草莓冰淇淋', mintScoop: '薄荷冰淇淋',
  mangoScoop: '芒果冰淇淋', cocoaScoop: '巧克力冰淇淋', grapeScoop: '葡萄冰淇淋', wafer: '威化饼干',
  strawberry: '草莓', blueberry: '蓝莓', orange: '橘子', cherry: '樱桃', kiwi: '猕猴桃',
  star: '小星星', heart: '爱心', rainbow: '彩虹', flower: '小花朵',
}

// Highlight, ice cream, shadow, outline, and fruit or chocolate chips.
export const flavors = {
  vanillaScoop: ['#fffef9', '#fff1c3', '#ffc267', '#cb7534', '#ee9c4f'],
  pinkScoop: ['#fff0f4', '#ffacc5', '#f5628e', '#c93e61', '#de2859'],
  mintScoop: ['#ebfff2', '#87f3d1', '#32c7af', '#188e92', '#794847'],
  mangoScoop: ['#fffcc3', '#ffce49', '#ff8b28', '#da6524', '#f67938'],
  cocoaScoop: ['#ffe0ae', '#c5825d', '#8c452f', '#653328', '#633227'],
  grapeScoop: ['#fff4ff', '#dbb0ff', '#af70ed', '#7749b6', '#9053d5'],
}

// The back edge of the cup is fixed. Widen the stack as more scoops are added.
// Each position is [center x, center y, diameter] in the 600 x 480 game view.
const stacks = [
  [[300, 168, 292]],
  [[211, 171, 248], [389, 171, 248]],
  [[198, 196, 231], [402, 196, 231], [300, 110, 224]],
  [[180, 193, 196], [420, 193, 196], [300, 214, 202], [300, 110, 224]],
  [[180, 193, 196], [420, 193, 196], [300, 214, 202], [222, 109, 207], [378, 109, 207]],
]

const garnishes = [
  [300, 48], [223, 111], [377, 111], [267, 192], [333, 192], [161, 182], [439, 182],
]

export const emptyRecipe = () => ({ base: 'vanillaScoop', pieces: [] })

function position(ball, stack, index) {
  const [x, y, size] = stack[index]
  return { ...ball, x, y, size, angle: [0, 6, -4, -7, 5][index], spot: garnishes.length + index }
}

export function scoops(recipe) {
  const balls = recipe.pieces.filter(p => p.name in flavors)
  const stack = stacks[balls.length]
  // The base scoop takes the one slot that was not filled by the player.
  const index = stack.findIndex((_, i) => !balls.some(ball => ball.spot === garnishes.length + i))
  balls.push(position({ name: recipe.base, id: 'base' }, stack, index))
  return balls.sort((a, b) => a.spot - b.spot)
}

function nearest(point, positions, indices) {
  if (point) {
    const distance = i => Math.hypot(point.x - positions[i][0], point.y - positions[i][1])
    indices.sort((a, b) => distance(a) - distance(b))
  }
  return indices[0]
}

export function addIngredient(recipe, name, id, point) {
  const balls = recipe.pieces.filter(p => p.name in flavors)
  const extras = recipe.pieces.filter(p => !(p.name in flavors))
  if (name in flavors) {
    // A tap stacks a scoop on top. Dragging lets a child pick its side instead.
    const full = balls.length === stacks.length - 1
    const base = full ? balls.shift().name : recipe.base
    const stack = stacks[balls.length + 1]
    const target = point ? nearest(point, stack, stack.map((_, i) => i)) : stack.length - 1
    // Keep left-to-right placement independent of the order in which scoops were added.
    const order = scoops(recipe).filter(ball => !full || ball.id !== 'base').map(ball => ball.spot)
    const remaining = stack.map((_, i) => i).filter(i => i !== target)
    const placed = balls.map(ball => position(ball, stack, remaining[order.indexOf(ball.spot)]))
    return { base, pieces: [...extras, ...placed, position({ name, id }, stack, target)] }
  }

  const kept = extras.slice(1 - garnishes.length)
  const free = garnishes.map((_, i) => i).filter(i => !kept.some(p => p.spot === i))
  const spot = nearest(point, garnishes, free)
  const [x, y] = garnishes[spot]
  const angle = name === 'rainbow' ? 0 : [0, -14, 12, -6, 6, -19, 18][spot]
  return { base: recipe.base, pieces: [...balls, ...kept, { name, id, x, y, angle, spot }] }
}

export function biteName(recipe, bites) {
  const balls = scoops(recipe)
  if (!bites) return recipe.pieces.find(p => p.spot === 0)?.name ?? balls.at(-1).name
  return balls[bites === 1 ? 1 : 0]?.name ?? recipe.base
}
