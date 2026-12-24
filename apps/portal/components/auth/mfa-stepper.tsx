import { AGENT_GREEN } from '@/constants/auth';

const STEPS = [
  { id: 1, label: 'Set up' },
  { id: 2, label: 'Verify' },
] as const;

export function MfaStepper({ current }: { current: 1 | 2 }) {
  return (
    <ol className="mt-6 flex items-center justify-center gap-3 text-sm">
      {STEPS.map((step, index) => {
        const active = current === step.id;
        const done = current > step.id;
        return (
          <li key={step.id} className="flex items-center gap-3">
            {index > 0 ? <span className="h-px w-8 bg-[#D5DEE8]" aria-hidden /> : null}
            <span className="flex items-center gap-2">
              <span
                className="flex size-7 items-center justify-center rounded-full text-xs font-semibold"
                style={
                  active || done
                    ? { backgroundColor: AGENT_GREEN, color: '#ffffff' }
                    : { backgroundColor: '#E8EEF3', color: '#8AA0B5' }
                }
              >
                {step.id}
              </span>
              <span
                className="font-medium"
                style={{ color: active || done ? AGENT_GREEN : '#8AA0B5' }}
              >
                {step.label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
