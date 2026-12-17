import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addIngredient, emptyRecipe, selected } from '../src/treats/pizza/recipe.js'

test('披萨每点放三次，三片都能均匀分到一份配料', () => {
  let pizza = emptyRecipe()
  // The two diagonal cuts meet at the centre and run to (82, 301) and (518, 301).
  function slice({ x, y }) {
    if (y > 215 + Math.abs(x - 300) * 86 / 218) return 'front'
    return x < 300 ? 'left' : 'right'
  }
  for (let id = 1; id <= 12; id++) {
    pizza = addIngredient(pizza, 'tomato', id)
    if (id % 3 === 0) {
      assert.deepEqual(pizza.pieces.slice(-3).map(slice).sort(), ['front', 'left', 'right'])
    }
  }
})

test('披萨同一处拖入两份配料时，第二份会吸附到相邻的空位', () => {
  const point = { x: 450, y: 166 }
  const first = addIngredient(emptyRecipe(), 'onion', 1, point)
  const next = addIngredient(first, 'shrimp', 2, point)
  assert.deepEqual(next.pieces.map(({ name, x, y }) => [name, x, y]), [
    ['onion', 442, 159],
    ['shrimp', 462, 234],
  ])
  assert.deepEqual(first.pieces, next.pieces.slice(0, 1))
})

test('披萨铺满后换酱不占空位，第十三份配料只替换最早的一份', () => {
  let pizza = emptyRecipe()
  for (let id = 1; id <= 12; id++) pizza = addIngredient(pizza, 'corn', id)
  const green = addIngredient(pizza, 'pesto', 13)
  assert.ok(selected(pizza, 'ketchup'))
  assert.ok(selected(green, 'pesto'))
  assert.deepEqual(green.pieces, pizza.pieces)
  assert.equal(addIngredient(green, 'pesto', 14), green)

  const next = addIngredient(green, 'cheese', 15)
  assert.ok(selected(next, 'pesto'))
  assert.deepEqual(next.pieces.slice(0, -1), pizza.pieces.slice(1))
  assert.deepEqual(next.pieces.at(-1), { ...pizza.pieces[0], name: 'cheese', id: 15 })
  assert.equal(new Set(next.pieces.map(piece => piece.spot)).size, 12)
})
