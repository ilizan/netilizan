// One character per eighth note. 1 is the tonic, 8 its octave, A is 10.
// The number before each phrase is the chord's scale degree.
const train = [
  [1, '3.355.65'], [4, '6.4.2...'], [5, '2.234.54'], [1, '3...1..2'],
  [1, '3.355.68'], [6, '9.8.6...'], [2, '4.2.4.6.'], [5, '5.....12'],
  [1, '3.355.65'], [4, '6.4.2..3'], [5, '4.242.7.'], [3, '5...3..5'],
  [6, '6.835.63'], [4, '4.86..54'], [5, '2.4.7..9'], [1, '8.......'],
  [4, '8...6.45'], [1, '5..35...'], [2, '6...4.23'], [5, '2.....56'],
  [3, '7.575..3'], [6, '6.38..76'], [2, '4..62.3.'], [5, '4.2...12'],
  [1, '3.355.65'], [4, '6.4.2...'], [5, '2.234.54'], [1, '3...1..2'],
  [6, '3.56..86'], [4, '4.6.8...'], [5, '9.75..42'], [1, '1.......'],
]
const garden = [
  [1, '8..5.6'], [3, '7.....'], [6, '6..3.5'], [4, '4.....'],
  [2, '4.68..'], [1, '5..3..'], [4, '6..5.4'], [5, '2....5'],
  [1, '8..5.6'], [3, '7..9..'], [6, 'A..8.6'], [4, '8.....'],
  [2, '6.45..'], [5, '7..5.2'], [1, '3..1..'], [1, '....35'],
  [4, '6..8..'], [5, '9..7.5'], [3, 'A..9.7'], [6, '8.....'],
  [4, 'B.A8..'], [1, '5..8..'], [2, '6.4.2.'], [5, '5....7'],
  [6, '8..A.8'], [3, '7..5..'], [4, '6..8.6'], [1, '5.....'],
  [2, '4..2.4'], [5, '5..7.9'], [1, '8.....'], [1, '......'],
]

// A compact stereo room around the wooden toys, a longer tail for the garden.
function room(ctx, seconds) {
  const buffer = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate)
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side)
    let value = 0
    for (let i = 0; i < data.length; i++) {
      value += .48 * (Math.random() * 2 - 1 - value)
      data[i] = value * (1 - i / data.length) ** 5
    }
  }
  return buffer
}

function run(notes, instrument, at, gap, level, taper = 0) {
  notes.forEach((n, i) => instrument(n, at + gap * i, level - i * taper))
}

