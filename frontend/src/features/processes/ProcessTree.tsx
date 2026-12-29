import type { VirtualProcess } from '../../domain/processes/types';
export function ProcessTree({
  items,
  selected,
  onSelect,
}: {
  items: VirtualProcess[];
  selected: number;
  onSelect: (pid: number) => void;
}) {
  const branch = (parent: number) =>
    items
      .filter((p) => p.ppid === parent)
      .map((p) => (
        <li key={p.pid}>
          <button
            aria-pressed={selected === p.pid}
            onClick={() => onSelect(p.pid)}
          >
            PID {p.pid} · {p.name} · {p.state}
          </button>
          {items.some((c) => c.ppid === p.pid) && <ul>{branch(p.pid)}</ul>}
        </li>
      ));
  return (
    <section className="panel process-tree" aria-label="Árvore de processos">
      <h2>Relações de parentesco</h2>
      <nav aria-label="Selecionar processo pela árvore">
        <ul>{branch(0)}</ul>
      </nav>
    </section>
  );
}
