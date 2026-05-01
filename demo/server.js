/**
 * Lightweight Claude proxy for the VoiceFill demo.
 * Keeps the ANTHROPIC_API_KEY on the server — never exposed to the browser.
 *
 * Usage:
 *   ANTHROPIC_API_KEY=sk-ant-... node demo/server.js
 */

import http from 'http'
import Anthropic from '@anthropic-ai/sdk'

const PORT = 3001
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const server = http.createServer(async (req, res) => {
  // CORS — allow the Vite dev server origin
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  if (req.method !== 'POST' || req.url !== '/api/voice') {
    res.writeHead(404)
    res.end('Not found')
    return
  }

  let body = ''
  for await (const chunk of req) body += chunk

  let prompt
  try {
    ;({ prompt } = JSON.parse(body))
    if (typeof prompt !== 'string') throw new Error('prompt must be a string')
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Invalid request body' }))
    return
  }

  try {
    const message = await client.messages.create({
      model: 'claude-opus-4-7',
      max_tokens: 256,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = message.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('')

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ text }))
  } catch (err) {
    console.error('Claude API error:', err)
    res.writeHead(502, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Upstream LLM error' }))
  }
})

server.listen(PORT, () => {
  console.log(`VoiceFill proxy listening on http://localhost:${PORT}`)
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('⚠  ANTHROPIC_API_KEY is not set — requests will fail.')
  }
})
