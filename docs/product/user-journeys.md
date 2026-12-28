# Personas, casos de uso e jornadas

Personas são hipóteses de planejamento, ainda não validadas por entrevistas.

| Persona | Necessidade e obstáculo | Jornada e evidência de aprendizagem |
| --- | --- | --- |
| Ana, iniciante | Entender processos sem familiaridade com Linux | Learning → OS Explorer → Playground; prevê fila FCFS, executa e explica tempo de espera |
| Bruno, intermediário | Relacionar permissões a administração | Learning → Laboratory → Challenge; corrige acesso excessivo e demonstra acesso permitido/negado |
| Carla, avançada | Investigar sem confundir hipótese com prova | Knowledge Base → logs sintéticos → Challenge; apresenta linha do tempo, limites e mitigação |
| Diego, docente | Repetir cenários em dispositivos diferentes | Compartilha cenário versionado do Playground; estudantes obtêm mesmo trace e justificam resultados |

## Casos de uso

| ID | Pré-condição / ação | Resultado e alternativa |
| --- | --- | --- |
| UC01 Aprender | Abrir trilha e unidade com pré-requisitos | Prever, experimentar, explicar; lacuna conceitual direciona para referência |
| UC02 Experimentar | Escolher modelo e entradas válidas | Trace e métricas recalculados; entrada inválida mantém estado válido e explica correção |
| UC03 Praticar | Abrir laboratório e executar ação permitida | Evidências observáveis e reset completo; comando fora do conjunto permitido explica o limite |
| UC04 Resolver | Submeter resposta e evidências | Rubrica dá feedback por objetivo; resposta insuficiente permite nova tentativa |
| UC05 Retomar | Ter progresso local compatível | Reabrir objetivo pendente; storage indisponível mantém sessão em memória |
| UC06 Importar | Escolher arquivo no dispositivo | Validar versão/tamanho/esquema, prévia e confirmação; arquivo inválido é rejeitado sem alterar dados anteriores |
| UC07 Explorar | Selecionar nó por mouse ou teclado | Explicação e relações iguais em gráfico e lista; retornar preserva contexto |

## Navegação proposta

Rotas são contratos de planejamento. Recursos só entram no menu quando operacionais; nenhuma opção futura deve parecer disponível.

```mermaid
flowchart TD
  Home[Início] --> Learning[/learning/]
  Home --> Explorer[/os-explorer/]
  Home --> Playground[/playground/]
  Home --> Labs[/laboratories/]
  Home --> Challenges[/challenges/]
  Home --> KB[/knowledge-base/]
  Home --> System[/explore-my-system/]
  Home --> Progress[/my-progress/]
  Learning --> Unit[Unidade por slug]
  Unit --> Explorer
  Unit --> Playground
  Unit --> Labs
  Labs --> Challenges
  Challenges --> Progress
  KB --> Unit
  Progress --> Unit
  System --> KB
```

Links contextuais levam o identificador da unidade/cenário, sem dados pessoais na URL. Rotas desconhecidas exibem recuperação; voltar não descarta silenciosamente uma experiência. A estratégia inicial de hash routes está descrita na arquitetura.

## Fluxo educacional

```mermaid
flowchart LR
  O[Objetivo e pré-requisitos] --> C[Conceito e analogia]
  C --> P[Prever resultado]
  P --> E[Experimentar e observar]
  E --> X[Explicar evidências]
  X --> D[Desafio aplicado]
  D --> R{Critérios atingidos?}
  R -->|Sim| G[Registrar progresso e sugerir próximo objetivo]
  R -->|Ainda não| F[Feedback e referência contextual]
  F --> E
```

Permitir exploração livre e repetição sem penalidade; conclusão exige evidências do objetivo, não apenas abrir a página. O progresso é auxílio pessoal editável e não certificação antifraude.
