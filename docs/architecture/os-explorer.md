# OS Architecture Explorer

## Escopo implementado

Rota `/#/explorer`. É um player determinístico de **traces educacionais declarativos**, sem syscall real, leitura de host ou algoritmo de filesystem/processos. A antiga demonstração de sessões continua em `/#/foundation`. A fonte do trace é sempre `educational`, versão 1; a interface repete esse limite no início, nos detalhes e nas aulas.

O diagrama selecionável apresenta 15 nós: aplicações; shell/bibliotecas (explicitamente diferentes, agrupados); user space; interface de syscalls; kernel; processos; memória; arquivos; segurança; rede/IPC; I/O; drivers; CPU; RAM; disco. Botões nativos funcionam por Tab/Enter/Espaço, mesmo antes de executar o cenário. Seleção não avança o player. Texto “Selecionado” e “Em foco nesta etapa” distingue estados sem depender da cor.

Cada nó tem conceito, responsabilidade, relações navegáveis, exemplo e aula em `/#/learning/architecture/<id>`. Aulas incluem motivação, analogia/limites, funcionamento, visual textual das relações, experimento, segurança, erro comum e referência específica. Links contextuais voltam ao explorador com `?node=<id>`; IDs desconhecidos de aula retornam 404.

## Cenários e parâmetros

| Operação | Caminho escolhido | Falha oferecida / limite |
| --- | --- | --- |
| Abrir e ler arquivo | open, descritor, read, cache, buffer e resultado | Ausente para na resolução (ENOENT); negado para na validação (EACCES), sem read/disco |
| Iniciar programa | exec em processo já existente, validação e nova imagem | Ausente ou negado interrompe antes da imagem; exec não cria outro processo nem retorna ao código antigo no sucesso |
| Criar processo | fork conceitual, contexto do filho, elegibilidade e retorno nos dois contextos | Limite de processos gera EAGAIN previsto; ordem de execução não é calculada |
| Pedir memória | mmap anônimo, retorno do endereço, primeiro acesso e possível página física | ENOMEM previsto na reserva; não afirma residência de toda região ou implementa alocador |
| Entrada de teclado | Preparação de leitura de terminal, espera, evento de driver e entrega | Falha de acesso na preparação; eventos são fictícios e não capturam teclado real |
| Escrita | Abrir existente sem O_CREAT, aceitar dados em cache e informar resultado | Ausente/negado interrompe antes da escrita; sucesso não comprova durabilidade |
| Comunicação local | Endpoint AF_UNIX, buffers locais e receptor conceitual | Acesso ao endpoint negado interrompe; não envia rede ou mensagem real |
| Encerramento | _exit, liberação, status e coleta pelo pai | Sem negação normal inventada de _exit; configuração inválida é rejeitada antes do trace |

Condição normal, arquivo ausente (somente cenários de arquivo) e falha de acesso/recursos são escolhas explícitas. O desenho assume diretórios-pai acessíveis e metadados de caminho em cache para separar didaticamente ENOENT/EACCES; no Linux real outras verificações podem preceder o alvo. O cache de dados afeta apenas a leitura: aquecido evita disco, frio acrescenta I/O/driver/dispositivo. Quantidade inteira de 1 a 4096 bytes, ou KiB no cenário de memória. Leituras assumem arquivo fictício de 4096 bytes, sem EOF/retorno parcial. Não apresentar isso como execução de read.

Trocar operação volta aos parâmetros padrão e reinicia o player; trocar condição/cache reinicia com o restante dos parâmetros atuais. Quantidade é rascunho até “Aplicar quantidade e reiniciar”; a UI informa o valor atualmente aplicado. Configuração inválida não substitui o trace válido. Seleção do nó e velocidade são preferências de apresentação independentes.

## Estado e playback

`domain/architecture/{types,scenarios,player}.ts` não importa React, DOM, rede ou storage. `createExplorer` valida operação/condição/cache/quantidade e retorna Result. Declarações são compiladas em passos com IDs locais estáveis, componentes ativos, causa e resultado terminal. Snapshots e arrays são congelados; nenhuma fonte de relógio físico ou aleatoriedade é usada.

