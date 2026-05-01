# VoiceFill — Functional Specification

## Overview

VoiceFill is a JavaScript SDK that makes any HTML form voice-controllable. A developer embeds the library, and end users can speak commands like "fill in the name with John Smith" to interact with DOM fields hands-free.

The core challenge is reliably bridging unstructured natural language → correct DOM field → update action.

---

## Delivery

**Format:** JavaScript SDK / library  
Drop into any web page via `<script>` tag or npm import. No framework dependency. Works with plain HTML, React, Vue, Angular, etc.

---

## Architecture

The library is composed of five discrete layers that chain together:

```
Microphone
    ↓
[1] STT Layer          — audio → transcript string
    ↓
[2] DOM Scanner        — page → FieldMap (list of field descriptors)
    ↓
[3] Voice-HTML Interface — transcript + FieldMap → structured VoiceIntent (via LLM)
    ↓
[4] Action Executor    — VoiceIntent → DOM side-effect
    ↓
[5] UI Layer           — visual feedback throughout
```

---

### Layer 1 — STT (Speech-to-Text)

Converts microphone audio to a text transcript.

**Interface contract:**

```ts
interface STTAdapter {
  start(): void
  stop(): void
  onTranscript(cb: (text: string, isFinal: boolean) => void): void
  onError(cb: (err: Error) => void): void
}
```

**Built-in adapters:**

| Adapter | Backend | Notes |
|---------|---------|-------|
| `WebSpeechAdapter` | Browser `SpeechRecognition` API | Free, no key needed. Chrome/Edge only. |
| `WhisperAdapter` | OpenAI Whisper API | High accuracy, any browser. Requires API key. |

Default: `WebSpeechAdapter`. Swap via config.

---

### Layer 2 — DOM Scanner

Scans a configurable scope (default: `document.body`) and builds a **FieldMap** — a list of field descriptors that are passed to the LLM.

**Field descriptor shape:**

```ts
interface FieldDescriptor {
  key: string           // stable internal ID
  element: HTMLElement  // reference to the actual DOM node
  voiceField?: string   // value of data-voice-field attribute (explicit annotation)
  label?: string        // text of associated <label> element
  placeholder?: string
  ariaLabel?: string    // aria-label attribute
  inputType: string     // text | email | tel | select | textarea | checkbox | etc.
  name?: string         // name attribute
  id?: string
}
```

**Behaviour:**
- Rescans automatically on DOM mutations via `MutationObserver` to support SPAs and dynamically rendered forms.
- Only includes interactive, visible, non-disabled fields.

---

### Layer 3 — Voice-HTML Interface (Command Interpreter)

The core bridge between speech and DOM. Takes a final transcript + FieldMap and calls an LLM to extract structured intent.

**LLM input:**
- Raw transcript string
- JSON array of field descriptors (human-readable signals only — `key`, `voiceField`, `label`, `placeholder`, `ariaLabel`, `inputType`, `name`)

**LLM output:**

```ts
interface VoiceIntent {
  action: "fill" | "clear" | "navigate"
  field: string     // matches a FieldDescriptor key
  value?: string    // present only for "fill"
  confidence: "high" | "low"
}
```

**Supported LLM backends:** Claude (Anthropic API), OpenAI GPT — configurable via `llm` option.

**Field resolution priority:**
1. Exact `data-voice-field` attribute match (deterministic, developer-defined)
2. LLM inference from label / placeholder / aria-label / name / id signals

**Low-confidence handling:** If `confidence` is `"low"`, the UI surfaces the ambiguity (e.g. "Did you mean the First Name or Full Name field?") rather than silently acting.

---

### Layer 4 — Action Executor

Maps a `VoiceIntent` to a DOM side-effect.

