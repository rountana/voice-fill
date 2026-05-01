type SpeechResultCb = (event: SpeechRecognitionEvent) => void
type SpeechErrorCb = (event: SpeechRecognitionErrorEvent) => void

export class FakeSpeechRecognition {
  continuous = false
  interimResults = false
  lang = 'en-US'

  onresult: SpeechResultCb | null = null
  onerror: SpeechErrorCb | null = null
  onend: (() => void) | null = null

  private _started = false

  start() {
    this._started = true
  }

  stop() {
    this._started = false
    this.onend?.()
  }

  simulateResult(transcript: string, isFinal: boolean) {
    if (!this._started) return
    const result = {
      isFinal,
      0: { transcript, confidence: 1 },
      length: 1,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [Symbol.iterator]: function* (this: any) { yield this[0] },
    } as unknown as SpeechRecognitionResult

    const resultList = {
      length: 1,
      [0]: result,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [Symbol.iterator]: function* (this: any) { yield this[0] },
      item: (i: number) => (i === 0 ? result : null),
    } as unknown as SpeechRecognitionResultList

    const event = {
      results: resultList,
      resultIndex: 0,
    } as unknown as SpeechRecognitionEvent

    this.onresult?.(event)
  }

  simulateError(errorCode: string) {
    const event = { error: errorCode } as unknown as SpeechRecognitionErrorEvent
    this.onerror?.(event)
  }
}
