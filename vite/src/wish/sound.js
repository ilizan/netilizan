// D major. One character per eighth note, 1 = D4, 8 = D5, A = F#5.
const dream = [
  ['D', '8.5.3.'], ['A', '7..5.2'], ['Bm', '3.56.8'], ['G', '6.....'],
  ['D', '5..3.2'], ['Em', '4.6.9.'], ['A', '7.5.2.'], ['D', '3....5'],
  ['G', '6.8.B.'], ['D', 'A..8.5'], ['Em', '9.6.4.'], ['A', '5....7'],
  ['Bm', '8.9.A.'], ['G', 'B..8.6'], ['A', '5.7.9.'], ['D', '8.....'],
  ['Bm', 'A.8.6.'], ['G', '8.6.4.'], ['Em', '6..4.2'], ['A', '5....7'],
  ['D', '8..A.5'], ['G', '6.8.4.'], ['A', '2.5.7.'], ['D', '8.....'],
]

// Traditional Happy Birthday. Start on the two pickup notes of the last bar.
const birthday = [
  ['D', '6.5.8.'], ['A', '7...55'], ['A', '6.5.9.'], ['D', '8...55'],
  ['D', 'C.A.8.'], ['G', '7.6.BB'], ['D', 'A.8.9.'], ['D', '8...55'],
]
const chords = {
  D: [50, 57, 66], A: [45, 52, 61], Bm: [47, 54, 62],
  G: [43, 55, 59], Em: [40, 55, 64],
}
const scale = [0, 2, 4, 5, 7, 9, 11]
const stars = [62, 66, 69, 71, 74, 76, 78, 81, 83, 86]
const gaps = { draw: .075, launch: .12, burst: .12, photo: .18, finale: 1.5, tap: .05 }
const hz = key => 440 * 2 ** ((key - 69) / 12)

function instruments(ctx, output) {
  const voices = new Set()
  const last = new Map()
  const strings = ctx.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, .34, .18, .08, .04, .02]))
  const air = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const samples = air.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  function voice(source, at, length, volume, attack, hold = 0, node = source) {
    const envelope = ctx.createGain()
    const gain = envelope.gain
    gain.setValueAtTime(0, at)
    gain.linearRampToValueAtTime(volume, at + attack)
    if (hold) gain.linearRampToValueAtTime(volume * .82, at + hold)
    gain.exponentialRampToValueAtTime(.0001, at + length)
    node.connect(envelope).connect(output)
    voices.add(source)
    source.onended = () => voices.delete(source)
    source.start(at)
    source.stop(at + length)
  }

  function tone(freq, at, length, volume, from = freq, attack = .006, hold = 0) {
    const osc = ctx.createOscillator()
    if (hold) osc.setPeriodicWave(strings)
    osc.frequency.setValueAtTime(from, at)
    if (freq !== from) osc.frequency.exponentialRampToValueAtTime(freq, at + length * .68)
    voice(osc, at, length, volume, attack, hold)
  }

  function breeze(from, to, at, length, volume, attack) {
    const source = ctx.createBufferSource()
    source.buffer = air
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, at)
    filter.frequency.exponentialRampToValueAtTime(to, at + length)
    source.connect(filter)
    voice(source, at, length, volume, attack, 0, filter)
  }

  // A short metallic attack, then two slightly detuned ringing partials.
  function chime(key, at, volume) {
    const f = hz(key)
    tone(f, at, 2.18, volume)
    tone(f * 2.006, at, 1.36, volume * .24)
    tone(f * 5.38, at, .24, volume * .085)
  }

  function music(chord, note, i, at, step) {
    const keys = chords[chord]
    if (i === 0) {
      for (const key of keys) {
        const f = hz(key)
        tone(f, at, step * 8, .022, f * .997, .33, step * 5)
        tone(f * 1.004, at, step * 8, .011, f, .42, step * 5)
      }
    }
    if (!note || i === 0) {
      const f = hz(keys[[0, 1, 2, 1, 2, 1][i]])
      tone(f, at, 1.38, i === 0 ? .052 : .024)
      tone(f * 2, at, .63, .009)
    }
    if (note) {
      const degree = note - 1
      chime(62 + scale[degree % 7] + 12 * Math.floor(degree / 7), at, i % 2 ? .043 : .061)
    }
  }

  function effect(name, index) {
    const at = ctx.currentTime
    if (at - last.get(name) < gaps[name]) return
    last.set(name, at)
    const key = stars[Math.abs(Math.floor(index)) % stars.length]
    if (name === 'draw') {
      chime(key, at, .049)
    } else if (name === 'launch') {
      breeze(420, 2500, at, .67, .07, .29)
      tone(hz(key), at, .58, .024, 150, .19)
    } else if (name === 'burst') {
      tone(54, at, .39, .078, 128, .012)
      breeze(990, 130, at, .78, .19, .024)
      breeze(3400, 1100, at + .095, .48, .046, .08)
      chime(key + 12, at + .12, .013)
    } else if (name === 'photo') {
      chime(74, at, .05)
      chime(81, at + .13, .041)
      chime(86, at + .28, .023)
    } else if (name === 'finale') {
      stars.forEach((n, i) => chime(n, at + i * .084, .046 - i * .002))
      for (const n of chords.D) tone(hz(n), at + .75, 2.2, .033, hz(n), .15, .85)
    } else if (name === 'tap') {
      tone(hz(81), at, .22, .038, hz(74))
    }
  }

  function stop() {
    last.clear()
    for (const source of voices) source.stop()
    voices.clear()
  }
  return { music, effect, stop }
}

