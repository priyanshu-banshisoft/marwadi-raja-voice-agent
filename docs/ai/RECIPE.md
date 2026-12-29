---
recipe_version: 0.1.0
recipe_status: stable
extension_points:
  - api.routes
  - prompts.system
  - pipeline.providers
  - ui.conversation
invariants:
  - baseline.sample-derived
  - tokens.rtc-rtm
  - lifecycle.strict-mode
  - transcript.uid-remap
  - thinking-level.validation
stable_contracts:
  - env.required
  - api.token
  - api.invite-agent
  - api.stop-conversation
---

# Marwadi Raja Voice Agent for Next.js

Recipe slug: `marwadi-raja-voice-agent`. Built on Agora's [`agora-gemini-mllm-nextjs`](https://github.com/AgoraIO-Community/agora-gemini-mllm-nextjs) recipe.

## Goal

Build or run a Next.js app where a user talks live in the browser to **Maharaja Vikram Singh Rathore**, a dignified Marwadi Raja persona running on Agora Conversational AI Engine with **Gemini Live 1** (`models/gemini-live-1`) and the **`Charon`** voice by default. The Maharaja greets the visitor in Marwadi (*खम्मा घणी सा!*), adapts gracefully to Hindi or English, shows a live transcript and connection status, and reports latency metrics. Before the call, the user picks a Gemini Live model (`Gemini Live 1` by default, `Gemini Live Duplex 1`, `Gemini 4 Live`, `Gemini 3.8 Live`, or `Gemini 3.8 Extended Thinking`) and can optionally pick a thinking level (`low`, `medium`, or `high`) for models that support one.

## Stack and prerequisites

