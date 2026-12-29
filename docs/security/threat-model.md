# Modelo de ameaças inicial e limites de laboratório

Versão de planejamento: 2026-12-28. Reavaliar antes de cada nova capacidade e release. Nenhum controle descrito aqui deve ser tratado como já implementado.

## Ativos, agentes e fronteiras

Proteger integridade do material, correção dos simuladores, disponibilidade da interface, progresso local, privacidade de arquivos escolhidos e cadeia de publicação. Considerar estudante com entrada acidentalmente inválida, arquivo malicioso, dependência comprometida e colaborador/conta de publicação comprometida. O estudante controla seu navegador e pode editar seu progresso; isso não é fronteira antifraude.

Fronteiras: origem estática → navegador; dados não confiáveis → validador → domínio; armazenamento → parser; contribuição/dependência → CI → artefato publicado. Arquivos locais só entram por seleção explícita. Não há ponte entre simulação e shell/hardware real.

| Ameaça | Impacto | Controle planejado / verificação | Risco residual |
| --- | --- | --- | --- |
| Conteúdo/importação injeta script | Vazamento e alteração de interface | Renderizar texto/dados tipados sem HTML arbitrário; validar schema, URLs e protocolos; teste com payload inerte | Dependência ou origem comprometida ainda pode executar JS |
| Cenário excessivo ou loop | Interface indisponível | Limites de entrada/passos, execução fatiada e cancelamento; testar limites e recuperação | Dispositivo lento pode exceder meta |
| Progresso adulterado/corrompido | Conclusão falsa ou perda local | Esquema versionado, validação, migração, exportação e fallback; testes de dados inválidos | Não serve como certificação |
| Relatório com dados pessoais | Exposição de host/usuário | Importação local com prévia e minimização; nenhum upload/telemetria padrão | Exportação pelo próprio usuário pode conter dados sensíveis |
| Dependência/CI comprometida | Publicação maliciosa | Lockfile, revisão de licença/origem, permissões mínimas, sem segredos em PRs não confiáveis e Actions fixadas por revisão imutável | Comprometimento da conta mantenedora |
| Comando simulado escapa ao host | Dano ao sistema ou terceiros | Interpretador fechado sem eval, shell, subprocesso ou rede; testes rejeitam ações desconhecidas | Ampliação futura exige novo modelo |
| Material tecnicamente incorreto | Aprendizagem perigosa | Revisão técnica, fontes e versão, rótulos de simplificação; fixture independente do motor | Revisão humana falível |
| Link externo malicioso | Navegação insegura | Protocolos permitidos, origem visível, revisão periódica e proteção em nova aba | Destino pode mudar após revisão |

Prioridades antes da publicação: impedir execução real e injeção, limitar recursos, revisar cadeia de publicação e verificar privacidade. Política CSP da hospedagem deve restringir scripts à própria origem e bloquear objetos/embeds; ajustar somente por necessidade testada. Não anunciar proteção por cabeçalho que o host ainda não oferece.

## Limites dos ambientes

### Aplicação estática

Laboratórios operam sobre estado virtual em memória e dados sintéticos identificados. Reset elimina alterações daquele cenário. Comandos são ações de um conjunto permitido e não são encaminhados ao sistema operacional. xterm.js é apresentação. Sem leitura de `/proc`, arquivos arbitrários, processos reais ou privilégios administrativos. Explore My System mostra somente dados realmente expostos pelo navegador, com limitações; dados de relatório precisam de importação voluntária.

Importações futuras: JSON UTF-8 até 1 MiB, esquema/versão explícitos, limites por coleção, validação antes de uso, sem descompactação, código, HTML executável, URLs buscadas automaticamente ou merge irrestrito de objetos. Mostrar prévia e pedir confirmação antes de substituir progresso; rejeição preserva estado anterior. Limites por tipo serão refinados e testados antes de habilitar a importação.

### Laboratórios C e execução real futura

