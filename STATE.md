# Estado do KernelLab

Atualização: 2026-12-28. Etapa: 04-E — OS Architecture Explorer. Branch: `feat/04-os-architecture-explorer`. Base local: `eb90891` (fundação e identidade já presentes). A numeração desta solicitação não implementa automaticamente as antigas etapas de algoritmos/progresso do roadmap.

## 1. Resumo

Explorador em `/#/explorer` ensina operações entre aplicação e hardware com oito traces educacionais declarativos. Diagrama em camadas selecionável, detalhes, aulas associadas, parâmetros, descrição causal sincronizada, timeline, comparação monolítico/microkernel/híbrido e boot com variações. Reproduzir/pausar, passo, histórico para voltar, reset e velocidade funcionam sobre um único estado determinístico. Não executa syscalls, acessa arquivos do host ou alega captura Linux real.

## 2. Arquivos criados e modificados

Criados: `frontend/src/domain/architecture/{types,scenarios,player}.ts`; `content/architectureNodes.ts`; `visualizations/ArchitectureDiagram.tsx`; `features/explorer/{OSExplorer,NodeDetails,ArchitectureLesson,ArchitectureComparisons}.tsx`; `app/explorer.css`; `tests/{explorer.test.ts,OSExplorer.test.tsx}` e `e2e/explorer.spec.ts`.

Modificados: App.tsx (rotas/aulas/contexto), Home.tsx (entrada real do Explorer), styles.css (import), ui.tsx (label opcional de Tabs); README.md, ROADMAP.md, STATE.md e índice de ADRs. Criados docs/architecture/os-explorer.md, ADR 0005 e duas screenshots selecionadas com índice atualizado. A lista exata consta no diff/commits.

## 3. Decisões técnicas

Cenários: abrir/ler arquivo, iniciar imagem em processo existente, criar processo, mapear memória, entrada de teclado, escrita, IPC local e término. Parâmetros incluem condição, cache dos dados da leitura e quantidade (1–4096 bytes/KiB conforme cenário). Alteração explícita reinicia o trace; rascunho da quantidade só entra ao aplicar. Falhas interrompem no estágio causal (ENOENT na resolução, EACCES na autorização, exemplos de limites/recursos nos demais). _exit não recebe uma falha normal inventada.

15 nós com responsabilidade, relações, exemplo, analogia, motivação, erro comum, segurança e referências. Shell e bibliotecas são diferentes e agrupados explicitamente. Syscall é interface, não um processo intermediário. Cache pode evitar disco; escrita aceita não garante durabilidade; reserva virtual não implica RAM toda residente; retorno de mmap precede o primeiro acesso.

Player puro em TypeScript, sem React/DOM/APIs/tempo físico/aleatoriedade. `createExplorer` retorna Result; estado e trace congelados; limite de 32 passos/frames. Histórico de cursores restaura a projeção do trace imutável e pausa. UI despacha avance lógico a partir de timer opcional de 500/1000/2000 ms; pause/reconfigure/unmount limpam timer e avanço tardio em estado pausado é ignorado. Seleção visual independe de reprodução. Sem animação de movimento; modo manual sempre disponível.

Origem `educational`, versão 1. Não se alteraram kernel/SessionStore, schema de exportação ou deps. Uma projeção de eventos reais exige outro contrato/proveniência versionados; não converter clock.advanced em syscall fictícia. Documentado na ADR 0005 e no guia do Explorer. Sem biblioteca de grafos ou infraestrutura nova.

## 4. Inspeção e testes executados

Instruções, README, ROADMAP, STATE, arquitetura/ADRs, identidade, código e testes revisados; árvore inicial limpa. Comentários/reviews do PR #4 consultados via GitHub CLI: listas vazias. Branch própria criada; nenhum trabalho local sobrescrito.

