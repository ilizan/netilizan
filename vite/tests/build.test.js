import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'

const files = readdirSync('dist', { recursive: true }).map(path => path.replaceAll('\\', '/'))

test('首页和圣诞页共用静态入口，开发笔记支持独立访问', () => {
  assert.deepEqual(files.filter(path => path.endsWith('.html')).sort(), ['cmd/index.html', 'index.html'])
  assert.deepEqual(readFileSync('dist/index.html'), readFileSync('dist/cmd/index.html'))
  assert.deepEqual(readFileSync('dist/CNAME'), readFileSync('public/CNAME'))
})

test('圣诞页的字体、授权文件和本地手势资源随站点发布', () => {
  assert.deepEqual(readFileSync('dist/christmas-notices.txt'), readFileSync('public/christmas-notices.txt'))
  for (const name of ['great-vibes', 'snow-lettering', 'hand_landmarker', 'vision_wasm_internal', 'vision_wasm_nosimd_internal']) {
    const matches = files.filter(path => path.startsWith('assets/' + name + '-'))
    const types = name.startsWith('vision_') ? ['js', 'wasm'] : [name === 'hand_landmarker' ? 'task' : 'woff2']
    assert.deepEqual(matches.map(path => path.split('.').at(-1)).sort(), types, name)
  }
})

test('原始笔记中的图片和附件均已打包或内联', () => {
  const digest = buffer => createHash('sha256').update(buffer).digest('hex')
  const media = /\.(png|jpg|pdf|pptx|msi)$/i
  const output = new Set(files.filter(path => media.test(path)).map(path => digest(readFileSync('dist/' + path))))
  const scripts = files.filter(path => path.endsWith('.js')).map(path => readFileSync('dist/' + path, 'utf8'))
  const sources = readdirSync('archive/cmd', { recursive: true }).filter(path => media.test(path))
  assert.ok(sources.length >= 18)
  for (const path of sources) {
    const asset = readFileSync('archive/cmd/' + path)
    assert.ok(output.has(digest(asset)) || scripts.some(js => js.includes(asset.toString('base64'))), path)
  }
})