Nesta fase apenas planejar exemplos C originais; não compilar/executar no navegador ou host. Execução real requer etapa específica, ambiente descartável isolado, usuário sem privilégios, sem mounts do host/segredos, sem rede por padrão, limites de CPU/memória/processos/tempo e destruição/recriação do ambiente. Containers por si só não provam isolamento suficiente. Não haverá endpoints públicos de comandos arbitrários. Sem isolamento validado, manter a experiência simulada.

## Investigação e defesa

Usar logs sintéticos e cenários de auditoria de permissões, correlação de eventos e mitigação. ATT&CK contextualiza técnicas em termos defensivos, sem fornecer exploração de terceiros. NIST orienta ciclo de prevenção, detecção e resposta; selecionar publicação/seção específica ao criar unidade. Não incluir credenciais ou incidentes reais identificáveis.

Pendências: verificar canal privado de relatos, escolher hospedagem e validar cabeçalhos, revisar importação antes de RF07, reavaliar toda execução real. Referências de apoio: [NIST CSF](https://www.nist.gov/cyberframework), [MITRE ATT&CK](https://attack.mitre.org/) e [SECURITY.md](../../SECURITY.md).

## Superfície da etapa 06 — processos virtuais

Process Manager e computador integrado não importam APIs do host, não executam programas e não observam `/proc`. Proprietário e demanda de memória são metadados; não representam autenticação, autorização ou isolamento de execução. Filtro é visibilidade, sem alterar consumo/estado do motor. Threads compartilham o mesmo registro de recursos, sem alocação física.

JSON `kernellab.computer` v2 contém configuração + journal de ações conhecidas, nunca código, políticas executáveis ou snapshots confiados. Validam-se campos, tipos, versão e limites antes do commit. Replay começa do init e falha atomicamente; não aceita pai inválido, árvore cíclica, ação desconhecida nem retorno de processo terminado. Exports e imports têm orçamento de 1 MiB UTF-8, 20.000 ações, 100 registros/1000 nascimentos e 8 threads/processo. Eventos recentes são limitados a 1000 (UI: 200). Estes limites reduzem trabalho e retenção no navegador; não são quotas do SO.

Snapshots são profundamente congelados e sessões independentes não compartilham estado; isso evita alterações acidentais entre exercícios, sem alegar uma barreira contra a própria pessoa que controla seu navegador. Replay é síncrono e limitado; medir duração antes de ampliar limites e considerar fatiamento/worker para cenários maiores. Sem autosave/upload ou novos endpoints. Ao adicionar Memory Manager, falhas de alocação/liberação precisam participar da mesma transação de criação/término. Ver [contrato e limitações](../architecture/process-manager.md).

## Superfície da etapa 07 — scheduling

Workloads são dados limitados (100 tarefas/10.000 ticks), nunca código ou política executável. Validação recusa entradas vazias, IDs duplicados, parâmetros extras e números inválidos antes de construir trace. Resultados/carga são congelados; comparação aceita só política/quantum e não pode trocar a carga por parâmetros extras. DOM de resultados usa janela de 200 fatias/100 ticks, com métricas do prefixo completo; tamanhos não são fornecidos pelo usuário como HTML ou SVG arbitrários.

A configuração integrada valida PID vivo, orçamento e política, preserva bloqueio/suspensão e compõe CPU, término, espera/coleta e relógio atomicamente. Filtrar ou mudar política não autoriza nem desbloqueia processos. Budget é trabalho finito didático, não quota ou isolamento de segurança do Linux. Replay v3 é explícito; v2 não aceita ação nova para evitar reinterpretar histórico legado. Journal/import continuam limitados a 1 MiB UTF-8. Execução síncrona limitada pode custar mais em aparelhos modestos; medir antes de ampliar limites. Não há APIs, execução de comandos ou acesso a processos do hospedeiro. [Contrato](../architecture/cpu-scheduling.md).
