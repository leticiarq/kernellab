import type { Catalog } from '../../domain/learning/types';
import metadata from './catalog.json' with { type: 'json' };
import lesson0 from './lessons/fundamentos-os.json' with { type: 'json' };
import lesson1 from './lessons/arquitetura-em-camadas.json' with { type: 'json' };
import lesson2 from './lessons/kernel-e-syscalls.json' with { type: 'json' };
import lesson3 from './lessons/boot-do-firmware-a-sessao.json' with { type: 'json' };
import lesson4 from './lessons/programas-e-processos.json' with { type: 'json' };
import lesson5 from './lessons/memoria-virtual.json' with { type: 'json' };
import lesson6 from './lessons/investigar-lentidao.json' with { type: 'json' };
import lesson7 from './lessons/escalonamento-de-cpu.json' with { type: 'json' };
const catalog = {
  ...metadata,
  lessons: [
    lesson0,
    lesson1,
    lesson2,
    lesson3,
    lesson4,
    lesson5,
    lesson6,
    lesson7,
  ],
} as Catalog;
export default catalog;
