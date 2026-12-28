import type { NodeId } from '../domain/architecture/types';
export interface ArchitectureNode {
  id: NodeId;
  label: string;
  what: string;
  responsibility: string;
  relations: readonly NodeId[];
  example: string;
  why: string;
  analogy: string;
  security: string;
  mistake: string;
  reference: string;
}
export const nodes: readonly ArchitectureNode[] = [
  {
    id: 'application',
    label: 'Aplicações',
    what: 'Programas que executam uma tarefa para o usuário.',
    responsibility: 'Expressar intenções, preparar dados e tratar resultados.',
    relations: ['libraries', 'user', 'syscalls'],
    example: 'Um editor pede a abertura de um documento.',
    why: 'Separar a finalidade do programa dos detalhes de dispositivos.',
    analogy:
      'Um visitante solicita um serviço; ele não administra todo o edifício.',
    security: 'Validar entradas e tratar erros evita decisões inseguras.',
    mistake:
      'Uma aplicação não acessa qualquer recurso físico diretamente no caminho comum protegido.',
    reference: 'https://man7.org/linux/man-pages/man2/intro.2.html',
  },
  {
    id: 'libraries',
    label: 'Shell e bibliotecas',
    what: 'O shell interpreta comandos; bibliotecas oferecem funções reutilizáveis. São coisas distintas agrupadas neste desenho.',
    responsibility: 'Preparar chamadas e coordenar trabalho em user space.',
    relations: ['application', 'user', 'syscalls'],
    example:
      'libc oferece wrappers; um shell pode criar um filho e iniciar outra imagem.',
    why: 'Evitar repetir convenções e código de uso comum.',
    analogy:
      'Um balcão ajuda a organizar o pedido, mas pode resolvê-lo sem chamar a administração.',
    security:
      'Argumentos e ambiente afetam o programa iniciado; não executar entrada não confiável como comando.',
    mistake:
      'Nem toda função de biblioteca chama o kernel; malloc pode usar memória já reservada.',
    reference: 'https://man7.org/linux/man-pages/man3/intro.3.html',
  },
  {
    id: 'user',
    label: 'User space',
    what: 'Domínio de execução normalmente menos privilegiado onde vivem aplicações e bibliotecas.',
    responsibility:
      'Executar programas com espaços de endereços e limites definidos pelo SO.',
    relations: ['application', 'libraries', 'syscalls', 'memory'],
    example: 'Uma função calcula a soma de um array sem syscall por soma.',
    why: 'Conter falhas e separar privilégios de aplicações e kernel.',
    analogy:
      'Salas de trabalho com portas controladas, não um programa intermediário.',
    security:
      'A fronteira restringe acesso a recursos; não elimina falhas no kernel ou permissões excessivas.',
    mistake:
      'User space não é uma biblioteca nem sinônimo de conta sem privilégios administrativos.',
    reference: 'https://man7.org/linux/man-pages/man2/syscalls.2.html',
  },
  {
    id: 'syscalls',
    label: 'Interface de syscalls',
    what: 'Contrato controlado de entrada em serviços do kernel.',
    responsibility:
      'Receber solicitações de user space e devolver resultados conforme uma ABI.',
    relations: ['user', 'kernel', 'cpu', 'security'],
    example:
      'open, read e write são famílias de operações expostas por interfaces de sistema.',
    why: 'Oferecer serviços privilegiados sem dar controle irrestrito à aplicação.',
    analogy:
      'Uma porta de serviço com regras de entrada, não mais um andar do edifício.',
    security:
      'Argumentos e credenciais precisam de validação; uma chamada pode falhar.',
    mistake:
      'Syscall é interface, não uma camada executável independente; wrappers e nomes variam por ABI.',
    reference: 'https://man7.org/linux/man-pages/man2/syscalls.2.html',
  },
  {
    id: 'kernel',
    label: 'Kernel',
    what: 'Parte privilegiada que coordena recursos e proteção.',
    responsibility:
      'Gerenciar e arbitrar acesso a CPU, memória, dispositivos e objetos do sistema.',
    relations: [
      'syscalls',
      'processes',
      'memory',
      'files',
      'security',
      'network',
      'io',
      'drivers',
    ],
    example: 'Atender uma leitura ou retomar uma tarefa pronta.',
    why: 'Compartilhar recursos físicos entre programas com regras comuns.',
    analogy:
      'A administração organiza serviços; o desenho não define sua implementação completa.',
    security:
      'Falhas privilegiadas têm impacto amplo, por isso menor privilégio e validação importam.',
    mistake:
      'O kernel não é todo o sistema operacional; serviços e ferramentas podem estar em user space.',
    reference: 'https://docs.kernel.org/',
  },
  {
    id: 'processes',
    label: 'Processos',
    what: 'Contextos de execução e recursos associados às tarefas.',
    responsibility: 'Criar, acompanhar, escalonar e finalizar execução.',
    relations: ['cpu', 'memory', 'files', 'security'],
    example: 'fork cria um filho; execve substitui a imagem em um processo.',
    why: 'Permitir múltiplos programas e ciclos de vida independentes.',
    analogy:
      'Fichas de trabalho compartilham uma equipe; não representam uma CPU dedicada por ficha.',
    security:
      'Credenciais, limites e isolamento de processos influenciam o alcance de cada programa.',
    mistake:
      'Criar processo e iniciar uma imagem não são a mesma operação; o modelo não implementa escalonamento.',
    reference: 'https://man7.org/linux/man-pages/man2/fork.2.html',
  },
  {
    id: 'memory',
    label: 'Memória',
    what: 'Gestão de endereços virtuais, mapeamentos e páginas.',
    responsibility:
      'Isolar espaços e relacionar endereços a armazenamento físico.',
    relations: ['ram', 'cpu', 'processes', 'files'],
    example:
      'mmap reserva um intervalo; um acesso pode disparar uma falta de página.',
    why: 'Oferecer endereços próprios a cada processo sem expor toda a RAM.',
    analogy: 'Um mapa de assentos não significa que todos já estejam ocupados.',
    security:
      'Permissões de leitura/escrita/execução e isolamento ajudam a limitar danos.',
    mistake:
      'Reservar memória virtual não significa que toda a RAM física correspondente já foi atribuída.',
    reference: 'https://man7.org/linux/man-pages/man2/mmap.2.html',
  },
  {
    id: 'files',
    label: 'Arquivos',
    what: 'Abstrações de nomes, descritores e objetos de armazenamento.',
    responsibility:
      'Resolver caminhos, abrir objetos e coordenar acesso aos dados.',
    relations: ['security', 'memory', 'io', 'drivers', 'disk'],
    example: 'open retorna um descritor; read usa esse descritor.',
    why: 'Separar nomes e operações dos detalhes do dispositivo.',
    analogy:
      'Um catálogo aponta para documentos; consultar o catálogo não exige buscar o papel toda vez.',
    security:
      'Permissões do alvo, diretórios e políticas adicionais controlam o acesso.',
    mistake:
      'Ler arquivo não implica acessar disco: os dados podem estar no cache de páginas.',
    reference: 'https://man7.org/linux/man-pages/man2/open.2.html',
  },
  {
    id: 'security',
    label: 'Segurança',
    what: 'Mecanismos que aplicam identidade, autorização e restrições.',
    responsibility:
      'Avaliar se uma operação pode prosseguir no contexto atual.',
    relations: ['syscalls', 'processes', 'files', 'memory', 'network'],
    example: 'Uma abertura pode resultar em EACCES.',
    why: 'Evitar que qualquer programa tenha acesso irrestrito a recursos.',
    analogy:
      'Uma política de entrada com diferentes verificações, não um único cadeado central.',
    security:
      'DAC, capabilities e políticas adicionais têm papéis diferentes; este trace não calcula essas políticas.',
    mistake:
      'No Linux, segurança é transversal, não um único módulo consultado só uma vez.',
    reference: 'https://docs.kernel.org/security/',
  },
  {
    id: 'network',
    label: 'Rede e IPC local',
    what: 'Serviços de comunicação, incluindo sockets de domínio local.',
    responsibility:
      'Encaminhar dados entre endpoints e aplicar regras de comunicação.',
    relations: ['processes', 'memory', 'security', 'io', 'drivers'],
    example: 'AF_UNIX conecta processos locais sem placa de rede física.',
    why: 'Compartilhar dados sem acoplar aplicações aos detalhes de transporte.',
    analogy:
      'Uma central encaminha mensagens; uma mensagem local não precisa sair do prédio.',
    security:
      'Acesso ao endpoint e validação do conteúdo importam também em comunicação local.',
    mistake:
      'Nem toda comunicação passa pela Internet ou por uma interface física de rede.',
    reference: 'https://man7.org/linux/man-pages/man7/unix.7.html',
  },
  {
    id: 'io',
    label: 'I/O',
    what: 'Coordenação de entrada e saída e suas filas/buffers.',
    responsibility:
      'Intermediar solicitações, espera e conclusão de operações.',
    relations: ['drivers', 'files', 'network', 'processes'],
    example: 'Uma leitura pode esperar uma entrada do terminal.',
    why: 'Lidar com ritmos distintos de CPU e dispositivos.',
    analogy:
      'Uma fila organiza entregas sem exigir que o solicitante trabalhe no depósito.',
    security: 'Limites e validação de I/O ajudam a preservar disponibilidade.',
    mistake:
      'Nem toda operação bloqueia e nem todo retorno de escrita garante persistência.',
    reference: 'https://man7.org/linux/man-pages/man2/read.2.html',
  },
  {
    id: 'drivers',
    label: 'Drivers',
    what: 'Código que conhece protocolos de dispositivos ou classes de dispositivos.',
    responsibility:
      'Traduzir operações em interações específicas com hardware.',
    relations: ['io', 'cpu', 'disk', 'kernel'],
    example: 'Um driver trata eventos de um teclado compatível.',
    why: 'Conter detalhes do hardware em implementações especializadas.',
    analogy: 'Um intérprete de protocolo; ele não é o dispositivo físico.',
    security:
      'Drivers privilegiados ampliam a superfície de confiança e precisam validar dados.',
    mistake:
      'Há variações de execução de drivers; a posição no desenho é simplificada para Linux monolítico modular.',
    reference: 'https://docs.kernel.org/driver-api/',
  },
  {
    id: 'cpu',
    label: 'CPU',
    what: 'Hardware que executa instruções e oferece mecanismos de privilégio.',
    responsibility:
      'Executar contextos e apoiar transições, interrupções e tradução de endereços.',
    relations: ['processes', 'memory', 'kernel', 'user'],
    example:
      'A mesma CPU executa código de aplicação e depois código do kernel.',
    why: 'Realizar computação física com suporte a proteção.',
    analogy:
      'A equipe executa diferentes tarefas, não uma máquina exclusiva para cada camada.',
    security: 'Os mecanismos de privilégio sustentam a fronteira user/kernel.',
    mistake:
      'CPU não fica inativa enquanto o programa executa em user space; o destaque mostra apenas o foco da etapa.',
    reference: 'https://docs.kernel.org/arch/',
  },
  {
    id: 'ram',
    label: 'RAM',
    what: 'Memória física volátil usada por código, dados e caches.',
    responsibility: 'Manter dados acessíveis ao processamento.',
    relations: ['memory', 'cpu', 'files'],
    example: 'O cache de páginas pode guardar bytes já lidos de um arquivo.',
    why: 'Dar acesso de baixa latência em relação ao armazenamento persistente.',
    analogy:
      'Uma mesa de trabalho temporária, sem promessa de conservar o conteúdo após desligar.',
    security:
      'Isolamento e limpeza apropriada de memória reduzem exposição entre contextos.',
    mistake:
      'RAM não é sinônimo do espaço de endereços virtual de um processo.',
    reference: 'https://docs.kernel.org/mm/',
  },
  {
    id: 'disk',
    label: 'Disco / armazenamento',
    what: 'Dispositivos de armazenamento persistente, como SSDs e discos.',
    responsibility:
      'Conservar e recuperar dados conforme operações do dispositivo.',
    relations: ['drivers', 'io', 'files', 'memory'],
    example: 'Uma leitura sem dados em cache pode chegar ao dispositivo.',
    why: 'Manter dados além do ciclo de execução e energia da RAM.',
    analogy:
      'Um arquivo de longo prazo; a mesa de trabalho pode ter uma cópia recente.',
    security:
      'Persistência exige controles próprios de acesso e proteção de dados.',
    mistake:
      'Sucesso de write não equivale automaticamente a dados duráveis neste dispositivo.',
    reference: 'https://man7.org/linux/man-pages/man2/write.2.html',
  },
];
export const getNode = (id: NodeId) => nodes.find((node) => node.id === id)!;
export const nodeGroups: readonly { label: string; ids: readonly NodeId[] }[] =
  [
    {
      label: 'User space — aplicações e apoio',
      ids: ['application', 'libraries', 'user'],
    },
    { label: 'Fronteira controlada', ids: ['syscalls'] },
    {
      label: 'Kernel — responsabilidades cooperantes',
      ids: [
        'kernel',
        'processes',
        'memory',
        'files',
        'security',
        'network',
        'io',
        'drivers',
      ],
    },
    { label: 'Hardware — recursos físicos', ids: ['cpu', 'ram', 'disk'] },
  ];
