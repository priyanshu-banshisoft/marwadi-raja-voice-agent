'use client';

import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ModelSelect } from './ModelSelect';
import { ThinkingLevelChoice } from './ThinkingLevelChoice';
import {
  GEMINI_LIVE_DUPLEX_1_MODEL,
  MODEL_OPTIONS,
  supportsThinkingLevel,
  type SupportedModel,
  type ThinkingLevel,
} from '@/lib/gemini-live-models';
import { AGENT_NAME } from '@/lib/agent-persona';

type QuickstartPreCallCardProps = {
  isLoading: boolean;
  error: string | null;
  onStartConversation: () => void;
  model: SupportedModel;
  onModelChange: (model: SupportedModel) => void;
  thinkingLevel: ThinkingLevel | undefined;
  onThinkingLevelChange: (level: ThinkingLevel | undefined) => void;
};

export function QuickstartPreCallCard({
  isLoading,
  error,
  onStartConversation,
  model,
  onModelChange,
  thinkingLevel,
  onThinkingLevelChange,
}: QuickstartPreCallCardProps) {
  return (
    <div
      className="mx-auto flex w-[min(92vw,27rem)] animate-fade-up flex-col items-center rounded-[22px] border border-primary/30 px-8 py-9 text-center shadow-[0_18px_48px_rgba(0,0,0,0.48)]"
      style={{
        backgroundImage:
          'linear-gradient(165deg, rgba(112,24,42,0.34) 0%, rgba(22,12,15,0.92) 55%, rgba(16,10,12,0.98) 100%)',
      }}
    >
      <div className="relative mb-4 h-24 w-24 overflow-hidden rounded-full border-2 border-primary/75 p-0.5 shadow-[0_0_28px_rgba(227,169,62,0.28)]">
        <Image
          src="/marwadi-raja.png"
          alt={AGENT_NAME}
          width={96}
          height={96}
          priority
          className="h-full w-full rounded-full object-cover"
        />
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Royal Court of Marwar
      </p>
      <h1 className="mt-1.5 text-[28px] font-semibold leading-[1.2] text-foreground">
        महाराजा विक्रम सिंह
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        खम्मा घणी सा! Pick a Gemini Live model to speak with the Marwadi Raja.
      </p>

      <ModelSelect label="Model" options={MODEL_OPTIONS} value={model} onChange={onModelChange} disabled={isLoading} />

      {model === GEMINI_LIVE_DUPLEX_1_MODEL && (
        <p className="mt-2.5 w-full rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-left text-xs leading-5 text-primary/90">
          Note: Gemini Live Duplex 1 is English only. Use Gemini Live 1 for authentic Marwadi.
        </p>
      )}

      {/* Plain Gemini 3.8 Live has no thinking level, so the slider is hidden. */}
      {supportsThinkingLevel(model) && (
        <ThinkingLevelChoice
          thinkingLevel={thinkingLevel}
          onThinkingLevelChange={onThinkingLevelChange}
          disabled={isLoading}
        />
      )}

      <Button
        onClick={onStartConversation}
        disabled={isLoading}
        className="mt-6 h-10 w-full rounded-lg border border-primary bg-primary text-sm font-semibold text-primary-foreground hover:border-foreground hover:bg-foreground hover:text-background disabled:hover:border-primary disabled:hover:bg-primary disabled:hover:text-primary-foreground"
        aria-label={
          isLoading
            ? 'Entering conversation with Maharaja Vikram Singh'
            : 'Start conversation with Maharaja Vikram Singh'
        }
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Summoning Maharaja...
          </>
        ) : (
          'Talk to Maharaja'
        )}
      </Button>
      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}
