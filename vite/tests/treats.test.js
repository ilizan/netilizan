import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { menus } from '../src/treats/menu.js'

for (const [shop, { title, lines }] of Object.entries(menus)) {
  test(`${title}的菜单、配料和操作提示都有中文名称和本地语音`, async () => {
    const { categories, labels } = await import(`../src/treats/${shop}/recipe.js`)
    const items = categories.flatMap(group => group.items)
    assert.equal(new Set(items).size, 15)
    for (const group of categories) assert.ok(lines[group.id], group.id)
    for (const name of items) assert.ok(labels[name], name)
    for (const key of ['step1', 'step2', 'step3', 'hello', 'feed', 'yum']) assert.ok(lines[key], key)
    for (const key of [...items, ...Object.keys(lines), 'done', 'undo', 'again']) {
      const clip = dir => new URL(`../src/${dir}/voice/${key}.mp3`, import.meta.url)
      const local = clip(`treats/${shop}`)
      const fallback = clip('game')
      // The cake's own fruit prompt mentions cake. Only share the individual fruit names.
      assert.ok(statSync(existsSync(local) || key === 'fruit' ? local : fallback).size > 0, key)
    }
  })
}