// Stream from a local object URL so a long song need not fit in decoded PCM memory.
function localSong(ctx, file) {
  const audio = new Audio()
  const source = ctx.createMediaElementSource(audio)
  const url = URL.createObjectURL(file)
  audio.loop = true
  audio.src = url
  function dispose() {
    audio.pause()
    source.disconnect()
    audio.removeAttribute('src')
    audio.load()
    URL.revokeObjectURL(url)
  }
  return { audio, source, dispose }
}

function tryPlayback(audio, signal) {
  return new Promise(resolve => {
    let timeout = setTimeout(() => finish(false), 15000)
    function finish(ok) {
      if (!timeout) return
      clearTimeout(timeout)
      timeout = null
      audio.onplaying = audio.onerror = null
      if (!ok) audio.pause()
      resolve(ok)
    }
    audio.onplaying = () => finish(true)
    audio.onerror = () => finish(false)
    signal.addEventListener('abort', () => finish(false), { once: true })
    try {
      audio.play()?.catch(() => finish(false))
    } catch {
      finish(false)
    }
  })
}

export function createWishSound(onError = () => {}) {
  let ctx, output, synth, analyser, samples, timer, pending, local
  let current = 'dream'
  let active = false, muted = false, destroyed = false
  let cursor = 0, next = 0, average = 0
  const accents = []

  function schedule() {
    const now = ctx.currentTime
    const party = current === 'birthday'
    const score = party ? birthday : dream
    const step = party ? .32 : .292
    while (accents.length && now - accents[0].at > 1) accents.shift()
    next = Math.max(next, now)
    while (next < now + .3) {
      const [chord, phrase] = score[Math.floor(cursor / 6)]
      const i = cursor % 6
      const note = parseInt(phrase[i], 13)
      const at = next + (party && i === 5 ? step * .5 : 0)
      synth.music(chord, note, i, at, step)
      accents.push({ at, strength: i === 0 ? 1 : note ? .84 : i === 3 ? .64 : .4 })
      next += step
      cursor = (cursor + 1) % (score.length * 6)
    }
  }

  function level() {
    if (!active || muted || ctx.state !== 'running') return 0
    if (current !== 'custom') {
      let level = 0
      for (const { at, strength } of accents) {
        const age = ctx.currentTime - at
        if (age >= 0) level = Math.max(level, strength * Math.exp(-age * 5.4))
      }
      return level
    }
    // Only the user's track feeds this analyser. Explosions cannot trigger more explosions.
    analyser.getByteTimeDomainData(samples)
    let sum = 0
    for (const sample of samples) sum += (sample - 128) ** 2
    const rms = Math.sqrt(sum / samples.length) / 128
    average += .055 * (rms - average)
    const attack = Math.max(0, rms - average) / (.04 + average)
    return Math.min(1, 1.35 * Math.sqrt(rms) + .44 * attack)
  }

  function start() {
    if (destroyed) return false
    try {
      if (!ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext
        ctx = new AudioContext()
        output = ctx.createGain()
        output.connect(ctx.destination)
        synth = instruments(ctx, output)
        analyser = ctx.createAnalyser()
        analyser.fftSize = 1024
        samples = new Uint8Array(analyser.fftSize)
        const volume = ctx.createGain()
        volume.gain.value = .48
        analyser.connect(volume).connect(output)
      }
      if (!active || ctx.state !== 'running') ctx.resume().catch(() => {
        if (active) onError('轻点屏幕，再试试播放音乐吧。')
      })
      if (active && (current !== 'custom' || !local.audio.paused)) return true
      active = true
      output.gain.value = muted ? 0 : 1
      if (current === 'custom') {
        const song = local
        song.audio.play()?.catch(() => {
          if (active && song === local && current === 'custom') onError('轻点屏幕，再试试播放音乐吧。')
        })
      } else {
        if (!accents.length) next = ctx.currentTime + .06
        schedule()
        timer = setInterval(schedule, 95)
      }
      return true
    } catch {
      destroy()
      onError('这个浏览器暂时不能播放音乐，仍然可以放烟花哦。')
      return false
    }
  }

  function stop() {
    active = false
    clearInterval(timer)
    synth?.stop()
    accents.length = 0
    average = 0
    if (current === 'custom') {
      local.audio.pause()
      local.source.disconnect()
    }
  }

  // Keep the old music playing while a candidate is checked, and cancel stale selections.
  async function select(track, file) {
    if (destroyed) return false
    pending?.abort()
    if (!start()) return false
    if (track === current && !file) return true
    if (track === 'custom') {
      if (!file && !local) {
        onError('请先选一首本地音乐。')
        return false
      }
      let song
      try {
        song = file ? localSong(ctx, file) : local
      } catch {
        onError('无法打开这首音乐，请重新选择。')
        return false
      }
      const request = new AbortController()
      pending = request
      const ready = await tryPlayback(song.audio, request.signal)
      if (pending === request) pending = null
      if (request.signal.aborted || !ready) {
        if (file) song.dispose()
        if (!request.signal.aborted) onError('这首歌暂时播放不了，试试 MP3 或 M4A 吧。')
        return false
      }
      stop()
      if (local !== song) local?.dispose()
      local = song
      local.source.connect(analyser)
      current = track
      active = true
      return true
    }
    if (track !== 'dream' && track !== 'birthday') return false
    stop()
    current = track
    cursor = track === 'birthday' ? birthday.length * 6 - 2 : 0
    return start()
  }

  function pause() {
    pending?.abort()
    if (!active) return
    active = false
    clearInterval(timer)
    local?.audio.pause()
    output.gain.value = 0
    ctx.suspend().catch(() => {})
  }

  function mute(value) {
    muted = value
    if (active) output.gain.value = muted ? 0 : 1
  }

  function effect(name, index = 0) {
    if (active && !muted) synth.effect(name, index)
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    pending?.abort()
    stop()
    local?.dispose()
    local = null
    ctx?.close().catch(() => {})
  }

  return { start, select, pause, mute, destroy, effect, level }
}
