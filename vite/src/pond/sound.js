// D major pentatonic. Each bar pairs a low drone with eight steps for the zither.
const river = [
  [-5, '0..2.3..'], [-6, '4...3.2.'], [-4, '1..20...'], [-7, '3.......'],
  [-5, '2..3.5..'], [-6, '4...2...'], [-4, '1.2.3.1.'], [-5, '0.......'],
  [-6, '4...5.7.'], [-5, '6..53...'], [-4, '4.3.1...'], [-7, '3.....12'],
  [-6, '4..32...'], [-4, '1...0.1.'], [-7, '3..21...'], [-5, '0.......'],
]
const pitch = n => 293.665 * 2 ** (Math.floor(n / 5) + [0, 2, 4, 7, 9][(n % 5 + 5) % 5] / 12)

// Independent currents in the left and right channels. Subtracting the slower
// noise leaves a soft, flowing midrange rather than a continuous white hiss.
function water(context) {
  const buffer = context.createBuffer(2, 8 * 16000, 16000)
  const bubbleLength = 0.06 * buffer.sampleRate
  for (let side = 0; side < 2; side++) {
    const samples = buffer.getChannelData(side)
    let ripple = 0, slow = 0
    for (let i = 0; i < samples.length; i++) {
      ripple += (Math.random() * 2 - 1 - ripple) * 0.18
      slow += (ripple - slow) * 0.1
      const wave = Math.sin(i * 4 * Math.PI / samples.length + side)
      samples[i] = (ripple - slow) * (0.048 + 0.013 * wave)
    }
    // Tiny rising bubbles in the current, rendered once rather than on every frame.
    for (let j = 0; j < 96; j++) {
      const start = Math.floor(Math.random() * (samples.length - bubbleLength))
      const rate = (300 + 840 * Math.random()) * 2 * Math.PI / buffer.sampleRate
      const level = 0.006 + 0.014 * Math.random()
      for (let i = 0; i < bubbleLength; i++) {
        const t = i / bubbleLength
        const fade = (1 - t) * (1 - t)
        samples[start + i] += level * Math.sin(rate * i * (1 + t * 0.16)) * 8 * t * fade * fade
      }
    }
  }
  return buffer
}

export function createPondSound() {
  let context, bus, echo, stream, clock, sleep
  let next = 0, step = 0, destroyed = false
  const voices = new Set()

  function play(source, at, end, output = bus) {
    source.connect(output)
    voices.add(source)
    source.onended = () => voices.delete(source)
    source.start(at)
    if (end) source.stop(end)
  }

  function tone(hz, at, duration, level, glide = 1, attack = 0.008) {
    const osc = context.createOscillator()
    const envelope = context.createGain()
    osc.frequency.setValueAtTime(hz * glide, at)
    osc.frequency.exponentialRampToValueAtTime(hz, at + Math.min(0.11, duration * 0.45))
    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(level, at + attack)
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    envelope.connect(bus)
    play(osc, at, at + duration, envelope)
  }

  function pluck(n, at, level, slide = 1) {
    const hz = pitch(n)
    tone(hz, at, 2.4, level, slide)
    tone(hz * 2.002, at, 1.55, level * 0.31, slide)
    tone(hz * 3.008, at, 0.68, level * 0.13, slide)
    tone(hz * 4.017, at, 0.22, level * 0.07, slide)
  }

  function tick() {
    const now = context.currentTime
    next = Math.max(next, now)
    while (next < now + 0.25) {
      const [root, melody] = river[Math.floor(step / 8)]
      const i = step % 8
      if (i === 0) {
        // Slow, overlapping swells under the plucked strings.
        tone(pitch(root), next, 7.8, 0.032, 1, 1.6)
        tone(pitch(root + 3) * 1.002, next, 7, 0.017, 1, 1.95)
        tone(pitch(root + 5), next, 6.5, 0.01, 1, 1.1)
      }
      if (melody[i] !== '.') pluck(Number(melody[i]), next, i % 2 ? 0.03 : 0.046, i === 3 ? 0.91 : 1)
      if (Math.random() < 0.42) tone(420 + Math.random() * 570, next + Math.random() * 0.4, 0.13, 0.013, 0.66)
      if (step % 32 === 29) {
        const hz = 2450 + Math.random() * 220
        for (let j = 0; j < 4; j++) tone(hz, next + j * 0.055, 0.05, 0.004, 0.95, 0.018)
      }
      next += 0.43
      step = (step + 1) % (8 * river.length)
    }
  }

  // Must be called in the user gesture, including when resuming on iOS.
  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (destroyed || !Audio) return
    try {
      context ??= new Audio()
      clearTimeout(sleep)
      if (context.state !== 'running') context.resume().catch(() => {})
      if (clock) return
      bus = context.createGain()
      bus.connect(context.destination)
      echo = context.createDelay()
      echo.delayTime.value = 0.287
      const wet = context.createGain()
      wet.gain.value = 0.22
      bus.connect(echo).connect(wet).connect(bus)
      const brook = context.createBufferSource()
      stream ??= water(context)
      brook.buffer = stream
      brook.loop = true
      play(brook, context.currentTime)
      next = context.currentTime + 0.2
      tick()
      clock = setInterval(tick, 110)
    } catch {
      destroy()
    }
  }

  function pause() {
    if (!clock) return
    clearInterval(clock)
    clock = null
    const now = context.currentTime
    bus.gain.setTargetAtTime(0, now, 0.006)
    echo.disconnect()
    for (const voice of voices) voice.stop(now + 0.04)
    voices.clear()
    sleep = setTimeout(() => context.suspend().catch(() => {}), 80)
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    pause()
    clearTimeout(sleep)
    context?.close().catch(() => {})
    stream = null
  }

  function drop(n = 0) {
    if (!clock) return
    const t = context.currentTime
    tone(pitch(n), t, 0.23, 0.115, 0.53)
    tone(pitch(n) * 1.5, t + 0.068, 0.14, 0.036, 0.64)
    pluck(n, t + 0.055, 0.047)
  }

  function nibble() {
    if (!clock) return
    const t = context.currentTime
    tone(215, t, 0.19, 0.094, 2.1)
    tone(pitch(6), t + 0.075, 0.45, 0.062, 0.64)
  }

  function pet() {
    if (!clock) return
    const t = context.currentTime
    tone(pitch(3), t, 0.38, 0.075, 0.85, 0.04)
    tone(pitch(5), t + 0.16, 0.65, 0.067, 0.78, 0.045)
  }

  function sing(n) {
    if (!clock) return
    const t = context.currentTime
    const hz = pitch(n)
    // A soft, rising call echoes the water note, with a lower octave underneath.
    tone(hz * .5, t, 1.8, .082, .88, .09)
    tone(hz, t, 1.34, .065, .88, .08)
    tone(hz * 1.502, t, .85, .019, .95, .12)
  }

  function flourish(notes, gap) {
    if (!clock) return
    const t = context.currentTime
    notes.forEach((key, i) => pluck(key, t + gap * i, 0.078))
    const end = t + gap * (notes.length - 1)
    tone(pitch(0), end, 3, 0.07, 1, 0.14)
    tone(pitch(3), end, 3, 0.045, 1, 0.17)
  }

  return {
    start, pause, destroy, drop, nibble, pet, sing,
    bloom: () => flourish([2, 3, 5, 7], 0.14),
    finale: () => flourish([0, 2, 3, 5, 4, 3, 5, 7, 8, 10], 0.16),
  }
}
