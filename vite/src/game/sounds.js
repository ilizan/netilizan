// A little bakery waltz. Each row is a bar of six eighth notes, capitals one octave up.
const melody = [
  ['C', 'e-g-ag'], ['Am', 'e---c-'], ['F', 'f-a-C-'], ['G', 'b-g---'],
  ['C', 'e-g-ag'], ['Am', 'e-c---'], ['Dm', 'd-f-ed'], ['G', 'g-----'],
  ['F', 'a-C-DC'], ['C', 'g-e---'], ['Dm', 'f-a-C-'], ['G', 'b---g-'],
  ['Em', 'g-b-D-'], ['Am', 'C-a-eg'], ['F', 'f-ga-g'], ['G', 'd-----'],
  ['C', 'e-g-ag'], ['Am', 'e---c-'], ['F', 'f-a-C-'], ['G', 'D---b-'],
  ['Am', 'C-a-eg'], ['F', 'a-f---'], ['G', 'd-g-b-'], ['C', 'C-----'],
]
const pitches = { c: 60, d: 62, e: 64, f: 65, g: 67, a: 69, b: 71, C: 72, D: 74 }
const chords = {
  C: [48, 60, 64], Am: [45, 60, 64], F: [41, 57, 60],
  G: [43, 59, 62], Em: [40, 55, 59], Dm: [45, 57, 62],
}
const bounce = [72, 76, 79, 81, 79, 76, 74, 67]
const chimes = { tab: [76], undo: [76, 72], replay: [67, 72, 76], finish: [72, 76, 79, 84] }

const songs = {
  ice: [
    ['C', 'C-ge-g'], ['F', 'a--g--'], ['Dm', 'f-d-f-'], ['G', 'g---ab'],
    ['Am', 'C-ba-g'], ['F', 'f--a--'], ['G', 'g-d-ed'], ['C', 'c-----'],
    ['F', 'a-C-D-'], ['Em', 'b--g--'], ['Dm', 'a-f-df'], ['C', 'e---g-'],
    ['F', 'a-g-fa'], ['C', 'g-e-c-'], ['G', 'd-g-b-'], ['C', 'C-----'],
  ],
  pizza: [
    ['C', 'c-e-gg'], ['G', 'd-g-b-'], ['C', 'C-g-ee'], ['G', 'd-----'],
    ['Am', 'e-a-CC'], ['F', 'a-f-c-'], ['G', 'd-g-f-'], ['C', 'e--g--'],
    ['F', 'f-a-C-'], ['C', 'ge-g--'], ['Dm', 'f-a-D-'], ['G', 'bg-b--'],
    ['Am', 'C--a-g'], ['Dm', 'f-d-af'], ['G', 'g-f-d-'], ['C', 'c-----'],
  ],
  juice: [
    ['F', 'a--f-a'], ['C', 'g-e-g-'], ['Dm', 'f--d-f'], ['G', 'g---ge'],
    ['F', 'a--C-a'], ['C', 'g-ec--'], ['Dm', 'd-f-e-'], ['G', 'd-----'],
    ['Am', 'a--C-D'], ['Em', 'b-g-e-'], ['F', 'a--g-f'], ['C', 'e---cd'],
    ['Dm', 'f--a-f'], ['C', 'g--e-c'], ['G', 'd-g-b-'], ['C', 'C-----'],
  ],
}