| Action | Behaviour |
|--------|-----------|
| `fill` | Sets `.value` on the element. Dispatches `input` + `change` events so React/Vue/Angular state updates correctly. For `<select>`, finds and selects the matching `<option>` by text or value. |
| `clear` | Sets `.value` to `""`. Dispatches same events. |
| `navigate` | Calls `.focus()` on the element and scrolls it into view. Special tokens `"next"` and `"previous"` move focus sequentially through the FieldMap order. |

---

### Layer 5 — UI Layer

A small floating widget injected into the page. No CSS framework dependency; self-contained styles.

**Mic button states:**

| State | Visual |
|-------|--------|
| Idle | Static mic icon |
| Listening | Pulsing animation; transcript panel opens |
| Processing | Spinner; "Processing…" label |
| Success | Target field highlighted with brief border flash; transcript shows confirmed action |
| Error | Transcript shows error message; mic returns to idle |

**UI components:**

- **Floating mic button** — fixed position, bottom-right by default (configurable). Click to toggle listening on/off.
- **Transcript panel** — appears above the mic button while listening. Interim (unconfirmed) text shown in gray; final text shown in black.
- **Field highlight** — brief CSS outline/pulse on the DOM element that was just updated.

---

## SDK Public API

### Initialization

```js
VoiceFill.init({
  stt: 'webspeech',        // 'webspeech' | 'whisper'
  llm: 'claude',           // 'claude' | 'openai'
  apiKey: 'sk-...',        // API key for Whisper (STT) and/or the LLM
  scope: '#checkout-form', // CSS selector or HTMLElement; default: document.body
  position: 'bottom-right' // widget anchor; default: 'bottom-right'
})
```

### Programmatic control

```js
VoiceFill.start()    // begin listening
VoiceFill.stop()     // stop listening
VoiceFill.destroy()  // remove widget and all event listeners
```

### Events

```js
VoiceFill.on('intent',        (intent) => { ... })              // every parsed command
VoiceFill.on('field-updated', ({ field, value }) => { ... })    // after a successful fill/clear
VoiceFill.on('error',         (err) => { ... })
```

---

## HTML Annotation (Optional)

Developers can explicitly annotate fields to make field resolution deterministic:

```html
<input data-voice-field="firstName"   type="text"  placeholder="First name" />
<input data-voice-field="lastName"    type="text"  placeholder="Last name" />
<input data-voice-field="email"       type="email" />
<input data-voice-field="phone"       type="tel" />
<select data-voice-field="country"> ... </select>
```

When `data-voice-field` is present, the LLM uses that key directly and resolution is deterministic. Without it, the LLM infers from whichever signals are available (label, placeholder, aria-label, name, id).

---

## Command Vocabulary (v1 scope)

| Category | Example Phrases |
|----------|----------------|
| **Fill** | "fill in [field] with [value]" |
| | "set [field] to [value]" |
| | "enter [value] in the [field] field" |
| | "type [value] in [field]" |
| **Clear** | "clear [field]" |
| | "erase the [field] field" |
| | "reset [field]" |
| **Navigate** | "go to [field]" |
| | "focus on [field]" |
| | "next field" / "previous field" |

---

## Out of Scope (v1)

- Form submit / button-click actions
- Offline / on-device LLM (requires API connection)
- Mobile native apps (web browser only)
- Multi-turn / conversational corrections ("now change it to…")
- Password fields (intentionally excluded for security)

---

## Verification Plan

| Test type | What to verify |
|-----------|---------------|
| Unit | STT adapter mock feeds a transcript; assert correct `VoiceIntent` shape for a set of fixture phrases |
| Unit | DOM Scanner extracts correct descriptors from a fixture HTML fragment (annotated and unannotated) |
| Integration | Render a sample form with mixed annotated / unannotated fields; run full pipeline; assert correct DOM values |
| Manual golden path | Load SDK demo page, click mic, say "fill in the email with test@example.com"; confirm field updates and transcript reflects the action |
| Edge cases | Ambiguous field (two fields with similar labels) → low-confidence UI prompt; unsupported command → error state; STT error mid-speech; dynamic form (field added after init via MutationObserver) |
