import type { FieldDescriptor, VoiceIntent } from './types'

export function executeIntent(
  intent: VoiceIntent,
  fields: FieldDescriptor[],
): FieldDescriptor | null {
  if (intent.action === 'navigate' && (intent.field === 'next' || intent.field === 'previous')) {
    navigateSequential(intent.field, fields)
    return null
  }

  const descriptor = fields.find(f => f.key === intent.field)
  if (!descriptor) return null

  switch (intent.action) {
    case 'fill':
      if (intent.value !== undefined) setFieldValue(descriptor.element, intent.value)
      break
    case 'clear':
      setFieldValue(descriptor.element, '')
      break
    case 'navigate':
      focusField(descriptor.element)
      break
  }

  return descriptor
}

function setFieldValue(el: HTMLElement, value: string) {
  if (el instanceof HTMLSelectElement) {
    const match = Array.from(el.options).find(
      o =>
        o.text.toLowerCase() === value.toLowerCase() ||
        o.value.toLowerCase() === value.toLowerCase(),
    )
    if (match) el.value = match.value
  } else {
    (el as HTMLInputElement).value = value
  }
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
}

function focusField(el: HTMLElement) {
  el.focus()
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function navigateSequential(direction: 'next' | 'previous', fields: FieldDescriptor[]) {
  const focused = document.activeElement
  const currentIdx = fields.findIndex(f => f.element === focused)
  const offset = direction === 'next' ? 1 : -1
  const target = fields.at((currentIdx + offset + fields.length) % fields.length)
  if (target) focusField(target.element)
}
