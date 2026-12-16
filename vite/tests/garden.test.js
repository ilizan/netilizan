import assert from 'node:assert/strict'
import { test } from 'node:test'
import { statSync } from 'node:fs'
import { labels, mix, paints } from '../src/garden/colors.js'
import { shapes } from '../src/train/puzzle.js'

test('九种选色顺序得到六种颜色，交换顺序或重复使用同色都可以', () => {
  for (const color of paints) assert.equal(mix(color, color), color)
  for (const [a, b, result] of [
    ['red', 'yellow', 'orange'], ['blue', 'yellow', 'green'], ['red', 'blue', 'purple'],
  ]) {
    assert.equal(mix(a, b), result)
    assert.equal(mix(b, a), result)
  }
  const outcomes = paints.flatMap(a => paints.map(b => mix(a, b)))
  assert.deepEqual(new Set(outcomes), new Set(Object.keys(labels)))
})

test('每个颜色、形状和游戏提示都有本地语音', () => {
  const clips = {
    garden: [...Object.keys(labels), 'first', 'second', 'fly', 'win'],
    train: [...Object.keys(shapes), 'start', 'go', 'again', 'hello'],
  }
  for (const [game, names] of Object.entries(clips)) {
    for (const name of names) {
      const url = new URL(`../src/${game}/voice/${name}.mp3`, import.meta.url)
      assert.ok(statSync(url).size > 0, name)
    }
  }
})
