# Conversa de IAs

Aplicação para conversar com GPT, Claude e Grok individualmente ou em uma mesa-redonda entre os três.

## Requisitos
- Node.js 20+
- Chaves de API da OpenAI, Anthropic e xAI para habilitar cada provedor.

## Instalação
```bash
npm install
cp .env.example .env.local
npm run dev
```
Abra http://localhost:3000.

## Configuração
Preencha no `.env.local` as chaves e, se quiser, os modelos:
- OPENAI_API_KEY / OPENAI_MODEL
- ANTHROPIC_API_KEY / ANTHROPIC_MODEL
- XAI_API_KEY / XAI_MODEL

As chaves ficam exclusivamente no servidor. Nunca coloque segredos em variáveis NEXT_PUBLIC_.

## Recursos
- Chat individual com cada IA e respostas paralelas.
- Mesa-redonda: cada IA recebe a pergunta e as respostas anteriores, com limite de rodadas.
- Histórico salvo localmente no navegador.
- Seleção de participantes, limpeza de conversa e estados de carregamento/erro.
- API server-side com validação, limite de entrada e timeout.