O player contém trace, cursor (-1 antes da primeira etapa), status, velocidade e histórico de frames anteriores. Cada passo guarda o cursor anterior, suficiente para restaurar a projeção imutável completa do trace educacional. Voltar remove o último frame e pausa; não desfaz operações reais ou efeitos do kernel. Passo manual pausa. Reset limpa cursor/histórico/resultado e preserva velocidade. Avanço no fim é inerte e os controles correspondentes ficam desabilitados. Máximo: 32 passos/frames; os cenários atuais têm menos que esse limite. Não há crescimento ilimitado de log.

UI usa um único reducer com a transição do domínio. Timer opcional despacha apenas `advance`; a regra só avança quando status é playing. O intervalo é de 500/1000/2000 ms conforme velocidade. Pausa, troca de configuração e desmontagem cancelam o timer; um advance tardio em paused não muda o estado. O intervalo é cadência de apresentação, não duração de syscall ou tempo de CPU. Sem animação de movimento; preferência reduced motion e modo manual preservam toda a seleção/explicação.

Descrição causal e componentes em foco são derivados do passo atual e anunciados por uma região de status. Timeline mostra apenas etapas já percorridas; falhas terminam no próprio estágio e não geram passos fictícios posteriores. Região rolável da timeline tem nome e foco por teclado.

## Comparações e boot

Diagramas comparativos mostram monolítico modular, microkernel e híbrido como distribuições conceituais de responsabilidades, sem ranking de segurança/desempenho. A divisão de servidores/drivers varia; Linux modular não vira microkernel por suportar módulos.

Fluxo de boot: firmware → bootloader → kernel → init/serviços → sessão. O texto ressalta EFI stub, initramfs, init systems diferentes, inicialização paralela e sistemas sem login interativo. São referências conceituais, não um boot trace de distribuição ou arquitetura específica.

## Ligação futura com o motor

O kernel mínimo implementa apenas clock. **Não mapear eventos clock.advanced para open/fork/mmap**: isso criaria funcionalidade falsa. Hoje não se alteram SessionStore, exportação v1 ou contratos do kernel.

Quando um subsistema existir: especificar um projetor de eventos tipados e validados para estados visuais, com referências à sessão/evento/modelo e versão. Introduzir uma origem distinta de `educational` em contrato/ADR versionado; não misturar uma captura parcial e passos inventados sem indicar a proveniência de cada parte. Testar causalidade, falhas, isolamento e replay do subsistema antes de habilitar a origem na UI. Controles retrocedem um replay determinístico, nunca efeitos no host.

## Testes e revisão

TDD no player: testes escritos antes, primeira execução falhou pela ausência de implementação. Testes de oráculo cobrem sequência read, cache, ausente/negado, oito caminhos, limites, reset, histórico, imutabilidade e parâmetros inválidos. Integração usa timer falso para pausar e medir cadência sem esperar relógio real. E2E cobre teclado, resultado/retrocesso, troca de operação, comparações, aulas de todos os nós, 404, axe, reduced motion, 360/768/1440 e dois temas. Screenshots reais ficam em frontend/test-results; evidências selecionadas são versionadas em docs/design/screenshots.

## Referências técnicas consultadas

Textos originais e resumidos; man-pages/documentação são apoio conceitual, não fonte de um trace medido. Consulta em 2026-12-28:

- [syscalls(2)](https://man7.org/linux/man-pages/man2/syscalls.2.html): interface e wrappers.
- [open(2)](https://man7.org/linux/man-pages/man2/open.2.html) e [read(2)](https://man7.org/linux/man-pages/man2/read.2.html): abertura, erros e leitura.
- [execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html) e [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html): imagem versus filho.
- [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html): mapeamentos.
- [write(2)](https://man7.org/linux/man-pages/man2/write.2.html): retornos e durabilidade.
- [unix(7)](https://man7.org/linux/man-pages/man7/unix.7.html) e [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html): comunicação local e término.
- [Input subsystem](https://docs.kernel.org/input/input.html), [EFI stub](https://docs.kernel.org/admin-guide/efi-stub.html) e [init](https://docs.kernel.org/admin-guide/init.html): exemplos de variações de entrada/inicialização.

Edições, ABIs, versões e dispositivos podem alterar detalhes. Não se pretende uma implementação fiel de uma versão específica do Linux. Assets/fontes oficiais e a licença do projeto continuam pendentes conforme ADRs anteriores.
