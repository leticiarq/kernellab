import type { Snapshot } from '../domain/types';
export function Timeline({ state }: { state: Snapshot }) {
  return (
    <>
      <p>
        {state.clock - state.events.length} eventos anteriores descartados pela
        retenção.
      </p>
      <ol aria-label="Linha do tempo">
        {state.events.map((event) => (
          <li key={event.id}>
            Tick {event.clock} · {event.id}
          </li>
        ))}
      </ol>
    </>
  );
}
