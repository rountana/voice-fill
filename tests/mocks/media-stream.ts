import { vi } from 'vitest'

export class FakeMediaStreamTrack {
  kind = 'audio'
  stop = vi.fn()
}

export class FakeMediaStream {
  private tracks: FakeMediaStreamTrack[]

  constructor() {
    this.tracks = [new FakeMediaStreamTrack()]
  }

  getTracks() {
    return this.tracks
  }

  getAudioTracks() {
    return this.tracks
  }
}

export class FakeMediaRecorder {
  state: 'inactive' | 'recording' | 'paused' = 'inactive'
  ondataavailable: ((event: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null

  constructor(public stream: FakeMediaStream) {}

  start() {
    this.state = 'recording'
  }

  stop() {
    this.state = 'inactive'
    this.ondataavailable?.({ data: new Blob([], { type: 'audio/webm' }) })
    this.onstop?.()
  }
}
