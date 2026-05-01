/**
 * LLM behavioral eval runner.
 *
 * Runs against real APIs. Requires ANTHROPIC_API_KEY or OPENAI_API_KEY.
 * Never run as part of npm test — only via npm run test:evals.
 *
 * Usage:
 *   ANTHROPIC_API_KEY=sk-... npm run test:evals
 *
 * Fails with exit code 1 if intent-match rate drops below THRESHOLD.
 */

import { intentCorpus, type EvalCase } from './intent-corpus'
import type { VoiceIntent } from '../../src/types'

const THRESHOLD = 0.9

// Placeholder: replace with actual VoiceHTMLInterface once implemented
async function runInterpreter(
  transcript: string,
  fields: EvalCase['fields'],
  llmFetch: (prompt: string) => Promise<string>
): Promise<VoiceIntent> {
  // const interpreter = new VoiceHTMLInterface(llmFetch)
  // return interpreter.interpret(transcript, fields)
  throw new Error('VoiceHTMLInterface not yet implemented — update this runner when ready')
}

async function buildLLMFetch(): Promise<(prompt: string) => Promise<string>> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey || apiKey === 'test-key-invalid') {
    throw new Error('ANTHROPIC_API_KEY must be a real key to run evals')
  }

  return async (prompt: string): Promise<string> => {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 256,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    const data = await response.json() as { content: Array<{ text: string }> }
    return data.content[0].text
  }
}

function intentMatches(actual: VoiceIntent, expected: EvalCase['expected']): boolean {
  if (actual.action !== expected.action) return false
  if (actual.field !== expected.field) return false
  if (expected.value !== undefined && actual.value !== expected.value) return false
  return true
}

async function main() {
  const llmFetch = await buildLLMFetch()
  let passed = 0
  let failed = 0

  for (const testCase of intentCorpus) {
    try {
      const actual = await runInterpreter(testCase.transcript, testCase.fields, llmFetch)
      const match = intentMatches(actual, testCase.expected)

      if (match) {
        passed++
        console.log(`  PASS  ${testCase.description}`)
      } else {
        failed++
        console.log(`  FAIL  ${testCase.description}`)
        console.log(`        expected: ${JSON.stringify(testCase.expected)}`)
        console.log(`        actual:   ${JSON.stringify(actual)}`)
      }
    } catch (err) {
      failed++
      console.log(`  ERROR ${testCase.description}: ${(err as Error).message}`)
    }
  }

  const total = passed + failed
  const score = passed / total
  console.log(`\nScore: ${passed}/${total} (${(score * 100).toFixed(1)}%) — threshold: ${(THRESHOLD * 100)}%`)

  if (score < THRESHOLD) {
    console.error('Eval suite FAILED: score below threshold')
    process.exit(1)
  } else {
    console.log('Eval suite PASSED')
  }
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
