import { readFileSync } from 'fs'
import { resolve } from 'path'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { DOMScanner } from '../../src/scanner'
import { WebSpeechAdapter } from '../../src/stt/webspeech'
import { FakeSpeechRecognition } from '../mocks/speech-recognition'

function loadFixture(name: string): string {
  return readFileSync(resolve(__dirname, '../fixtures/forms', name), 'utf8')
}

let _lastRecognition: FakeSpeechRecognition | null = null

class TrackingFake extends FakeSpeechRecognition {
  constructor() {
    super()
    _lastRecognition = this
  }
}

describe('STT + DOMScanner integration', () => {
  let scope: HTMLElement

  beforeEach(() => {
    _lastRecognition = null
    Object.defineProperty(window, 'SpeechRecognition', { writable: true, value: TrackingFake })
    scope = document.createElement('div')
    document.body.appendChild(scope)
  })

  afterEach(() => {
    document.body.removeChild(scope)
  })

  it('STT final transcript can be used to look up a scanned field by voice-field key', async () => {
    scope.innerHTML = loadFixture('annotated-form.html')
    const scanner = new DOMScanner(scope)
    const fields = scanner.scan()

    const adapter = new WebSpeechAdapter()
    let capturedTranscript = ''
    adapter.onTranscript((text, isFinal) => {
      if (isFinal) capturedTranscript = text
    })
    adapter.start()

    _lastRecognition!.simulateResult('fill in the email with test@example.com', true)

    // Simulate what the interpreter would do: find the 'email' field
    const match = fields.find(f => capturedTranscript.includes(f.key))
    expect(match).toBeDefined()
    expect(match!.key).toBe('email')
  })

  it('interim results do not advance the pipeline', () => {
    scope.innerHTML = loadFixture('annotated-form.html')
    const adapter = new WebSpeechAdapter()
    const finalCb = vi.fn()

    adapter.onTranscript((text, isFinal) => {
      if (isFinal) finalCb(text)
    })
    adapter.start()

    _lastRecognition!.simulateResult('fill in the', false)
    _lastRecognition!.simulateResult('fill in the email', false)

    expect(finalCb).not.toHaveBeenCalled()
  })

  it('STT error prevents field lookup', () => {
    scope.innerHTML = loadFixture('annotated-form.html')
    const adapter = new WebSpeechAdapter()
    const errorCb = vi.fn()
    const transcriptCb = vi.fn()

    adapter.onError(errorCb)
    adapter.onTranscript(transcriptCb)
    adapter.start()

    _lastRecognition!.simulateError('network')

    expect(errorCb).toHaveBeenCalled()
    expect(transcriptCb).not.toHaveBeenCalled()
  })
})
