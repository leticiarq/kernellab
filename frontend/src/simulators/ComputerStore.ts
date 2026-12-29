import {
  COMPUTER_IMPORT_BYTES,
  utf8Bytes,
  serializeComputer,
} from '../domain/processes/serialization';
import {
  initializeComputer,
  stepComputer,
  replayComputer,
} from '../domain/processes/computer';
import { fail, type Result } from '../domain/types';
import type {
  ComputerConfig,
  ComputerAction,
  ComputerState,
} from '../domain/processes/types';
export class ComputerStore {
  #state: ComputerState;
  #listeners = new Set<() => void>();
  constructor(config: ComputerConfig) {
    const result = initializeComputer(config);
    if (!result.ok) throw new Error(result.error.message);
    this.#state = result.value;
  }
  getSnapshot = () => this.#state;
  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };
  #commit(result: Result<ComputerState>) {
    if (result.ok) {
      this.#state = result.value;
      this.#listeners.forEach((listener) => listener());
    }
    return result;
  }
  dispatch = (action: ComputerAction) =>
    this.#commit(stepComputer(this.#state, action));
  reset = () => this.#commit(initializeComputer(this.#state.kernel.config));
  replay = (actions: readonly ComputerAction[]) =>
    this.#commit(replayComputer(this.#state.kernel.config, actions));
  export = () =>
    serializeComputer(this.#state.kernel.config, this.#state.journal);
  import = (text: string): Result<ComputerState> => {
    if (
      typeof text !== 'string' ||
      text.length > COMPUTER_IMPORT_BYTES ||
      utf8Bytes(text) > COMPUTER_IMPORT_BYTES
    )
      return fail('IMPORT_SIZE', 'JSON acima de 1 MiB.');
    let value;
    try {
      value = JSON.parse(text);
    } catch {
      return fail('IMPORT_JSON', 'JSON malformado.');
    }
    if (
      !value ||
      typeof value !== 'object' ||
      value.schema !== 'kernellab.computer'
    )
      return fail('IMPORT_SCHEMA', 'Schema de computador inválido.');
    if (value.version !== 2 && value.version !== 3)
      return fail('IMPORT_VERSION', 'Versão não suportada.');
    if (Object.keys(value).sort().join(',') !== 'actions,config,schema,version')
      return fail('IMPORT_FIELDS', 'Campos inválidos.');
    const configured =
      Array.isArray(value.actions) &&
      value.actions.some(
        (a: unknown) =>
          a !== null &&
          typeof a === 'object' &&
          'type' in a &&
          a.type === 'scheduler.configure',
      );
    if ((value.version === 3) !== configured)
      return fail(
        'IMPORT_VERSION',
        'Ações e versão do computador não correspondem.',
      );
    return this.#commit(replayComputer(value.config, value.actions));
  };
}
export class ComputerScope {
  #stores = new Map<string, ComputerStore>();
  integrated(config: ComputerConfig) {
    const existing = this.#stores.get(config.id);
    if (existing) {
      const old = existing.getSnapshot().kernel.config;
      if (
        old.maxTicks !== config.maxTicks ||
        old.eventLimit !== config.eventLimit
      )
        throw new Error('Configuração de sessão integrada divergente.');
      return existing;
    }
    const store = new ComputerStore(config);
    this.#stores.set(config.id, store);
    return store;
  }
  independent(config: ComputerConfig) {
    return new ComputerStore(config);
  }
}
