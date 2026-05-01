# VoiceFill

VoiceFill is a lightweight JavaScript/TypeScript SDK that makes web forms voice-controllable.

It listens for spoken commands, maps them to form fields, and applies DOM updates with framework-compatible events.

## Features

- Voice commands for `fill`, `clear`, and `navigate`
- Automatic form field discovery (`input`, `textarea`, `select`)
- Optional `data-voice-field` annotations for deterministic matching
- Floating microphone widget with transcript and status feedback
- Dynamic form support via `MutationObserver`
- Framework-friendly updates by dispatching `input` and `change` events

## How It Works

VoiceFill runs a five-step pipeline:

1. STT adapter captures transcript (`WebSpeechAdapter`)
2. DOM scanner builds a field map
3. LLM interpreter turns transcript + fields into a structured intent
4. Executor applies updates/focus behavior in the DOM
5. UI widget shows listening/processing/success/error state

## Installation

```bash
npm install
```

Build the library bundle:

```bash
npm run build
```

## Quick Start (Library Usage)

```ts
import { VoiceFill } from 'voicefill'

VoiceFill.init({
  scope: '#checkout-form',
  llmFetch: async (prompt) => {
    const res = await fetch('/api/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    })

    if (!res.ok) throw new Error(`LLM request failed: ${res.status}`)
    const { text } = await res.json()
    return text
  },
})

VoiceFill.on('intent', data => console.log('intent', data))
VoiceFill.on('field-updated', data => console.log('field-updated', data))
VoiceFill.on('error', err => console.error('voicefill error', err))
```

### API

- `VoiceFill.init(config)` initializes scanner, STT, and UI widget
- `VoiceFill.start()` starts listening
- `VoiceFill.stop()` stops listening
- `VoiceFill.destroy()` cleans up listeners, observer, and widget
- `VoiceFill.on(event, callback)` subscribes to:
  - `intent`
  - `field-updated`
  - `error`

### Config

`VoiceFill.init()` accepts:

- `llmFetch: (prompt: string) => Promise<string>` **(required)**
- `scope?: HTMLElement | string` (default: `document.body`)
- `position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'` (default: `bottom-right`)

## Field Matching

For predictable resolution, annotate fields:

```html
<input data-voice-field="firstName" type="text" placeholder="First name" />
<input data-voice-field="email" type="email" />
<select data-voice-field="country"></select>
```

Matching priority:

1. `data-voice-field`
2. `<label>`
3. `placeholder`
4. `name`
5. `id`

## Supported Commands

- Fill: "set first name to Jane"
- Fill: "fill in email with jane@example.com"
- Clear: "clear notes"
- Navigate: "go to phone"
- Navigate sequentially: "next field", "previous field"

## Local Demo

This repo includes a demo app and an optional local Claude proxy.

Start the proxy (required for the included demo page):

```bash
ANTHROPIC_API_KEY=your_key_here npm run server
```

Start Vite dev server:

```bash
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`) and use the form in `demo/index.html`.

## Testing

VoiceFill uses a three-tier testing approach: fast unit/integration tests (Vitest + jsdom), browser end-to-end tests (Playwright), and nightly LLM behavioral evaluations against live APIs.

### Quick start

```bash
npm install
npm test           # unit + integration tests (< 30 seconds, no network)
npm run test:e2e   # browser tests via Playwright
```

### Test commands

| Command | What it runs | When |
|---|---|---|
| `npm test` | All unit and integration tests | Every commit |
| `npm run test:watch` | Vitest in watch mode | During development |
| `npm run test:coverage` | Unit + integration with coverage report | Before merging |
| `npm run test:e2e` | Playwright browser tests (Chromium + Firefox + WebKit) | Every PR |
| `npm run test:evals` | LLM behavioral evals against live Claude API | Nightly / on-demand |

### Test structure

```
tests/
├── setup.ts                    Global mocks, MSW init, DOM API stubs
├── mocks/
│   ├── speech-recognition.ts   FakeSpeechRecognition harness
│   ├── media-stream.ts         FakeMediaStream + FakeMediaRecorder
│   └── server.ts               MSW handlers for Claude / OpenAI / Whisper endpoints
├── fixtures/
│   ├── forms/                  HTML form fixtures (annotated, unannotated, mixed, etc.)
│   ├── llm-responses/          Recorded intent JSON fixtures
│   └── stt-responses/          Recorded Whisper response fixtures
├── unit/                       Per-layer unit tests (mirror src/ structure)
├── integration/                Multi-layer wiring tests
├── e2e/                        Playwright specs (*.spec.ts)
└── evals/                      Intent corpus + eval runner
```

