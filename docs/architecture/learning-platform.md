# Learning: conteúdo, prática e retomada

## Rotas e escopo publicado

`/#/learning` é a trilha; `/#/learning/<slug>` abre uma aula; `/#/glossary` oferece vocabulário PT-BR/inglês. A rota antiga `/#/learning/clock` mantém compatibilidade e mostra a primeira aula canônica. Fichas de `/#/learning/architecture/<node>` continuam acessíveis como referências contextuais, com link à aula estruturada associada; não são publicadas como módulos completos na trilha.

O currículo contém 13 módulos: fundamentos, arquitetura, processos, escalonamento, memória, concorrência, arquivos, E/S, acesso, virtualização, programação de sistemas, administração e segurança. Apenas os cinco módulos com conteúdo real aparecem como disponíveis; os oito demais são listados como planejados, sem links ou páginas vazias. Sequência inicial: fundamentos → arquitetura → kernel/syscalls → boot → processos → memória → investigação de lentidão → escalonamento. Anterior/próxima segue somente as aulas publicadas e não impede exploração livre de pré-requisitos.

## Conteúdo independente da UI

As oito aulas estão em `frontend/src/content/learning/lessons/*.json`; metadados de módulos e 35 termos de glossário em `catalog.json`. `catalog.ts` só agrega JSONs tipados, sem React, DOM, requests ou JSX. Pode ser lido pelo Node para validação e pelo Vite para a aplicação.

Contrato em `domain/learning/types.ts`: id e slug estáveis, módulo, nível, duração aproximada opcional (não preenchida nesta entrega para não inventar estimativas), objetivos observáveis, pré-requisitos por ID, termos de busca, seções Markdown, diagramas estruturados, experimentos e avaliações. Referências registram título, autor, URL, seção e consulta. IDs sobrevivem a alterações de título; não renomeá-los sem planejar migração de progresso/rotas.

A ordem das seções é validada: problema → finalidade → analogia/limites → técnica/diagrama → exemplo resolvido → previsão → experimento → resultado/causa → segurança/uso real → atividade → feedback → referências. Cada aula contém dois exercícios com feedback específico de cada alternativa e comparação manipulável de condições, além de anotação própria. Não se reduz a abrir uma página ou acertar um único quiz.

Aula de processos cobre programa/instância, PID/PPID e estados conceituais; ressalva R do Linux e namespaces. Memória diferencia endereços virtuais, residência, RAM/swap e demanda. Termos como buffer, ABI, EACCES, /proc, hexadecimal e unidades são explicados quando usados; glossário também oferece aliases em inglês.

## Validação de schema e links

`npm run content:check` usa Node 22.12+ com `--experimental-strip-types`, o catálogo e o validador puro compartilhado, sem servidor. `npm run build` executa essa validação **antes** de typecheck/build Vite. A CI já chama build via `npm run check`; uma violação retorna exit code 1 e bloqueia a geração do artefato.

Valida identidade/unicidade, módulos, tipos, objetivos, níveis, ordem e campos de seções, diagrama, exercícios de previsão/aplicação, alternativas/gabarito/feedback, experimentos e variantes, referências HTTPS, glossário vinculado e pré-requisitos existentes sem ciclos. Usa a AST CommonMark de unified/remark-parse para extrair links (incluindo definições), rejeitando rotas/âncoras inexistentes ou protocolos fora do contrato. Rotas de experiência permitidas são uma lista explícita da aplicação estática. Validar links não faz requests nem comprova que fontes externas continuam acessíveis; a revisão editorial consulta as fontes.

## Markdown e dependências

React Markdown renderiza CommonMark em elementos React, com `skipHtml`, sem rehype-raw, HTML arbitrário ou MDX executável. Imagens embutidas são bloqueadas; diagramas são dados estruturados com legendas. Transformação de URL limita a HTTPS ou fragmentos; links de seção são interceptados para foco local sem destruir a hash route. Não há dangerouslySetInnerHTML nem execução de snippets.

Dependências adicionadas e justificadas: `react-markdown` para renderização por AST; `unified` e `remark-parse` explicitamente para o mesmo formato no validador, evitando um parser caseiro de links. Lockfile atualizado, sem serviço externo ou downloads de fontes. Não foi adicionado um framework de CMS ou uma biblioteca de schema: o contrato runtime restrito é validado em domínio puro e testado.

## Atividades e integração futura

