import { test, expect } from '@playwright/test'

// Golden path e2e test.
// Requires: `npm run dev` serving the demo page.
// Uses page.exposeFunction to inject a mock transcript without a real microphone.

test.describe('VoiceFill golden path', () => {
  test.skip('mic button is visible on the demo page', async ({ page }) => {
    await page.goto('/')
    const widget = page.locator('[data-voicefill-widget]')
    await expect(widget).toBeVisible()
  })

  test.skip('filling the email field via injected transcript', async ({ page }) => {
    await page.goto('/')

    // Expose a function the page can call to simulate a transcript result
    await page.exposeFunction('__mockTranscript', async (transcript: string) => {
      // Trigger the adapter's onTranscript callback with the injected value
    })

    await page.evaluate(() => {
      // @ts-ignore
      window.__mockTranscript('fill in the email with test@example.com')
    })

    const emailInput = page.locator('[data-voice-field="email"]')
    await expect(emailInput).toHaveValue('test@example.com')
  })
})
