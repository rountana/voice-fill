type TranscriptCallback = (text: string, isFinal: boolean) => void
type ErrorCallback = (err: Error) => void

export class WebSpeechAdapter {
  private recognition: SpeechRecognition | null = null
  private transcriptCb: TranscriptCallback | null = null
  private errorCb: ErrorCallback | null = null

  start() {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!SR) {
      this.errorCb?.(new Error('SpeechRecognition is not supported in this browser. Use Chrome or Edge.'))
      return
    }

    this.recognition = new SR()
    this.recognition.continuous = false
    this.recognition.interimResults = true
    this.recognition.lang = 'en-US'

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[event.results.length - 1]
      const text = result[0].transcript.trim()
      this.transcriptCb?.(text, result.isFinal)
    }

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== 'no-speech') {
        this.errorCb?.(new Error(`Speech recognition error: ${event.error}`))
      }
    }

    this.recognition.start()
  }

  stop() {
    this.recognition?.stop()
    this.recognition = null
  }

  onTranscript(cb: TranscriptCallback) {
    this.transcriptCb = cb
  }

  onError(cb: ErrorCallback) {
    this.errorCb = cb
  }
}
