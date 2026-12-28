# Estado do KernelLab

Atualização: 2026-12-28. Etapa: identidade visual, complemento da fundação (02-V). Branch: `feat/03-visual-identity`. Base: `2031ac4`. A etapa 03 de algoritmos permanece futura; esta entrega não a substitui.

## 1. Resumo da implementação

Interface aplicada ao manual KernelLab.png: superfície blush, texto ameixa, acentos rosé/sálvia, títulos serifados e código monoespaçado. Temas claro/escuro, lateral desktop, navegação móvel, breadcrumb e alternância persistente de tema. Início com aprender/explorar/experimentar e retomada apenas quando há sessão válida. Galeria real de componentes e padrões de aula, laboratório, Virtual Computer e investigação. Console fechado de ações do simulador e diagrama alimentados pelo mesmo motor existente.

## 2. Arquivos criados e modificados

Criados: `frontend/src/app/{tokens,base,layout,primitives,experiences}.css`; `components/{Icon,Terminal,ui}.tsx`; `features/{Home,ClockLesson,Gallery}.tsx`; `services/{theme,demoSessions}.ts`; `visualizations/SessionDiagram.tsx`; `frontend/e2e/identity.spec.ts`. Documentação em `docs/design/identity.md`, referência PNG original e screenshots selecionadas, mais ADR 0004.

Modificados: App.tsx, styles.css, Foundation.tsx, setup dos testes, E2E de fundação e configuração Playwright; README.md, ROADMAP.md, STATE.md e índice de ADRs. Nenhuma regra de domínio, contrato de exportação ou dependência foi alterada. O diff e os commits são a lista exata dos arquivos.

## 3. Decisões técnicas e referência

O arquivo solicitado `/home/leticia/Downloads/KernelLab.png` foi inspecionado antes de criar componentes. É um manual raster RGB de 1366 × 10388 px; não foi encontrado KernelLab.webp. Original copiado sem alteração para docs/design/reference. O manual explicita direção Camadas e núcleo, paleta e nomes Cormorant Garamond, DM Sans e JetBrains Mono.

Não existem arquivos isolados de logo/favicon ou fontes licenciadas. Foi solicitado o caminho de assets originais; até sua disponibilização usa-se wordmark textual temporário. Não se redesenhou o símbolo ou inventou favicon. Fontes usam stacks locais com fallback efetivo (Georgia, Arial e monospace) sem serviço externo. Valores da paleta foram transcritos visualmente; dimensões e tokens de UI são aproximações documentadas, não especificações oficiais da marca.

Tons funcionais foram escurecidos para contraste no tema claro. Os acentos suaves permanecem onde apropriado. Estado nunca depende só de cor: rótulos, texto e bordas indicam significado. CSS separado em tokens/base/layout/primitivos/experiências. Nenhuma nova biblioteca adicionada.

Componentes nativos incluem tabs com setas/Home/End, dialog com Escape e retorno de foco, tooltip dismissível, tabelas com scroll próprio e ícones lineares. Terminal somente help/status/tick/reset; não é shell. Não há reprodução automática ou timer novo. Sessões sobem à raiz App e preservam identidade ao navegar; nenhuma segunda lógica de negócio foi criada. Padrões da galeria são identificados como exemplos, sem simular implementação completa de módulos.

## 4. Testes executados e resultados

Inspeção inicial: árvore limpa, documentação e frontend da etapa 02 revisados; comentários/reviews do PR #3 consultados pelo GitHub CLI, listas vazias. Branch específica criada sem sobrescrever trabalho local.

