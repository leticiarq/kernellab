import { LearningResume } from './learning/LearningResume';
import type { LearningStore } from '../services/LearningStore';
import { useState } from 'react';
import { modules } from '../content/modules';
import { useSession } from '../services/useSession';
import type { DemoSessions } from '../services/demoSessions';
import { persistence } from '../services/persistence';
import { SessionStore } from '../simulators/SessionStore';
import { Icon } from '../components/Icon';
import { Alert, Button } from '../components/ui';
export function Home({
  sessions,
  learning,
}: {
  sessions: DemoSessions;
  learning: LearningStore;
}) {
  const current = useSession(sessions.a);
  const [message, setMessage] = useState('');
  const [saved] = useState(() => {
    const probe = new SessionStore(current.config);
    const result = persistence(() => localStorage, 'integrated').load(probe);
    return result.ok ? probe.getSnapshot() : null;
  });
  return (
    <>
      <div className="hero">
        <p className="eyebrow">Explore. Understand. Experiment. Secure.</p>
        <h1>
          Entenda o sistema.
          <br />
          Experimente cada camada.
        </h1>
        <p className="lede">
          Aprenda como um sistema se organiza. Observe as camadas, teste uma
          hipótese e acompanhe cada passo.
        </p>
      </div>
      <section aria-labelledby="paths">
        <h2 id="paths">Por onde você quer começar?</h2>
        <div className="paths">
          <a href="#/learning">
            <Icon name="book" />
            <h3>Aprender</h3>
            <p>Siga aulas com conceitos, comparações e atividades.</p>
            <span>Abrir trilha de aprendizagem →</span>
          </a>
          <a href="#/explorer">
            <Icon name="layers" />
            <h3>Explorar</h3>
            <p>Acompanhe operações entre aplicação, kernel e hardware.</p>
            <span>Abrir OS Explorer →</span>
          </a>
          <a href="#/foundation">
            <Icon name="play" />
            <h3>Experimentar</h3>
            <p>Avance o relógio, compare resultados e reinicie.</p>
            <span>Criar sessões de exemplo →</span>
          </a>
        </div>
      </section>
      <LearningResume store={learning} />
      {(current.clock > 0 || saved) && (
        <section className="resume">
          <h2>Retomar sua experiência</h2>
          <p>
            {current.clock > 0
              ? `A sessão aberta está no tick ${current.clock}.`
              : `Há uma sessão salva no tick ${saved?.clock}.`}
          </p>
          {current.clock > 0 ? (
            <a className="button secondary" href="#/foundation">
              Continuar sessão aberta
            </a>
          ) : (
            <Button
              onClick={() => {
                const result = persistence(
                  () => localStorage,
                  'integrated',
                ).load(sessions.a);
                if (result.ok) window.location.hash = '/foundation';
                else setMessage(result.error.message);
              }}
            >
              Retomar sessão salva
            </Button>
          )}
          {message && <Alert kind="error">{message}</Alert>}
        </section>
      )}
      <section>
        <h2>Disponível nesta versão</h2>
        <div className="available">
          <div>
            <h3>Fundação do kernel educacional</h3>
            <p>
              Relógio lógico, sessões isoladas e eventos calculados. Uma
              experiência local e simulada, sem acesso ao Linux real.
            </p>
          </div>
          <a className="text-link" href="#/foundation">
            Abrir experiência <Icon name="chevron" />
          </a>
        </div>
      </section>
      <section className="available">
        <div>
          <h2>OS Explorer</h2>
          <p>
            Operações, fronteiras user/kernel e falhas em traces educacionais
            selecionáveis.
          </p>
        </div>
        <a className="button secondary" href="#/explorer">
          Explorar arquitetura
        </a>
      </section>
      <section className="available">
        <div>
          <h2>Process Manager</h2>
          <p>
            Processos e threads virtuais com CPU, espera, zumbis e adoção pelo
            init.
          </p>
        </div>
        <a className="button secondary" href="#/processes">
          Experimentar processos
        </a>
      </section>
      <section className="available">
        <div>
          <h2>Escalonamento de CPU</h2>
          <p>
            Compare seis políticas na mesma carga e explique Gantt, fila e
            métricas calculadas.
          </p>
        </div>
        <a className="button secondary" href="#/scheduling">
          Comparar escalonamento
        </a>
      </section>
      <details className="planned">
        <summary>Conheça os módulos planejados</summary>
        <p>
          As experiências completas destes módulos serão entregues nas próximas
          etapas.
        </p>
        <ul className="modules">
          {modules
            .filter((name) => name !== 'OS Explorer' && name !== 'Learning')
            .map((name) => (
              <li key={name}>
                {name}
                <span>Planejado</span>
              </li>
            ))}
        </ul>
      </details>
    </>
  );
}
