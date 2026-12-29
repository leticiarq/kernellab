import { useState, useSyncExternalStore } from 'react';
import { SchedulingStore } from '../../simulators/SchedulingStore';
import { schedulingScenarios } from '../../content/schedulingScenarios';
import type { Policy } from '../../domain/scheduling/types';
import { PolicyFields, settingsFor } from './PolicyFields';
import { ScheduleResult } from './ScheduleResult';
import { SchedulePlayback } from './SchedulePlayback';
import { Button, Alert } from '../../components/ui';
export function SchedulingLessonLab() {
  const [store] = useState(() => {
    const s = new SchedulingStore();
    s.load({ tasks: schedulingScenarios.reference.tasks, policy: 'fcfs' });
    return s;
  });
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const [policy, setPolicy] = useState<Policy>('srtf'),
    [quantum, setQuantum] = useState(2),
    [error, setError] = useState('');
  return (
    <section aria-label="Experimento funcional de escalonamento">
      <p>
        Carga fixa da aula: P1=(0,5,p3), P2=(1,3,p2), P3=(2,1,p1). Observe
        primeiro FCFS; escolha outra política, aplique e teste a previsão. A
        sessão é independente do Process Manager e do playground.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const r = store.load({
            tasks: schedulingScenarios.reference.tasks,
            ...settingsFor(policy, quantum),
          });
          setError(r.ok ? '' : r.error.message);
        }}
      >
        <PolicyFields
          label="da aula"
          policy={policy}
          quantum={quantum}
          onPolicy={setPolicy}
          onQuantum={setQuantum}
        />
        <Button type="submit">Aplicar política no experimento</Button>
      </form>
      {error && <Alert kind="error">{error}</Alert>}
      <SchedulePlayback store={store} />
      {state.primary && (
        <ScheduleResult
          run={state.primary}
          cursor={state.cursor}
          label="Experimento da aula"
          heading="h4"
        />
      )}
    </section>
  );
}
