import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addIngredient, biteName, emptyRecipe, scoops } from '../src/treats/ice/recipe.js'

test('冰球可拖至左侧，点按第三球自动堆到上层', () => {
  const pair = addIngredient(emptyRecipe(), 'mintScoop', 1, { x: 146, y: 196 })
  const stack = addIngredient(pair, 'pinkScoop', 2)
  assert.deepEqual(scoops(pair).map(ball => ball.name), ['mintScoop', 'vanillaScoop'])
  const [left, right, top] = scoops(stack)
  assert.equal(left.name, 'mintScoop')
  assert.equal(top.name, 'pinkScoop')
  assert.ok(top.y < left.y && top.y < right.y)
  assert.ok(left.x < top.x && top.x < right.x)
})

test('五球和七个装饰各自轮换，满杯后仍能添加', () => {
  const names = ['pinkScoop', 'cherry', 'grapeScoop', 'star', 'mintScoop', 'wafer',
    'cocoaScoop', 'orange', 'flower', 'kiwi', 'rainbow']
  const full = names.reduce((cup, name, i) => addIngredient(cup, name, i), emptyRecipe())
  const mango = addIngredient(full, 'mangoScoop', 11)
  assert.equal(full.base, 'vanillaScoop')
  assert.equal(mango.base, 'pinkScoop')
  assert.equal(scoops(mango).length, 5)
  assert.equal(biteName(mango, 0), 'cherry')
  const heart = addIngredient(mango, 'heart', 12)
  assert.equal(biteName(heart, 0), 'heart')
  assert.deepEqual(scoops(heart), scoops(mango))
  assert.equal(new Set(heart.pieces.map(p => p.spot)).size, 11)
})

test('第一口优先取顶部装饰，没有装饰时从最上层吃起', () => {
  const vanilla = emptyRecipe()
  const pair = addIngredient(vanilla, 'mangoScoop', 1)
  const stack = addIngredient(pair, 'cocoaScoop', 2)
  const decorated = addIngredient(stack, 'blueberry', 3)
  assert.equal(biteName(stack, 0), 'cocoaScoop')
  assert.deepEqual([0, 1, 2].map(i => biteName(decorated, i)), ['blueberry', 'mangoScoop', 'vanillaScoop'])
  assert.ok([0, 1, 2].every(i => biteName(vanilla, i) === 'vanillaScoop'))
})
