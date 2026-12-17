import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addIngredient, drinkColor, emptyRecipe } from '../src/treats/juice/recipe.js'

const mix = (...names) => names.reduce((recipe, name, i) => addIngredient(recipe, name, i), emptyRecipe())
const channels = (recipe, step) => drinkColor(recipe, step).match(/\d+/g).map(Number)

test('搅拌前保持饮品原色，搅拌时草莓逐渐把牛奶染成粉色', () => {
  const milk = emptyRecipe()
  const strawberry = mix('strawberry')
  assert.equal(drinkColor(strawberry, 0), drinkColor(milk, 0))
  for (let step = 1; step <= 3; step++) {
    const [red, green, blue] = channels(strawberry, step)
    const [, previousGreen, previousBlue] = channels(strawberry, step - 1)
    assert.ok(green < previousGreen && blue < previousBlue && red > green && red > blue)
  }
  assert.equal(drinkColor(milk, 0), drinkColor(milk, 3))
})

test('同一配方换投料顺序仍是同色，更换饮品或增加蓝莓会改变成品颜色', () => {
  const berry = mix('blueberry', 'orange', 'honey', 'coconut')
  const reordered = mix('coconut', 'honey', 'orange', 'blueberry')
  assert.equal(drinkColor(berry, 3), drinkColor(reordered, 3))
  const peach = addIngredient(berry, 'peach', 4)
  assert.deepEqual(peach.pieces, berry.pieces)
  assert.notEqual(drinkColor(berry, 3), drinkColor(peach, 3))
  const extraBerry = addIngredient(berry, 'blueberry', 5)
  assert.ok(channels(extraBerry, 3)[2] > channels(berry, 3)[2])
})

test('点按从杯底开始，拖到杯口时吸附到最近空位，放满十份后循环替换最早一份', () => {
  const first = mix('kiwi')
  assert.ok(first.pieces[0].y > 200)
  const point = { x: 365, y: 110 }
  const second = addIngredient(first, 'orange', 1, point)
  const { x, y, spot } = second.pieces[1]
  assert.ok(Math.hypot(x - point.x, y - point.y) < 12)
  let recipe = addIngredient(second, 'iceCube', 2, point)
  assert.notEqual(recipe.pieces[2].spot, spot)
  for (let id = 3; id < 10; id++) recipe = addIngredient(recipe, 'strawberry', id)
  const next = addIngredient(recipe, 'mintLeaf', 10, point)
  assert.deepEqual(next.pieces.slice(0, -1), recipe.pieces.slice(1))
  assert.equal(next.pieces.at(-1).spot, first.pieces[0].spot)
  assert.equal(new Set(next.pieces.map(piece => piece.spot)).size, 10)
})
