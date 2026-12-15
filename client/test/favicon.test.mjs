import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const asset = (path) => readFileSync(new URL('../public/' + path, import.meta.url))
function checkPng(image, size) {
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.equal(image.readUInt32BE(16), size)
  assert.equal(image.readUInt32BE(20), size)
}

test('search, Apple and installable app icons have the advertised square sizes', () => {
  checkPng(asset('favicon.png'), 96)
  checkPng(asset('apple-touch-icon.png'), 180)
  const manifest = JSON.parse(asset('manifest.webmanifest'))
  for (const icon of manifest.icons.filter((item) => item.type === 'image/png')) {
    const size = Number(icon.sizes.split('x')[0])
    assert.equal(icon.sizes, size + 'x' + size)
    checkPng(asset(icon.src.slice(1)), size)
  }
})

test('ICO includes small browser icons and the same large image as the search icon', () => {
  const file = asset('favicon.ico')
  assert.equal(file.readUInt16LE(2), 1)
  const sizes = [16, 32, 48, 96]
  assert.equal(file.readUInt16LE(4), sizes.length)
  for (const [index, size] of sizes.entries()) {
    const item = 6 + index * 16
    assert.equal(file[item], size)
    assert.equal(file[item + 1], size)
    const offset = file.readUInt32LE(item + 12)
    const png = file.subarray(offset, offset + file.readUInt32LE(item + 8))
    checkPng(png, size)
    if (size === 96) assert.deepEqual(png, asset('favicon.png'))
  }
})
