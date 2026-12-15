import {
  BufferAttribute,
  BufferGeometry,
  Float32BufferAttribute,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector4,
  WebGLRenderer,
} from 'three'

const tau = Math.PI * 2
const rotationSpeed = tau / 20

// Each tier has its own whorl of branches. Keep the seed fixed so reopening
// the scene doesn't move individual boughs, bulbs or glints.
function makeTree() {
  let seed = 211225
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const position = [],
    cloud = [],
    colors = [],
    sizes = []
  function point(radius, angle, y, color, size) {
    position.push(radius * Math.sin(angle), y, radius * Math.cos(angle))
    const a = tau * random()
    const r = Math.sqrt(random()) * (size < 0 ? 1.04 : 0.97)
    cloud.push(r * Math.sin(a), (random() - 0.5) * 2, r * Math.cos(a))
    colors.push(color >> 16, (color >> 8) & 255, color & 255)
    sizes.push(size)
  }

  const greens = [0x095750, 0x0a7466, 0x189473, 0x29b188, 0x64d4a1, 0xb2efd4]
  for (let layer = 0; layer < 8; layer++) {
    const length = 0.16 + 0.085 * layer
    const n = 11 + layer * 2
    for (let branch = 0; branch < n; branch++) {
      const azimuth = (branch * tau) / n + 1.43 * layer
      const reach = length * (0.87 + random() * 0.17)
      const drop = 0.29 + random() * 0.09
      for (let needle = 0; needle < 100 + layer * 6; needle++) {
        const t = 0.15 + 0.85 * Math.sqrt(random())
        const side = (random() - 0.5) * (1.1 - 0.8 * t)
        const angle = azimuth + side
        const y = 0.93 - layer * 0.2 - drop * t + (random() - 0.5) * 0.09 - 0.09 * Math.abs(side)
        const shade = Math.floor(random() * 3.6 + 2.15 * t ** 3)
        point(reach * t, angle, y, greens[shade], 1.1 + random() * 2.7)
        if (random() < 0.028) {
          point(
            reach * t + 0.015,
            angle,
            y,
            random() > 0.5 ? 0xffce70 : 0xfffbe0,
            -6 - random() * 14,
          )
        }
      }
    }
  }

  // The cord is made of fine gold grains with larger warm bulbs spaced along it.
  for (let i = 0; i < 2400; i++) {
    const t = Math.sqrt((i + 80) / 2480)
    const angle = 4.45 * tau * t + 0.9
    const r = 0.008 + 0.77 * t
    const y = 0.96 - 1.82 * t + 0.04 * Math.sin(angle * 2)
    point(r, angle, y + (random() - 0.5) * 0.025, 0xffc762, 0.7 + random() * 1.2)
    if (i % 17 === 0) point(r, angle, y, 0xffdf82, -20 - random() * 13)
    if (i % 3 === 0) point(r + 0.01, angle, y - random() * 0.055, 0xffedb3, 1.2)
  }
  return { position, cloud, colors, sizes }
}

