import catalog from '../../content/learning/catalog';
import { getNode } from '../../content/architectureNodes';
import { Alert } from '../../components/ui';
import type { NodeId } from '../../domain/architecture/types';
export function ArchitectureLesson({ id }: { id: NodeId }) {
  const node = getNode(id);
  const associated = catalog.lessons.find(
    (l) =>
      l.id ===
      (['memory', 'ram'].includes(id)
        ? 'os.memoria'
        : id === 'processes'
          ? 'os.processos'
          : id === 'syscalls' || id === 'kernel'
            ? 'os.syscalls'
            : 'os.arquitetura'),
  );
  return (
    <>
      <p className="eyebrow">Ficha de conceito / OS Explorer</p>
      <h1>{node.label}</h1>
      <p>
        Esta ficha é uma referência contextual. A aula estruturada associada
        está na trilha Learning.
      </p>
      <a className="button primary" href={`#/learning/${associated!.slug}`}>
        Estudar aula associada
      </a>
      <article className="reading">
        <h2>O conceito e a responsabilidade</h2>
        <p>{node.what}</p>
        <p>{node.responsibility}</p>
        <h2>Por que existe</h2>
        <p>{node.why}</p>
        <h2>Uma analogia e seus limites</h2>
        <p>{node.analogy}</p>
        <Alert>
          O diagrama organiza responsabilidades. Ele não é um mapa de
          localização física nem um trace medido do Linux.
        </Alert>
        <h2>Funcionamento e relações</h2>
        <p>{node.example}</p>
        <p>
          Este componente se relaciona a{' '}
          {node.relations.map((id) => getNode(id).label).join(', ')}. Os
          caminhos específicos dependem da operação e dos parâmetros.
        </p>
        <div className="model-steps" aria-label="Relações do componente">
          {node.relations.map((id) => (
            <a key={id} href={`#/learning/architecture/${id}`}>
              {getNode(id).label}
            </a>
          ))}
        </div>
        <h2>Experimente e explique</h2>
        <p>
          No explorador, selecione este componente sem reproduzir o cenário.
          Depois avance uma etapa por vez e observe quando ele aparece em foco.
          Em uma leitura, preveja se arquivo ausente, acesso negado ou cache
          aquecido muda o caminho. Explique por que o resultado muda.
        </p>
        <a className="button primary" href={`#/explorer?node=${node.id}`}>
          Explorar este conceito
        </a>
        <h2>Aplicação e segurança</h2>
        <p>{node.security}</p>
        <h2>Erro comum</h2>
        <p>{node.mistake}</p>
        <h2>Referências e limites</h2>
        <p>
          Explicação original, modelo conceitual introdutório. API, arquitetura
          de CPU e versão do Linux podem alterar detalhes não representados.
        </p>
        <a href={node.reference}>Referência técnica: {node.label}</a>
      </article>
    </>
  );
}
