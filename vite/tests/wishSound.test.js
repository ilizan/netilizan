import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createWishSound } from '../src/wish/sound.js'

// Control the order of media events without installing audio codecs on the build worker.
function setup(t) {
  const clips = [], errors = [], contexts = []
  const param = { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }
  const node = () => ({ connect: to => to, disconnect() {} })
  class AudioContext {
    constructor() { contexts.push(this) }
    currentTime = 0
    sampleRate = 8000
    createPeriodicWave() {}
    createBuffer() { return { getChannelData: () => new Float32Array(8) } }
    createGain() { return { ...node(), gain: { ...param } } }
    createOscillator() { return { ...node(), frequency: param, start() {}, stop() {}, setPeriodicWave() {} } }
    createAnalyser() { return { ...node(), getByteTimeDomainData: data => data.fill(145) } }
    createMediaElementSource() { return node() }
    async resume() { this.state = 'running' }
    async suspend() { this.state = 'suspended' }
    async close() { this.state = 'closed' }
  }
  globalThis.window = { webkitAudioContext: AudioContext }
  globalThis.Audio = class {
    constructor() { clips.push(this) }
    async play() { this.paused = false }
    pause() { this.paused = true }
    removeAttribute(key) { delete this[key] }
    load() {}
  }
  const revoke = t.mock.method(URL, 'revokeObjectURL')
  const sound = createWishSound(message => errors.push(message))
  t.after(() => {
    sound.destroy()
    delete globalThis.window
    delete globalThis.Audio
  })
  return { sound, clips, errors, contexts, revoke }
}

test('两首乐曲共用一个音频环境，暂停和静音时烟花能量为零', async t => {
  const { sound, contexts } = setup(t)
  assert.equal(sound.level(), 0)
  sound.start()
  sound.start()
  contexts[0].currentTime = .08
  assert.ok(sound.level() > .8)
  assert.equal(await sound.select('birthday'), true)
  contexts[0].currentTime = .17
  assert.ok(sound.level() > .5)
  sound.mute(true)
  assert.equal(sound.level(), 0)
  sound.pause()
  sound.mute(false)
  assert.equal(sound.level(), 0)
  sound.start()
  assert.ok(sound.level() > .5)
  assert.equal(contexts.length, 1)
})

test('无效的本地音乐不会替掉正在播放的音乐，切回上首时无需重新选文件', async t => {
  const { sound, clips, errors } = setup(t)
  const good = sound.select('custom', new Blob(['audio']))
  clips[0].onplaying()
  assert.equal(await good, true)
  assert.equal(clips[0].loop, true)
  const bad = sound.select('custom', new Blob())
  clips[1].onerror()
  assert.equal(await bad, false)
  assert.equal(errors.length, 1)
  assert.equal(clips[0].paused, false)
  assert.ok(sound.level() > 0)
  await sound.select('dream')
  assert.equal(clips[0].paused, true)
  const again = sound.select('custom')
  clips[0].onplaying()
  assert.equal(await again, true)
  assert.equal(clips.length, 2)
})

test('选曲、切后台和离开页面可中止未完成的加载，每个本地网址只释放一次', async t => {
  const { sound, clips, errors, contexts, revoke } = setup(t)
  const first = sound.select('custom', new Blob())
  const second = sound.select('custom', new Blob())
  clips[1].onplaying()
  assert.deepEqual(await Promise.all([first, second]), [false, true])
  const third = sound.select('custom', new Blob())
  sound.pause()
  assert.equal(await third, false)
  assert.ok(clips.every(c => c.paused))
  sound.start()
  assert.equal(clips[1].paused, false)
  const last = sound.select('custom', new Blob())
  sound.destroy()
  assert.equal(await last, false)
  assert.equal(contexts[0].state, 'closed')
  assert.equal(revoke.mock.callCount(), 4)
  assert.equal(new Set(revoke.mock.calls.map(call => call.arguments[0])).size, 4)
  assert.deepEqual(errors, [])
})
