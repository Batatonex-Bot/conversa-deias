export type Provider = "gpt" | "claude" | "grok";
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ProviderResult = { provider: Provider; name: string; content?: string; error?: string };

const configs = {
  gpt: { name: "GPT", key: "OPENAI_API_KEY", model: "OPENAI_MODEL", url: "https://api.openai.com/v1/chat/completions" },
  claude: { name: "Claude", key: "ANTHROPIC_API_KEY", model: "ANTHROPIC_MODEL", url: "https://api.anthropic.com/v1/messages" },
  grok: { name: "Grok", key: "XAI_API_KEY", model: "XAI_MODEL", url: "https://api.x.ai/v1/chat/completions" },
} as const;

export function isConfigured(provider: Provider) {
  return Boolean(process.env[configs[provider].key]);
}

export async function askProvider(provider: Provider, messages: ChatMessage[], system: string): Promise<ProviderResult> {
  const cfg = configs[provider];
  const key = process.env[cfg.key];
  if (!key) return { provider, name: cfg.name, error: "API não configurada. Adicione a chave correspondente no .env.local." };
  const model = process.env[cfg.model] || (provider === "gpt" ? "gpt-4.1" : provider === "claude" ? "claude-sonnet-4-5" : "grok-3");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    let response: Response;
    if (provider === "claude") {
      response = await fetch(cfg.url, {
        method: "POST", signal: controller.signal,
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model, max_tokens: 1800, system, messages: messages.map(m => ({ role: m.role, content: m.content })) }),
      });
    } else {
      response = await fetch(cfg.url, {
        method: "POST", signal: controller.signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, temperature: 0.7, max_tokens: 1800, messages: [{ role: "system", content: system }, ...messages] }),
      });
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data?.error?.message || data?.message || `HTTP ${response.status}`;
      return { provider, name: cfg.name, error: String(detail).slice(0, 400) };
    }
    const content = provider === "claude"
      ? (data?.content || []).filter((part: {type?: string}) => part.type === "text").map((part: {text?: string}) => part.text || "").join("\n")
      : data?.choices?.[0]?.message?.content;
    if (!content) return { provider, name: cfg.name, error: "O provedor retornou uma resposta vazia." };
    return { provider, name: cfg.name, content: String(content) };
  } catch (error) {
    return { provider, name: cfg.name, error: error instanceof Error && error.name === "AbortError" ? "Tempo limite excedido." : "Falha ao conectar com o provedor." };
  } finally {
    clearTimeout(timer);
  }
}
