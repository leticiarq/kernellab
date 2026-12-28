import { freeze } from '../types';
import type { Params, ScenarioId, NodeId, TraceStep, Trace } from './types';
export const scenarioIds: readonly ScenarioId[] = Object.freeze([
  'read',
  'launch',
  'process',
  'memory',
  'keyboard',
  'write',
  'local',
  'exit',
]);
export const scenarios = freeze({
  read: {
    label: 'Abrir e ler arquivo',
    goal: 'Prever onde a leitura para e quando o disco é necessário.',
    file: true,
    quantity: 'Bytes solicitados',
  },
  launch: {
    label: 'Iniciar programa',
    goal: 'Distinguir criar um processo de substituir sua imagem com exec.',
    file: true,
    quantity: null,
  },
  process: {
    label: 'Criar processo',
    goal: 'Entender a criação de um filho e a relação com o pai.',
    file: false,
    quantity: null,
  },
  memory: {
    label: 'Pedir memória',
    goal: 'Distinguir reserva de espaço virtual e uso de RAM física.',
    file: false,
    quantity: 'Memória solicitada (KiB)',
  },
  keyboard: {
    label: 'Entrada de teclado',
    goal: 'Relacionar um evento do dispositivo à leitura pela aplicação.',
    file: false,
    quantity: null,
  },
  write: {
    label: 'Escrever em arquivo',
    goal: 'Distinguir escrita aceita pelo kernel de dados duráveis no disco.',
    file: true,
    quantity: 'Bytes solicitados',
  },
  local: {
    label: 'Comunicação local conceitual',
    goal: 'Entender IPC por socket local sem tráfego físico de rede.',
    file: false,
    quantity: 'Bytes da mensagem',
  },
  exit: {
    label: 'Encerrar processo',
    goal: 'Relacionar término, liberação de recursos e coleta pelo pai.',
    file: false,
    quantity: null,
  },
});
export function buildTrace(scenario: ScenarioId, params: Params): Trace {
  const steps: TraceStep[] = [];
  const add = (
    id: string,
    title: string,
    active: NodeId[],
    cause: string,
    result?: 'success' | 'failure',
    outcome?: string,
  ) =>
    steps.push({
      id,
      title,
      active,
      cause,
      ...(result ? { result, outcome } : {}),
    });
  const fail = (
    id: string,
    title: string,
    active: NodeId[],
    cause: string,
    outcome: string,
  ) => add(id, title, active, cause, 'failure', outcome);
  const finish = () =>
    freeze({
      source: 'educational' as const,
      version: 1 as const,
      scenario,
      params: { ...params },
      steps,
    });
  const amount = params.amount;
  add(
    'request',
    'A aplicação expressa uma intenção',
    ['application', 'user'],
    `O programa solicita: ${scenarios[scenario].label.toLowerCase()}. O ambiente e os dados são fictícios.`,
  );
  add(
    'wrapper',
    'Código em user space prepara a operação',
    ['libraries', 'user'],
    scenario === 'memory'
      ? 'Uma alocação pode ser atendida pelo alocador sem syscall; este cenário escolhe um mapeamento novo via mmap.'
      : 'Uma biblioteca pode preparar argumentos; não há garantia de uma syscall para cada chamada de biblioteca.',
  );
  add(
    'enter',
    'Cruzar a interface de syscalls',
    ['syscalls', 'kernel', 'cpu'],
    scenario === 'keyboard'
      ? 'Uma leitura de terminal é preparada. Interrupções de teclado não são syscalls; o caminho do dispositivo será mostrado depois.'
      : 'A solicitação entra no kernel por uma interface controlada. A syscall é uma interface de entrada, não uma camada de software independente.',
  );
  if (scenarios[scenario].file) {
    if (params.condition === 'missing') {
      fail(
        'lookup',
        'Caminho não encontrado',
        ['files', 'kernel', 'syscalls'],
        'Com diretórios-pai acessíveis neste modelo, a resolução encontra um arquivo ausente. Sem O_CREAT, não há abertura.',
        'ENOENT previsto: a operação para na resolução do caminho.',
      );
      return finish();
    }
    add(
      'lookup',
      'Resolver o caminho',
      ['files', 'kernel'],
      'O VFS resolve um caminho fictício. Metadados são considerados em cache neste exemplo; nenhuma regra completa de filesystem é executada.',
    );
    if (params.condition === 'denied') {
      fail(
        'access',
        'Acesso negado',
        ['security', 'files', 'kernel', 'syscalls'],
        'O alvo existe, mas a política escolhida rejeita a abertura/execução antes de transferir dados.',
        'EACCES previsto: sem descritor utilizável, leitura, escrita ou exec não prosseguem.',
      );
      return finish();
    }
    add(
      'access',
      'Validar o acesso solicitado',
      ['security', 'files', 'kernel'],
      'O modelo permite a operação. Linux real combina credenciais, busca nos diretórios, permissões e políticas adicionais.',
    );
  }
  if (scenario === 'read') {
    add(
      'descriptor',
      'Abrir e obter um descritor',
      ['files', 'syscalls', 'application'],
      'A abertura retorna um identificador de arquivo aberto. Este cenário não simula uma tabela real de descritores.',
    );
    add(
      'read-enter',
      'Solicitar leitura do descritor',
      ['application', 'libraries', 'syscalls', 'files'],
      'Depois de open, read solicita até a quantidade configurada; são operações conceitualmente distintas.',
    );
    if (params.cache === 'warm')
      add(
        'cache',
        'Encontrar dados em cache',
        ['files', 'memory', 'ram'],
        'O cache de páginas já contém os dados. Não é preciso ler o disco para esta transferência.',
      );
    else {
      add(
        'cache',
        'Cache sem os dados solicitados',
        ['files', 'memory'],
        'O modelo escolheu um cache frio para os dados; isso leva a uma solicitação de I/O.',
      );
      add(
        'device',
        'Buscar os dados no dispositivo',
        ['io', 'drivers', 'disk', 'kernel'],
        'O subsistema de I/O e um driver interagem com o armazenamento. Latência, DMA e erros físicos foram omitidos.',
      );
    }
    add(
      'copy',
      'Disponibilizar os dados para user space',
      ['memory', 'ram', 'user'],
      'Os dados passam para o buffer da aplicação. O modelo assume arquivo fictício com 4096 bytes e leitura sem EOF ou retorno parcial.',
    );
    add(
      'return',
      'Retornar à aplicação',
      ['syscalls', 'application', 'user'],
      'A aplicação recebe o resultado e continua fora do modo kernel.',
      'success',
      `Resultado previsto: ${amount} bytes disponíveis no buffer do modelo.`,
    );
  } else if (scenario === 'launch') {
    add(
      'image',
      'Preparar a imagem executável',
      ['processes', 'memory', 'files'],
      'Este caminho escolhe execve em um processo já existente; exec não cria outro processo nem retorna ao código antigo em caso de sucesso.',
    );
    add(
      'mapping',
      'Preparar mapeamentos',
      ['memory', 'ram', 'cpu'],
      'Mapeamentos de código/dados são preparados; carregamento por demanda e bibliotecas dinâmicas são simplificados.',
    );
    add(
      'return',
      'Iniciar a nova imagem em user space',
      ['processes', 'application', 'user'],
      'O contexto passa ao novo programa. Um shell pode antes criar um filho, mas essa é outra operação.',
      'success',
      'Resultado previsto: imagem substituída no mesmo processo, sem retorno do exec bem-sucedido.',
    );
  } else if (scenario === 'process') {
    if (params.condition === 'denied') {
      fail(
        'allocate',
        'Não é possível criar o filho',
        ['processes', 'security', 'kernel'],
        'O limite de processos foi atingido no cenário escolhido.',
        'EAGAIN previsto: nenhum filho é criado.',
      );
      return finish();
    }
    add(
      'allocate',
      'Criar o contexto do filho',
      ['processes', 'memory', 'kernel'],
      'fork cria um filho. A separação do espaço de endereços pode usar copy-on-write; não implica copiar toda RAM imediatamente.',
    );
    add(
      'schedule',
      'Tornar pai e filho elegíveis para execução',
      ['processes', 'cpu'],
      'O escalonador decide a ordem; o desenho não prevê qual executa primeiro.',
    );
    add(
      'return',
      'Retornar nos dois contextos',
      ['application', 'user', 'processes'],
      'Pai recebe a identificação do filho, filho recebe zero; os números reais não são gerados aqui.',
      'success',
      'Resultado previsto: pai e filho podem continuar de forma independente.',
    );
  } else if (scenario === 'memory') {
    if (params.condition === 'denied') {
      fail(
        'reserve',
        'Reserva rejeitada',
        ['memory', 'kernel'],
        'A condição escolhida representa limite de espaço ou recursos para este mapeamento.',
        'ENOMEM previsto: a reserva não é concedida.',
      );
      return finish();
    }
    add(
      'reserve',
      'Reservar um intervalo virtual',
      ['memory', 'kernel'],
      `O caminho escolhido pede ${amount} KiB por mmap anônimo. Reserva virtual não equivale a RAM física já residente.`,
    );
    add(
      'map-return',
      'Retornar o endereço virtual',
      ['syscalls', 'application', 'user'],
      'mmap bem-sucedido retorna o endereço da região antes de o programa acessá-la. Não prova que todas as páginas estejam residentes.',
    );
    add(
      'touch',
      'Primeiro acesso à região',
      ['application', 'memory', 'ram', 'cpu'],
      'O cenário acrescenta um acesso à região para ilustrar uma falta de página e a obtenção de uma página física; zero page e overcommit foram omitidos.',
    );
    add(
      'return',
      'Usar a região mapeada',
      ['user', 'memory'],
      'A aplicação usa endereços virtuais, traduzidos com apoio do hardware.',
      'success',
      `Resultado previsto: intervalo de ${amount} KiB mapeado; não se afirma que todo ele esteja residente.`,
    );
  } else if (scenario === 'keyboard') {
    if (params.condition === 'denied') {
      fail(
        'access',
        'Entrada indisponível',
        ['security', 'io', 'kernel'],
        'O cenário supõe falha de acesso ao terminal na preparação, antes de receber um evento.',
        'EACCES conceitual: nenhum evento de teclado é entregue.',
      );
      return finish();
    }
    add(
      'wait',
      'Aguardar uma entrada',
      ['processes', 'io', 'kernel'],
      'A leitura pode bloquear. O kernel pode executar outro trabalho enquanto o processo espera.',
    );
    add(
      'device',
      'Receber o evento do dispositivo',
      ['drivers', 'io', 'cpu'],
      'Um driver trata um evento do teclado, por um caminho dependente do dispositivo. Não é uma chamada de syscall pelo teclado.',
    );
    add(
      'buffer',
      'Organizar a entrada',
      ['io', 'memory', 'ram'],
      'O subsistema de entrada/terminal pode agrupar eventos; modo canônico, composição e stack gráfica foram omitidos.',
    );
    add(
      'return',
      'Entregar a entrada à aplicação',
      ['processes', 'user', 'application'],
      'A leitura acorda e recebe dados.',
      'success',
      'Resultado previsto: entrada fictícia entregue, sem ler o teclado do hospedeiro.',
    );
  } else if (scenario === 'write') {
    add(
      'descriptor',
      'Usar descritor aberto para escrita',
      ['files', 'application'],
      'O cenário abre um arquivo existente sem O_CREAT e então solicita write.',
    );
    add(
      'cache',
      'Aceitar dados no cache',
      ['files', 'memory', 'ram', 'syscalls'],
      `O kernel aceita ${amount} bytes fictícios no modelo de escrita buffered. Dados sujos podem ser gravados mais tarde.`,
    );
    add(
      'return',
      'Informar escrita aceita',
      ['application', 'user'],
      'Sucesso de write não garante persistência após queda de energia. Retornos parciais e fsync não são modelados.',
      'success',
      `Resultado previsto: ${amount} bytes aceitos pelo modelo; durabilidade no disco não demonstrada.`,
    );
  } else if (scenario === 'local') {
    if (params.condition === 'denied') {
      fail(
        'access',
        'Comunicação rejeitada',
        ['network', 'security', 'kernel'],
        'A política escolhida impede acessar o endpoint local do cenário.',
        'Acesso negado previsto: mensagem não enviada.',
      );
      return finish();
    }
    add(
      'endpoint',
      'Selecionar um socket local',
      ['network', 'security', 'kernel'],
      'Escolhemos AF_UNIX para comunicação entre processos na mesma máquina. IPC também pode usar pipes ou memória compartilhada.',
    );
    add(
      'buffer',
      'Transferir por buffers do kernel',
      ['network', 'memory', 'ram'],
      `A mensagem fictícia de ${amount} bytes percorre buffers locais. Não precisa de placa de rede física ou Internet.`,
    );
    add(
      'return',
      'Disponibilizar a mensagem ao receptor',
      ['processes', 'application', 'user'],
      'O cenário pressupõe um receptor cooperativo; filas e sincronização foram simplificadas.',
      'success',
      'Resultado previsto: mensagem local disponível ao receptor conceitual.',
    );
  } else {
    add(
      'release',
      'Encerrar a execução e liberar recursos',
      ['processes', 'memory', 'files', 'kernel'],
      'O caminho _exit termina a execução e fecha descritores; o espaço de memória deixa de pertencer ao processo. Não há retorno à aplicação encerrada.',
    );
    add(
      'reap',
      'Disponibilizar o status ao pai',
      ['processes', 'kernel'],
      'Um registro de término pode permanecer até a coleta com wait. A coleta é uma etapa adicional pelo pai, não uma instrução do filho encerrado.',
    );
    add(
      'return',
      'Pai observa o término',
      ['application', 'user', 'processes'],
      'O desenho volta ao pai que coleta o status; não ao processo encerrado.',
      'success',
      'Resultado previsto: término observado pelo pai, sem executar código no processo encerrado.',
    );
  }
  return finish();
}
