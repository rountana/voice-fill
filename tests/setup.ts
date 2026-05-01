import { vi, beforeAll, afterAll, afterEach } from 'vitest'
import { FakeSpeechRecognition } from './mocks/speech-recognition'
import { FakeMediaStream } from './mocks/media-stream'
import { server } from './mocks/server'

// SpeechRecognition API
Object.defineProperty(window, 'SpeechRecognition', { writable: true, value: FakeSpeechRecognition })
Object.defineProperty(window, 'webkitSpeechRecognition', { writable: true, value: FakeSpeechRecognition })

// mediaDevices.getUserMedia
Object.defineProperty(global.navigator, 'mediaDevices', {
  writable: true,
  value: {
    getUserMedia: vi.fn().mockResolvedValue(new FakeMediaStream()),
  },
})

// scrollIntoView not implemented in jsdom
window.HTMLElement.prototype.scrollIntoView = vi.fn()

// Observer stubs
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.IntersectionObserver = class {
  readonly root = null
  readonly rootMargin = ''
  readonly thresholds: ReadonlyArray<number> = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}

// MSW
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
