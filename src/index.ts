import type { FieldDescriptor, VoiceFillConfig, VoiceFillEvent, VoiceIntent } from './types'
import { WebSpeechAdapter } from './stt/webspeech'
import { DOMScanner } from './scanner'
import { interpretCommand } from './interpreter'
import { executeIntent } from './executor'
import { Widget, highlightField } from './ui/widget'

type Listener<T = unknown> = (data: T) => void

class VoiceFillSDK {
  private config: VoiceFillConfig | null = null
  private scanner: DOMScanner | null = null
  private stt: WebSpeechAdapter | null = null
  private widget: Widget | null = null
  private fields: FieldDescriptor[] = []
  private listeners = new Map<string, Listener[]>()
  private active = false

  init(config: VoiceFillConfig) {
    if (this.config) this.destroy()

    this.config = config

    const scope = resolveScope(config.scope)
    this.scanner = new DOMScanner(scope)
    this.fields = this.scanner.scan()
    this.scanner.watch(() => {
      this.fields = this.scanner!.scan()
    })

    this.stt = new WebSpeechAdapter()
    this.stt.onTranscript((text, isFinal) => {
      this.widget?.updateTranscript(text, isFinal)
      if (isFinal) void this.handleFinalTranscript(text)
    })
    this.stt.onError(err => {
      this.widget?.setState('error', err.message)
      this.emit('error', err)
      setTimeout(() => this.widget?.setState('idle'), 3500)
    })

    this.widget = new Widget({
      position: config.position ?? 'bottom-right',
      onStart: () => this.start(),
      onStop: () => this.stop(),
    })
    this.widget.mount()
  }

  start() {
    if (!this.stt || !this.widget) throw new Error('Call VoiceFill.init() first.')
    this.active = true
    this.widget.setState('listening')
    this.stt.start()
  }

  stop() {
    this.active = false
    this.stt?.stop()
    this.widget?.setState('idle')
  }

  destroy() {
    this.stop()
    this.scanner?.unwatch()
    this.widget?.unmount()
    this.listeners.clear()
    this.config = null
    this.scanner = null
    this.stt = null
    this.widget = null
  }

  on(event: VoiceFillEvent, cb: Listener) {
    const list = this.listeners.get(event) ?? []
    list.push(cb)
    this.listeners.set(event, list)
  }

  private emit(event: string, data: unknown) {
    this.listeners.get(event)?.forEach(cb => cb(data))
  }

  private async handleFinalTranscript(transcript: string) {
    if (!this.config) return

    this.widget?.setState('processing')

    let intent: VoiceIntent | null = null
    try {
      intent = await interpretCommand(transcript, this.fields, this.config.llmFetch)
    } catch (err) {
      this.widget?.setState('error', 'LLM request failed')
      this.emit('error', err)
      setTimeout(() => this.widget?.setState('idle'), 3500)
      return
    }

    if (!intent) {
      this.widget?.setState('error', 'Could not understand command')
      setTimeout(() => this.widget?.setState('idle'), 3500)
      return
    }

    this.emit('intent', intent)

    if (intent.confidence === 'low') {
      this.widget?.setState('error', 'Command was unclear — please try again')
      setTimeout(() => this.widget?.setState('idle'), 3500)
      return
    }

    const updated = executeIntent(intent, this.fields)

    const label = updated?.label ?? updated?.key ?? intent.field
    const confirmation = buildConfirmation(intent, label)

    this.widget?.setState('success', confirmation)
    if (updated) {
      highlightField(updated.element)
      this.emit('field-updated', { field: updated.key, value: intent.value })
    }

    setTimeout(() => {
      if (this.active) this.widget?.setState('listening')
      else this.widget?.setState('idle')
    }, 2800)

    // Restart listening after success so the user can chain commands
    if (this.active) {
      setTimeout(() => this.stt?.start(), 2800)
    }
  }
}

function resolveScope(scope: VoiceFillConfig['scope']): HTMLElement {
  if (!scope) return document.body
  if (scope instanceof HTMLElement) return scope
  return (document.querySelector(scope) as HTMLElement | null) ?? document.body
}

function buildConfirmation(intent: VoiceIntent, label: string): string {
  switch (intent.action) {
    case 'fill':    return `Set "${label}" to "${intent.value}"`
    case 'clear':   return `Cleared "${label}"`
    case 'navigate': return `Moved to "${label}"`
  }
}

export const VoiceFill = new VoiceFillSDK()
export type { VoiceFillConfig, VoiceIntent, FieldDescriptor, VoiceFillEvent }
