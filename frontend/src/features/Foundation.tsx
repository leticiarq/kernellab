import { Button } from '../components/ui';
import { useState } from 'react';
import { type SessionStore } from '../simulators/SessionStore';
import {
  createDemoSessions,
  type DemoSessions,
} from '../services/demoSessions';
import { SessionDiagram } from '../visualizations/SessionDiagram';
import { Terminal } from '../components/Terminal';
import { useSession } from '../services/useSession';
import { persistence } from '../services/persistence';
import { Timeline } from '../visualizations/Timeline';
import type { Result } from '../domain/types';
function SessionPanel({
  store,
  title,
}: {
  store: SessionStore;
  title: string;
}) {
  const state = useSession(store);
  const [message, setMessage] = useState('');
  const [text, setText] = useState('');
  const saved = persistence(() => window.localStorage, state.config.id);
  function report(result: Result<unknown>) {
    setMessage(result.ok ? 'Operação concluída.' : result.error.message);
  }
  return (
    <section className="panel" aria-label={title}>
      <h2>{title}</h2>
      <p>
        Relógio: <output aria-label={`Relógio ${title}`}>{state.clock}</output>
      </p>
      <details>
        <summary>Inspecionar configuração</summary>
        <dl>
          <dt>ID do cenário</dt>
          <dd>{state.config.id}</dd>
          <dt>Limite de ticks</dt>
          <dd>{state.config.maxTicks}</dd>
          <dt>Retenção de eventos</dt>
          <dd>{state.config.eventLimit}</dd>
        </dl>
      </details>
      <div className="actions">
        <Button onClick={() => report(store.dispatch({ type: 'tick' }))}>
          Avançar um tick
        </Button>
        <Button onClick={() => report(store.reset())}>Reiniciar</Button>
        <Button
          onClick={() =>
            report(
              store.replay(
                state.config,
                Array.from(
                  { length: state.clock },
                  () => ({ type: 'tick' }) as const,
                ),
              ),
            )
          }
        >
          Reproduzir desde o início
        </Button>
      </div>
      <Timeline state={state} />
      <details>
        <summary>Exportação e persistência local</summary>
        <p>
          Dados apenas deste simulador, sem envio à rede. Importar substitui a
          sessão após validação.
        </p>
        <label>
          JSON da sessão
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={1048576}
          />
        </label>
        <div className="actions">
          <Button
            onClick={() => {
              setText(store.export());
              setMessage('JSON exportado para o campo.');
            }}
          >
            Exportar JSON
          </Button>
          <Button onClick={() => report(store.import(text))}>
            Confirmar importação
          </Button>
          <Button onClick={() => report(saved.save(store))}>
            Salvar no navegador
          </Button>
          <Button onClick={() => report(saved.load(store))}>
            Restaurar sessão salva
          </Button>
        </div>
      </details>
      <p role="status">{message}</p>
    </section>
  );
}
export function Foundation({
  sessions: provided,
}: {
  sessions?: DemoSessions;
}) {
  const [local] = useState(createDemoSessions);
  const sessions = provided ?? local;
  return (
    <>
      <p className="eyebrow">Experimentar / Sessão simulada</p>
      <h1>Fundação do kernel educacional</h1>
      <p>
        Modelo didático local: cada tick avança uma unidade lógica. Não executa
        nem mede o Linux real. As duas vistas integradas compartilham uma
        sessão; a independente preserva seu próprio relógio.
      </p>
      <p>
        Experimente: avance a vista A, observe B e compare com a independente.
        Depois reinicie A. Como um metrônomo, o relógio marca passos, mas ainda
        não escalona processos.
      </p>
      <SessionDiagram sessions={sessions} />
      <div className="sessions">
        <SessionPanel title="Integrada A" store={sessions.a} />
        <SessionPanel title="Integrada B" store={sessions.b} />
        <SessionPanel title="Independente" store={sessions.independent} />
      </div>
      <Terminal store={sessions.a} />
      <p>
        Limites: até 10.000 ticks; nesta demonstração ficam os últimos 100
        eventos. Eventos descartados não impedem replay: os ticks são
        determinísticos. Reiniciar reutiliza IDs dentro do mesmo cenário.
        Processos, memória, arquivos e permissões ainda não estão implementados.
        Não confunda tempo lógico com tempo de CPU ou segurança de um sistema
        real.
      </p>
    </>
  );
}
