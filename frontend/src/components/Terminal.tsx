import { useState } from 'react';
import type { SessionStore } from '../simulators/SessionStore';
import { useSession } from '../services/useSession';
import { Button } from './ui';
export function Terminal({ store }: { store: SessionStore }) {
  const state = useSession(store);
  const [command, setCommand] = useState('');
  const [reply, setReply] = useState(
    'Digite help para consultar as ações disponíveis.',
  );
  function execute() {
    const value = command.trim();
    if (value === 'help')
      setReply(
        'help · status · tick · reset. Ações do simulador; nenhum shell é executado.',
      );
    else if (value === 'status')
      setReply(
        `Sessão ${state.config.id}: relógio ${state.clock}, eventos retidos ${state.events.length}.`,
      );
    else if (value === 'tick' || value === 'reset') {
      const result =
        value === 'tick' ? store.dispatch({ type: 'tick' }) : store.reset();
      setReply(
        result.ok
          ? `Relógio lógico: ${result.value.clock}`
          : result.error.message,
      );
    } else setReply('Ação desconhecida. Use help.');
    setCommand('');
  }
  return (
    <section className="terminal" aria-label="Terminal simulado">
      <div className="terminal-heading">
        <strong>Console da sessão</strong>
        <span>Simulado · {state.config.id}</span>
      </div>
      <p>Somente help, status, tick e reset. Sem acesso ao hospedeiro.</p>
      <pre role="status">{reply}</pre>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          execute();
        }}
      >
        <label htmlFor="terminal-command">Ação simulada</label>
        <div className="terminal-input">
          <span aria-hidden="true">kernellab &gt;</span>
          <input
            id="terminal-command"
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            maxLength={64}
          />
          <Button type="submit">Executar</Button>
        </div>
      </form>
    </section>
  );
}
