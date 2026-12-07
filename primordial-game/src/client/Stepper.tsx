export type StepId = 'evolve' | 'design' | 'test' | 'release';

interface StepItem {
  id: StepId;
  label: string;
  /** A small number on the step, e.g. unspent evolution points. */
  badge?: number;
  disabled?: boolean;
}

/** The path through a night: Evolve (only with points) → Design → Test → Release. */
export function Stepper({ steps, current, onSelect }: { steps: StepItem[]; current: StepId; onSelect: (id: StepId) => void }) {
  return (
    <nav className="stepper" aria-label="Steps">
      <ol>
        {steps.map((s, i) => (
          <li key={s.id}>
            <button type="button" className={`step ${s.id === current ? 'is-on' : ''}`} aria-current={s.id === current ? 'step' : undefined} disabled={s.disabled} onClick={() => onSelect(s.id)}>
              <span className="step-num">{i + 1}</span> {s.label}
              {s.badge ? <span className="badge">{s.badge}</span> : null}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
