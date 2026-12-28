import type { DemoSessions } from '../services/demoSessions';
import { useSession } from '../services/useSession';
export function SessionDiagram({ sessions }: { sessions: DemoSessions }) {
  const shared = useSession(sessions.a);
  const independent = useSession(sessions.independent);
  return (
    <figure className="technical-diagram">
      <div
        className="diagram-scroll"
        role="region"
        aria-label="Diagrama de sessões"
        tabIndex={0}
      >
        <svg
          viewBox="0 0 620 150"
          role="img"
          aria-labelledby="session-diagram-title"
        >
          <title id="session-diagram-title">
            A e B compartilham o relógio {shared.clock}; independente está no
            relógio {independent.clock}.
          </title>
          <path d="M130 75H210" className="diagram-line" />
          <circle cx="210" cy="75" r="4" className="diagram-node" />
          <rect x="10" y="40" width="120" height="70" rx="12" />
          <rect
            x="210"
            y="20"
            width="140"
            height="110"
            rx="16"
            className="diagram-core"
          />
          <rect x="410" y="40" width="200" height="70" rx="12" />
          <text x="70" y="70">
            Vista A
          </text>
          <text x="70" y="91">
            tick {shared.clock}
          </text>
          <text x="280" y="65" className="core-text">
            Sessão integrada
          </text>
          <text x="280" y="91" className="core-text">
            A ↔ B · {shared.clock}
          </text>
          <text x="510" y="70">
            Independente
          </text>
          <text x="510" y="91">
            tick {independent.clock}
          </text>
        </svg>
      </div>
      <figcaption>
        A e B leem a mesma sessão. A sessão independente tem estado próprio; a
        linha indica compartilhamento entre vistas, não comunicação de
        processos.
      </figcaption>
    </figure>
  );
}
