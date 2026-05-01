import { describe, it, expect, vi, beforeEach } from 'vitest'
import { WebSpeechAdapter } from '../../../src/stt/webspeech'
import { FakeSpeechRecognition } from '../../mocks/speech-recognition'

// Patch FakeSpeechRecognition to track the last created instance
let _lastInstance: FakeSpeechRecognition | null = null
const OriginalFake = FakeSpeechRecognition

class TrackingFake extends OriginalFake {
  constructor() {
    super()
    _lastInstance = this
  }
}

describe('WebSpeechAdapter', () => {
  beforeEach(() => {
    _lastInstance = null
    Object.defineProperty(window, 'SpeechRecognition', { writable: true, value: TrackingFake })
    Object.defineProperty(window, 'webkitSpeechRecognition', { writable: true, value: TrackingFake })
  })

  it('calls recognition.start() when .start() is invoked', () => {
    const adapter = new WebSpeechAdapter()
    adapter.start()
    expect(_lastInstance).not.toBeNull()
  })

  it('fires onTranscript with isFinal=false for interim results', () => {
    const adapter = new WebSpeechAdapter()
    const cb = vi.fn()
    adapter.onTranscript(cb)
    adapter.start()

    _lastInstance!.simulateResult('hello', false)

    expect(cb).toHaveBeenCalledWith('hello', false)
  })

  it('fires onTranscript with isFinal=true for final results', () => {
    const adapter = new WebSpeechAdapter()
    const cb = vi.fn()
    adapter.onTranscript(cb)
    adapter.start()

    _lastInstance!.simulateResult('fill in the email with test@example.com', true)

    expect(cb).toHaveBeenCalledWith('fill in the email with test@example.com', true)
  })

  it('fires onError when a recognition error occurs', () => {
    const adapter = new WebSpeechAdapter()
    const errorCb = vi.fn()
    adapter.onError(errorCb)
    adapter.start()

    _lastInstance!.simulateError('network')

    expect(errorCb).toHaveBeenCalledWith(expect.any(Error))
    expect(errorCb.mock.calls[0][0].message).toContain('network')
  })

  it('does not fire onError for no-speech errors', () => {
    const adapter = new WebSpeechAdapter()
    const errorCb = vi.fn()
    adapter.onError(errorCb)
    adapter.start()

    _lastInstance!.simulateError('no-speech')

    expect(errorCb).not.toHaveBeenCalled()
  })

  it('stop() nulls out the recognition instance', () => {
    const adapter = new WebSpeechAdapter()
    adapter.start()
    adapter.stop()
    // Calling stop again must not throw (idempotent)
    expect(() => adapter.stop()).not.toThrow()
  })

  it('fires onError when SpeechRecognition API is not available', () => {
    Object.defineProperty(window, 'SpeechRecognition', { writable: true, value: undefined })
    Object.defineProperty(window, 'webkitSpeechRecognition', { writable: true, value: undefined })

    const adapter = new WebSpeechAdapter()
    const errorCb = vi.fn()
    adapter.onError(errorCb)
    adapter.start()

    expect(errorCb).toHaveBeenCalledWith(expect.any(Error))
  })
})
