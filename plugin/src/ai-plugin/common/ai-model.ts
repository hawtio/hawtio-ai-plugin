export const PROVIDERS = ['openai', 'anthropic', 'google-genai', 'ollama'] as const
export type AiProvider = (typeof PROVIDERS)[number]

export type AiModel = {
  id: string
  name: string
  tool: boolean
  provider: AiProvider
}

export const MODELS: AiModel[] = [
  // OpenAI models
  { id: 'gpt-6.2-astra', name: 'GPT-6.2 Astra', tool: true, provider: 'openai' },
  { id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', tool: true, provider: 'openai' },
  { id: 'gpt-6.1-terra', name: 'GPT-6.1 Terra', tool: true, provider: 'openai' },
  { id: 'gpt-6-luna', name: 'GPT-6 Luna', tool: true, provider: 'openai' },
  { id: 'gpt-5.6-sol', name: 'GPT-5.6 Sol', tool: true, provider: 'openai' },
  { id: 'gpt-5.6-terra', name: 'GPT-5.6 Terra', tool: true, provider: 'openai' },
  { id: 'gpt-5.6-luna', name: 'GPT-5.6 Luna', tool: true, provider: 'openai' },
  { id: 'gpt-5.5', name: 'GPT-5.5', tool: true, provider: 'openai' },
  { id: 'gpt-5.4', name: 'GPT-5.4', tool: true, provider: 'openai' },
  { id: 'gpt-5.4-mini', name: 'GPT-5.4 mini', tool: true, provider: 'openai' },

  // Anthropic Claude models
  { id: 'claude-fable-5-2', name: 'Claude Fable 5.2', tool: true, provider: 'anthropic' },
  { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', tool: true, provider: 'anthropic' },
  { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', tool: true, provider: 'anthropic' },
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', tool: true, provider: 'anthropic' },
  { id: 'claude-fable-5-1', name: 'Claude Fable 5.1', tool: true, provider: 'anthropic' },
  { id: 'claude-opus-4-7', name: 'Claude Opus 4.7', tool: true, provider: 'anthropic' },
  { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', tool: true, provider: 'anthropic' },
  { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5', tool: true, provider: 'anthropic' },

  // Google Gemini models
  { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', tool: true, provider: 'google-genai' },
  { id: 'gemini-4-neon', name: 'Gemini 4 Neon', tool: true, provider: 'google-genai' },
  { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', tool: true, provider: 'google-genai' },
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', tool: true, provider: 'google-genai' },
  { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', tool: true, provider: 'google-genai' },
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', tool: true, provider: 'google-genai' },

  // Ollama models
  { id: 'granite4.1:3b', name: 'Granite 4.1 3B', tool: true, provider: 'ollama' },
  { id: 'llama3:latest', name: 'Llama 3', tool: false, provider: 'ollama' },
  { id: 'llama3.2:latest', name: 'Llama 3.2', tool: true, provider: 'ollama' },
  { id: 'gemma4:e4b', name: 'Gemma 4 4B', tool: true, provider: 'ollama' },
  { id: 'gemma4:e4b-mlx', name: 'Gemma 4 4B MLX', tool: true, provider: 'ollama' },
  { id: 'phi4:latest', name: 'Phi 4', tool: false, provider: 'ollama' },
  { id: 'phi3.5:latest', name: 'Phi 3.5', tool: false, provider: 'ollama' },
  { id: 'qwen3.5:4b', name: 'Qwen 3.5 4B', tool: true, provider: 'ollama' },
  { id: 'qwen3.5:4b-mlx', name: 'Qwen 3.5 4B MLX', tool: true, provider: 'ollama' },
  { id: 'qwen3.5:latest', name: 'Qwen 3.5', tool: true, provider: 'ollama' },
] as const