export function createSounds(shop) {
  const score = songs[shop] ?? melody
  const tempo = { ice: .3, pizza: .24, juice: .26 }[shop] ?? .27
  const sources = new Set()
  let context, output, breath, timer, sleep
  let next = 0, step = 0, fruit = 0
  let destroyed = false

  function play(source, at, duration, volume, node = source) {
    const envelope = context.createGain()
    const gain = envelope.gain
    gain.setValueAtTime(0, at)
    gain.linearRampToValueAtTime(volume, at + 0.009)
    gain.exponentialRampToValueAtTime(0.0001, at + duration)
    node.connect(envelope).connect(output)
    sources.add(source)
    source.onended = () => sources.delete(source)
    source.start(at)
    source.stop(at + duration)
  }

  function note(key, at, length, volume, bend = 0, type = 'sine') {
    const osc = context.createOscillator()
    const hz = 440 * 2 ** ((key - 69) / 12)
    osc.type = type
    osc.frequency.setValueAtTime(hz * 2 ** (-bend / 12), at)
    osc.frequency.exponentialRampToValueAtTime(hz, at + length * 0.28)
    play(osc, at, length, volume)
  }

  function bell(key, at, volume) {
    note(key, at, 1.15, volume)
    note(key + 12.05, at, 0.42, volume * 0.21)
    note(key + 24.3, at, 0.14, volume * 0.07)
  }

  function puff(at, duration, volume) {
    if (!breath) {
      breath = context.createBuffer(1, context.sampleRate, context.sampleRate)
      const data = breath.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const air = context.createBufferSource()
    air.buffer = breath
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1400, at)
    filter.frequency.exponentialRampToValueAtTime(340, at + duration)
    air.connect(filter)
    play(air, at, duration, volume, filter)
  }

  // Schedule on the audio clock so the beat stays even during animations.
  function tick() {
    const now = context.currentTime
    next = Math.max(now, next)
    while (next < now + 0.25) {
      const [chord, phrase] = score[Math.floor(step / 6)]
      const i = step % 6
      if (i === 0) note(chords[chord][0], next, 1.1, 0.044, 0, 'triangle')
      if (i === 2 || i === 4) note(chords[chord][i / 2], next, 0.55, 0.019, 0, 'triangle')
      if (phrase[i] !== '-') bell(pitches[phrase[i]], next, i % 2 ? 0.023 : 0.036)
      next += tempo
      step = (step + 1) % (score.length * 6)
    }
  }

  function effect(name) {
    if (!timer) return
    const now = context.currentTime
    if (name === 'place') {
      const key = bounce[fruit++ % bounce.length]
      note(key, now, 0.23, 0.1, 8)
      note(key + 12, now + 0.09, 0.23, 0.032, 3)
    } else if (name === 'cream') {
      puff(now, 0.5, 0.13)
      note(67, now, 0.39, 0.067, 10)
      note(72, now + 0.1, 0.32, 0.064, 5)
    } else if (name === 'bunny') {
      note(76, now, 0.28, 0.072, 6)
      note(79, now + 0.15, 0.32, 0.066, 5)
    } else if (name === 'blow') {
      puff(now, 0.7, 0.25)
      bell(79, now + 0.23, 0.047)
    } else if (name === 'ice' || name === 'sip') {
      for (const [i, key] of [67, 74, 79, 84].entries()) note(key, now + i * .083, .16, .073, 12)
    } else if (name === 'juice') {
      puff(now, .53, .095)
      for (let i = 0; i < 4; i++) note(52 + i, now + .094 * i, .22, .04, 9, 'triangle')
    } else if (name === 'pizza') {
      puff(now, .5, .15)
      for (const offset of [0, .09, .23]) note(59, now + offset, .09, .055, -8)
    } else if (name === 'bell') {
      bell(83, now, .093)
      bell(88, now + .11, .061)
    } else if (name === 'eat') {
      for (const offset of [0, 0.18, 0.4]) {
        puff(now + offset, 0.16, 0.19)
        note(52, now + offset, 0.18, 0.085, -12)
      }
    } else {
      chimes[name]?.forEach((key, i) => bell(key, now + i * 0.11, name === 'tab' ? 0.04 : 0.075))
    }
  }

  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (destroyed || !Audio) return
    try {
      if (!context) {
        context = new Audio()
        output = context.createGain()
        output.connect(context.destination)
      }
      clearTimeout(sleep)
      if (context.state !== 'running') context.resume().catch(() => {})
      if (timer) return
      output.gain.setTargetAtTime(1, context.currentTime, 0.005)
      next = context.currentTime + 0.15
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
    const now = context.currentTime
    output.gain.setTargetAtTime(0, now, 0.004)
    for (const source of sources) source.stop(now + 0.025)
    sources.clear()
    sleep = setTimeout(() => context.suspend().catch(() => {}), 65)
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    pause()
    clearTimeout(sleep)
    context?.close().catch(() => {})
    breath = null
  }

  return { start, effect, pause, destroy }
}
