import { project } from '../../domain/scheduling/engine';
import { policyNames, type ScheduleRun } from '../../domain/scheduling/types';
import { ScheduleGantt } from '../../visualizations/ScheduleGantt';
import { Alert, DataTable } from '../../components/ui';
const number = (value: number | null) =>
  value === null
    ? '—'
    : Number.isInteger(value)
      ? String(value)
      : value.toFixed(3);
export function ScheduleResult({
  run,
  cursor,
  label,
  heading = 'h3',
}: {
  run: ScheduleRun;
  cursor: number;
  label: string;
  heading?: 'h3' | 'h4';
}) {
  const view = project(run, cursor),
    Heading = heading;
  return (
    <section className="panel schedule-result" aria-label={label}>
      <Heading>
        {label} · {policyNames[run.config.policy]}
      </Heading>
      <p>
        Tick observado:{' '}
        <output aria-label={`Tick ${label}`}>{view.clock}</output> ·{' '}
        {
          {
            ready: 'Aguardando primeiro passo',
            running: 'Em andamento',
            complete: 'Concluído',
            limited: 'Interrompido no limite',
          }[view.status]
        }
        .
      </p>
      <p>
        Último intervalo:{' '}
        {view.last ? `[${view.last.start}, ${view.last.end})` : 'nenhum'}. CPU:{' '}
        <output aria-label={`CPU ${label}`}>
          {view.last ? (view.last.running ?? 'ociosa') : 'sem execução'}
        </output>
        .
      </p>
      <p>
        Fila durante esse intervalo (entrada):{' '}
        {view.last?.ready.join(' → ') || 'vazia'}. A tarefa na CPU não aparece
        na fila pronta.
      </p>
      <div role="status">
        <Alert>
          {view.last?.reason ?? 'Preveja a primeira escolha e avance um passo.'}
        </Alert>
      </div>
      {view.status === 'limited' && (
        <Alert kind="warning">
          Limite de {run.config.maxTicks} ticks atingido. Tarefas incompletas
          não recebem métricas finais.
        </Alert>
      )}
      <ScheduleGantt slices={view.slices} label={label} />
      <DataTable
        caption={`Métricas por tarefa · ${label}`}
        headings={[
          'ID',
          'CPU recebida',
          'Restante',
          'Primeira execução',
          'Conclusão',
          'Turnaround',
          'Resposta',
          'Espera',
        ]}
        rows={view.tasks.map((t) => [
          t.id,
          t.consumed,
          t.burstTicks - t.consumed,
          number(t.firstRun),
          number(t.completion),
          number(t.turnaround),
          number(t.response),
          number(t.waiting),
        ])}
      />
      <dl className="process-stats">
        <div>
          <dt>Intervalo medido</dt>
          <dd>[0, {view.clock})</dd>
        </div>
        <div>
          <dt>CPU útil / total</dt>
          <dd>
            {view.useful} / {view.clock}
          </dd>
        </div>
        <div>
          <dt>Utilização</dt>
          <dd>
            {view.utilization === null
              ? '—'
              : `${number(view.utilization * 100)}%`}
          </dd>
        </div>
        <div>
          <dt>Throughput</dt>
          <dd>{number(view.throughput)} concluídos/tick</dd>
        </div>
        <div>
          <dt>Concluídos</dt>
          <dd>
            {view.completed} / {run.config.tasks.length}
          </dd>
        </div>
        <div>
          <dt>Espera média dos concluídos</dt>
          <dd>{number(view.averageWaiting)}</dd>
        </div>
        <div>
          <dt>Turnaround médio dos concluídos</dt>
          <dd>{number(view.averageTurnaround)}</dd>
        </div>
        <div>
          <dt>Resposta média dos concluídos</dt>
          <dd>{number(view.averageResponse)}</dd>
        </div>
      </dl>
      <p>
        — significa ainda não observado/calculável. Custo de troca: zero, sem
        I/O. Resposta aparece após a primeira execução; espera/turnaround só
        após conclusão.
      </p>
      <details>
        <summary>Fila e escolha em cada tick</summary>
        <p>
          Últimos 100 ticks da reprodução atual; volte passos para ver
          anteriores.
        </p>
        <DataTable
          caption={`Trace por tick · ${label}`}
          headings={['Intervalo', 'CPU', 'Fila pronta', 'Chegadas', 'Escolha']}
          rows={run.ticks
            .slice(0, view.clock)
            .slice(-100)
            .map((t) => [
              `[${t.start}, ${t.end})`,
              t.running ?? 'Ociosa',
              t.ready.join(', ') || 'Vazia',
              t.arrivals.join(', ') || 'Nenhuma',
              t.reason,
            ])}
        />
      </details>
    </section>
  );
}
