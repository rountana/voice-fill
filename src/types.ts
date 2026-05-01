export interface FieldDescriptor {
  key: string
  element: HTMLElement
  voiceField?: string
  label?: string
  placeholder?: string
  ariaLabel?: string
  inputType: string
  name?: string
  id?: string
}

export interface VoiceIntent {
  action: 'fill' | 'clear' | 'navigate'
  field: string
  value?: string
  confidence: 'high' | 'low'
}

export interface VoiceFillConfig {
  /** Consumer-supplied function that sends a prompt to an LLM and returns the text response. */
  llmFetch: (prompt: string) => Promise<string>
  /** CSS selector or element to scope field scanning. Defaults to document.body. */
  scope?: HTMLElement | string
  /** Position of the floating widget. Defaults to 'bottom-right'. */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
}

export type VoiceFillEvent = 'intent' | 'field-updated' | 'error'
