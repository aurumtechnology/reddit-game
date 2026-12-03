import { useState } from 'react';
import { getItem, setItem } from './storage';

export type HintStep = 'evolve' | 'design' | 'test' | 'release';

const HINT_TEXT: Record<HintStep, string> = {
  evolve: 'You earned evolution points by surviving. Spend them on any trait. Upgrades stay while your species lives.',
  design: 'Step 1: spread 10 DNA points, pick a diet and name it. Or press Smart start (once a day).',
  test: 'Step 2: this is a practice night under tonight’s forecast. The real night may differ. Tweak and test as often as you like.',
  release: 'Step 3: release your species. At midnight in the US East every species in the ecosystem fights to survive.',
};

const KEY = 'primordial-hints';

function dismissedSteps(): string[] {
  try {
    return JSON.parse(getItem(KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
}

/** A small dismissible tip for the current step. Shown once per step, ever. */
export function Hints({ step, enabled, onWatch }: { step: HintStep; enabled: boolean; onWatch?: () => void }) {
  const [dismissed, setDismissed] = useState<string[]>(dismissedSteps);
  if (!enabled || dismissed.includes(step)) return null;
  return (
    <aside className="hint-bubble" role="note">
      <p>{HINT_TEXT[step]}</p>
      {step === 'design' && onWatch && (
        <p>
          Want to see how a night ends?{' '}
          <button type="button" className="link-btn" onClick={onWatch}>
            Watch last night
          </button>
        </p>
      )}
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => {
          const next = [...dismissed, step];
          setItem(KEY, JSON.stringify(next));
          setDismissed(next);
        }}
      >
        Got it
      </button>
    </aside>
  );
}
