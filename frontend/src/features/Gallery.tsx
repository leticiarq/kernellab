import { useState } from 'react';
import {
  Alert,
  Button,
  DataTable,
  Dialog,
  EmptyState,
  Tabs,
  Tooltip,
} from '../components/ui';
import { ClockLesson } from './ClockLesson';
import { createDemoSessions } from '../services/demoSessions';
import { SessionDiagram } from '../visualizations/SessionDiagram';
import { Terminal } from '../components/Terminal';
import { useSession } from '../services/useSession';
export function Gallery() {
  const [sessions] = useState(createDemoSessions);
  const state = useSession(sessions.a);
  const [hypothesis, setHypothesis] = useState('');
  const [density, setDensity] = useState('normal');
  const [message, setMessage] = useState('');
  return (
    <>
      <p className="eyebrow">Sistema visual / Uso interno</p>
      <h1>Uma linguagem para experimentar.</h1>
      <p className="lede">
        Componentes reais e padrões de composição. Os exemplos não representam
        módulos completos disponíveis.
      </p>
      <section className="panel">
        <h2>Superfícies, tipografia e estados</h2>
        <div className="swatches">
          {['surface', 'primary', 'accent', 'success', 'warning', 'error'].map(
            (token) => (
              <div key={token}>
                <span style={{ background: `var(--${token})` }} />
                <code>{token}</code>
              </div>
            ),
          )}
        </div>
        <h3 className="editorial">Títulos que deixam o conteúdo respirar.</h3>
        <p>
          Texto funcional para instruções e decisões.{' '}
          <code>clock = clock + 1</code>
        </p>
        <div className="actions">
          <Button
            variant="primary"
            onClick={() => setMessage('A ação foi executada.')}
          >
            Executar ação de exemplo
          </Button>
          <Dialog trigger="Abrir diálogo" title="Sobre esta galeria">
            <p>
              Os componentes usam tokens semânticos nos dois temas. Escape fecha
              este diálogo e devolve o foco ao botão.
            </p>
          </Dialog>
          <Tooltip label="Informação complementar acessível por foco e ponteiro">
            Sobre as dicas
          </Tooltip>
        </div>
        <p role="status">{message}</p>
        <label>
          Densidade da tabela
          <select value={density} onChange={(e) => setDensity(e.target.value)}>
            <option value="normal">Normal</option>
            <option value="compact">Compacta</option>
          </select>
        </label>
        <div className={density === 'compact' ? 'compact' : ''}>
          <DataTable
            caption="Estados de interface — exemplos"
            headings={['Estado', 'Sinal textual', 'Aplicação']}
            rows={[
              [
                <span className="state success">Concluído</span>,
                'Concluído',
                'Operação validada',
              ],
              [
                <span className="state warning">Atenção</span>,
                'Atenção',
                'Limite próximo',
              ],
              [
                <span className="state error">Erro</span>,
                'Erro',
                'Entrada inválida',
              ],
            ]}
          />
        </div>
        <div className="alert-grid">
          <Alert kind="success">
            Configuração validada — exemplo de mensagem.
          </Alert>
          <Alert kind="warning">Verifique os limites antes de executar.</Alert>
          <Alert kind="error">
            Exemplo de erro: informe um inteiro positivo.
          </Alert>
        </div>
        <EmptyState title="Sem evidências selecionadas">
          Escolha uma fonte antes de formular uma hipótese.
        </EmptyState>
      </section>
      <section>
        <h2>Padrões de experiência</h2>
        <Tabs
          items={[
            {
              label: 'Aula',
              content: (
                <div className="pattern-preview">
                  <p>
                    Exemplo do padrão de aula: índice, explicação e atividade
                    contextual.
                  </p>
                  <ClockLesson />
                </div>
              ),
            },
            {
              label: 'Laboratório',
              content: (
                <>
                  <h3>Objetivo: comparar sessões</h3>
                  <p>
                    Exemplo funcional com o motor de relógio atual. Não
                    implementa processos.
                  </p>
                  <div className="lab-layout">
                    <aside className="panel" aria-label="Parâmetros do exemplo">
                      <h4>Parâmetros</h4>
                      <dl>
                        <dt>Máximo de ticks</dt>
                        <dd>{state.config.maxTicks}</dd>
                        <dt>Retenção</dt>
                        <dd>{state.config.eventLimit}</dd>
                      </dl>
                      <Button
                        onClick={() => sessions.a.dispatch({ type: 'tick' })}
                      >
                        Avançar exemplo
                      </Button>
                      <Button onClick={() => sessions.a.reset()}>
                        Reiniciar exemplo
                      </Button>
                    </aside>
                    <div>
                      <SessionDiagram sessions={sessions} />
                      <Alert>
                        As vistas integradas compartilham o tick {state.clock}.
                      </Alert>
                    </div>
                  </div>
                </>
              ),
            },
            {
              label: 'Virtual Computer',
              content: (
                <>
                  <h3>Computador virtual — padrão simulado</h3>
                  <p>
                    Inspeção do único recurso implementado: relógio lógico.
                    Demais recursos serão adicionados em etapas futuras.
                  </p>
                  <SessionDiagram sessions={sessions} />
                  <Terminal store={sessions.a} />
                </>
              ),
            },
            {
              label: 'Investigação',
              content: (
                <>
                  <h3>Evidências antes de conclusões</h3>
                  <p>
                    Padrão de investigação usando apenas eventos reais deste
                    exemplo. A hipótese é uma anotação local, sem avaliação
                    automática.
                  </p>
                  <Button onClick={() => sessions.a.dispatch({ type: 'tick' })}>
                    Gerar evento do relógio
                  </Button>
                  <DataTable
                    caption="Evidências da sessão de exemplo"
                    headings={['ID', 'Tick', 'Evento']}
                    rows={state.events.map((e) => [
                      <code>{e.id}</code>,
                      e.clock,
                      e.type,
                    ])}
                  />
                  {state.events.length === 0 && (
                    <EmptyState title="Ainda não há eventos">
                      Avance o exemplo para obter uma evidência.
                    </EmptyState>
                  )}
                  <label>
                    Hipótese e justificativa
                    <textarea
                      value={hypothesis}
                      onChange={(e) => setHypothesis(e.target.value)}
                      placeholder="O que você pode concluir destes eventos?"
                    />
                  </label>
                </>
              ),
            },
          ]}
        />
      </section>
    </>
  );
}
