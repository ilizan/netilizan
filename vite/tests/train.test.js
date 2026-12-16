import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fitBlock, nextBridge, shapes } from '../src/train/puzzle.js'

test('每座桥恰有三个不同缺口，每块积木都有唯一对应位置', () => {
  let bridge
  for (let round = 1; round <= 30; round++) {
    const previous = bridge
    bridge = nextBridge(previous)
    assert.equal(bridge.round, round)
    assert.equal(new Set(bridge.holes).size, 3)
    assert.deepEqual(new Set(bridge.blocks), new Set(bridge.holes))
    bridge.blocks.forEach((block, i) => assert.notEqual(block, bridge.holes[i]))
    if (previous) assert.notDeepEqual(new Set(bridge.holes), new Set(previous.holes))
    if (round % 2 === 0) {
      assert.deepEqual(new Set([...previous.holes, ...bridge.holes]), new Set(Object.keys(shapes)))
    }
  }
})

test('点按和拖放按形状吸附，重复操作不会重复计数，新桥重置进度', () => {
  const bridge = nextBridge()
  const [first, second, third] = bridge.blocks
  const one = fitBlock(bridge, second)
  assert.deepEqual(bridge.fitted, [])
  assert.deepEqual(one.fitted, [second])
  assert.equal(fitBlock(one, second), one)
  assert.equal(fitBlock(one, 'missing'), one)
  const full = fitBlock(fitBlock(one, third), first)
  assert.deepEqual(new Set(full.fitted), new Set(bridge.holes))
  assert.deepEqual(nextBridge(full).fitted, [])
})
