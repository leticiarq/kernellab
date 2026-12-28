import { getNode } from '../../content/architectureNodes';
import type { NodeId } from '../../domain/architecture/types';
export function NodeDetails({
  selected,
  onSelect,
}: {
  selected: NodeId;
  onSelect: (id: NodeId) => void;
}) {
  const node = getNode(selected);
  return (
    <aside className="panel node-details" aria-label="Detalhes do componente">
      <h2>{node.label}</h2>
      <h3>O que é</h3>
      <p>{node.what}</p>
      <h3>Responsabilidade</h3>
      <p>{node.responsibility}</p>
      <h3>Relações</h3>
      <ul>
        {node.relations.map((id) => (
          <li key={id}>
            <button className="quiet" onClick={() => onSelect(id)}>
              {getNode(id).label}
            </button>
          </li>
        ))}
      </ul>
      <h3>Exemplo</h3>
      <p>{node.example}</p>
      <a
        className="button secondary"
        href={`#/learning/architecture/${node.id}`}
      >
        Abrir aula: {node.label}
      </a>
      <p className="node-caution">{node.mistake}</p>
    </aside>
  );
}