### CI environment variables

For unit and integration tests (Tiers 1–2), use intentionally invalid API keys. MSW intercepts all HTTP calls before they leave the process, so real keys are never needed. If a test accidentally bypasses MSW, the invalid key causes a loud error rather than a silent pass.

```bash
ANTHROPIC_API_KEY="test-key-invalid"
OPENAI_API_KEY="test-key-invalid"
```

### Key invariants

| Invariant | Where | Why |
|---|---|---|
| `type=password` excluded from FieldMap | `DOMScanner.test.ts` | Security — password fields are out of scope by spec |
| Executor refuses password elements | `ActionExecutor.test.ts` | Defense-in-depth even if a password field somehow reaches the executor |
| `input` + `change` both fire on fill/clear | `ActionExecutor.test.ts` | React/Vue/Angular state requires both events |
| MutationObserver rescans on DOM change | `DOMScanner.test.ts`, `pipeline-dynamic.test.ts` | SDK must work in SPAs with dynamically rendered forms |
| Low-confidence intent does not update DOM | `pipeline-full.test.ts` | Silent wrong fills are worse than no fill |

### Browser matrix (Playwright)

| Spec | Chromium | Firefox | WebKit |
|---|---|---|---|
| `golden-path.spec.ts` | ✓ | — | — |
| `whisper-cross-browser.spec.ts` | ✓ | ✓ | ✓ |

The `WebSpeechAdapter` is Chromium-only by design. The `WhisperAdapter` is tested across all three engines.

### LLM behavioral evals

The eval suite tests whether the intent parser correctly handles the full command vocabulary. It calls the real Claude API, scores each test case, and fails if intent-match rate drops below 90%.

```bash
ANTHROPIC_API_KEY="sk-ant-..." npm run test:evals
```

This suite **never runs on PR gates** — only nightly or on-demand. The corpus is in `tests/evals/intent-corpus.ts`.

### Activating placeholder tests

Tests for unimplemented layers use `describe.todo(...)` — reported as pending, not failing. When a layer is implemented:

1. Implement the source file (e.g., `src/interpreter/VoiceHTMLInterface.ts`)
2. Uncomment test code in the corresponding test file
3. Change `describe.todo(...)` to `describe(...)`

Layers with placeholders: `VoiceHTMLInterface`, `ActionExecutor`, `UILayer`.

### Mock harnesses

**FakeSpeechRecognition** — simulates the browser `SpeechRecognition` API in jsdom:

```ts
_lastInstance.simulateResult('fill in the email with test@example.com', true)
_lastInstance.simulateError('network')
```

**MSW override** — return an error response in a specific test:

```ts
import { server } from '../../mocks/server'
import { http, HttpResponse } from 'msw'

server.use(
  http.post('https://api.anthropic.com/v1/messages', () =>
    HttpResponse.json({ error: 'rate_limit' }, { status: 429 })
  )
)
```

**MutationObserver flush** — required after DOM mutations before asserting scanner state:

```ts
document.body.appendChild(newInput)
await Promise.resolve()  // flush microtask queue
expect(scanner.scan()).toHaveLength(3)
```

---

## Scripts

- `npm run dev` - start Vite dev server
- `npm run build` - build library bundle
- `npm run typecheck` - TypeScript type-check
- `npm run server` - run local demo proxy (`demo/server.js`)
- `npm run test` - run unit + integration tests (Vitest)
- `npm run test:watch` - run Vitest in watch mode
- `npm run test:coverage` - run tests with coverage report
- `npm run test:e2e` - run Playwright browser tests
- `npm run test:evals` - run LLM behavioral eval runner

## Project Status

Core SDK pieces are implemented (`scanner`, `interpreter`, `executor`, widget, and SDK orchestration).

Some higher-level integration/e2e/eval tests are currently scaffolded or partially implemented, so treat the test suite as evolving while the pipeline matures.

## Security Notes

- Do **not** expose provider API keys in browser code.
- Route LLM calls through your backend (the demo proxy shows one approach).
- Password fields are intentionally excluded from scanning.
