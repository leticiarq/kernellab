import {
  policies,
  policyNames,
  type Policy,
  type Settings,
} from '../../domain/scheduling/types';
export const settingsFor = (policy: Policy, quantum: number): Settings => ({
  policy,
  ...(policy === 'rr' ? { quantum } : {}),
});
export function PolicyFields({
  label,
  policy,
  quantum,
  onPolicy,
  onQuantum,
}: {
  label: string;
  policy: Policy;
  quantum: number;
  onPolicy: (p: Policy) => void;
  onQuantum: (q: number) => void;
}) {
  return (
    <div className="process-fields">
      <label>
        Algoritmo {label}
        <select
          aria-label={`Algoritmo ${label}`}
          value={policy}
          onChange={(e) => onPolicy(e.target.value as Policy)}
        >
          {policies.map((p) => (
            <option key={p} value={p}>
              {policyNames[p]}
            </option>
          ))}
        </select>
      </label>
      {policy === 'rr' && (
        <label>
          Quantum {label}
          <input
            required
            type="number"
            min={1}
            max={10000}
            value={Number.isNaN(quantum) ? '' : quantum}
            onChange={(e) => onQuantum(e.target.valueAsNumber)}
          />
        </label>
      )}
    </div>
  );
}
