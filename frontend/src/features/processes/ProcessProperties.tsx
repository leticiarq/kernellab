import type {
  ComputerState,
  VirtualProcess,
} from '../../domain/processes/types';
import type { ComputerStore } from '../../simulators/ComputerStore';
import { DataTable, Alert } from '../../components/ui';
import { isZombie, isOrphan } from '../../domain/processes/queries';
import { ProcessControls } from './ProcessControls';
export function ProcessProperties({
  process,
  state,
  store,
  report,
}: {
  process: VirtualProcess;
  state: ComputerState;
  store: ComputerStore;
  report: (result: ReturnType<ComputerStore['dispatch']>) => void;
}) {
  return (
    <section className="panel" aria-label="Propriedades do processo">
      <h2>
        PID {process.pid} · {process.name}
      </h2>
      <dl className="process-stats">
        <div>
          <dt>PPID</dt>
          <dd>{process.ppid}</dd>
        </div>
        <div>
          <dt>Proprietário</dt>
          <dd>{process.owner}</dd>
        </div>
        <div>
          <dt>Estado</dt>
          <dd>{process.state}</dd>
        </div>
        <div>
          <dt>CPU acumulada</dt>
          <dd>{process.cpuTicks} ticks</dd>
        </div>
        <div>
          <dt>Demanda de memória</dt>
          <dd>{process.memoryKiB} KiB (parâmetro, não alocação)</dd>
        </div>
        <div>
          <dt>Prioridade</dt>
          <dd>
            {process.priority}{' '}
            {state.scheduling?.settings.policy.startsWith('priority')
              ? '(menor valor é mais urgente)'
              : '(sem efeito nesta política)'}
          </dd>
        </div>
        <div>
          <dt>Status de saída</dt>
          <dd>
            {process.exitCode === undefined ? 'Ainda vivo' : process.exitCode}
          </dd>
        </div>
        <div>
          <dt>Descritores</dt>
          <dd>Indisponíveis até File Manager</dd>
        </div>
      </dl>
      {isZombie(process) && (
        <Alert kind="warning">
          Zumbi: terminou, não executa e aguarda coleta do status pelo pai{' '}
          {process.ppid}.
        </Alert>
      )}
      {isOrphan(process) && (
        <Alert>
          Órfão vivo adotado pelo init virtual: o pai anterior terminou. PPID
          atual é 1.
        </Alert>
      )}
      <DataTable
        caption="Threads e recursos compartilhados"
        headings={[
          'TID',
          'Estado',
          'CPU (ticks)',
          'Espera / retorno de suspensão',
        ]}
        rows={process.threads.map((t) => [
          t.tid,
          t.state,
          t.cpuTicks,
          t.waitChild
            ? `Filho ${t.waitChild}`
            : (t.event ?? t.resumeState ?? 'Nenhuma'),
        ])}
      />
      <p>
        Threads têm estados próprios e compartilham os recursos do processo. Só
        uma thread é escolhida por tick; o scheduler provisório decide por
        processo.
      </p>
      <ProcessControls
        key={process.pid}
        store={store}
        state={state}
        process={process}
        report={report}
      />
    </section>
  );
}
