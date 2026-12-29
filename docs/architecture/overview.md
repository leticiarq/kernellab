# Arquitetura conceitual

Status: fundação de relógio/sessões implementada na etapa 02; Process Manager implementado na etapa 06-P; seis políticas de escalonamento implementadas na etapa 07-S; memória, arquivos, MLQ/MLFQ e mecanismos completos do Linux continuam propostos. Veja [contrato de processos](process-manager.md) e ADR 0007. Consulte [contratos implementados](foundation.md). Decisões iniciais: [ADR 0001](decisions/0001-static-simulation.md); [índice de ADRs](decisions/README.md).

## Camadas e dependências

```mermaid
flowchart TB
  User[Estudante] --> UI[React: rotas e componentes acessíveis]
  Content[Conteúdo local revisado] --> UI
  UI --> State[Estado de sessão e casos de uso]
  State --> Domain[Motores puros TypeScript]
  Domain --> Trace[Eventos, métricas e evidências]
  Trace --> UI
  State --> Port[Porta de persistência versionada]
  Port --> Memory[Memória da sessão]
  Port --> Local[Armazenamento local opcional]
  File[Arquivo escolhido explicitamente] --> Validate[Validação e prévia]
  Validate --> State
```

Domínio não depende de interface, relógio de parede, rede ou storage. Apresentação traduz eventos em diagramas e tabelas; estado coordena executar/pausar/reiniciar. Adaptadores implementam persistência e importação. Conteúdo referencia motores por IDs estáveis. Um serviço futuro não poderá contornar esses contratos.

Estrutura modular em uso: `src/domain/<modelo>` para estado/transições/métricas; `src/features/<modulo>` para casos de uso e telas; `src/components` para componentes compartilhados; `src/content` para unidades; `src/adapters` para I/O; `tests/e2e` para jornadas. Manter somente diretórios necessários à fatia ativa.

## Rotas, distribuição e estado

Vite gera arquivos estáticos. Inicialmente usar rotas por hash (`/#/learning/...`) para acesso direto em hosts sem regras de rewrite. Os caminhos da documentação representam o trecho após `#`. Registrar base path e testar hospedagem em subdiretório. Não prometer funcionamento offline no primeiro acesso; service worker está fora do escopo inicial.

Estado de execução é transitório e separado de progresso. Usar mecanismos nativos React inicialmente; biblioteca global exige necessidade documentada. Progresso usa chave própria, esquema e versão, migração explícita e fallback em memória. Exportar apenas dados do produto; importação inválida nunca sobrescreve estado válido. Sem autenticação ou sincronização.

## Contrato dos simuladores

Cada motor oferece conceitualmente `initialize(config)`, `step(state, action)` e `deriveMetrics(trace)` com estados imutáveis, ações tipadas e eventos sequenciais. Execução animada consome passos lógicos; pausar a animação não muda o resultado. Seeds explícitas para qualquer aleatoriedade; nada depende de `Date.now()` ou aleatoriedade global no domínio. Cenário exportável contém versão, modelo, configuração e seed, não código executável.

Etapa 07 implementa [seis políticas educacionais](cpu-scheduling.md), incluindo FCFS e Round Robin, CPU única, chegadas e bursts inteiros não negativos (burst estritamente positivo), quantum inteiro positivo, desempate por chegada e ID. Uma chegada no limite do quantum entra na fila antes da reinserção do processo preemptado; documentar e testar essa convenção. Intervalos sem processos geram eventos idle. Métricas derivadas: turnaround = conclusão − chegada; espera = turnaround − burst; resposta = primeiro uso − chegada. Não modelar I/O, multicore ou custo de troca inicialmente.

Invariantes: nenhum processo executa antes da chegada; no máximo um processo em execução; serviço consumido nunca supera burst; soma de serviço por processo coincide com burst ao concluir; espera/resposta não negativas; reset restaura cenário sem resíduos. Limitar inicialmente 100 processos e 10.000 passos por execução; validar limite antes de alocar. Se o limite impedir conclusão, apresentar estado interrompido sem métricas finais enganosas.

Próximos motores: paginação e substituição FIFO/LRU; árvore virtual de arquivos, identidades e permissões; eventos sintéticos de investigação. Cada qual exige especificação, oráculo pequeno calculado manualmente e testes de propriedades antes da UI. Não reutilizar regras simplificadas como se fossem semântica completa do Linux.

## Responsividade e extensões

Renderizar SVG simples primeiro; React Flow apenas se manipulação de grafos justificar dependência, D3 apenas para escalas/layout necessários. Toda visualização tem tabela/lista equivalente e seleção por teclado. xterm.js não implementa shell: se necessário, conecta somente a um interpretador fechado de ações simuladas.

Processamento será fatiado para permitir cancelamento; Web Worker somente se medição exigir, preservando o mesmo motor puro. FastAPI, SQLite e execução de C ficam sujeitos a nova ADR, análise de isolamento, orçamento de recursos e revisão do modelo de ameaças. Nunca transformar o navegador em ponte para execução no host.

## Composição de processos implementada

`domain/processes` reúne tipos, validação, redutor, estados, queries e política FIFO provisória; `simulators/ComputerStore` publica snapshots imutáveis para Process Manager e inspetor integrado. O computador combina relógio existente + ProcessState + eventos sequenciais + journal limitado. Ações inválidas falham sem commit parcial. A UI usa useSyncExternalStore; filtros e seleção não alteram o motor. Aulas de processos/lentidão criam sessões isoladas do mesmo motor. [Semântica e limites](process-manager.md); [decisão de compatibilidade v1/v2](decisions/0007-process-manager.md). O trace do Explorer continua conceitual até existir projetor de eventos testado.

## Escalonamento implementado

`domain/scheduling` compartilha `decide` entre o playground sem I/O e o adaptador do Process Manager. Trace imutável por tick alimenta Gantt, filas e métricas; cursor limita a observação sem recalcular outra regra na UI. Comparação copia a mesma carga. Configurar o computador é uma ação explícita: orçamento adicional por processo, preempção de thread única e término usando o ciclo de vida existente, sem tornar bloqueados/suspensos elegíveis. Export v3 identifica configuração nova; v2 mantém FIFO provisório. [Convenções e limites](cpu-scheduling.md) · [ADR 0008](decisions/0008-cpu-scheduling.md).
