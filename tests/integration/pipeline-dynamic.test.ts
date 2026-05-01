import { readFileSync } from 'fs'
import { resolve } from 'path'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { DOMScanner } from '../../src/scanner'

function loadFixture(name: string): string {
  return readFileSync(resolve(__dirname, '../fixtures/forms', name), 'utf8')
}

describe('DOMScanner — dynamic form (MutationObserver)', () => {
  let scope: HTMLElement

  beforeEach(() => {
    scope = document.createElement('div')
    document.body.appendChild(scope)
  })

  afterEach(() => {
    document.body.removeChild(scope)
  })

  it('rescans when a new field is appended to the form', async () => {
    scope.innerHTML = loadFixture('dynamic-form.html')
    const scanner = new DOMScanner(scope)

    let rescanned = false
    scanner.watch(() => { rescanned = true })

    const form = scope.querySelector('form')!
    const newInput = document.createElement('input')
    newInput.setAttribute('data-voice-field', 'phone')
    newInput.type = 'tel'
    form.appendChild(newInput)

    await Promise.resolve()

    expect(rescanned).toBe(true)
    const fields = scanner.scan()
    expect(fields.some(f => f.key === 'phone')).toBe(true)
    scanner.unwatch()
  })

  it('a field appended after init is available for fill commands', async () => {
    scope.innerHTML = loadFixture('dynamic-form.html')
    const scanner = new DOMScanner(scope)
    let latestFields = scanner.scan()

    scanner.watch(() => { latestFields = scanner.scan() })

    const form = scope.querySelector('form')!
    const newInput = document.createElement('input')
    newInput.setAttribute('data-voice-field', 'email')
    newInput.type = 'email'
    form.appendChild(newInput)

    await Promise.resolve()

    const emailField = latestFields.find(f => f.key === 'email')
    expect(emailField).toBeDefined()
    expect(emailField!.element).toBe(newInput)
    scanner.unwatch()
  })

  it('a removed field is no longer in the scan result after rescan', async () => {
    scope.innerHTML = loadFixture('dynamic-form.html')
    const scanner = new DOMScanner(scope)

    expect(scanner.scan().some(f => f.key === 'firstName')).toBe(true)

    const firstNameInput = scope.querySelector('[data-voice-field="firstName"]')!
    firstNameInput.parentElement!.removeChild(firstNameInput)

    await Promise.resolve()

    expect(scanner.scan().some(f => f.key === 'firstName')).toBe(false)
    scanner.unwatch()
  })
})
