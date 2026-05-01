import { describe, it } from 'vitest'

// Placeholder tests for UILayer.
// Will be activated once src/ui/UILayer.ts is implemented.

describe.todo('UILayer', () => {
  it('injects the mic button widget into document.body on init()', () => {
    // const ui = new UILayer()
    // ui.init()
    // expect(document.querySelector('[data-voicefill-widget]')).not.toBeNull()
    // ui.destroy()
  })

  it('removes all injected elements on destroy()', () => {
    // const ui = new UILayer()
    // ui.init()
    // ui.destroy()
    // expect(document.querySelector('[data-voicefill-widget]')).toBeNull()
  })

  it('transitions to listening state on setState("listening")', () => {
    // const ui = new UILayer()
    // ui.init()
    // ui.setState('listening')
    // expect(document.querySelector('[data-voicefill-widget]')!.classList).toContain('vf-listening')
    // ui.destroy()
  })

  it('transitions to processing state on setState("processing")', () => {
    // ...
  })

  it('transitions to error state and shows error message', () => {
    // const ui = new UILayer()
    // ui.init()
    // ui.setState('error', 'Microphone not available')
    // expect(document.querySelector('[data-voicefill-transcript]')!.textContent).toContain('Microphone not available')
    // ui.destroy()
  })

  it('shows interim transcript in gray (interim class)', () => {
    // const ui = new UILayer()
    // ui.init()
    // ui.setTranscript('hello', false)
    // expect(document.querySelector('[data-voicefill-transcript]')!.classList).toContain('vf-interim')
    // ui.destroy()
  })

  it('shows final transcript without interim class', () => {
    // const ui = new UILayer()
    // ui.init()
    // ui.setTranscript('fill in the email', true)
    // expect(document.querySelector('[data-voicefill-transcript]')!.classList).not.toContain('vf-interim')
    // ui.destroy()
  })

  it('renders disambiguation prompt when confidence is low', () => {
    // const ui = new UILayer()
    // ui.init()
    // ui.showDisambiguation(['First Name', 'Full Name'])
    // expect(document.querySelector('[data-voicefill-disambiguation]')).not.toBeNull()
    // ui.destroy()
  })
})
