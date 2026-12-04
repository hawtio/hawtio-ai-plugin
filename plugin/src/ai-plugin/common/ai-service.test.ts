import { MODELS } from './ai-model'
import { aiPreferencesService } from './ai-preferences-service'
import { aiService } from './ai-service'

const API_KEYS: Record<string, string | undefined> = {
  openai: process.env.OPENAI_API_KEY,
  anthropic: process.env.ANTHROPIC_API_KEY,
  'google-genai': process.env.GOOGLE_API_KEY,
}

const testAiModels = process.env.TEST_AI_MODELS === 'true'

// Errors that say nothing about the model itself. aiService returns errors as strings, e.g.
// 'RateLimitError: 429 ...', '... [429 Too Many Requests] ...' or 'BadRequestError: 400 ... credit balance is too low ...'
const getUnverifiedReason = (response: unknown): string | undefined => {
  if (typeof response !== 'string') {
    return undefined
  }
  if (/(?:Error: |\[)429\b/.test(response)) {
    return 'Rate limited (429)'
  }
  if (response.includes('credit balance is too low')) {
    return 'Credit balance too low (400)'
  }
  return undefined
}

describe('AI Service Models Connectivity', () => {
  const remoteModels = MODELS.filter(m => m.provider !== 'ollama')

  // aiService logs the full error on failure. For unverified cases the test reports a one-line info instead.
  let consoleErrorSpy: jest.SpyInstance
  beforeAll(() => {
    const originalConsoleError = console.error
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      const isUnverifiedChatError =
        args.includes('Error while chatting:') && args.some(arg => getUnverifiedReason(String(arg)))
      if (!isUnverifiedChatError) {
        originalConsoleError(...args)
      }
    })
  })
  afterAll(() => {
    consoleErrorSpy.mockRestore()
  })

  for (const model of remoteModels) {
    const apiKey = API_KEYS[model.provider]
    const testFn = testAiModels && apiKey ? test : test.skip

    testFn(
      `should connect and respond using ${model.provider} / ${model.id}`,
      async () => {
        aiPreferencesService.saveOptions({ model, token: apiKey })
        const response = await aiService.newChat(`test-${model.id}-${Date.now()}`, { message: 'Hi' })

        // Rate limit or billing problems say nothing about the model itself, so don't fail the test
        const unverifiedReason = getUnverifiedReason(response)
        if (unverifiedReason) {
          console.info(`${unverifiedReason}, not verified: ${model.provider} / ${model.id}`)
          return
        }

        expect(typeof response).not.toBe('string')
        expect(response).toHaveProperty('content')
      },
      30000,
    )
  }
})
