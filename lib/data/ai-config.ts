"use client";

/* ====== AI 配置客户端存储 ======
   存 localStorage，Vercel 部署后用户可自己配 Key */

const STORAGE_KEY = "glowdiary_ai_config";

export interface AIConfig {
  apiKey: string;
  apiBase: string;
  model: string;
}

const DEFAULTS: AIConfig = {
  apiKey: "",
  apiBase: "https://api.deepseek.com/v1",
  model: "deepseek-chat",
};

export function getAIConfig(): AIConfig {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULTS;
}

export function saveAIConfig(config: Partial<AIConfig>) {
  if (typeof window === "undefined") return;
  const current = getAIConfig();
  const merged = { ...current, ...config };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
}

export function hasAIConfig(): boolean {
  const cfg = getAIConfig();
  return !!cfg.apiKey;
}

export const AI_PROVIDERS = [
  { id: "deepseek", name: "DeepSeek（推荐）", base: "https://api.deepseek.com/v1", model: "deepseek-chat", desc: "国内直连，性价比最高，¥1/百万token", signup: "platform.deepseek.com" },
  { id: "openai", name: "OpenAI", base: "https://api.openai.com/v1", model: "gpt-4o-mini", desc: "效果最好，需海外支付", signup: "platform.openai.com" },
  { id: "zhipu", name: "智谱 GLM", base: "https://open.bigmodel.cn/api/paas/v4", model: "glm-4-flash", desc: "国产免费额度，注册即用", signup: "open.bigmodel.cn" },
  { id: "custom", name: "自定义", base: "", model: "", desc: "兼容 OpenAI 格式的任意 API", signup: "" },
];
