import { labels as cakeLabels, categories as cakeCategories } from '../../game/recipe.js'

const fruits = cakeCategories.find(group => group.id === 'fruit')
const drinks = ['milk', 'coconut', 'peach', 'lemon', 'soda']
export const categories = [
  fruits,
  { id: 'drink', label: '饮品', items: drinks },
  { id: 'extra', label: '加料', items: ['iceCube', 'pearl', 'jelly', 'honey', 'mintLeaf'] },
]

export const labels = {
  ...Object.fromEntries(fruits.items.map(name => [name, cakeLabels[name]])),
  milk: '牛奶', coconut: '椰汁', peach: '桃汁', lemon: '柠檬水', soda: '气泡水',
  iceCube: '冰块', pearl: '珍珠', jelly: '果冻', honey: '蜂蜜', mintLeaf: '薄荷叶',
}

export const emptyRecipe = () => ({ base: 'milk', pieces: [] })
export const selected = (recipe, name) => recipe.base === name
export const biteName = ({ pieces, base }, bites) => pieces.at(-1 - bites)?.name ?? base

// Fill from the bottom up on taps. The higher rows widen with the glass.
const spots = [
  [285, 241], [211, 246], [359, 245],
  [248, 178], [322, 173], [391, 174], [179, 170],
  [285, 113], [205, 117], [365, 115],
]

export function addIngredient(recipe, name, id, point) {
  if (drinks.includes(name)) return selected(recipe, name) ? recipe : { ...recipe, base: name }

  const pieces = recipe.pieces.slice(1 - spots.length)
  const occupied = new Set(pieces.map(piece => piece.spot))
  const free = spots.map((_, i) => i).filter(i => !occupied.has(i))
  if (point) {
    const distance = i => Math.hypot(spots[i][0] - point.x, spots[i][1] - point.y)
    free.sort((a, b) => distance(a) - distance(b))
  }
  const spot = free[0]
  const [x, y] = spots[spot]
  const angle = [8, -17, 23, -7, 14][spot % 5]
  return { ...recipe, pieces: [...pieces, { name, id, spot, x, y, angle }] }
}

// Strong fruit pigments tint the drink more than ice and toppings do.
const colors = {
  milk: [255, 245, 214], coconut: [186, 247, 220], peach: [255, 145, 129],
  lemon: [255, 219, 63], soda: [109, 220, 255],
  strawberry: [255, 57, 104], blueberry: [108, 81, 246], orange: [255, 143, 12],
  cherry: [229, 20, 84], kiwi: [123, 219, 44],
  iceCube: [140, 211, 255], pearl: [159, 83, 63], jelly: [209, 112, 246],
  honey: [255, 169, 20], mintLeaf: [51, 210, 132],
}

export function drinkColor({ base, pieces }, progress) {
  const rgb = colors[base].slice()
  let total = 1
  for (const { name } of pieces) {
    const weight = (fruits.items.includes(name) ? 3 : .8) * (progress / 3) ** 2
    colors[name].forEach((value, i) => { rgb[i] += value * weight })
    total += weight
  }
  return `rgb(${rgb.map(value => Math.round(value / total)).join(', ')})`
}
