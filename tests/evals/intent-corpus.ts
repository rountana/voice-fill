import type { FieldDescriptor, VoiceIntent } from '../../src/types'

const emailField: FieldDescriptor = {
  key: 'email',
  element: {} as HTMLElement,
  voiceField: 'email',
  inputType: 'email',
}

const phoneField: FieldDescriptor = {
  key: 'phone',
  element: {} as HTMLElement,
  voiceField: 'phone',
  inputType: 'tel',
}

const firstNameField: FieldDescriptor = {
  key: 'firstName',
  element: {} as HTMLElement,
  label: 'First Name',
  inputType: 'text',
}

const countryField: FieldDescriptor = {
  key: 'country',
  element: {} as HTMLElement,
  label: 'Country',
  inputType: 'select',
}

export interface EvalCase {
  transcript: string
  fields: FieldDescriptor[]
  expected: Omit<VoiceIntent, never>
  description: string
}

export const intentCorpus: EvalCase[] = [
  {
    description: 'canonical fill command',
    transcript: 'fill in the email with test@example.com',
    fields: [emailField],
    expected: { action: 'fill', field: 'email', value: 'test@example.com', confidence: 'high' },
  },
  {
    description: 'set ... to syntax',
    transcript: 'set email to john@example.com',
    fields: [emailField],
    expected: { action: 'fill', field: 'email', value: 'john@example.com', confidence: 'high' },
  },
  {
    description: 'enter ... in ... syntax',
    transcript: 'enter john@example.com in the email field',
    fields: [emailField],
    expected: { action: 'fill', field: 'email', value: 'john@example.com', confidence: 'high' },
  },
  {
    description: 'clear command',
    transcript: 'clear the phone number',
    fields: [phoneField],
    expected: { action: 'clear', field: 'phone', confidence: 'high' },
  },
  {
    description: 'erase command',
    transcript: 'erase the phone field',
    fields: [phoneField],
    expected: { action: 'clear', field: 'phone', confidence: 'high' },
  },
  {
    description: 'navigate next',
    transcript: 'next field',
    fields: [emailField, phoneField],
    expected: { action: 'navigate', field: 'next', confidence: 'high' },
  },
  {
    description: 'navigate previous',
    transcript: 'previous field',
    fields: [emailField, phoneField],
    expected: { action: 'navigate', field: 'previous', confidence: 'high' },
  },
  {
    description: 'navigate go to field',
    transcript: 'go to the email field',
    fields: [emailField, phoneField],
    expected: { action: 'navigate', field: 'email', confidence: 'high' },
  },
  {
    description: 'informal phrasing',
    transcript: 'put john smith in the first name box',
    fields: [firstNameField],
    expected: { action: 'fill', field: 'firstName', value: 'john smith', confidence: 'high' },
  },
  {
    description: 'select option by text',
    transcript: 'set country to Canada',
    fields: [countryField],
    expected: { action: 'fill', field: 'country', value: 'Canada', confidence: 'high' },
  },
]
