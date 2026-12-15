// A quiet, plucked music-box arrangement of the traditional Jingle Bells chorus.
const melody = [
  'E E E - E E E - E G C D E - - -',
  'F F F F F E E E E D D E D - G -',
  'E E E - E E E - E G C D E - - -',
  'F F F F F E E E G G F D C - - -',
]
  .join(' ')
  .split(' ')
const notes = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880 }
const bass = 'CCCGFCGGCCCGFCGC'.split('')
// A short metallic attack above a longer, softer fundamental.
const partials = [
  [1, 1, 1],
  [2.005, 0.21, 0.55],
  [4.16, 0.055, 0.17],
]

// The final 32 beats have exactly 24 notes. Rests stay in the arrangement.
const refrain = melody.slice(-32)
const beatLength = 0.36
export const windowScore = refrain
  .flatMap((note, i) => (notes[note] ? [{ time: i * beatLength, frequency: notes[note] }] : []))
  .map((note, i) => ({ day: i + 1, ...note }))

// Each house plays a different phrase on the C major pentatonic scale.
// Pitches are semitones from middle C, shared by taps and playback.
const windowTones = [
  [0, 2, 4, 7, 9, 12],
  [7, 9, 12, 14, 16, 19],
  [16, 14, 12, 9, 7, 4],
  [7, 12, 16, 19, 21, 24],
]
  .flat()
  .map((step) => (notes.C / 2) * 2 ** (step / 12))
const rhythm = [0, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14]

export function makeWindowSong(days) {
  return days.map((day, i) => ({
    day,
    time: (16 * Math.floor(i / rhythm.length) + rhythm[i % rhythm.length]) * beatLength,
    frequency: windowTones[day - 1],
  }))
}

export function createMusicBox() {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0.32
  master.connect(context.destination)
  const voices = new Set()
  let track
  let starting
  const interval = 0.31
  let nextTime = 0
  let beat = 0
  let clock

  function suspendIfIdle() {
    if (!track && !starting && !voices.size && context.state !== 'closed') context.suspend()
  }

  function chime(freq, time, volume, duration) {
    if (!track) return
    for (const [ratio, amplitude, decay] of partials) {
      const osc = context.createOscillator()
      const env = context.createGain()
      const end = time + duration * decay
      osc.frequency.value = freq * ratio
      env.gain.setValueAtTime(0, time)
      env.gain.linearRampToValueAtTime(volume * amplitude, time + 0.006)
      env.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(env).connect(track)
      voices.add(osc)
      osc.onended = () => {
        voices.delete(osc)
        suspendIfIdle()
      }
      osc.start(time)
      osc.stop(end + 0.01)
    }
  }

  function tick() {
    nextTime = Math.max(context.currentTime, nextTime)
    while (nextTime < context.currentTime + 0.3) {
      const note = notes[melody[beat]]
      if (note) chime(note, nextTime, 0.33, 1.45)
      if (beat % 4 === 0) {
        const base = bass[beat / 4]
        chime(notes[base] / 4, nextTime, 0.34, 2.4)
        chime(notes[base] * 0.75, nextTime + interval, 0.115, 1.6)
      }
      beat = (beat + 1) % melody.length
      nextTime += interval + (beat === 0 ? 1.85 : 0)
    }
  }

  function stopTrack() {
    clearInterval(clock)
    if (!track) return
    // Fade live notes and cancel the rest of the pre-scheduled concert.
    const now = context.currentTime
    track.gain.setTargetAtTime(0, now, 0.004)
    for (const voice of voices) voice.stop(now + 0.03)
    track = null
  }

  async function startTrack() {
    stopTrack()
    const requested = context.createGain()
    requested.connect(master)
    track = requested
    nextTime = 0
    // Suspending before resume() settles can strand its promise in Chromium.
    starting ??= context.resume().finally(() => {
      starting = null
      suspendIfIdle()
    })
    await starting
    return requested
  }

  return {
    async play() {
      // Another click or a tab change may have superseded resume().
      if ((await startTrack()) !== track) return
      tick()
      clock = setInterval(tick, 145)
    },
    pause() {
      stopTrack()
      suspendIfIdle()
    },
    async concert(score = windowScore, delay = 0.18) {
      if (!score.length) return
      if ((await startTrack()) !== track) return
      const start = context.currentTime + delay
      const end = start + score.at(-1).time
      score.forEach(({ time, frequency }) => chime(frequency, start + time, 0.42, 1.6))
      const harmony = score === windowScore ? bass.slice(-8) : 'CAGCGAGC'.split('')
      for (const [i, note] of harmony.entries()) {
        const time = start + 4 * i * beatLength
        if (time > end) break
        chime(notes[note] / 4, time, 0.28, 2.1)
        chime(notes[note] * 0.75, time + beatLength, 0.11, 1.3)
      }
      // Answer the last note with one bell for each snow crystal in the sky.
      const finale = end + 0.9
      const bells = [notes.E * 2, notes.G * 2, notes.C * 4]
      bells.forEach((freq, i) => chime(freq, finale + i * 0.34, 0.16, 1.75))
      return () => context.currentTime - start
    },
    mute(value) {
      master.gain.setTargetAtTime(value ? 0 : 0.32, context.currentTime, 0.015)
    },
    windowNote(day) {
      chime(windowTones[day - 1], context.currentTime, 0.38, 1.5)
    },
    sparkle() {
      ;[784, 988, 1175, 1568].forEach((freq, i) =>
        chime(freq, context.currentTime + i * 0.105, 0.23, 1.45),
      )
    },
    async dispose() {
      stopTrack()
      if (starting) await starting.catch(() => {})
      if (context.state !== 'closed') context.close()
    },
  }
}
