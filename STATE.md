# Estado do KernelLab

Atualização: 2026-12-28. Etapa: 05-L — plataforma de aulas. Branch: `feat/05-learning-platform`. Base: `7a96f93`, contendo identidade e Explorer. Esta numeração não conclui automaticamente os antigos itens de algoritmos/progresso do roadmap.

## 1. Resumo

Sistema de aulas com conteúdo JSON independente da UI, schema/links/pré-requisitos validados no build, Markdown sem HTML bruto, busca local PT-BR/inglês, índice, anterior/próxima, glossário e retomada local. Seis aulas completas: fundamentos, arquitetura, kernel/syscalls, boot, processos e memória. Quatro módulos com aulas reais disponíveis; nove módulos restantes explicitamente planejados. Cada aula oferece previsão, comparação manipulável, anotação e aplicação com feedback causal.

## 2. Arquivos criados e modificados

Conteúdo: `frontend/src/content/learning/catalog.{json,ts}` e seis arquivos JSON em lessons. Contratos/regra: `domain/learning/{types,schema,catalog,progress}.ts`. UI: `components/SafeMarkdown.tsx`, `features/learning/{LearningIndex,LessonPage,LessonDiagram,Exercise,ConceptExperiment,LearningResume,Glossary}.tsx`, serviço LearningStore e app/learning.css. Validador em scripts/validate-content.mjs; testes learning, learningProgress, LearningUI e E2E learning.spec.ts.

Modificados: package.json/lockfile, tsconfig, lint, App, layout/styles, Home, ClockLesson (agora prévia baseada no catálogo), ficha ArchitectureLesson, AGENTS.md, README.md, ROADMAP.md, STATE.md, modelo de conteúdo e índice de ADRs. Novos guia de Learning, ADR 0006 e três screenshots com índice atualizado. A lista exata está nos commits.

## 3. Decisões técnicas

IDs/slugs estáveis, módulo, nível, duração opcional (nenhuma estimativa inventada), objetivos, pré-requisitos, 12 tipos de seção em ordem, referências específicas, experimentos e avaliações. Seis aulas em JSONs próprios; catálogo agrega dados sem UI. Diagrama e explicação partilham a mesma fonte. Glossário com 25 termos/aliases e busca sem diferença de acentos/maiúsculas.

Build chama content:check antes de gerar artefatos. O validador runtime verifica schema, unicidade, módulos, avaliações, diagramas, referências HTTPS, pré-requisitos sem ciclos e links/âncoras existentes via AST CommonMark. React Markdown ignora HTML e imagens embutidas, restringe URLs e não usa dangerouslySetInnerHTML/MDX/rehype-raw. unified/remark-parse são reutilizados na validação; lockfile atualizado. Sem backend/serviço externo.

Atividades embutidas são conceituais, identificadas e com futureIntegration obrigatório; não fingem um simulador de processos, RAM/swap, boot ou filesystem. Exemplos PID/PPID, programa/processo e estados têm limites em relação ao Linux explícitos; memória distingue reserva virtual, residência, RAM e swap. Experiências complementares abrem os recursos existentes, sem pontuar a visita.

LearningStore e domínio de progresso registram última aula, seção escolhida, respostas, variantes e notas com chave/schema exclusivos v1. Snapshots congelados; leitura/escrita negada, quota, dados corrompidos e versão desconhecida têm fallback/aviso. A retomada é da seção marcada, não rastreamento de scroll. Conclusão é um registro pessoal: duas respostas corretas, comparação de duas condições e anotação de 20+ caracteres. Não certifica entendimento nem avalia semanticamente a anotação.

Rotas antigas preservadas; fichas do Explorer são identificadas como contexto e ligadas às aulas canônicas. AGENTS agora exige concluir as aulas associadas antes de fechar uma etapa de simulador; CLAUDE continua compatível por remeter integralmente a AGENTS.

## 4. Inspeção e validação executadas

Árvore inicial limpa. Instruções, arquitetura/ADRs, conteúdo e componentes/testes anteriores inspecionados; comentários e reviews do PR #5 consultados via GitHub CLI retornaram listas vazias. Branch específica criada sem sobrescrever trabalho existente.

TDD: testes de catálogo e progresso escritos primeiro; execuções iniciais falharam pela ausência de implementação. Depois passaram; foram ampliados para versões, ciclos, IDs duplicados, segurança de renderização e falhas de storage.