Comparações embutidas são **conceituais**, com condições escolhidas e desenhos/causas declarados. Desde a etapa 06, processos e investigação de lentidão também incluem `model: processes`, `kind: simulator`, com instância isolada do mesmo Process Manager e resultados calculados. A etapa 07 acrescenta `model: scheduling` na aula de escalonamento com o mesmo motor do playground em sessão própria. O schema rejeita modelos desconhecidos e rótulo simulator sem modelo suportado. Os desenhos comparativos continuam rotulados como conceituais. Os desenhos não executam alocação, boot ou filesystem real e não se apresentam como simuladores desses mecanismos. A experiência complementar abre o relógio, Explorer ou Process Manager conforme o tema; não conta automaticamente como evidência de compreensão. `futureIntegration` é obrigatório e documenta o que falta para ligar um subsistema funcional.

A comparação exige observar ao menos duas condições e escrever uma justificativa antes do registro pessoal. Os casos de PID e endereços usam dados fictícios identificados; não são inspeção do host. Um novo simulador deve completar e testar suas aulas associadas antes de fechar sua etapa, como registrado em AGENTS.md.

## Progresso e evidência

`LearningStore` usa o adaptador mínimo StoragePort já existente e `useSyncExternalStore`; regras ficam em `domain/learning/progress.ts`. Chave exclusiva `kernellab.learning-progress`, schema próprio v1. Não altera sessões do kernel nem a chave de tema.

Registra última aula, seção explicitamente escolhida no índice/atividade, respostas conferidas, condições visitadas e anotações (até 2000 caracteres por experimento). A retomada é da seção marcada, não inferência de leitura ou rastreamento de scroll. Recarregar conserva dados válidos; “Retomar aula” foca a seção após a montagem. Anterior/próxima inicia a navegação normal; todos os pré-requisitos podem ser abertos.

Abrir conteúdo não conclui uma aula. Registro de prática exige as duas respostas corretas, pelo menos duas variantes por experimento e nota com ao menos 20 caracteres. **Não avalia automaticamente o significado da justificativa nem certifica compreensão.** Alterar respostas/comparações/notas exige registrar de novo. Dados locais podem ser editados pelo usuário; não há antifraude, pontuação pública ou conta.

Dados corrompidos/versão desconhecida são rejeitados com aviso; leitura/escrita negada ou quota mantém uso em memória com mensagem. Snapshots são congelados; alterações passam pelo store e entradas são validadas contra o catálogo. A chave de progresso tem limite de leitura de 1 MiB. Apagar progresso grava um estado vazio só nessa chave, preservando tema e sessões.

## Autoria de uma nova aula

1. Consulte as fontes específicas e produza exemplos/texto próprios. Defina objetivo observável e os termos necessários a um iniciante.
2. Crie JSON por aula seguindo o contrato e adicione-o a catalog.ts. Use um módulo existente ou declare-o na metadata. Um módulo não recebe página publicada sem aulas válidas.
3. Preencha as doze seções, um diagrama coerente com a explicação, previsão, exercício de aplicação e comparação/atividade manipulável. Não prometa integração que ainda não existe.
4. Declare pré-requisitos reais por ID e aliases PT-BR/inglês. Inclua glossário para termos novos e referências com seção/data.
5. Execute content:check, testes, build e E2E. Adicione casos certo/errado, links e viewport quando a experiência mudar. Revise acessibilidade, limites e fidelidade técnica. O schema valida estrutura, não qualidade pedagógica ou veracidade.
6. Atualize ROADMAP/STATE; um novo simulador exige concluir as aulas correspondentes. Alterar IDs/estrutura de avaliação exige estratégia de compatibilidade do progresso.

## Fontes e limites da revisão

Fontes consultadas: OSTEP capítulo 2; documentação do kernel sobre conceitos de memória, EFI stub e init; man-pages syscalls/open/fork/execve/mmap, PID namespaces e proc_pid_stat. URLs/seções/datas estão nos JSONs e aparecem nas aulas. Fontes usadas no Explorer da etapa anterior também foram reaproveitadas quando pertinentes; não foram inventadas citações a edições/capítulos não consultados.

A revisão técnica inicial foi feita durante a implementação, com exemplos originais. Ainda não há validação de usabilidade/compreensão com estudantes ou revisão humana independente. Exemplos e diagramas são conceituais, não uma reprodução exata de um Linux/ABI específico. Acessibilidade automática e testes de teclado não equivalem a auditoria WCAG completa.

A atividade funcional de processos nasce no cenário CPU-bound, avança ticks, suspende/retoma PID 2 e reinicia por replay. Não usa a sessão integrada nem persiste a tentativa ao sair da aula. Progresso de aprendizagem mantém respostas/anotação separadamente; não certifica semanticamente a investigação. Aulas foram completadas junto ao motor conforme AGENTS.md. [Regras e fontes](process-manager.md).
