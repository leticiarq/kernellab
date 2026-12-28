import { useEffect, useReducer, useState } from 'react';
import {
  createExplorer,
  currentStep,
  transition,
} from '../../domain/architecture/player';
import { scenarios, scenarioIds } from '../../domain/architecture/scenarios';
import type {
  NodeId,
  Params,
  ScenarioId,
} from '../../domain/architecture/types';
import { getNode } from '../../content/architectureNodes';
import { ArchitectureDiagram } from '../../visualizations/ArchitectureDiagram';
import { Alert, Button, EmptyState } from '../../components/ui';
import { NodeDetails } from './NodeDetails';
import { ArchitectureComparisons } from './ArchitectureComparisons';
const defaults: Params = { condition: 'available', cache: 'warm', amount: 64 };
function initial() {
  const result = createExplorer('read', defaults);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}
export function OSExplorer({
  initialNode = 'syscalls',
}: {
  initialNode?: NodeId;
}) {
  const [state, dispatch] = useReducer(transition, undefined, initial);
  const [selected, setSelected] = useState<NodeId>(initialNode);
  const [quantity, setQuantity] = useState('64');
  const [error, setError] = useState('');
  const step = currentStep(state);
  const scenario = scenarios[state.trace.scenario];
  useEffect(() => {
    if (state.status !== 'playing') return;
    const timer = window.setInterval(
      () => dispatch({ type: 'advance' }),
      state.speed,
    );
    return () => window.clearInterval(timer);
  }, [state.status, state.speed]);
  function configure(id: ScenarioId, params: Params) {
    const result = createExplorer(id, params);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setError('');
    setQuantity(String(params.amount));
    dispatch({ type: 'configure', scenario: id, params });
  }
  return (
    <>
      <p className="eyebrow">OS Explorer / Trace educacional</p>
      <h1>Entre a aplicação e o hardware.</h1>
      <p className="lede">
        Escolha uma operação, preveja o resultado e acompanhe as
        responsabilidades envolvidas. Você pode selecionar qualquer componente
        com a reprodução parada.
      </p>
      <Alert>
        Trace educacional declarativo, não execução nem captura do Linux real.
        Nenhum arquivo ou dispositivo do hospedeiro é acessado.
      </Alert>
      <section
        className="panel explorer-parameters"
        aria-label="Operação e parâmetros"
      >
        <h2>Escolha uma operação</h2>
        <div className="explorer-fields">
          <label>
            Operação
            <select
              aria-label="Operação"
              value={state.trace.scenario}
              onChange={(e) =>
                configure(e.target.value as ScenarioId, { ...defaults })
              }
            >
              {scenarioIds.map((id) => (
                <option key={id} value={id}>
                  {scenarios[id].label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Condição
            <select
              value={state.trace.params.condition}
              onChange={(e) =>
                configure(state.trace.scenario, {
                  ...state.trace.params,
                  condition: e.target.value as Params['condition'],
                })
              }
            >
              <option value="available">
                {scenario.file ? 'Disponível / permitido' : 'Condições normais'}
              </option>
              {scenario.file && (
                <option value="missing">Arquivo ausente</option>
              )}
              {state.trace.scenario !== 'exit' && (
                <option value="denied">
                  {scenario.file
                    ? 'Acesso negado'
                    : 'Falha de acesso ou recursos'}
                </option>
              )}
            </select>
          </label>
          {state.trace.scenario === 'read' && (
            <label>
              Cache dos dados
              <select
                value={state.trace.params.cache}
                onChange={(e) =>
                  configure(state.trace.scenario, {
                    ...state.trace.params,
                    cache: e.target.value as Params['cache'],
                  })
                }
              >
                <option value="warm">Aquecido (em cache)</option>
                <option value="cold">Frio (buscar no disco)</option>
              </select>
            </label>
          )}
          {scenario.quantity && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                configure(state.trace.scenario, {
                  ...state.trace.params,
                  amount: Number(quantity),
                });
              }}
            >
              <label>
                {scenario.quantity}
                <input
                  type="number"
                  min="1"
                  max="4096"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </label>
              <Button type="submit">Aplicar quantidade e reiniciar</Button>
            </form>
          )}
        </div>
        <p>{scenario.goal}</p>
        <p className="parameter-note">
          Trocar operação, condição ou cache reinicia o trace. A quantidade só
          muda ao aplicar; a reprodução usa {state.trace.params.amount}
          {state.trace.scenario === 'memory' ? ' KiB' : ' bytes'} nos cenários
          com quantidade.
        </p>
        {error && <Alert kind="error">{error}</Alert>}
      </section>
      <section className="explorer-controls" aria-label="Controles do trace">
        <div className="actions">
          <Button
            variant="primary"
            disabled={state.status === 'complete'}
            onClick={() =>
              dispatch({ type: state.status === 'playing' ? 'pause' : 'play' })
            }
          >
            {state.status === 'playing' ? 'Pausar' : 'Reproduzir'}
          </Button>
          <Button
            disabled={state.status === 'complete'}
            onClick={() => dispatch({ type: 'step' })}
          >
            Próximo passo
          </Button>
          <Button
            disabled={state.history.length === 0}
            onClick={() => dispatch({ type: 'back' })}
          >
            Voltar uma etapa
          </Button>
          <Button onClick={() => dispatch({ type: 'reset' })}>
            Reiniciar trace
          </Button>
          <label>
            Velocidade
            <select
              value={state.speed}
              onChange={(e) =>
                dispatch({
                  type: 'speed',
                  value: Number(e.target.value) as 500 | 1000 | 2000,
                })
              }
            >
              <option value="2000">Lenta · 2 s por etapa</option>
              <option value="1000">Normal · 1 s por etapa</option>
              <option value="500">Rápida · 0,5 s por etapa</option>
            </select>
          </label>
        </div>
        <p>
          Etapas exibidas:{' '}
          <output aria-label="Etapas exibidas">{state.cursor + 1}</output> de{' '}
          {state.trace.steps.length}.{' '}
          {state.status === 'playing'
            ? 'Reprodução ativa.'
            : state.status === 'complete'
              ? step?.result === 'failure'
                ? 'Trace interrompido na falha prevista.'
                : 'Trace concluído.'
              : 'Reprodução pausada.'}
        </p>
        <p>
          Sem movimento automático no desenho; a reprodução é opcional e a
          descrição acompanha cada passo.
        </p>
      </section>
      <div className="explorer-layout">
        <ArchitectureDiagram
          active={step?.active ?? []}
          selected={selected}
          onSelect={setSelected}
        />
        <NodeDetails selected={selected} onSelect={setSelected} />
      </div>
      <section className="panel current-stage" aria-label="Descrição da etapa">
        <h2>O que acontece agora</h2>
        <div role="status" aria-live="polite" aria-atomic="true">
          {step ? (
            <>
              <h3>{step.title}</h3>
              <p>{step.cause}</p>
              <p>
                Componentes em foco:{' '}
                {step.active.map((id) => getNode(id).label).join(', ')}.
              </p>
              {step.result && (
                <Alert kind={step.result === 'failure' ? 'error' : 'success'}>
                  {step.outcome}
                </Alert>
              )}
            </>
          ) : (
            <p>
              Antes de executar: a operação chega ao disco? Onde uma negação
              deveria interromper o caminho? Selecione um nó ou avance para
              conferir.
            </p>
          )}
        </div>
      </section>
      <section className="panel" aria-label="Timeline educacional">
        <h2>Linha do tempo</h2>
        {state.cursor < 0 ? (
          <EmptyState title="Nenhuma etapa executada">
            Avance manualmente ou inicie a reprodução. Selecionar um componente
            não executa etapas.
          </EmptyState>
        ) : (
          <ol
            className="explorer-timeline"
            tabIndex={0}
            aria-label="Etapas percorridas"
          >
            {state.trace.steps.slice(0, state.cursor + 1).map((item, index) => (
              <li
                key={`${state.trace.scenario}:${item.id}`}
                aria-current={index === state.cursor ? 'step' : undefined}
              >
                <strong>
                  {index + 1}. {item.title}
                </strong>
                <p>{item.cause}</p>
                {item.result && (
                  <span>
                    {item.result === 'failure'
                      ? 'Interrompido'
                      : 'Resultado previsto'}
                    : {item.outcome}
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
      <details className="explorer-limits">
        <summary>Limites do desenho e referências</summary>
        <p>
          As camadas indicam responsabilidades, não fluxo único obrigatório. CPU
          executa user e kernel; RAM pode participar mesmo sem destaque.
          Segurança é transversal. Metadados de caminho estão em cache no
          cenário de arquivo; só o cache dos dados varia. Diretórios-pai são
          acessíveis para distinguir ENOENT de EACCES neste modelo.
        </p>
        <p>
          Bibliotecas podem resolver pedidos sem kernel. Syscall é uma
          interface. Cache pode evitar leitura de disco, e write buffered não
          garante durabilidade. Latência, concorrência, ABI, retornos parciais e
          detalhes de drivers não são simulados. Os passos não são timestamps
          nem instruções reais.
        </p>
        <a href="https://man7.org/linux/man-pages/man2/syscalls.2.html">
          Linux manual pages: syscalls
        </a>
      </details>
      <ArchitectureComparisons />
    </>
  );
}
