import assert from 'node:assert/strict'
import { test } from 'node:test'
import { colours, drawing, sample, shapes, showCues, showLength, starsNeeded } from '../src/wish/shapes.js'

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≈ ${expected}`)
}

test('按实际路径长度取样，慢画、停顿和转角不会让火花挤在一起', () => {
  const corner = [[0, 0], [.25, 0], [1, 0], [3, 0], [3, 0], [3, 5], [3, 5]]
  assert.deepEqual(sample(corner, 5), [[0, 0], [2, 0], [3, 1], [3, 3], [3, 5]])
  assert.deepEqual(sample([[0, 0], [3, 4], [3, 9]], 3), [[0, 0], [3, 4], [3, 9]])
  assert.deepEqual(sample([[2, 3], [2, 3]], 6), [[2, 3]])
  assert.deepEqual(sample([], 6), [])
})

test('空笔迹回到画面中心，取零个或一个样本时不产生无效坐标', () => {
  const line = [[42, 17], [64, 38]]
  assert.deepEqual(sample(line, 0), [])
  assert.deepEqual(sample([[42, 17]], 0), [])
  assert.deepEqual(sample(line, 1), [[42, 17]])
  assert.deepEqual(sample([], 1), [])
  assert.deepEqual(drawing([], 800, 450, 3), drawing([[400, 225]], 800, 450, 3))
})

test('单点和长按抖动都能点亮本轮图案，五轮的形状和配色各不相同', () => {
  const jitter = Array.from({ length: 100 }, (_, i) => [400 + (i % 2 ? 5 : -5), 300 + i % 3])
  const paths = new Set()
  const palettes = new Set()
  for (let i = 0; i < starsNeeded; i++) {
    const tap = drawing([[400, 300]], 800, 600, i)
    const shaky = drawing(jitter, 800, 600, i)
    assert.deepEqual(tap.path, shapes[i])
    assert.deepEqual(shaky.path, tap.path)
    assert.equal(shaky.colour, tap.colour)
    assert.equal(tap.radius, .16)
    assert.ok(tap.path.length > 1)
    for (const [x, y] of tap.path) assert.ok(Math.abs(x) <= 1 && Math.abs(y) <= 1)
    const palette = colours[tap.colour]
    assert.equal(palette.length, 3)
    for (const colour of palette) assert.match(colour, /^#[0-9a-f]{6}$/i)
    paths.add(JSON.stringify(tap.path))
    palettes.add(palette.join())
  }
  assert.equal(paths.size, starsNeeded)
  assert.equal(palettes.size, starsNeeded)
})

test('笔迹跨度刚好二十像素时保留原画，横竖线可以放大且不会除以零', () => {
  const short = drawing([[100, 100], [119.9, 100]], 800, 600, 0)
  assert.deepEqual(short.path, shapes[0])
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const line = drawing([[100, 100], [100 + dx * 20, 100 + dy * 20]], 800, 600, 0)
    assert.equal(line.radius, .12)
    line.path.forEach(([x, y], i) => {
      const t = i * 2 / (line.path.length - 1) - 1
      close(x, t * dx)
      close(y, t * dy)
    })
  }
})

test('横竖屏都按短边计算半径，平移笔迹后保留原始宽高比和方向', () => {
  const wide = drawing([[400, 330], [640, 450]], 1040, 780, 2)
  const tall = drawing([[270, 460], [510, 580]], 780, 1040, 2)
  assert.deepEqual(tall, wide)
  close(wide.x, .5)
  close(wide.y, .5)
  close(wide.radius * 780, 120)
  assert.deepEqual(wide.path[0], [-1, -.5])
  assert.deepEqual(wide.path.at(-1), [1, .5])
})

test('屏幕四角的点按和越界长划都会回到可见夜空，最大半径为短边的四分之一', () => {
  for (const [w, h] of [[375, 812], [1024, 768], [320, 320], [1280, 360]]) {
    const unit = Math.min(w, h)
    for (const x of [0, w]) for (const y of [0, h]) {
      const tap = drawing([[x, y]], w, h, 1)
      const stroke = drawing([[x - unit, y - unit], [x + unit, y + unit]], w, h, 4)
      assert.equal(stroke.radius, .25)
      for (const firework of [tap, stroke]) {
        const size = firework.radius * unit
        close(firework.x * w, x ? .98 * w - size : .02 * w + size)
        close(firework.y * h, y ? .82 * h - size : .2 * h + size)
      }
    }
  }
})

test('五轮烟花按节拍依次升空，最后一轮在中央完整绽放后才结束', () => {
  assert.equal(starsNeeded, 5)
  assert.equal(showCues.length, starsNeeded)
  assert.deepEqual(showCues.map(([time]) => time), [0, 2.25, 4.5, 6.75, 9])
  for (const [, x, y] of showCues) assert.ok(x > 0 && x < 1 && y > .2 && y < .82)
  const [finalTime, finalX] = showCues.at(-1)
  assert.equal(finalX, .5)
  assert.equal(showLength, 13)
  assert.ok(showLength - finalTime >= 2.8)
})
