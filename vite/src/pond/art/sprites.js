import star from './star.svg'
import bubble from './bubble.svg'
import flower from './lotus.webp'
import leaf from './pad0.webp'
import mint from './pad1.webp'

const sprites = {}
for (const [name, src] of Object.entries({ star, bubble, flower, leaf, mint })) {
  const image = new Image()
  image.src = src
  sprites[name] = image
}

export function sprite(ctx, name, x, y, size, turn = 0) {
  const image = sprites[name]
  if (!image.naturalWidth || size <= 0) return
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.drawImage(image, -size / 2, -size / 2, size, size)
  ctx.restore()
}

export function light(ctx, x, y, radius, color) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius)
  grad.addColorStop(0, color)
  grad.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = grad
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

export function sparkle(ctx, x, y, radius, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(radius * .69, radius)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, -1)
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(.08, -.08, 1, 0)
    ctx.rotate(Math.PI / 2)
  }
  ctx.fill()
  ctx.restore()
}

export function ring(ctx, x, y, r, alpha, color = '#9af6ff') {
  if (r <= 0 || alpha <= 0) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.lineWidth = 1.4
  ctx.strokeStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 3.5
  ctx.strokeStyle = '#04183955'
  ctx.beginPath()
  ctx.arc(x, y, r + 2.8, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}
