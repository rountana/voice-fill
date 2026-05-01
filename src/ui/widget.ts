import { CSS } from './styles'

export type WidgetState = 'idle' | 'listening' | 'processing' | 'success' | 'error'

interface WidgetOptions {
  position: string
  onStart: () => void
  onStop: () => void
}

const MIC_SVG = `<svg class="vf-mic-icon" width="22" height="22" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="9" y="2" width="6" height="13" rx="3"/>
  <path d="M5 10a7 7 0 0 0 14 0"/>
  <line x1="12" y1="19" x2="12" y2="23"/>
  <line x1="8"  y1="23" x2="16" y2="23"/>
</svg><div class="vf-spinner"></div>`

export class Widget {
  private container: HTMLDivElement
  private panel: HTMLDivElement
  private transcriptEl: HTMLDivElement
  private statusEl: HTMLDivElement
  private btn: HTMLButtonElement
  private listening = false
  private styleEl: HTMLStyleElement | null = null

  constructor(private opts: WidgetOptions) {
    this.container = this.buildContainer()
    this.panel = this.buildPanel()
    this.transcriptEl = this.panel.querySelector('.vf-transcript') as HTMLDivElement
    this.statusEl = this.panel.querySelector('.vf-status-bar') as HTMLDivElement
    this.btn = this.buildButton()
    this.container.append(this.panel, this.btn)
  }

  mount() {
    this.styleEl = document.createElement('style')
    this.styleEl.textContent = CSS
    document.head.appendChild(this.styleEl)
    document.body.appendChild(this.container)
  }

  unmount() {
    this.container.remove()
    this.styleEl?.remove()
  }

  setState(state: WidgetState, message?: string) {
    const stateClasses = ['vf-listening', 'vf-processing', 'vf-success', 'vf-error']
    stateClasses.forEach(c => this.btn.classList.remove(c))
    if (state !== 'idle') this.btn.classList.add(`vf-${state}`)

    const open = state !== 'idle'
    this.panel.classList.toggle('vf-open', open)

    this.statusEl.className = 'vf-status-bar'
    switch (state) {
      case 'idle':
        this.transcriptEl.textContent = ''
        this.statusEl.textContent = ''
        this.listening = false
        break
      case 'listening':
        this.statusEl.textContent = 'Listening…'
        break
      case 'processing':
        this.statusEl.textContent = 'Processing…'
        break
      case 'success':
        this.statusEl.classList.add('vf-ok')
        this.statusEl.textContent = message ?? 'Done'
        break
      case 'error':
        this.statusEl.classList.add('vf-err')
        this.statusEl.textContent = message ?? 'Error'
        break
    }
  }

  updateTranscript(text: string, isFinal: boolean) {
    this.transcriptEl.textContent = text
    this.transcriptEl.className = isFinal ? 'vf-transcript' : 'vf-transcript vf-interim'
  }

  private buildContainer(): HTMLDivElement {
    const el = document.createElement('div')
    el.className = 'vf-widget'
    const [v, h] = this.opts.position.split('-')
    el.style.cssText = `${v}: 24px; ${h}: 24px;`
    return el
  }

  private buildPanel(): HTMLDivElement {
    const el = document.createElement('div')
    el.className = 'vf-panel'
    el.innerHTML = `<div class="vf-transcript"></div><div class="vf-status-bar">Listening…</div>`
    return el
  }

  private buildButton(): HTMLButtonElement {
    const btn = document.createElement('button')
    btn.className = 'vf-btn'
    btn.setAttribute('aria-label', 'Toggle voice fill')
    btn.innerHTML = MIC_SVG
    btn.addEventListener('click', () => {
      this.listening = !this.listening
      if (this.listening) this.opts.onStart()
      else this.opts.onStop()
    })
    return btn
  }
}

export function highlightField(el: HTMLElement) {
  el.classList.remove('vf-field-flash')
  // Force reflow so re-adding the class restarts the animation
  void el.offsetWidth
  el.classList.add('vf-field-flash')
  el.addEventListener('animationend', () => el.classList.remove('vf-field-flash'), { once: true })
}
