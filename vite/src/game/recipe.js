export const categories = [
  { id: 'fruit', label: '水果', items: ['strawberry', 'blueberry', 'orange', 'cherry', 'kiwi'] },
  { id: 'cream', label: '奶油', items: ['vanilla', 'berry', 'cocoa', 'mint', 'grape'] },
  { id: 'decorate', label: '装饰', items: ['star', 'heart', 'rainbow', 'flower', 'bow'] },
]

export const labels = {
  strawberry: '草莓', blueberry: '蓝莓', orange: '橘子', cherry: '樱桃', kiwi: '猕猴桃',
  vanilla: '香草奶油', berry: '粉色奶油', cocoa: '巧克力奶油', mint: '绿色奶油', grape: '紫色奶油',
  star: '小星星', heart: '爱心', rainbow: '彩虹', flower: '小花朵', bow: '蝴蝶结',
}

function palette(light, base, shade, edge) {
  return { '--light': light, '--base': base, '--shade': shade, '--edge': edge }
}

export const creams = {
  vanilla: palette('#fffefa', '#fff6df', '#ffdca3', '#d99250'),
  berry: palette('#fff2f2', '#ffbbcd', '#ff819f', '#de5d79'),
  cocoa: palette('#ffdfaa', '#ba7652', '#935038', '#713e2c'),
  mint: palette('#ebfff3', '#a5eed6', '#65cbaa', '#4a9b81'),
  grape: palette('#fbecff', '#d8bafa', '#b984e0', '#9362c6'),
}

// Coordinates use the same view box as Cake.vue. Keep a clear space for the candle.
const spots = [
  [300, 108], [201, 129], [399, 129], [249, 170], [351, 170],
  [153, 172], [447, 172], [233, 104], [367, 104], [300, 188],
]
export const emptyCake = () => ({ cream: 'vanilla', pieces: [] })

export function addIngredient(recipe, name, id, point) {
  if (name in creams) return { ...recipe, cream: name }

  // Replace the oldest piece when all spots are full so every tap still works.
  const pieces = recipe.pieces.slice(1 - spots.length)
  const free = spots.map((_, i) => i).filter(i => !pieces.some(piece => piece.spot === i))
  if (point) {
    const distance = i => Math.hypot(spots[i][0] - point.x, spots[i][1] - point.y)
    free.sort((a, b) => distance(a) - distance(b))
  }
  const spot = free[0]
  const [x, y] = spots[spot]
  const angle = name === 'rainbow' ? 0 : [0, -12, 10, -5, 7][spot % 5]
  return { ...recipe, pieces: [...pieces, { id, name, x, y, angle, spot }] }
}
