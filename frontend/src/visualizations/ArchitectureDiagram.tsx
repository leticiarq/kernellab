import { getNode, nodeGroups } from '../content/architectureNodes';
import type { NodeId } from '../domain/architecture/types';
export function ArchitectureDiagram({
  active,
  selected,
  onSelect,
}: {
  active: readonly NodeId[];
  selected: NodeId;
  onSelect: (id: NodeId) => void;
}) {
  return (
    <section
      className="architecture-diagram"
      aria-label="Diagrama em camadas selecionável"
    >
      <h2>Da aplicação ao hardware</h2>
      <p className="diagram-key">
        “Em foco” identifica os componentes destacados nesta etapa, não todos os
        componentes em execução.
      </p>
      {nodeGroups.map((group, index) => (
        <div key={group.label} className={`architecture-layer layer-${index}`}>
          <h3>{group.label}</h3>
          <div className="architecture-nodes">
            {group.ids.map((id) => (
              <button
                key={id}
                className={`architecture-node ${active.includes(id) ? 'is-active' : ''}`}
                aria-pressed={selected === id}
                onClick={() => onSelect(id)}
              >
                <span>{getNode(id).label}</span>
                {active.includes(id) && <small>Em foco nesta etapa</small>}
                {selected === id && <small>Selecionado</small>}
              </button>
            ))}
          </div>
          {index < 3 && (
            <p className="layer-connection">
              {index === 0
                ? '↓ Solicitações controladas'
                : index === 1
                  ? '↓ Entrada em serviços privilegiados'
                  : '↕ Gerência e interação com recursos'}
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
