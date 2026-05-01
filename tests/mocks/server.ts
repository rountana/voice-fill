import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.post('https://api.anthropic.com/v1/messages', () => {
    return HttpResponse.json({
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            action: 'fill',
            field: 'email',
            value: 'test@example.com',
            confidence: 'high',
          }),
        },
      ],
    })
  }),

  http.post('https://api.openai.com/v1/chat/completions', () => {
    return HttpResponse.json({
      choices: [
        {
          message: {
            content: JSON.stringify({
              action: 'fill',
              field: 'email',
              value: 'test@example.com',
              confidence: 'high',
            }),
          },
        },
      ],
    })
  }),

  http.post('https://api.openai.com/v1/audio/transcriptions', () => {
    return HttpResponse.json({ text: 'fill in the email with test@example.com' })
  }),
]

export const server = setupServer(...handlers)