- TDD: sete testes do player escritos primeiro; primeira execução falhou por módulo inexistente, depois passou com implementação.
- `npm run check`: **aprovado**, incluindo ESLint, Prettier, typecheck da aplicação e domínio sem DOM, **23 testes em 5 arquivos** e build Vite estático.
- Testes de lógica: oito cenários determinísticos/bounded, sequência de leitura, cache com/sem disco, sucesso/ausente/negado, interrupção antes de etapas posteriores, reset, limite, pausa, retrocesso, imutabilidade e configuração inválida preservando estado. Timer falso testa cadência, pausa e histórico. Integração verifica seleção sem execução, aula e reinício ao trocar cenário/parâmetros.
- `npm run test:e2e`: **18 aprovados**, Chromium/Firefox/WebKit. Inclui regressões anteriores e fluxos do Explorer: negação/ausência no estágio certo, retrocesso, reset, parâmetros novos sem resíduos, reprodução/pausa, seleção por teclado e links de aula dos 15 nós, retorno contextual, 404, comparações e boot.
- Axe: sem violações nas telas cobertas dos dois temas, boot e retorno contextual. Na implementação foi corrigido scroll herdado da lista de boot e a timeline rolável ganhou foco/nome acessível. O seletor de operação recebeu nome exato para evitar ambiguidade com a região de parâmetros.
- Responsividade: 360/768/1440 CSS px, sem overflow horizontal da página; reduced motion testado. Capturas reais Chromium em claro/escuro inspecionadas, incluindo desktop/tablet/mobile. Duas evidências selecionadas estão em docs/design/screenshots; capturas completas de teste ficam em frontend/test-results ignorado pelo Git.
- Referências primárias consultadas na web: man-pages syscalls/open/read/fork/execve/mmap/write/unix/_exit e documentação do kernel sobre input/EFI stub/init. Textos próprios, sem reprodução extensiva; fontes específicas no conteúdo e guia.
- `git diff --check` e links locais da documentação: verificados no encerramento e registrados na saída da etapa.

Ferramentas locais: Node 22 em /tmp/kernellab-tools; bibliotecas temporárias do WebKit pré-carregadas conforme etapa anterior, sem alteração de pacotes do hospedeiro. Sandbox falha antes de executar comandos; execuções escaladas com autorização. CI está configurada para os comandos acima, mas execução remota não foi observada nesta etapa. Nenhum push, merge ou deploy.

## 5. Critérios atendidos

Layout com operação/diagrama/detalhes/timeline; componentes solicitados selecionáveis sem animação; conteúdo e aula por nó; limites de bibliotecas/syscalls/cache explícitos; comparações e boot não universais; oito cenários com parâmetros, etapas, causalidade, resultados e falhas pertinentes; controles reais e texto sincronizado; reinício explícito de parâmetros; testes solicitados e regressões aprovados localmente. Identidade e modo estático preservados.

O usuário pode prever a condição, conferir onde o modelo para, explicar a fronteira user/kernel e abrir o conceito associado. Não há alegação de execução fiel de uma distribuição/versão do Linux.

## 6. Limitações e pendências

Modelo introdutório, sem implementar subsistemas reais, latência, escalonamento, ABI, concorrência, DMA, retornos parciais/EOF, filesystem ou políticas completas de segurança. Arquivo fictício de 4096 bytes e metadados em cache; diretórios-pai acessíveis. Comunicação AF_UNIX conceitual, não rede real. Boot e categorias de kernel variam; não há trace de boot de um host.

Player não persiste nem importa traces externos; navegar para fora inicia outro player ao retornar. Histórico só volta a projeção local. Aprendizado não registra conclusão nem certifica resposta. Assets/fontes oficiais e licença continuam pendentes; não foram reabertos nesta etapa. Auditoria manual completa com leitor de tela e validação pedagógica com estudantes não realizadas. Axe não é certificação WCAG.

## 7. Riscos

Confundir trace educacional com mecanismo implementado: mitigado por origem tipada, rótulos e documentação. Vincular eventos reais sem contrato produziria causalidade falsa: nova ADR/projetor exigidos. Estado de foco versus componente ativo pode ser confundido: texto diferencia ambos, seleção não executa. Novos cenários precisam de oráculos, limites e revisão das fontes para evitar ensinar uma simplificação como Linux real.

## 8. Commits

Dois commits locais da etapa: `feat: add declarative OS architecture explorer and playback` e `docs: document explorer model limits validation and evidence`. Hashes disponíveis em git log e relatório final. Autoria da mantenedora, sem assinatura de assistente, trailer de coautoria ou conector.

## 9. Próxima etapa recomendada

Implementar o primeiro subsistema funcional de processos/escalonamento com TDD e schema/replay próprios revisados. Só então projetar eventos reais no Explorer com proveniência explícita, mantendo os cenários educacionais identificados. Incorporar assets de marca quando fornecidos, sem bloquear a fundação existente.
