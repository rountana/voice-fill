import type { FieldDescriptor, VoiceIntent } from './types'

type LLMFetch = (prompt: string) => Promise<string>

export async function interpretCommand(
  transcript: string,
  fields: FieldDescriptor[],
  llmFetch: LLMFetch,
): Promise<VoiceIntent | null> {
  const fieldList = fields.map(f => ({
    key: f.key,
    voiceField: f.voiceField,
    label: f.label,
    placeholder: f.placeholder,
    ariaLabel: f.ariaLabel,
    inputType: f.inputType,
    name: f.name,
    id: f.id,
  }))

  const prompt = buildPrompt(transcript, fieldList)

  try {
    const raw = await llmFetch(prompt)
    const json = extractJson(raw)
    const intent = JSON.parse(json) as VoiceIntent
    if (!intent.action || !intent.field || !intent.confidence) return null
    return intent
  } catch {
    return null
  }
}

function buildPrompt(transcript: string, fields: object[]): string {
  return `You are a voice command interpreter for HTML web forms.

Available form fields (JSON):
${JSON.stringify(fields, null, 2)}

User voice command: "${transcript}"

Your task: identify the user's intent and the target field.

Respond with ONLY a valid JSON object — no markdown fences, no explanation:
{
  "action": "fill" | "clear" | "navigate",
  "field": "<key value from the fields list>",
  "value": "<string — only present when action is fill>",
  "confidence": "high" | "low"
}

Rules:
- Match the field using voiceField first, then label, then placeholder, then name, then id.
- action is "fill" when the user provides a value (e.g. "set name to John").
- action is "clear" when the user wants to erase a field (e.g. "clear the email").
- action is "navigate" when the user wants to move focus (e.g. "go to phone", "next field"). Use "next" or "previous" as the field value for sequential navigation.
- Set confidence to "low" if the target field is ambiguous or the command is unclear.
- Never invent field keys — only use keys from the list above.`
}

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenced) return fenced[1].trim()
  // Find the first { ... } block in case the model adds surrounding text
  const block = text.match(/\{[\s\S]*\}/)
  if (block) return block[0].trim()
  return text.trim()
}
