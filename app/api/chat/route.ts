import { NextRequest, NextResponse } from "next/server";
import { askProvider, type ChatMessage, type Provider } from "@/lib/providers";

export const runtime = "nodejs";
const allowed = new Set<Provider>(["gpt", "claude", "grok"]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages = body?.messages as ChatMessage[];
    const providers = body?.providers as Provider[];
    const mode = body?.mode === "debate" ? "debate" : "parallel";
    const rounds = Math.min(3, Math.max(1, Number(body?.rounds) || 1));
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 30 ||
        !messages.every(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length <= 12000)) {
      return NextResponse.json({ error: "Histórico inválido ou muito longo." }, { status: 400 });
    }
    if (!Array.isArray(providers) || providers.length < 1 || providers.length > 3 ||
        !providers.every(p => allowed.has(p))) {
      return NextResponse.json({ error: "Selecione pelo menos uma IA válida." }, { status: 400 });
    }
    const system = "Você participa de uma conversa em português brasileiro. Seja claro, útil e honesto. Diferencie fatos de hipóteses e admita incerteza. Em modo de debate, considere as respostas anteriores sem simplesmente concordar: acrescente análise própria e aponte divergências respeitosamente.";
    if (mode === "parallel") {
      const results = await Promise.all(providers.map(p => askProvider(p, messages, system)));
      return NextResponse.json({ results });
    }
    const question = messages[messages.length - 1];
    if (question.role !== "user") return NextResponse.json({ error: "A última mensagem precisa ser do usuário." }, { status: 400 });
    let context = [...messages];
    const transcript: { round: number; provider: Provider; name: string; content?: string; error?: string }[] = [];
    for (let round = 1; round <= rounds; round++) {
      for (const provider of providers) {
        const result = await askProvider(provider, context, system + " Você está em uma mesa-redonda com outras IAs. Responda à pergunta e, nas rodadas seguintes, dialogue com os argumentos anteriores. Não repita tudo.");
        transcript.push({ ...result, round });
        if (result.content) context = [...context, { role: "assistant", content: `[${result.name}, rodada ${round}] ${result.content}` }];
      }
    }
    return NextResponse.json({ results: transcript });
  } catch {
    return NextResponse.json({ error: "Não foi possível processar a conversa." }, { status: 500 });
  }
}
