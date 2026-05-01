import type { FieldDescriptor } from './types'

const FIELD_SELECTOR =
  'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=password]):not([disabled]),' +
  'textarea:not([disabled]),' +
  'select:not([disabled])'

export class DOMScanner {
  private scope: HTMLElement
  private observer: MutationObserver | null = null

  constructor(scope: HTMLElement) {
    this.scope = scope
  }

  scan(): FieldDescriptor[] {
    return Array.from(this.scope.querySelectorAll<HTMLElement>(FIELD_SELECTOR))
      .filter(isVisible)
      .map((el, i) => this.buildDescriptor(el, i))
  }

  watch(onChange: () => void) {
    this.observer = new MutationObserver(onChange)
    this.observer.observe(this.scope, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-voice-field', 'disabled', 'hidden'],
    })
  }

  unwatch() {
    this.observer?.disconnect()
    this.observer = null
  }

  private buildDescriptor(el: HTMLElement, index: number): FieldDescriptor {
    const id = el.getAttribute('id') ?? undefined
    const name = el.getAttribute('name') ?? undefined
    const voiceField = el.getAttribute('data-voice-field') ?? undefined

    const label = findLabel(el, this.scope)

    const key = voiceField ?? id ?? name ?? `field-${index}`

    const inputType =
      el.tagName === 'SELECT'
        ? 'select'
        : el.tagName === 'TEXTAREA'
          ? 'textarea'
          : (el as HTMLInputElement).type || 'text'

    return {
      key,
      element: el,
      voiceField,
      label,
      placeholder: (el as HTMLInputElement).placeholder || undefined,
      ariaLabel: el.getAttribute('aria-label') ?? undefined,
      inputType,
      name,
      id,
    }
  }
}

function findLabel(el: HTMLElement, scope: HTMLElement): string | undefined {
  const id = el.getAttribute('id')
  if (id) {
    const labelEl = scope.querySelector<HTMLLabelElement>(`label[for="${id}"]`)
    if (labelEl) return labelEl.textContent?.trim() || undefined
  }
  const wrapping = el.closest('label')
  if (wrapping) {
    // Clone to remove the input's own text contribution
    const clone = wrapping.cloneNode(true) as HTMLElement
    clone.querySelectorAll('input,select,textarea').forEach(n => n.remove())
    return clone.textContent?.trim() || undefined
  }
  return undefined
}

function isVisible(el: HTMLElement): boolean {
  if (el.getAttribute('hidden') !== null) return false
  const style = window.getComputedStyle(el)
  return style.display !== 'none' && style.visibility !== 'hidden'
}
