import { Alert } from '../components/ui';
export function ClockLesson() {
  return (
    <>
      <p className="eyebrow">Aprender / Fundamentos</p>
      <h1>O tempo de um modelo</h1>
      <p className="lede">
        Um relógio lógico organiza passos. Ele não mede a velocidade do seu
        computador.
      </p>
      <div className="lesson-layout">
        <aside className="lesson-index" aria-label="Sumário da aula">
          <h2>Nesta aula</h2>
          <nav aria-label="Índice da aula">
            <a
              href="#concept"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('concept')?.focus();
              }}
            >
              O conceito
            </a>
            <a
              href="#model"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('model')?.focus();
              }}
            >
              O modelo
            </a>
            <a
              href="#activity"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('activity')?.focus();
              }}
            >
              Experimente
            </a>
          </nav>
        </aside>
        <article className="reading">
          <section id="concept" tabIndex={-1}>
            <h2>Um passo de cada vez</h2>
            <p>
              O relógio lógico é um contador de transições. Existe para ordenar
              o que acontece dentro do simulador sem depender do tempo físico.
              Isso resolve um problema de reprodutibilidade: esperar mais entre
              dois cliques não muda o resultado.
            </p>
            <p>
              Pense em um metrônomo que avança somente quando você pede. A
              analogia para aí: este relógio não tem frequência física e não
              representa ciclos de CPU.
            </p>
          </section>
          <section id="model" tabIndex={-1}>
            <h2>Como funciona</h2>
            <div className="model-steps" aria-label="Transição de um tick">
              <code>clock = 0</code>
              <span>ação tick →</span>
              <code>clock = 1</code>
            </div>
            <p>
              A transição valida o estado e a ação, incrementa o contador e
              registra um evento ordenado. O limite impede crescimento
              indefinido; a retenção guarda apenas a janela recente.
            </p>
            <Alert>
              Esse é um modelo didático. Ainda não há processos nem escalonador
              Linux em execução.
            </Alert>
            <h3>Uso e segurança</h3>
            <p>
              Passos determinísticos ajudam a reproduzir falhas e comparar
              hipóteses. Sessões isoladas evitam que uma experiência altere
              outra por compartilhamento acidental; isso não constitui um
              sandbox de segurança.
            </p>
            <h3>Erros comuns</h3>
            <p>
              Um tick não é um segundo. Reiniciar não cria um identificador
              global de auditoria. Eventos descartados por retenção não
              significam que o relógio voltou.
            </p>
          </section>
          <section id="activity" tabIndex={-1}>
            <h2>Preveja, observe, explique</h2>
            <p>
              Antes de avançar A, preveja os relógios de B e da independente.
              Avance um tick e compare. Depois reinicie A: qual sessão permanece
              intacta, e por quê?
            </p>
            <a className="button primary" href="#/foundation">
              Abrir atividade de sessões
            </a>
            <h3>Referências</h3>
            <p>
              Material original do KernelLab. Para contexto sobre modelos e
              virtualização:{' '}
              <a href="https://pages.cs.wisc.edu/~remzi/OSTEP/">
                Operating Systems: Three Easy Pieces
              </a>
              . A arquitetura implementada está documentada no repositório.
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
