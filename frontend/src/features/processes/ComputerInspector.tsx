import { useSyncExternalStore, useState } from 'react';
import type { ComputerStore } from '../../simulators/ComputerStore';
import { diagnostics } from '../../domain/processes/queries';
import { Button, Alert } from '../../components/ui';
export function ComputerInspector({
  store,
  full = false,
}: {
  store: ComputerStore;
  full?: boolean;
}) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const [message, setMessage] = useState('');
  return (
    <section
      className="panel computer-inspector"
      aria-label="Inspetor da sessão integrada"
    >
      {full && (
        <>
          <p className="eyebrow">Virtual Computer / Simulado</p>
          <h1>Inspecione a mesma sessão.</h1>
        </>
      )}
      <h2>Inspetor integrado</h2>
      <p>
        Sessão: <code>{state.kernel.config.id}</code>. Relógio:{' '}
        <output aria-label="Relógio do inspetor">{state.kernel.clock}</output>.
        Processos registrados: {state.processes.items.length}.
      </p>
      <p>
        CPU:{' '}
        {state.processes.running === null
          ? 'ociosa'
          : `PID ${state.processes.running}`}
        . Demanda de memória não é alocação; arquivos e dispositivos ainda não
        estão modelados.
      </p>
      <Button
        onClick={() => {
          const result = store.dispatch({ type: 'tick' });
          setMessage(
            result.ok
              ? 'Tick aplicado à sessão compartilhada.'
              : result.error.message,
          );
        }}
      >
        Tick pelo inspetor
      </Button>
      <p role="status">{message}</p>
      <Alert>
        {state.scheduling?.trace.at(-1)?.reason ?? diagnostics(state.processes)}
      </Alert>
      <a href="#/processes">Abrir Process Manager (selecione modo integrado)</a>
    </section>
  );
}