function webglLayer(canvas, context, data) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 12)
  camera.position.z = 5
  const scene = new Scene()
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(data.position, 3))
  geometry.setAttribute('cloud', new Float32BufferAttribute(data.cloud, 3))
  geometry.setAttribute('ink', new BufferAttribute(new Uint8Array(data.colors), 3, true))
  geometry.setAttribute('size', new Float32BufferAttribute(data.sizes, 1))
  const uniforms = {
    spread: { value: 0 },
    extent: { value: 1 },
    pixels: { value: 1 },
    time: { value: 0 },
    waves: { value: null },
  }
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec3 cloud;
      attribute vec3 ink;
      attribute float size;
      uniform float time, spread, extent, pixels;
      uniform vec4 waves[2];
      varying vec4 tint;
      varying float light;
      void main() {
        vec3 p = mix(position, cloud, spread);
        p.xz *= mix(1., extent, spread);
        vec4 view = modelViewMatrix * vec4(p, 1.);
        float front = smoothstep(-0.16, 0.1, view.z + 5.);
        float pulse = 0.5 + 0.5 * sin(time * 2.6 + cloud.y * 63.);
        light = step(size, 0.);
        float intensity = mix(0.23, 1., front);
        float strength = mix(0.53 + pulse * 0.3, 0.6 + pulse * 0.4, light);
        tint = vec4(ink, strength * mix(intensity, mix(0.27, 1., light), spread));
        // Each arriving star lights a band of needles along the tree's spiral.
        float glow = 0.;
        for (int i = 0; i < 2; i++) {
          float distanceY = abs(p.y + p.z * 0.12 - waves[i].w);
          float band = 1. - smoothstep(0.02, 0.25, distanceY);
          tint.rgb = mix(tint.rgb, waves[i].rgb, band * 0.86);
          glow = max(glow, band);
        }
        tint.a = min(1., tint.a * (1. + glow * 0.62));
        gl_Position = projectionMatrix * view;
        gl_PointSize = max(1., abs(size) * pixels * mix(1., 0.66 + pulse * 0.48, light) * (1. + glow * 0.55));
      }
    `,
    fragmentShader: `
      varying vec4 tint;
      varying float light;
      void main() {
        vec2 uv = abs(gl_PointCoord - 0.5) * 2.;
        float d = length(uv);
        float alpha = 1. - smoothstep(0.4, 1., d);
        vec3 rgb = tint.rgb;
        if (light > 0.5) {
          float heart = 1. - smoothstep(0.08, 0.22, d);
          float gleam = exp(-min(uv.x, uv.y) * 32.) * (1. - smoothstep(0., 0.96, d));
          alpha = heart + 0.46 * exp(-d * 4.) + 0.61 * gleam;
          rgb = mix(rgb, vec3(1., 1., 0.88), heart);
        }
        gl_FragColor = vec4(rgb, min(1., alpha * tint.a));
      }
    `,
  })
  const points = new Points(geometry, material)
  scene.add(points)
  return {
    resize(width, height, dpr) {
      renderer.setPixelRatio(dpr)
      renderer.setSize(width, height, false)
      camera.right = width / 2
      camera.top = height / 2
      camera.left = -camera.right
      camera.bottom = -camera.top
    },
    draw({ scale, angle, spread, extent, time, waves }) {
      camera.zoom = scale
      camera.updateProjectionMatrix()
      points.rotation.set(tilt, angle, 0)
      uniforms.time.value = time
      uniforms.waves.value = waves
      uniforms.pixels.value = renderer.getPixelRatio() * Math.max(0.68, scale / 185)
      uniforms.extent.value = extent
      uniforms.spread.value = spread
      renderer.render(scene, camera)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

const tilt = 0.12

// Same orthographic projection for the accessible HTML ornaments and the
// Canvas fallback. Rotation order matches Three's default XYZ Euler order.
function project(x, y, z, view) {
  const rotatedZ = z * view.cos - x * view.sin
  const px = (x * view.cos + z * view.sin) * view.scale
  const py = (rotatedZ * Math.sin(tilt) - y * Math.cos(tilt)) * view.scale
  return [px, py, rotatedZ + y * Math.sin(tilt)]
}

function canvasLayer(canvas, { position, cloud, colors, sizes }) {
  const ctx = canvas.getContext('2d')
  const ink = sizes.map((_, i) => 'rgb(' + colors.slice(i * 3, i * 3 + 3).join(',') + ')')
  return {
    resize(w, h, dpr) {
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, canvas.width / 2, canvas.height / 2)
    },
    draw(view) {
      const { spread, extent, time, width, height, waves } = view
      ctx.clearRect(-width / 2, -height / 2, width, height)
      const ratio = 1 + (extent - 1) * spread
      const coord = (i) => position[i] + (cloud[i] - position[i]) * spread
      for (let i = 0; i < sizes.length; i++) {
        const glow = sizes[i] < 0
        if (!glow && i % 3 !== 0) continue
        const j = i * 3
        const [x, y, z] = project(coord(j) * ratio, coord(j + 1), coord(j + 2) * ratio, view)
        const wave = glow && waves.find((band) => Math.abs(coord(j + 1) - band.w) < 0.18)
        const size = wave ? 6 : glow ? 3 + Math.cos(i + time * 3) : sizes[i]
        ctx.fillStyle = wave ? wave.colour : ink[i]
        ctx.globalAlpha = z > 0 || spread > 0.5 ? (glow ? 1 : 0.66) : 0.19
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
        if (glow) {
          ctx.globalAlpha *= 0.28
          ctx.fillRect(x - 5, y, 10, 1)
          ctx.fillRect(x, y - 5, 1, 10)
        }
      }
    },
    dispose() {},
  }
}

export function createMemoryTree(stage, markers) {
  const canvas = stage.querySelector('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
  const data = makeTree()
  const layer = context ? webglLayer(canvas, context, data) : canvasLayer(canvas, data)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  // Two successive notes can be travelling down the tree at once.
  const waves = [new Vector4(), new Vector4()]
  const view = { angle: 0, spread: 0, time: 0, waves }
  let target = 0,
    zoom = 1,
    frame,
    last = 0,
    holdUntil = 0,
    dragging = false,
    paused = false
  const resize = () => {
    view.width = stage.clientWidth
    view.height = stage.clientHeight
    if (view.width && view.height) {
      layer.resize(view.width, view.height, Math.min(window.devicePixelRatio || 1, 2))
    }
    invalidate()
  }
  function draw(now) {
    frame = null
    if (!view.width || !view.height) return
    const dt = Math.min((now - last) / 1000, 0.08)
    last = now
    const animate = !motion.matches && !paused
    for (const wave of waves) {
      if (!animate) wave.start = null
      wave.w = wave.start == null ? -2 : 1.14 - (now - wave.start) / 300
    }
    if (animate) {
      view.time += dt
      if (!dragging && now > holdUntil) view.angle += dt * rotationSpeed
    }
    view.spread += (target - view.spread) * (animate ? 1 - Math.exp(-5 * dt) : 1)
    view.scale = Math.min(view.width / 1.8, view.height / 2.38) * zoom
    view.extent = view.width / (2.1 * view.scale)
    view.cos = Math.cos(view.angle)
    view.sin = Math.sin(view.angle)
    layer.draw(view)
    const t = view.spread
    for (const marker of markers) {
      const { el, angle, radius, y, orbit } = marker
      const r = radius ? radius * (1 - t) + view.extent * 0.76 * t : 0
      const phase = angle * (1 - t) + orbit * t
      const [x, py, z] = project(r * Math.sin(phase), y, r * Math.cos(phase), view)
      const visible = !radius || z > -0.05 * radius
      const scale = zoom * (radius ? 0.84 + Math.max(z, 0) * 0.29 : 1)
      el.style.transform = `translate3d(${x}px, ${py}px, 0) translate(-50%, -50%) scale(${scale})`
      el.style.visibility = visible ? 'visible' : 'hidden'
      marker.depth = z
    }
    if (animate) invalidate()
  }
  function invalidate() {
    if (frame == null) frame = requestAnimationFrame(draw)
  }
  function hold() {
    holdUntil = performance.now() + 800
  }
  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  motion.addEventListener('change', invalidate)
  resize()
  return {
    hold,
    pulse(colour) {
      if (motion.matches || paused) return
      const wave = waves.shift()
      const hex = parseInt(colour.slice(1), 16)
      wave.set((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, 1.14)
      wave.start = performance.now()
      wave.colour = colour
      waves.push(wave)
    },
    setDragging(value) {
      dragging = value
      if (!dragging) hold()
    },
    rotate(delta) {
      view.angle += delta
      hold()
      invalidate()
    },
    zoom(factor) {
      zoom = Math.min(1.65, Math.max(0.68, zoom * factor))
      invalidate()
    },
    scatter(value) {
      target = Number(value)
      zoom = 1
      invalidate()
    },
    pause(value) {
      paused = value
      invalidate()
    },
    destroy() {
      observer.disconnect()
      motion.removeEventListener('change', invalidate)
      cancelAnimationFrame(frame)
      layer.dispose()
    },
  }
}
