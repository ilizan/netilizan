import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fishSize, makeSchool, swim } from '../src/pond/school.js'

const dt = 1 / 30

test('两条鱼同时碰到同一粒鱼食只计一次', () => {
  const school = makeSchool(640, 480)
  const piece = { x: 320, y: 240, age: 0 }
  const food = [piece]
  for (const fish of school.slice(0, 2)) {
    fish.x = piece.x
    fish.y = piece.y
  }
  const eaten = []
  for (let frame = 0; frame < 3; frame++) {
    swim(school, food, 640, 480, dt, frame * dt, false, item => eaten.push(item))
  }
  assert.deepEqual(eaten, [piece])
  assert.equal(food.length, 0)
})

for (const [width, height, still] of [[320, 640, false], [390, 844, true], [1280, 720, false]]) {
  test(`${width}×${height} 鱼群在池塘内游动，四角投放的鱼食各吃一次`, () => {
    const school = makeSchool(width, height)
    assert.ok(school.length >= 4)
    const corners = [[0, 0], [width, 0], [0, height], [width, height]]
    const pieces = corners.map(([x, y]) => ({ x, y, age: 0 }))
    const food = [...pieces]
    const eaten = []
    for (let frame = 0; frame < 300; frame++) {
      swim(school, food, width, height, dt, frame * dt, still, item => eaten.push(item))
      for (const item of food) item.age += dt
      for (const fish of school) {
        assert.ok(fish.x >= 0 && fish.x <= width)
        assert.ok(fish.y >= 0 && fish.y <= height)
        assert.ok(Number.isFinite(fish.angle))
      }
    }
    assert.equal(food.length, 0)
    assert.equal(eaten.length, pieces.length)
    for (const item of pieces) assert.ok(eaten.includes(item))
  })
}

test('鱼能主动游到池塘边吃到静止的鱼食', () => {
  const width = 800, height = 600
  const school = makeSchool(width, height)
  // 保持鱼食新鲜，避免自动吸附或超时回收掩盖追逐问题。
  const food = [{ x: 0, y: height / 2, age: 0 }]
  let distance = Infinity
  const onEat = (piece, fish) => {
    distance = Math.hypot(fish.x - piece.x, fish.y - piece.y)
  }
  for (let frame = 0; frame < 120 && food.length; frame++) {
    swim(school, food, width, height, dt, frame * dt, false, onEat)
  }
  assert.ok(distance < fishSize(width, height) / 4)
  assert.equal(food.length, 0)
})
