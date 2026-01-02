import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";

export type ModelProvider = "primetymeai" | "groq" | "google";

export interface Model {
  id: string;
  name: string;
  provider: ModelProvider;
  description?: string;
  contextWindow?: number;
}

export const MODELS: Model[] = [
  // ═══════════════════════════════════════════════════════════════
  // Google Gemini Models
  // ═══════════════════════════════════════════════════════════════
  {
    id: "gemini-2.0-flash",
    name: "Gemini 2.0 Flash",
    provider: "google",
    description: "Gemini 2.0 Flash (Stable)",
    contextWindow: 1000000,
  },
  {
    id: "gemini-2.0-flash-exp",
    name: "Gemini 2.0 Flash Exp",
    provider: "google",
    description: "Gemini 2.0 Flash Experimental",
    contextWindow: 1000000,
  },
  {
    id: "nano-banana-pro-preview",
    name: "Nano Banana Pro",
    provider: "google",
    description: "Gemini 3 Pro Image Preview (Experimental)",
    contextWindow: 131072,
  },
  {
    id: "gemini-3-pro-preview",
    name: "Gemini 3 Pro",
    provider: "google",
    description: "Gemini 3 Pro Preview",
    contextWindow: 1000000,
  },
  {
    id: "gemini-1.5-pro",
    name: "Gemini 1.5 Pro",
    provider: "google",
    description: "Google's most capable model for complex reasoning",
    contextWindow: 2000000,
  },

  // ═══════════════════════════════════════════════════════════════
  // PrimetymeAI Models (Premium AI Infrastructure)
  // ═══════════════════════════════════════════════════════════════

  // Llama Models
  {
    id: "meta/llama-3.3-70b-instruct",
    name: "Llama 3.3 70B",
    provider: "primetymeai",
    description: "Meta's latest Llama 3.3 - excellent for code generation",
    contextWindow: 128000,
  },
  {
    id: "meta/llama-3.1-405b-instruct",
    name: "Llama 3.1 405B",
    provider: "primetymeai",
    description: "Meta's largest and most capable model",
    contextWindow: 128000,
  },
  {
    id: "meta/llama-3.1-70b-instruct",
    name: "Llama 3.1 70B",
    provider: "primetymeai",
    description: "Powerful Llama model for complex tasks",
    contextWindow: 128000,
  },
  {
    id: "meta/llama-3.1-8b-instruct",
    name: "Llama 3.1 8B",
    provider: "primetymeai",
    description: "Fast and efficient Llama model",
    contextWindow: 128000,
  },

  // Nemotron Models
  {
    id: "nvidia/llama-3.3-nemotron-super-49b-v1",
    name: "Nemotron Super 49B",
    provider: "primetymeai",
    description: "NVIDIA's flagship Nemotron - superior code generation",
    contextWindow: 128000,
  },
  {
    id: "nvidia/llama-3.1-nemotron-70b-instruct",
    name: "Nemotron 70B",
    provider: "primetymeai",
    description: "Highly capable Nemotron for complex reasoning",
    contextWindow: 128000,
  },
  {
    id: "nvidia/nemotron-mini-4b-instruct",
    name: "Nemotron Mini 4B",
    provider: "primetymeai",
    description: "Compact and fast Nemotron model",
    contextWindow: 4096,
  },

  // Qwen Models
  {
    id: "qwen/qwen3-235b-a22b",
    name: "Qwen3 235B",
    provider: "primetymeai",
    description: "Qwen's massive 235B parameter model",
    contextWindow: 40960,
  },
  {
    id: "qwen/qwen2.5-coder-32b-instruct",
    name: "Qwen 2.5 Coder 32B",
    provider: "primetymeai",
    description: "Specialized for code generation and understanding",
    contextWindow: 32768,
  },
  {
    id: "qwen/qwen2.5-72b-instruct",
    name: "Qwen 2.5 72B",
    provider: "primetymeai",
    description: "Latest Qwen 2.5 with excellent reasoning",
    contextWindow: 32768,
  },
  {
    id: "qwen/qwq-32b",
    name: "QwQ 32B",
    provider: "primetymeai",
    description: "Qwen's reasoning-focused model",
    contextWindow: 32768,
  },

  // DeepSeek Models
  {
    id: "deepseek-ai/deepseek-r1",
    name: "DeepSeek R1",
    provider: "primetymeai",
    description: "DeepSeek's advanced reasoning model",
    contextWindow: 64000,
  },
  {
    id: "deepseek-ai/deepseek-r1-distill-llama-70b",
    name: "DeepSeek R1 Distill 70B",
    provider: "primetymeai",
    description: "Distilled DeepSeek R1 on Llama architecture",
    contextWindow: 128000,
  },
  {
    id: "deepseek-ai/deepseek-coder-v2-instruct",
    name: "DeepSeek Coder V2",
    provider: "primetymeai",
    description: "Specialized coding model from DeepSeek",
    contextWindow: 128000,
  },

  // Mistral Models
  {
    id: "mistralai/mistral-large-2-instruct",
    name: "Mistral Large 2",
    provider: "primetymeai",
    description: "Mistral's flagship large model",
    contextWindow: 128000,
  },
  {
    id: "mistralai/mixtral-8x22b-instruct-v0.1",
    name: "Mixtral 8x22B",
    provider: "primetymeai",
    description: "Powerful mixture-of-experts model",
    contextWindow: 65536,
  },
  {
    id: "mistralai/codestral-22b-instruct-v0.1",
    name: "Codestral 22B",
    provider: "primetymeai",
    description: "Mistral's dedicated coding model",
    contextWindow: 32768,
  },

  // Google Models
  {
    id: "google/gemma-2-27b-it",
    name: "Gemma 2 27B",
    provider: "primetymeai",
    description: "Google's open Gemma 2 model",
    contextWindow: 8192,
  },
  {
    id: "google/codegemma-7b",
    name: "CodeGemma 7B",
    provider: "primetymeai",
    description: "Google's code-specialized Gemma",
    contextWindow: 8192,
  },

  // Microsoft Models
  {
    id: "microsoft/phi-3-medium-128k-instruct",
    name: "Phi-3 Medium 128K",
    provider: "primetymeai",
    description: "Microsoft's efficient Phi-3 with long context",
    contextWindow: 128000,
  },
  {
    id: "microsoft/phi-3.5-moe-instruct",
    name: "Phi-3.5 MoE",
    provider: "primetymeai",
    description: "Phi-3.5 mixture-of-experts",
    contextWindow: 128000,
  },

  // IBM Models
  {
    id: "ibm/granite-3.1-8b-instruct",
    name: "Granite 3.1 8B",
    provider: "primetymeai",
    description: "IBM's enterprise-grade Granite model",
    contextWindow: 128000,
  },
  {
    id: "ibm/granite-3-8b-instruct",
    name: "Granite 3 8B",
    provider: "primetymeai",
    description: "IBM Granite for code and reasoning",
    contextWindow: 4096,
  },

  // ═══════════════════════════════════════════════════════════════
  // Groq Models (Ultra-Fast Inference)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "llama-3.3-70b-versatile",
    name: "Llama 3.3 70B",
    provider: "groq",
    description: "Ultra-fast Llama 3.3 on Groq",
    contextWindow: 128000,
  },
  {
    id: "llama-3.1-70b-versatile",
    name: "Llama 3.1 70B",
    provider: "groq",
    description: "Fast Llama 3.1 70B on Groq",
    contextWindow: 128000,
  },
  {
    id: "llama-3.1-8b-instant",
    name: "Llama 3.1 8B Instant",
    provider: "groq",
    description: "Lightning-fast Llama 3.1 8B",
    contextWindow: 128000,
  },
  {
    id: "llama3-70b-8192",
    name: "Llama 3 70B",
    provider: "groq",
    description: "Llama 3 70B on Groq",
    contextWindow: 8192,
  },
  {
    id: "llama3-8b-8192",
    name: "Llama 3 8B",
    provider: "groq",
    description: "Fast Llama 3 8B on Groq",
    contextWindow: 8192,
  },
  {
    id: "mixtral-8x7b-32768",
    name: "Mixtral 8x7B",
    provider: "groq",
    description: "Mixtral MoE on Groq",
    contextWindow: 32768,
  },
  {
    id: "gemma2-9b-it",
    name: "Gemma 2 9B",
    provider: "groq",
    description: "Google Gemma 2 on Groq",
    contextWindow: 8192,
  },
  {
    id: "deepseek-r1-distill-llama-70b",
    name: "DeepSeek R1 Distill 70B",
    provider: "groq",
    description: "DeepSeek R1 on Groq LPU",
    contextWindow: 128000,
  },
];

// Default to Gemini 2.0 Flash for stability
export const DEFAULT_MODEL =
  MODELS.find((m) => m.id === "gemini-2.0-flash") || MODELS[0];

export function getModelClient(modelId: string) {
  const model = MODELS.find((m) => m.id === modelId) || DEFAULT_MODEL;

  if (model.provider === "primetymeai") {
    const primetymeai = createOpenAI({
      apiKey: process.env.NVIDIA_API_KEY,
      baseURL:
        process.env.NVIDIA_API_BASE || "https://integrate.api.nvidia.com/v1",
    });
    // Return the model directly - AI SDK v5 handles this
    return primetymeai(model.id);
  }

  if (model.provider === "groq") {
    const groq = createOpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });
    // Return the model directly - AI SDK v5 handles this
    return groq(model.id);
  }

  if (model.provider === "google") {
    const google = createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });
    return google(model.id);
  }

  throw new Error(`Unsupported provider: ${model.provider}`);
}

export function getModelById(modelId: string): Model | undefined {
  return MODELS.find((m) => m.id === modelId);
}

export function getModelsByProvider(provider: ModelProvider): Model[] {
  return MODELS.filter((m) => m.provider === provider);
}
