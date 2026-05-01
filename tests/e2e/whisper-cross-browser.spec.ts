import { test, expect } from '@playwright/test'

// Cross-browser e2e test for the WhisperAdapter path.
// This spec runs on chromium, firefox, and webkit (see playwright.config.ts).
// Requires: demo page with WhisperAdapter configured.

test.describe('WhisperAdapter — cross-browser', () => {
  test.skip('fills a field using a mock Whisper transcript on all browsers', async ({ page }) => {
    await page.goto('/whisper-demo')

    // Intercept the Whisper API call via route and return a fixture response
    await page.route('https://api.openai.com/v1/audio/transcriptions', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ text: 'fill in the email with test@example.com' }),
      })
    })

    // Intercept the LLM call
    await page.route('https://api.anthropic.com/v1/messages', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          content: [{
            type: 'text',
            text: JSON.stringify({ action: 'fill', field: 'email', value: 'test@example.com', confidence: 'high' }),
          }],
        }),
      })
    })

    const emailInput = page.locator('[data-voice-field="email"]')
    await expect(emailInput).toHaveValue('test@example.com')
  })
})
