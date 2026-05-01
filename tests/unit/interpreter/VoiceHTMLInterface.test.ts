import { describe, it, vi } from 'vitest'
import type { FieldDescriptor } from '../../../src/types'

// Placeholder tests for VoiceHTMLInterface.
// These tests define the expected contract and will be uncommented / expanded
// once src/interpreter/VoiceHTMLInterface.ts is implemented.
//
// The interpreter takes:
//   - transcript: string
//   - fields: FieldDescriptor[]
//   - llmFetch: (prompt: string) => Promise<string>
// and returns a VoiceIntent.

describe.todo('VoiceHTMLInterface', () => {
  const _fields: FieldDescriptor[] = [
    {
      key: 'email',
      element: document.createElement('input'),
      voiceField: 'email',
      inputType: 'email',
    },
    {
      key: 'phone',
      element: document.createElement('input'),
      voiceField: 'phone',
      inputType: 'tel',
    },
  ]

  it('returns a VoiceIntent with action, field, value, confidence', async () => {
    const fixture = { action: 'fill', field: 'email', value: 'test@example.com', confidence: 'high' }
    const _llmFetch = vi.fn().mockResolvedValue(JSON.stringify(fixture))

    // const interpreter = new VoiceHTMLInterface(llmFetch)
    // const intent = await interpreter.interpret('fill in the email with test@example.com', fields)

    // expect(intent.action).toBe('fill')
    // expect(intent.field).toBe('email')
    // expect(intent.value).toBe('test@example.com')
    // expect(intent.confidence).toBe('high')
  })

  it('includes transcript and field descriptors in the LLM prompt', async () => {
    const fixture = { action: 'fill', field: 'email', value: 'x@y.com', confidence: 'high' }
    const _llmFetch = vi.fn().mockResolvedValue(JSON.stringify(fixture))

    // const interpreter = new VoiceHTMLInterface(llmFetch)
    // await interpreter.interpret('fill in the email with x@y.com', fields)

    // const promptArg: string = llmFetch.mock.calls[0][0]
    // expect(promptArg).toContain('fill in the email with x@y.com')
    // expect(promptArg).toContain('email')
  })

  it('propagates llmFetch errors', async () => {
    const _llmFetch = vi.fn().mockRejectedValue(new Error('API unavailable'))

    // const interpreter = new VoiceHTMLInterface(llmFetch)
    // await expect(interpreter.interpret('fill email with x', fields)).rejects.toThrow('API unavailable')
  })

  it('returns low confidence when intent is ambiguous', async () => {
    const fixture = { action: 'fill', field: 'firstName', value: 'John', confidence: 'low' }
    const _llmFetch = vi.fn().mockResolvedValue(JSON.stringify(fixture))

    // const interpreter = new VoiceHTMLInterface(llmFetch)
    // const intent = await interpreter.interpret('fill in the name with John', fields)
    // expect(intent.confidence).toBe('low')
  })

  it('handles malformed JSON from llmFetch gracefully', async () => {
    const _llmFetch = vi.fn().mockResolvedValue('not valid json {{{')

    // const interpreter = new VoiceHTMLInterface(llmFetch)
    // await expect(interpreter.interpret('fill email', fields)).rejects.toThrow()
  })
})