- `npm run check` com Node 22: aprovado — ESLint, Prettier, typecheck da aplicação e domínio sem DOM, 13 testes Vitest/Testing Library e build estático Vite.
- `npm run test:e2e`: 12 testes aprovados em Chromium, Firefox e WebKit. Cobre navegação em subdiretório, 404, isolamento/reset, tema persistente, foco após trocar rota, diálogo e retorno ao acionador, tabs com teclado, terminal com tick real, hipótese editável e retomada de sessão salva.
- Axe: zero violações nas rotas cobertas dos dois temas e nos padrões de terminal/investigação. Contraste medido: texto ≥4,5:1 nos pares semânticos testados e foco ≥3:1; estado textual também verificado nas telas.
- Viewports 360/768/1440 CSS px sem overflow horizontal da página nas quatro telas cobertas. Tabelas e diagramas têm scroll local. Reduced motion testado.
- Screenshots reais Chromium em claro/escuro, desktop e mobile, inspecionadas e comparadas com o manual: editorial, superfícies suaves, acentos contidos e terminal ameixa. Capturas selecionadas estão em docs/design/screenshots.
- Durante a validação foram corrigidos contraste insuficiente de tons originais para texto pequeno, nomes duplicados de landmarks, tooltip oculto causando overflow e rolagem involuntária ao focar rotas. Testes repetidos após as correções.
- `git diff --check` e links Markdown locais verificados no encerramento; resultados constam na saída de validação da etapa.

Ambiente segue o da etapa 02: Node 22 em /tmp/kernellab-tools, browsers Playwright locais, bibliotecas transitivas do WebKit extraídas em /tmp e pré-carregadas, sem instalar pacotes no hospedeiro. Não há dependências novas ou downloads de fontes. O sandbox falha antes dos comandos; execução foi escalada com autorização. CI remota não executada nesta entrega; workflow existente roda os novos E2E na publicação.

## 5. Critérios de aceite

Atendidos localmente: referência consultada antes dos componentes; linguagem visual coerente entre shell, console, diagramas e padrões; tokens semânticos, escalas e temas; navegação real sem links internos quebrados; galeria e documentação de uso; controles reais; nomes/foco/teclado; persistência de tema; responsividade e screenshots inspecionadas. Motor e regressões preservados.

**Fidelidade final de marca pendente:** aplicar o símbolo principal e favicon oficiais exige assets isolados. O wordmark temporário cumpre o fallback solicitado, mas não equivale ao logo final. Fontes também permanecem em fallback. Não declarar aceite completo desses assets sem recebê-los.

## 6. Limitações e pendências

Solicitar logo/símbolo SVG ou PNG isolado com versões claras/escuras, favicon, paleta original confirmada e arquivos/licenças das fontes; confirmar se KernelLab.webp existe e é revisão diferente. Não foram implementados todos os algoritmos, terminal de sistema, incidentes ou progresso educacional. Retomada refere-se à sessão do relógio, não a uma trilha concluída. Investigação é padrão com dados reais da demonstração, sem avaliação de hipótese.

Não realizada auditoria integral WCAG, teste humano com leitor de tela ou deploy da hospedagem. Testes de contraste e axe não equivalem a certificação. Resize do console usa capacidade nativa do navegador no desktop. Sem push ou merge nesta etapa.

## 7. Riscos

Usar o raster como fonte exata poderia distorcer a marca; mitigado por pendência explícita e ausência de redesenho. Adicionar fontes/ícones externos sem licença introduziria dependências e risco de direitos; nenhum foi incorporado. Cores novas e mudanças de conteúdo podem reduzir contraste ou causar overflow: reutilizar tokens e a matriz de testes. Não tratar o console simulado como isolamento para código real.

## 8. Commits

Etapa organizada em dois commits locais: `feat: apply KernelLab visual identity and reusable interface patterns` e `docs: record brand reference tokens and visual validation`. Hashes no git log e relatório final. Sem trailers de coautoria, assinatura de assistente ou atribuição de aplicativo.

## 9. Próxima etapa recomendada

Incorporar e revisar os assets finais da marca quando fornecidos. Depois, executar a etapa 03 planejada de processos/FCFS/RR, utilizando estes componentes e versionando as mudanças necessárias no motor/replay. Não há PR ou publicação automática nesta entrega.
