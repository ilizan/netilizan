import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { test } from 'node:test'
import { addIngredient, categories, creams, emptyCake, labels } from '../src/game/recipe.js'

test('点按添加水果，切换奶油保留配料及可撤回的原始蛋糕', () => {
  const original = emptyCake()
  const fruit = addIngredient(original, 'strawberry', 1)
  const pink = addIngredient(fruit, 'berry', 2)
  assert.deepEqual(original, { cream: 'vanilla', pieces: [] })
  assert.equal(fruit.cream, 'vanilla')
  assert.deepEqual(fruit.pieces.map(piece => piece.name), ['strawberry'])
  assert.equal(pink.cream, 'berry')
  assert.deepEqual(pink.pieces, fruit.pieces)
})

test('拖放选择最近的空位，重复拖向同一点时不覆盖已有配料', () => {
  const point = { x: 440, y: 167 }
  const first = addIngredient(emptyCake(), 'cherry', 1, point)
  const next = addIngredient(first, 'star', 2, point)
  assert.equal(first.pieces.length, 1)
  assert.deepEqual(next.pieces.map(({ x, y }) => [x, y]), [[447, 172], [399, 129]])
})

test('放满十个位置后只替换最早放上的配料', () => {
  let cake = emptyCake()
  for (let id = 1; id <= 10; id++) cake = addIngredient(cake, 'kiwi', id)
  const next = addIngredient(cake, 'rainbow', 11)
  assert.equal(cake.pieces.length, 10)
  assert.deepEqual(next.pieces.slice(0, -1), cake.pieces.slice(1))
  assert.equal(next.pieces.at(-1).name, 'rainbow')
  assert.equal(next.pieces.at(-1).spot, cake.pieces[0].spot)
  assert.equal(new Set(next.pieces.map(piece => piece.spot)).size, 10)
})

test('每种配料都有中文名称与本地语音，每类菜单都有提示音', () => {
  for (const { id, items } of categories) {
    for (const name of items) {
      assert.ok(labels[name], name)
      assert.equal(name in creams, id === 'cream', name)
    }
    for (const name of [id, ...items]) {
      const file = new URL(`../src/game/voice/${name}.mp3`, import.meta.url)
      assert.ok(statSync(file).size > 0, name)
    }
  }
})