export function createMusic(game) {
  const railway = game === 'train'
  const score = railway ? train : garden
  const beats = score[0][1].length
  const voices = new Set()
  const last = new Map()
  const clips = new Map()
  let ctx, output, bus, noise, roomSound, reeds, timer, sleep, speech
  let step = 0, next = 0, destroyed = false

  // G major and E-flat major. All play sounds share the key of their song.
  function hz(degree) {
    const n = degree - 1
    const key = (railway ? 67 : 63) + [0, 2, 4, 5, 7, 9, 11][(n % 7 + 7) % 7]
    return 440 * 2 ** ((key - 69) / 12 + Math.floor(n / 7))
  }

  function play(source, at, duration, level, attack, hold, node = source) {
    const envelope = ctx.createGain()
    const gain = envelope.gain
    gain.setValueAtTime(0, at)
    gain.linearRampToValueAtTime(level, at + attack)
    if (hold) gain.linearRampToValueAtTime(level * .84, at + hold)
    gain.exponentialRampToValueAtTime(.0001, at + duration)
    node.connect(envelope).connect(bus)
    voices.add(source)
    source.onended = () => voices.delete(source)
    source.start(at)
    source.stop(at + duration)
  }

  function tone(freq, at, duration, level, glide = 1, attack = .005, hold = 0, wave = 'sine') {
    const osc = ctx.createOscillator()
    if (typeof wave === 'string') osc.type = wave
    else osc.setPeriodicWave(wave)
    osc.frequency.setValueAtTime(freq * glide, at)
    if (glide !== 1) osc.frequency.exponentialRampToValueAtTime(freq, at + Math.min(.12, duration * .45))
    play(osc, at, duration, level, attack, hold)
  }

  function air(at, duration, level, from, to, attack = .01) {
    if (!noise) {
      noise = ctx.createBuffer(1, 44100, 22050)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, at)
    filter.frequency.exponentialRampToValueAtTime(to, at + duration)
    source.connect(filter)
    play(source, at, duration, level, attack, 0, filter)
  }

  function wood(n, at, level) {
    const f = hz(n)
    tone(f, at, .92, level)
    tone(f * 3.97, at, .147, level * .33)
    tone(f * 2.03, at, .19, level * .12)
  }

  function reed(n, at, level, length) {
    const f = hz(n)
    tone(f, at, length, level, .99, .043, length * .59, reeds)
    tone(f * 1.007, at, length, level * .42, 1, .068, length * .56)
  }

  function march(root, note, i, at) {
    if (i === 0 || i === 4) {
      const bass = hz(root - (i ? 10 : 14))
      tone(bass, at, .87, .054, 1.026, .013, .092, 'triangle')
      tone(bass * 2, at, .5, .024)
    } else if (i === 2 || i === 6) {
      reed(root - 5, at, .014, .28)
      reed(root - 3, at + .008, .011, .26)
    }
    if (note) {
      if (step >= 16 * beats && step < 24 * beats) reed(note - 7, at, .038, i % 2 ? .26 : .66)
      else wood(note, at, i % 2 ? .035 : .05)
    }
  }

  function harp(n, at, level) {
    const f = hz(n)
    tone(f, at, 2.9, level)
    tone(f * 2.002, at, 1.1, level * .32)
    tone(f * 3.004, at, .48, level * .15)
  }

  function bell(n, at, level) {
    const f = hz(n)
    tone(f, at, 2.3, level, 1, .008)
    tone(f * 2.007, at, 1.2, level * .19)
    tone(f * 5.34, at, .26, level * .076)
  }

  function meadow(root, note, i, at) {
    const base = root - (root > 3 ? 14 : 7)
    const string = [0, 4, 7, 9, 7, 4][i]
    if (!i || !note) harp(base + string, at, i ? .021 : .045)
    if (note) bell(note, at, i < 4 ? .033 : .023)
    if (step % 18 === 0) air(at, 5.5, .021, 420, 960, 1.5)
    if (step % 24 === 9) {
      const f = 1640 + Math.random() * 550
      tone(f, at, .185, .006, .7, .045, .09)
      tone(f * .81, at + .092, .15, .005, 1.26, .03)
      tone(f * 1.09, at + .27, .12, .004, .84, .038)
    }
  }

  // The train swings its eighth notes. The garden sways in two groups of three.
  function tick() {
    const now = ctx.currentTime
    next = Math.max(next, now)
    while (next < now + .27) {
      const [root, phrase] = score[Math.floor(step / beats)]
      const i = step % beats
      const note = parseInt(phrase[i], 12)
      if (railway) march(root, note, i, next)
      else meadow(root, note, i, next)
      next += railway ? (i % 2 ? .22 : .32) : .33
      step = (step + 1) % (score.length * beats)
    }
  }

  function trainEffect(name, index, at) {
    if (name === 'pick') {
      tone(hz(3), at, .18, .082, .52)
    } else if (name === 'fit') {
      tone(235, at, .12, .095, 1.76)
      wood([1, 3, 5][index % 3], at + .048, .093)
      wood([5, 8, 10][index % 3], at + .151, .052)
    } else if (name === 'tap') {
      wood([5, 6, 8, 9, 8, 6][index % 6], at, .067)
    } else if (name === 'whistle') {
      for (const [t, length] of [[at, .28], [at + .32, .68]]) {
        air(t, length, .09, 1550, 860, .056)
        tone(hz(1), t, length, .062, .86, .045, length * .66)
        tone(hz(5) * 1.006, t, length, .039, .88, .061, length * .67)
        tone(hz(8), t, length, .016, .86, .057, length * .62)
      }
    } else if (name === 'ride') {
      // Paired wheel impacts accelerate into the middle of the bridge.
      air(at, 3.5, .11, 145, 260, 1.35)
      for (let j = 0; j < 11; j++) {
        const t = at + .32 * j + .068 * Math.sin(j * .7)
        air(t, .38, .079, 860, 370, .057)
        tone(187, t, .15, .083, 1.75)
        tone(238, t + .115, .12, .069, 1.67)
        air(t + .115, .077, .083, 1780, 580)
      }
    } else if (name === 'win') {
      run([1, 3, 5, 8, 10, 8], wood, at, .115, .079)
      reed(1, at + .58, .033, .72)
      reed(3, at + .6, .019, .65)
    }
  }

  function gardenEffect(name, index, at) {
    const n = [1, 3, 5, 6, 8, 9][index % 6]
    if (name === 'drop') {
      tone(hz(n + 7), at, .23, .085, .43)
      harp(n, at + .083, .059)
    } else if (name === 'mix') {
      air(at, .99, .056, 560, 2540, .23)
      const colors = [1, 2, 3, 5, 6, 8, 9, 10, 12, 13]
      run(colors.slice(index, index + 5), bell, at, .087, .054, .005)
    } else if (name === 'fly') {
      for (let i = 0; i < 5; i++) air(at + i * .185, .32, .059 - i * .007, 1120, 350, .077)
      run([3, 5, 8, 10, 9, 12], bell, at, .125, .047, .004)
    } else if (name === 'tap') {
      bell(n, at, .054)
      bell(n + 7, at + .107, .019)
    } else if (name === 'win') {
      run([-6, -2, 1, 3, 5, 8], harp, at, .077, .057)
      run([10, 12, 15], bell, at + .52, .184, .039)
    }
  }

  function effect(name, index = 0) {
    if (!timer) return
    const at = ctx.currentTime
    const gap = { ride: 3.5, whistle: .87, win: .73, mix: .27, fly: .5 }[name] || .05
    if (at - last.get(name) < gap) return
    last.set(name, at)
    if (railway) trainEffect(name, index, at)
    else gardenEffect(name, index, at)
  }

  function stopSpeech() {
    if (!speech) return
    speech.controller.abort()
    if (speech.source) {
      const now = ctx.currentTime
      speech.volume.gain.setTargetAtTime(0, now, .002)
      speech.source.stop(now + .01)
    }
    speech = null
  }

  async function speak(url) {
    stopSpeech()
    if (!timer || !url) return
    const controller = new AbortController()
    const { signal } = controller
    speech = { controller }
    try {
      let clip = clips.get(url)
      if (!clip) {
        const response = await fetch(url, { signal })
        if (!response.ok) throw new Error('Voice clip unavailable')
        const bytes = await response.arrayBuffer()
        if (signal.aborted) return
        // Older iOS versions only support the callback form of decodeAudioData.
        clip = await new Promise((resolve, reject) => {
          ctx.decodeAudioData(bytes, resolve, reject)?.catch(reject)
        })
        if (signal.aborted) return
        clips.set(url, clip)
      }
      const source = ctx.createBufferSource()
      const volume = ctx.createGain()
      source.buffer = clip
      volume.gain.value = .8
      source.connect(volume).connect(output)
      source.onended = () => { if (speech?.source === source) speech = null }
      source.start(ctx.currentTime + .012)
      speech = { controller, source, volume }
    } catch {
      // A missing or cancelled prompt must not interrupt the music.
      if (!signal.aborted) speech = null
    }
  }

  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio || destroyed) return
    try {
      ctx ??= new Audio()
      clearTimeout(sleep)
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      if (timer) return
      output = ctx.createGain()
      output.connect(ctx.destination)
      bus = ctx.createGain()
      bus.connect(output)
      const space = ctx.createConvolver()
      roomSound ??= room(ctx, railway ? .56 : 1.65)
      space.buffer = roomSound
      const wet = ctx.createGain()
      wet.gain.value = railway ? .75 : .66
      bus.connect(space).connect(wet).connect(output)
      if (railway) reeds ??= ctx.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, .41, .24, .06, .105, .04]))
      next = ctx.currentTime + .14
      tick()
      timer = setInterval(tick, 100)
    } catch {
      destroy()
    }
  }

  function pause() {
    if (!timer) return
    clearInterval(timer)
    timer = null
    stopSpeech()
    last.clear()
    const now = ctx.currentTime
    output.gain.setTargetAtTime(0, now, .005)
    for (const source of voices) source.stop(now + .03)
    voices.clear()
    sleep = setTimeout(() => ctx.suspend().catch(() => {}), 75)
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    pause()
    clearTimeout(sleep)
    clips.clear()
    ctx?.close().catch(() => {})
    noise = reeds = roomSound = null
  }

  return { start, pause, destroy, effect, speak }
}
