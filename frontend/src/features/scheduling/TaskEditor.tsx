import type { Task } from '../../domain/scheduling/types';
import { Button } from '../../components/ui';
export function TaskEditor({
  tasks,
  onChange,
}: {
  tasks: Task[];
  onChange: (tasks: Task[]) => void;
}) {
  const update = (index: number, key: keyof Task, value: string | number) =>
    onChange(tasks.map((p, i) => (i === index ? { ...p, [key]: value } : p)));
  return (
    <>
      <div
        className="table-scroll"
        role="region"
        aria-label="Editar carga"
        tabIndex={0}
      >
        <table className="task-editor">
          <caption>Tarefas da carga · CPU única, sem I/O</caption>
          <thead>
            <tr>
              {[
                'ID',
                'Chegada (tick)',
                'Burst (ticks)',
                'Prioridade',
                'Ação',
              ].map((h) => (
                <th scope="col" key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tasks.map((p, i) => (
              <tr key={i}>
                <td>
                  <input
                    required
                    pattern="[a-zA-Z0-9_-]{1,32}"
                    maxLength={32}
                    aria-label={`ID da tarefa ${i + 1}`}
                    value={p.id}
                    onChange={(e) => update(i, 'id', e.target.value)}
                  />
                </td>
                {(['arrivalTick', 'burstTicks', 'priority'] as const).map(
                  (key, j) => (
                    <td key={key}>
                      <input
                        required
                        type="number"
                        min={
                          key === 'priority'
                            ? -20
                            : key === 'burstTicks'
                              ? 1
                              : 0
                        }
                        max={
                          key === 'priority'
                            ? 19
                            : key === 'burstTicks'
                              ? 10000
                              : 9999
                        }
                        aria-label={`${['Chegada', 'Burst', 'Prioridade'][j]} da tarefa ${i + 1}`}
                        value={Number.isNaN(p[key]) ? '' : p[key]}
                        onChange={(e) => update(i, key, e.target.valueAsNumber)}
                      />
                    </td>
                  ),
                )}
                <td>
                  <Button
                    type="button"
                    aria-label={`Remover tarefa ${i + 1}`}
                    onClick={() =>
                      onChange(tasks.filter((_, idx) => idx !== i))
                    }
                  >
                    Remover
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button
        type="button"
        disabled={tasks.length >= 100}
        onClick={() => {
          let id = 1;
          while (tasks.some((p) => p.id === `P${id}`)) id++;
          onChange([
            ...tasks,
            { id: `P${id}`, arrivalTick: 0, burstTicks: 1, priority: 0 },
          ]);
        }}
      >
        Adicionar tarefa
      </Button>
      {!tasks.length && (
        <p>Nenhuma tarefa. Adicione ao menos uma antes de calcular.</p>
      )}
    </>
  );
}
