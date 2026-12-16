import kohaku from './art/koi-0.webp'
import sanke from './art/koi-1.webp'
import golden from './art/koi-2.webp'
import tancho from './art/koi-3.webp'

const skins = [kohaku, sanke, golden, tancho].map(src => {
  const image = new Image()
  image.src = src
  return image
})

const { sin, cos, PI } = Math

function fins(ctx, gold, beat, tail = false) {
  const tint = gold ? '255,204,79' : '223,245,255'
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(1, side)
    const fan = 1 + .12 * sin(beat + side)
    ctx.scale(1, fan)
    const g = ctx.createLinearGradient(0, 0, tail ? 35 : 23, 5)
    g.addColorStop(0, 'rgba(' + tint + ',.92)')
    g.addColorStop(.58, 'rgba(' + tint + ',.48)')
    g.addColorStop(1, 'rgba(' + tint + ',.16)')
    ctx.fillStyle = g
    ctx.strokeStyle = 'rgba(' + tint + ',.64)'
    ctx.lineWidth = .42
    ctx.beginPath()
    if (tail) {
      ctx.moveTo(-2, 3)
      ctx.bezierCurveTo(13, 6, 25, 23, 43, 17)
      ctx.bezierCurveTo(31, 15, 31, 2, 17, -.5)
      ctx.lineTo(-2, -.5)
    } else {
      ctx.moveTo(0, 9)
      ctx.bezierCurveTo(2, 19, 14, 29, 27, 27)
      ctx.bezierCurveTo(25, 15, 19, 11, 10, 9)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.clip()
    ctx.beginPath()
    for (let i = 0; i <= 14; i++) {
      if (tail) {
        ctx.moveTo(0, i * .2)
        ctx.bezierCurveTo(16, i * .6, 25, i * 1.53, 43, 5 + i * 1.12)
      } else {
        ctx.moveTo(1 + i * .54, 9)
        ctx.quadraticCurveTo(8 + i * .78, 24 - i * .67, 23 + i * .9, 29 - i * .69)
      }
    }
    ctx.lineWidth = .38
    ctx.stroke()
    ctx.restore()
  }
}

export function drawKoi(ctx, fish, size) {
  const { angle, beat, bend, style } = fish
  const gold = style === 2
  const image = skins[style]
  if (!image.naturalWidth) return
  ctx.save()
  ctx.translate(fish.x, fish.y)
  ctx.rotate(angle + PI)
  ctx.scale(size / 100, size / 100)
  // Integrate rotations from the shoulders outwards to keep the spine length fixed.
  const spine = []
  let x = 0, y = 0
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    const turn = t * t * (bend + .6 * sin(beat - 4 * t))
    spine.push({ x, y, turn })
    x += 5 * cos(turn)
    y += 5 * sin(turn)
  }
  const hinge = (i, extra = 0) => {
    const p = spine[i]
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.turn + extra)
  }
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#00142e38'
  ctx.lineWidth = 16
  ctx.beginPath()
  for (let i = 2; i < 16; i++) ctx.lineTo(spine[i].x - sin(angle) * 8, spine[i].y - cos(angle) * 8)
  ctx.stroke()
  hinge(20, .32 * sin(beat - 5.1))
  fins(ctx, gold, beat, true)
  ctx.restore()
  hinge(4)
  fins(ctx, gold, beat)
  ctx.restore()
  hinge(11)
  ctx.scale(.64, .58)
  fins(ctx, gold, beat + 1.5)
  ctx.restore()
  // Narrow overlapping slices follow the arc. Keep the head in one piece.
  for (let i = 19; i >= 0; i = i === 5 ? 0 : i - 1) {
    hinge(i)
    const span = i ? 5 : 25
    const overlap = i === 19 ? 0 : 1.4
    ctx.drawImage(image, i * 25, 0, (span + overlap) * 5, 160, 0, -16, span + overlap, 32)
    ctx.restore()
  }
  ctx.beginPath()
  for (const side of [-1, 1]) {
    ctx.moveTo(2, side * 3)
    ctx.quadraticCurveTo(-2, side * 5, 3, side * 10)
  }
  ctx.strokeStyle = gold ? '#fff2a0cc' : '#fff6e6bf'
  ctx.lineWidth = .52
  ctx.stroke()
  ctx.restore()
}
