import { transitions } from '../../domain/processes/state';
export function ProcessTransitions() {
  return (
    <details className="panel">
      <summary>Diagrama e regras de transição</summary>
      <div className="process-transition-grid">
        {Object.entries(transitions).map(([from, to]) => (
          <div key={from}>
            <strong>{from}</strong>
            <span>
              {' '}
              →{' '}
              {to.length
                ? to.join(' / ')
                : 'sem retorno; somente coleta pelo pai'}
            </span>
          </div>
        ))}
      </div>
      <p>
        Suspenso preserva pronto/bloqueado nas threads; retomar não força
        execução. Com várias threads, o processo está bloqueado só quando
        nenhuma pode executar. Novo só começa após iniciar. A CPU é concedida
        apenas por tick.
      </p>
    </details>
  );
}