- `npm run check`: **aprovado**, incluindo ESLint, Prettier, typecheck da aplicação/domínio sem DOM, **32 testes em 8 arquivos**, content:check e build Vite.
- `npm run content:check`: **aprovado** para seis aulas/13 módulos. Teste negativo real inseriu temporariamente um link inexistente em uma aula e confirmou exit code 1 com erro de link; original restaurado byte a byte antes da validação positiva/build/E2E.
- `npm run test:e2e`: **27 aprovados** em Chromium/Firefox/WebKit, incluindo regressões de fundação/identidade/Explorer. Novos fluxos cobrem busca PT/EN, glossário, anterior/próxima, feedback errado/certo, comparação, anotação, registro insuficiente/suficiente, retomada após reload com foco na seção e 404.
- Schema: tipos, links inexistentes, pré-requisito ausente/cíclico, versões, duplicação, referências inseguras e conteúdo incompleto testados. Progresso: retomada, respostas, requisitos de evidência, imutabilidade, dados corrompidos, versão desconhecida, quota/acesso negado e limpeza restrita à chave de aprendizagem.
- Renderização segura: testes com HTML/script/iframe, imagem remota e URL javascript não criam elementos executáveis/imagens nem URL insegura. Atividades têm feedback causal por alternativa.
- Axe: zero violações nas seis aulas cobertas e nos estados de atividade/retomada; regressões anteriores também aprovadas. Layout de leitura em 360/768/1440 px, claro/escuro e reduced motion verificados, sem overflow horizontal geral. Screenshots reais inspecionadas; ajustados contraste de placeholders, indicação da trilha ativa e agrupamento dos módulos planejados.
- `npm audit`: zero vulnerabilidades reportadas após instalar as três dependências Markdown.
- Instalação limpa dos arquivos commitados via git archive em /tmp/kernellab-learning-clean, seguida de npm ci e npm run check: **aprovados**, incluindo os mesmos 32 testes, validação de conteúdo e build.
- Links Markdown locais e git diff --check verificados no encerramento; nenhum resultado de teste remoto presumido.

Fontes reais consultadas: OSTEP introdução/capítulo 2; documentação do kernel sobre memória, EFI stub e init; man-pages PID namespaces, proc_pid_stat e syscalls; fontes de open/fork/execve/mmap também reaproveitadas das consultas do Explorer. URLs, seções, autores e data constam no conteúdo. Textos/exemplos originais, sem reprodução extensiva.

Ambiente: Node 22 local temporário, browsers Playwright e bibliotecas WebKit temporárias conforme etapas anteriores; nenhum pacote do host alterado. Execução escalada por falha do sandbox antes dos comandos. CI existente executa o novo gate via build, mas CI remota não foi observada nesta entrega. Sem push, merge ou deploy.

## 5. Critérios atendidos

Catálogo independente da UI e validado no build, 13 módulos com publicação honesta, seis aulas iniciais completas com sequência pedagógica exigida, pré-requisitos e termos explicados, diagramas coerentes, exemplos PID/PPID/estados/RAM/swap/virtual/programa-processo, busca PT/EN, índice/glossário, atividades conceituais rotuladas e integração futura registrada, avaliações certas/erradas com feedback causal, retomada e navegação testadas. A regra de completar aulas de novos simuladores está permanente.

A estrutura e o conteúdo foram revisados para uso introdutório. Não se afirma validação de compreensão com estudantes, que ainda não ocorreu.

## 6. Limitações e pendências

Ainda não há simuladores completos de processos, paginação ou boot; comparações são conceituais e experiências do Explorer são traces educacionais. Escalonamento, concorrência, arquivos, E/S, acesso, virtualização, programação de sistemas, administração e segurança completos permanecem planejados. Glossário e primeiras aulas introduzem esses termos apenas conforme necessário.

Progresso pessoal é editável, local e pode ser perdido ao limpar armazenamento; não é certificação/sincronização. A anotação exige tamanho mínimo, não avaliação semântica. Não há migração de versões futuras. Retomada marca seção escolhida, não posição exata de scroll. Validação de links não verifica disponibilidade permanente de fontes externas nem substitui revisão técnica.

Pendente revisão pedagógica independente/com iniciantes, auditoria manual completa com leitor de tela, deploy/CI remota, assets finais/fontes da marca e licença do projeto. Markdown usa CommonMark, sem HTML bruto/imagens/MDX e sem suporte adicional a tabelas GFM.

## 7. Riscos

Conteúdo estruturalmente válido pode estar pedagogicamente errado: revisão de fontes e causalidade continua necessária. Mudanças de IDs/gabaritos podem invalidar progresso antigo: planejar migração ao versionar. Confundir comparação com mecanismo Linux real é mitigado por rótulos e futureIntegration. Reutilizar HTML/URLs arbitrárias comprometeria a segurança: manter o renderer restrito e testes. Aumentar conteúdo exige vigiar tamanho do bundle e leitura mobile; nenhuma fonte externa ou serviço pago foi adicionado.

## 8. Commits

`5f01a57` — feat: add validated learning catalog and six complete lessons.

`8229f90` — feat: add learning reader exercises search and local progress.

Commit documental: docs: document learning authoring evidence and validation (hash no git log e relatório final). Autoria da mantenedora, sem assinatura de assistente, selo de aplicativo ou coautoria.

## 9. Próxima etapa recomendada

Implementar o subsistema de processos/escalonamento com TDD e completar a integração das aulas correspondentes antes de encerrar sua etapa. Depois ampliar memória com paginação testada, mantendo origem/proveniência explícitas e as atividades conceituais como opção didática. Validar a trilha com iniciantes antes de afirmar eficácia pedagógica.
