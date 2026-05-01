import { readFileSync } from 'fs'
import { resolve } from 'path'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { DOMScanner } from '../../../src/scanner'

function loadFixture(name: string): string {
  return readFileSync(resolve(__dirname, '../../fixtures/forms', name), 'utf8')
}

describe('DOMScanner', () => {
  let scope: HTMLElement

  beforeEach(() => {
    scope = document.createElement('div')
    document.body.appendChild(scope)
  })

  afterEach(() => {
    document.body.removeChild(scope)
  })

  describe('annotated fields', () => {
    it('uses data-voice-field as the key', () => {
      scope.innerHTML = loadFixture('annotated-form.html')
      const scanner = new DOMScanner(scope)
      const fields = scanner.scan()

      const email = fields.find(f => f.voiceField === 'email')
      expect(email).toBeDefined()
      expect(email!.key).toBe('email')
    })

    it('captures all annotated fields', () => {
      scope.innerHTML = loadFixture('annotated-form.html')
      const scanner = new DOMScanner(scope)
      const fields = scanner.scan()
      const keys = fields.map(f => f.key)

      expect(keys).toContain('firstName')
      expect(keys).toContain('lastName')
      expect(keys).toContain('email')
      expect(keys).toContain('phone')
      expect(keys).toContain('country')
    })

    it('sets inputType to "select" for <select> elements', () => {
      scope.innerHTML = loadFixture('annotated-form.html')
      const scanner = new DOMScanner(scope)
      const country = scanner.scan().find(f => f.key === 'country')
      expect(country!.inputType).toBe('select')
    })
  })

  describe('unannotated fields — label/aria inference', () => {
    it('captures label text from <label for="..."> association', () => {
      scope.innerHTML = loadFixture('unannotated-form.html')
      const scanner = new DOMScanner(scope)
      const fields = scanner.scan()

      const emailField = fields.find(f => f.inputType === 'email')
      expect(emailField!.label).toBe('Email Address')
    })

    it('captures aria-label attribute', () => {
      scope.innerHTML = loadFixture('unannotated-form.html')
      const scanner = new DOMScanner(scope)
      const fields = scanner.scan()

      const phone = fields.find(f => f.inputType === 'tel')
      expect(phone!.ariaLabel).toBe('Phone Number')
    })

    it('falls back to id as key when no data-voice-field', () => {
      scope.innerHTML = loadFixture('unannotated-form.html')
      const scanner = new DOMScanner(scope)
      const fields = scanner.scan()

      const emailField = fields.find(f => f.inputType === 'email')
      expect(emailField!.key).toBe('em')
    })
  })

  describe('exclusions', () => {
    beforeEach(() => {
      scope.innerHTML = loadFixture('disabled-hidden-form.html')
    })

    it('includes only the email field', () => {
      const scanner = new DOMScanner(scope)
      const keys = scanner.scan().map(f => f.key)
      expect(keys).toContain('email')
      expect(keys).toHaveLength(1)
    })

    it('excludes disabled fields', () => {
      const scanner = new DOMScanner(scope)
      const keys = scanner.scan().map(f => f.key)
      expect(keys).not.toContain('disabled-field')
    })

    it('excludes type=hidden fields', () => {
      const scanner = new DOMScanner(scope)
      const fields = scanner.scan()
      expect(fields.every(f => f.inputType !== 'hidden')).toBe(true)
    })

    it('excludes type=password fields — security invariant', () => {
      const scanner = new DOMScanner(scope)
      const keys = scanner.scan().map(f => f.key)
      expect(keys).not.toContain('password')
      expect(keys.some(k => {
        const el = document.getElementById(k) as HTMLInputElement | null
        return el?.type === 'password'
      })).toBe(false)
    })

    it('excludes type=submit fields', () => {
      const scanner = new DOMScanner(scope)
      const fields = scanner.scan()
      expect(fields.every(f => f.inputType !== 'submit')).toBe(true)
    })
  })

  describe('key stability', () => {
    it('produces the same key on repeated scans for the same element', () => {
      scope.innerHTML = loadFixture('annotated-form.html')
      const scanner = new DOMScanner(scope)
      const first = scanner.scan().map(f => f.key)
      const second = scanner.scan().map(f => f.key)
      expect(first).toEqual(second)
    })
  })

  describe('MutationObserver — dynamic DOM', () => {
    it('triggers onChange when a new input is appended', async () => {
      scope.innerHTML = loadFixture('dynamic-form.html')
      const scanner = new DOMScanner(scope)
      let changeCount = 0
      scanner.watch(() => changeCount++)

      const newInput = document.createElement('input')
      newInput.setAttribute('data-voice-field', 'phone')
      newInput.type = 'tel'
      scope.querySelector('form')!.appendChild(newInput)

      await Promise.resolve()
      expect(changeCount).toBeGreaterThan(0)
      scanner.unwatch()
    })

    it('does not trigger onChange after unwatch()', async () => {
      scope.innerHTML = loadFixture('dynamic-form.html')
      const scanner = new DOMScanner(scope)
      let changeCount = 0
      scanner.watch(() => changeCount++)
      scanner.unwatch()

      const newInput = document.createElement('input')
      newInput.type = 'text'
      scope.querySelector('form')!.appendChild(newInput)

      await Promise.resolve()
      expect(changeCount).toBe(0)
    })

    it('unwatch() is idempotent', () => {
      scope.innerHTML = loadFixture('dynamic-form.html')
      const scanner = new DOMScanner(scope)
      scanner.watch(() => {})
      expect(() => {
        scanner.unwatch()
        scanner.unwatch()
      }).not.toThrow()
    })
  })
})