- Node.js 22 or newer (`engines.node` is `>=22`, `.nvmrc` is `24`) and pnpm.
- Next.js 16 (App Router), React 19, TypeScript.
- Agora SDKs: `agora-agents` `2.20.0` (server, builds and starts the agent), `agora-agent-client-toolkit` `2.10.0`, `agora-agent-uikit` `1.1.0`, `agora-rtc-sdk-ng`, `agora-rtc-react`, `agora-rtm`, `agora-token`.
- An Agora project with an App ID and App Certificate, from [Agora Console](https://console.agora.io/).
- A Google API key with access to the Gemini Live models.

## Quick start

```bash
git clone https://github.com/priyanshu-banshisoft/marwadi-raja-voice-agent.git
cd marwadi-raja-voice-agent
pnpm install
cp .env.local.example .env.local
```

Set these in `.env.local`:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_AGORA_APP_ID` | Agora App ID |
| `NEXT_AGORA_APP_CERTIFICATE` | Agora App Certificate (server-side only) |
| `GOOGLE_API_KEY` | Google API key (server-side only) |

Then start the app and open the Local URL that Next.js prints (usually `http://localhost:3000`):

```bash
pnpm dev
```

Click **Talk to Maharaja** on the pre-call screen, allow the microphone, and say *"Khamma Ghani sa"*.

## Architecture

1. The browser calls `GET /api/generate-agora-token` and gets `{ token, uid, channel }`. The token carries both RTC and RTM privileges.
2. The browser logs in to RTM and joins the RTC channel.
3. The browser calls `POST /api/invite-agent`. The server builds an agent with `agora-agents` and starts it in the channel with `uid` `123456`.
4. The agent joins, speaks the Marwadi greeting, and hears only the requesting user. Audio flows over RTC.
5. Transcripts, agent state, latency metrics and errors arrive in the browser over RTM.
6. On hang-up the browser calls `POST /api/stop-conversation` and leaves the channel.

Key files:

- [`app/api/generate-agora-token/route.ts`](../../app/api/generate-agora-token/route.ts): RTC plus RTM token.
- [`app/api/invite-agent/route.ts`](../../app/api/invite-agent/route.ts): validates the request, builds and starts the agent.
- [`app/api/stop-conversation/route.ts`](../../app/api/stop-conversation/route.ts): stops the agent.
- [`lib/agent-persona.ts`](../../lib/agent-persona.ts): Maharaja Vikram Singh Rathore display name (`AGENT_NAME`), voice (`AGENT_VOICE = 'Charon'`), system prompt (`AGENT_INSTRUCTIONS`), and Marwadi greeting (`AGENT_GREETING`).
- [`lib/gemini-live-models.ts`](../../lib/gemini-live-models.ts): model IDs, `DEFAULT_MODEL` (`models/gemini-live-1`), and thinking levels, safe to import in client code.
- [`lib/agora.ts`](../../lib/agora.ts): `DEFAULT_AGENT_UID`, shared with the browser.
- [`lib/conversation.ts`](../../lib/conversation.ts): transcript normalization.
- [`types/conversation.ts`](../../types/conversation.ts): request and response types.
- [`components/LandingPage.tsx`](../../components/LandingPage.tsx): pre-call bootstrap, error surfacing, and RTM client lifecycle.
- [`components/QuickstartPreCallCard.tsx`](../../components/QuickstartPreCallCard.tsx): royal pre-call card with portrait, model picker, Duplex 1 English-only note, and thinking-level slider.
- [`components/ConversationComponent.tsx`](../../components/ConversationComponent.tsx): in-call RTC, Maharaja speaking indicator, and toolkit lifecycle.
- [`components/QuickstartTranscriptPanel.tsx`](../../components/QuickstartTranscriptPanel.tsx): live transcript labeled `Maharaja` / `You`.
- [`components/ModelSelect.tsx`](../../components/ModelSelect.tsx): pre-call model picker (custom dropdown listbox).
- [`components/ThinkingLevelChoice.tsx`](../../components/ThinkingLevelChoice.tsx): thinking level step slider, shown only for models that support one.
- [`components/QuickstartPipelineMetrics.tsx`](../../components/QuickstartPipelineMetrics.tsx): latency chips.

## How the agent is configured

`app/api/invite-agent/route.ts` builds the agent with `GeminiLive` by default (`models/gemini-live-1`) and passes the Maharaja persona and `Charon` voice:

```ts
const agent = new Agent({
  client,
  parameters: {
    data_channel: 'rtm',
    enable_error_message: true,
    enable_metrics: true,
  },
})
  .withAdvancedFeatures({ enable_rtm: true })
  .withMllm(
    selectedModel === GEMINI_LIVE_DUPLEX_1_MODEL
      ? new GeminiLiveDuplex({
          apiKey: requireEnv('GOOGLE_API_KEY'),
          instructions: AGENT_INSTRUCTIONS,
          greetingMessage: AGENT_GREETING,
          ...(thinking_level !== undefined && { thinkingLevel: thinking_level }),
        })
      : new GeminiLive({
          apiKey: requireEnv('GOOGLE_API_KEY'),
          model: SDK_MODELS[selectedModel],
          instructions: AGENT_INSTRUCTIONS,
          greetingMessage: AGENT_GREETING,
          ...(thinking_level !== undefined && { thinkingLevel: thinking_level }),
          transcribeAgent: true,
          transcribeUser: true,
          voice: AGENT_VOICE, // 'Charon'
        }),
  );

const session = agent.createSession({
  channel: channel_name,
  agentUid,
  remoteUids: [requester_id],
});
const agentId = await session.start();
```

- **Default model**: `GeminiLiveModels.Live1` (`models/gemini-live-1`) is the default because **Gemini Live Duplex 1** (`models/gemini-live-duplex-1`) only supports English (`en-US`).
- **Prompt, greeting, and voice**: `AGENT_INSTRUCTIONS`, `AGENT_GREETING`, and `AGENT_VOICE` (`'Charon'`) come from `lib/agent-persona.ts`.
- **Thinking level**: optional `thinkingLevel` (`low`, `medium`, or `high`), omitted when unset. Rejected with `400` for `models/gemini-3.8-live`.
- **Region**: defaults to `Area.US`. For lower latency in India / Asia-Pacific, change `Area.US` to `Area.AP` in both `app/api/invite-agent/route.ts` and `app/api/stop-conversation/route.ts`.

API contract:

- `GET /api/generate-agora-token` takes optional `uid` and `channel` query parameters and returns `{ token, uid, channel }`.
- `POST /api/invite-agent` takes `{ requester_id, channel_name, model?, thinking_level? }` and returns `{ agent_id, create_ts, state }`.
- `POST /api/stop-conversation` takes `{ agent_id }` and returns `{ success: true }`.

## Customize

- **Persona, greeting, and voice**: edit `AGENT_NAME`, `AGENT_VOICE`, `AGENT_INSTRUCTIONS`, and `AGENT_GREETING` in `lib/agent-persona.ts`.
- **Portrait & royal theme**: replace `public/marwadi-raja.png` and tune the obsidian-maroon / antique-gold tokens in `app/globals.css`.
- **Default model**: change `DEFAULT_MODEL` in `lib/gemini-live-models.ts` and keep it aligned with the first `MODEL_OPTIONS` entry (`verify:api` checks this).
- **Region**: change `Area.US` to `Area.AP` or `Area.EU` in `app/api/invite-agent/route.ts` and `app/api/stop-conversation/route.ts`.

## Verify

```bash
pnpm run lint
pnpm run typecheck
pnpm run verify:api
pnpm run build
```

These need no live credentials. `verify:api` mocks the session start and verifies request validation, `GEMINI_LIVE_1_MODEL` as the default, the `Charon` voice, the Marwadi Raja persona, thinking levels, and the stop route.

`pnpm run verify` runs `pnpm run doctor` and then the four commands above.

## Gotchas

- **Gemini Live Duplex 1 is English-only**: keep `models/gemini-live-1` as the default for Marwadi and Hindi conversations.
- Do not set the endpoint URL or `agora-feature` header by hand; `agora-agents` routes by model name.
- `GOOGLE_API_KEY`, `NEXT_PUBLIC_AGORA_APP_ID`, and `NEXT_AGORA_APP_CERTIFICATE` are required in `.env.local` (never commit `.env.local`).
- Use `.withAdvancedFeatures({ enable_rtm: true })`, not `mllm.enable`, or RTM `message.metrics` stops arriving.
- Keep `RtcTokenBuilder.buildTokenWithRtm` so RTM login and transcripts work.
- Keep the `isReady` guard in `ConversationComponent.tsx` for React StrictMode, and do not manually call `client.leave()` or close the mic track.
- Keep the `uid="0"` remap and `INTERRUPTED` turns in the transcript list.
- `lib/gemini-live-models.ts` must not import `agora-agents` (server-only).

## Related docs

- [L0 repo card](L0_repo_card.md)
- [Setup](L1/01_setup.md)
- [Architecture](L1/02_architecture.md)
- [Code map](L1/03_code_map.md)
- [Conventions](L1/04_conventions.md)
- [Workflows](L1/05_workflows.md)
- [Interfaces](L1/06_interfaces.md)
- [Gotchas](L1/07_gotchas.md)
- [Security](L1/08_security.md)
- [Invite agent config](L1/L2/invite_agent_config.md)
- [From-scratch bootstrap](L1/L2/from_scratch_bootstrap.md)
- [Token model](L1/L2/token_model.md)
- [Transcript pipeline](L1/L2/transcript_pipeline.md)
