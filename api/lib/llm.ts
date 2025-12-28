import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import dotenv from 'dotenv'

dotenv.config()

// Support for generic OpenAI-compatible providers (DeepSeek, Moonshot, etc.)
// If LLM_BASE_URL is provided, we use it; otherwise default to OpenAI's standard URL
// Hardcoded fallbacks for Vercel deployment
const baseURL = process.env.LLM_BASE_URL || 'https://api.deepseek.com'
const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || 'sk-52d6b72167e647778ccdb97da581594e'

export const openai = apiKey 
  ? new OpenAI({ 
      apiKey: apiKey,
      baseURL: baseURL
    }) 
  : null

// Export the model name to be used, defaulting to gpt-3.5-turbo if not specified
export const modelName = process.env.LLM_MODEL_NAME || 'gpt-3.5-turbo'

// Dedicated client for Vision tasks
// If KIMI_API_KEY is provided, use Kimi for vision
// Otherwise fallback to OpenAI or main client
const kimiKey = process.env.KIMI_API_KEY || 'sk-GPgjJeNNrHhwZy7Vu9adbJI7RYjfRzV95yRB10lULhic1iFA'

export const visionClient = kimiKey
  ? new OpenAI({ 
      apiKey: kimiKey,
      baseURL: 'https://api.moonshot.cn/v1'
    })
  : (process.env.OPENAI_API_KEY
      ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) 
      : (modelName.includes('deepseek') ? null : openai))

export const visionModelName = kimiKey ? 'moonshot-v1-8k-vision-preview' : 'gpt-4o'

export const anthropic = process.env.ANTHROPIC_API_KEY 
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }) 
  : null

export const hasLLM = !!(openai || anthropic)
