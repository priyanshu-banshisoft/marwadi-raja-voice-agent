# Marwadi Raja Voice Agent (`marwadi-raja-voice-agent`)

A real-time **Marwadi Raja** voice agent (**Maharaja Vikram Singh Rathore**) built with Next.js 16, Google Gemini Live, and the [Agora Conversational AI Engine](https://www.agora.io/en/products/conversational-ai-engine/). Speak directly in your browser in **Marwadi, Hindi, or English** and hear warm, regal replies with live transcripts and latency metrics.

![Maharaja Vikram Singh Rathore portrait](docs/images/marwadi-raja-cover.jpg)

Built on top of Agora's [`agora-gemini-mllm-nextjs`](https://github.com/AgoraIO-Community/agora-gemini-mllm-nextjs) recipe.

## Features

- **Authentic Marwadi Raja persona** ([`lib/agent-persona.ts`](lib/agent-persona.ts)): Speaks respectful Marwadi (Devanagari) with traditional greetings (*खम्मा घणी सा*, *हुकुम*, *पधारो*), adapts smoothly to Hindi or English, and shares Marwar heritage, culture, and practical wisdom.
- **Multilingual voice by default**: Defaults to **Gemini Live 1** (`models/gemini-live-1`) with the deep male **`Charon`** prebuilt voice. Displays an inline note if **Gemini Live Duplex 1** (English-only) is selected.
- **Royal Marwar dark theme**: Obsidian-maroon and antique-gold UI with a custom portrait avatar (`public/marwadi-raja.png`), glowing speaking indicator, and `Maharaja` transcript bubbles.
- **Real-time audio & live transcripts**: Powered by Agora RTC for low-latency audio and Agora RTM for live transcripts, agent state, errors, and per-stage latency metrics.
- **Pre-call controls**: Model dropdown (`Gemini Live 1`, `Gemini Live Duplex 1`, `Gemini 4 Live`, `Gemini 3.8 Live`, `Gemini 3.8 Extended Thinking`) and optional thinking-level slider (`Default`, `Low`, `Medium`, `High`).

## Prerequisites

- Node.js 22+ and [pnpm](https://pnpm.io/)
- An Agora project with an App ID and App Certificate ([Agora Console](https://console.agora.io/))
- A Google API key with access to the Gemini Live models

## Setup

```bash
git clone https://github.com/priyanshu-banshisoft/marwadi-raja-voice-agent.git
cd marwadi-raja-voice-agent
pnpm install
cp .env.local.example .env.local
pnpm dev
```

Fill in `.env.local` before starting, then open the Local URL Next.js prints.

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_AGORA_APP_ID` | Agora App ID |
| `NEXT_AGORA_APP_CERTIFICATE` | Agora App Certificate (server-side only) |
| `GOOGLE_API_KEY` | Google API key (server-side only) |

## How it works

- The browser joins an Agora RTC channel and gets its RTC + RTM token from `/api/generate-agora-token`.
- `/api/invite-agent` starts an agent for the selected model (**Gemini Live 1** by default) with the Maharaja persona and `Charon` voice through the `agora-agents` SDK. The Maharaja greets you first with *"खम्मा घणी सा!"*.
- Transcripts, connection status, latency metrics, and errors arrive over Agora RTM.
- `/api/stop-conversation` stops the agent when you end the conversation.

The prompt, greeting, display name, and voice live in [`lib/agent-persona.ts`](lib/agent-persona.ts).

## Models

| Model | Model ID | SDK class | Thinking level | Notes |
| --- | --- | --- | --- | --- |
| **Gemini Live 1** (default) | `models/gemini-live-1` | `GeminiLive` | Optional | Multilingual (supports Marwadi, Hindi, and English). |
| Gemini Live Duplex 1 | `models/gemini-live-duplex-1` | `GeminiLiveDuplex` | Optional | Full-duplex, **English (en-US) only**, server VAD only, no history/text input. |
| Gemini 4 Live | `gemini-4-live` | `GeminiLive` | Optional | |
| Gemini 3.8 Live | `models/gemini-3.8-live` | `GeminiLive` | Not supported | Passing a thinking level returns `400`. |
| Gemini 3.8 Extended Thinking | `models/gemini-3.8-live-extended-thinking` | `GeminiLive` | Optional | |

## Verify

```bash
pnpm run lint
pnpm run typecheck
pnpm run verify:api
pnpm run build
```

`pnpm run verify` runs these plus `pnpm run doctor` (which checks Node 22+, `pnpm`, and `.env.local`). `verify:api` mocks session startup and never calls Agora or Google.

## Credits & License

Adapted from [`AgoraIO-Community/agora-gemini-mllm-nextjs`](https://github.com/AgoraIO-Community/agora-gemini-mllm-nextjs). See [docs/ai/RECIPE.md](docs/ai/RECIPE.md) for the implementation guide and [AGENTS.md](AGENTS.md) for repository conventions. Licensed under [MIT](LICENSE).
