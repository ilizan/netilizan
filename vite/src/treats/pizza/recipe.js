export const categories = [
  { id: 'veggie', label: '蔬菜', items: ['tomato', 'mushroom', 'pepper', 'corn', 'onion'] },
  { id: 'tasty', label: '美味', items: ['sausage', 'shrimp', 'pineapple', 'bacon', 'cheese'] },
  { id: 'sauce', label: '酱料', items: ['ketchup', 'pesto', 'white', 'pumpkin', 'purple'] },
]

export const labels = {
  tomato: '番茄', mushroom: '蘑菇', pepper: '青椒', corn: '玉米', onion: '洋葱',
  sausage: '香肠', shrimp: '虾仁', pineapple: '菠萝', bacon: '培根', cheese: '奶酪',
  ketchup: '番茄酱', pesto: '罗勒酱', white: '奶油酱', pumpkin: '南瓜酱', purple: '紫薯酱',
}

export const sauces = {
  ketchup: ['#ff9460', '#fc5744', '#b52c2c'],
  pesto: ['#c6ee60', '#80c93e', '#3a8d36'],
  white: ['#fffff6', '#fff0c2', '#e6a95e'],
  pumpkin: ['#fff775', '#ffb022', '#df611c'],
  purple: ['#f5cafc', '#c17ae5', '#8f409d'],
}

// One inner and three outer spots per slice. Fill all three slices before repeating.
const spots = [-30, 90, 210, -70, 50, 170, 10, 130, 250, -30, 90, 210].map((degrees, i) => {
  const radius = i < 3 ? 77 : 164
  const angle = degrees * Math.PI / 180
  return {
    x: Math.round(300 + radius * Math.cos(angle)),
    y: Math.round(215 + radius * Math.sin(angle) * .68),
    angle: [-14, 12, 0, -6, 18, 5][i % 6],
  }
})

export const emptyRecipe = () => ({ base: 'ketchup', pieces: [] })
export const selected = (recipe, name) => recipe.base === name
export const biteName = () => 'slice'

export function addIngredient(recipe, name, id, point) {
  if (Object.hasOwn(sauces, name)) return selected(recipe, name) ? recipe : { ...recipe, base: name }

  const pieces = recipe.pieces.slice(1 - spots.length)
  const available = spots.map((_, i) => i).filter(i => !pieces.some(piece => piece.spot === i))
  if (point) {
    const distance = i => Math.hypot(spots[i].x - point.x, spots[i].y - point.y)
    available.sort((a, b) => distance(a) - distance(b))
  }
  const spot = available[0]
  return { ...recipe, pieces: [...pieces, { id, name, spot, ...spots[spot] }] }
}
