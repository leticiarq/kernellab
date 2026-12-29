import { useSyncExternalStore } from 'react';
import type { SchedulingStore } from '../../simulators/SchedulingStore';
import { Button } from '../../components/ui';
export function SchedulePlayback({ store }: { store: SchedulingStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return (
    <div className="actions" aria-label="Controles do trace">
      <Button
        disabled={!state.primary || state.cursor >= store.length}
        onClick={store.step}
      >
        Passo de CPU
      </Button>
      <Button disabled={state.cursor === 0} onClick={store.back}>
        Voltar passo
      </Button>
      <Button
        disabled={!state.primary || state.cursor === 0}
        onClick={store.reset}
      >
        Reiniciar reprodução
      </Button>
      <Button
        disabled={!state.primary || state.cursor >= store.length}
        onClick={store.complete}
      >
        Mostrar execução completa
      </Button>
    </div>
  );
}
