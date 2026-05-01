import { describe, it } from 'vitest'

// Full pipeline integration tests.
// These will be activated as VoiceHTMLInterface and ActionExecutor are implemented.
//
// Pattern: mock STT result → DOMScanner → mock llmFetch → ActionExecutor → assert DOM state

describe.todo('Full pipeline — annotated form', () => {
  it('golden path: "fill in the email with test@example.com" updates the email field', async () => {
    // 1. Set up form with annotated fields
    // 2. Init DOMScanner, scan fields
    // 3. Create WebSpeechAdapter with FakeSpeechRecognition
    // 4. Create VoiceHTMLInterface with mocked llmFetch returning fill-email-high-confidence fixture
    // 5. Create ActionExecutor
    // 6. Simulate final transcript from STT
    // 7. Assert email input.value === 'test@example.com'
    // 8. Assert 'input' and 'change' events fired
  })
})

describe.todo('Full pipeline — unannotated form', () => {
  it('infers field from label text and fills correctly', async () => {
    // Same as above but form uses label-based inference (no data-voice-field)
  })
})

describe.todo('SDK events', () => {
  it('VoiceFill.on("intent") fires after parsing', async () => {})
  it('VoiceFill.on("field-updated") fires after a successful fill', async () => {})
  it('VoiceFill.on("error") fires on STT error', async () => {})
})
