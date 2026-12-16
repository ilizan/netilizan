import { light, sprite, sparkle, ring } from './art/sprites'

const { sin, cos, PI } = Math

// Each plant is positioned in units of the pool's shorter side, from a corner.
const plants = [
  [0, .25, .24], [.12, .17, .14], [.14, .29, .18], [.08, .39, .09],
  [.015, .44, .105], [.24, .23, .075], [.064, .27, .148, true],
  [-.02, .205, .19], [-.16, .035, .145], [-.092, .09, .126],
  [-.025, .045, .19], [-.083, .15, .098, true],
  [.025, -.19, .14], [.12, -.073, .19], [.18, -.153, .074],
  [.018, -.017, .21], [.071, -.127, .11, true],
  [-.02, -.32, .2], [-.15, -.115, .21], [-.23, -.04, .105],
  [-.036, -.116, .22], [-.106, -.245, .146], [-.02, -.01, .139],
  [-.118, -.165, .148, true], [-.215, -.188, .07, true],
]

export function drawGarden(ctx, width, height, time) {
  const size = Math.min(width, height)
  for (let i = 0; i < plants.length; i++) {
    const [u, v, d, blossom] = plants[i]
    let x = (u < 0 ? width : 0) + size * u
    let y = (v < 0 ? height : 0) + (height > width ? v * height * .83 : v * size)
    if (height > width && v < 0) {
      if (u < 0) {
        x += .086 * size
        y -= .175 * height
      } else x -= .055 * size
    }
    if (u < 0 && v > 0) y += .036 * size
    const r = size * d * (height > width ? 1.17 : 1)
    const rot = i * 3.93 + .045 * sin(i + time * .55)
    light(ctx, x + r * .03, y + r * .083, r * .62, '#001226ec')
    if (blossom) {
      light(ctx, x, y, r * .84, '#f979d857')
      sprite(ctx, 'flower', x, y, r, rot)
      light(ctx, x, y, r * (.3 + .04 * sin(time * 2)), '#fff9bf98')
    } else sprite(ctx, i % 3 ? 'mint' : 'leaf', x, y, r, rot)
  }
}

export function reflections(ctx, w, h, time) {
  const scale = Math.min(w, h)
  for (let i = 1; i < 105; i++) {
    const t = i * 8.61
    const x = w * (t % 1) + 9 * cos(t + time * .41)
    const y = h * (i * .623 % 1) + 7 * sin(i + time * .61)
    const glow = (.51 + .48 * cos(time * (i % 5 * .23 + .71) + i))
    const r = Math.min(1, scale / 700) * (i % 9 === 0 ? 6.5 : 2.6)
    ctx.save()
    ctx.globalAlpha = glow * .9
    if (i % 3 === 0) {
      light(ctx, x, y, r * 4.5, i % 2 ? '#5ae7ffa8' : '#ffe066a1')
      sparkle(ctx, x, y, r * 1.5, '#fffee6')
    } else {
      ctx.fillStyle = i % 2 ? '#fff6a8' : '#b7faff'
      ctx.beginPath()
      ctx.arc(x, y, 1.35, 0, PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
  for (let i = 0; i < 5; i++) {
    const cycle = (time * .21 + i * .35) % 1
    const radius = scale * .095 * cycle
    const x = (i * .38 + .147) % 1 * w, y = (i * .71 + .09) % 1 * h
    ring(ctx, x, y, radius, (1 - cycle) * .25)
    ring(ctx, x, y, radius - 6, (1 - cycle) * .115)
  }
}
