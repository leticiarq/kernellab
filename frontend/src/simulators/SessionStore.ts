import {
  initialize,
  step,
  replay,
  validateSnapshot,
  LIMITS,
} from '../domain/kernel';
import {
  type Config,
  type Action,
  type Snapshot,
  type Result,
  fail,
} from '../domain/types';
import type { StepExecution } from '../domain/subsystems';
export class SessionStore implements StepExecution<Snapshot> {
  #snapshot: Snapshot;
  #listeners = new Set<() => void>();
  constructor(config: Config) {
    const result = initialize(config);
    if (!result.ok) throw new Error(result.error.message);
    this.#snapshot = result.value;
  }
  getSnapshot = (): Snapshot => this.#snapshot;
  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };
  #commit(result: Result<Snapshot>): Result<Snapshot> {
    if (result.ok) {
      this.#snapshot = result.value;
      for (const listener of this.#listeners) listener();
    }
    return result;
  }
  dispatch = (action: Action) => this.#commit(step(this.#snapshot, action));
  reset = () => this.#commit(initialize(this.#snapshot.config));
  replay = (config: Config, actions: readonly Action[]) =>
    this.#commit(replay(config, actions));
  export = () =>
    JSON.stringify({
      schema: 'kernellab.session',
      version: 1,
      ...this.#snapshot,
    });
  import = (text: string): Result<Snapshot> => {
    if (typeof text !== 'string' || text.length > LIMITS.importBytes)
      return fail('IMPORT_SIZE', 'Importação acima de 1 MiB.');
    // Count UTF-8 bytes without browser/Node APIs.
    let bytes = 0;
    for (const char of text) {
      const cp = char.codePointAt(0)!;
      bytes += cp <= 127 ? 1 : cp <= 2047 ? 2 : cp <= 65535 ? 3 : 4;
    }
    if (bytes > LIMITS.importBytes)
      return fail('IMPORT_SIZE', 'Importação acima de 1 MiB.');
    let input: unknown;
    try {
      input = JSON.parse(text);
    } catch {
      return fail('IMPORT_JSON', 'JSON malformado.');
    }
    if (
      !input ||
      typeof input !== 'object' ||
      !('schema' in input) ||
      input.schema !== 'kernellab.session'
    )
      return fail('IMPORT_SCHEMA', 'Schema inválido.');
    if (!('version' in input) || input.version !== 1)
      return fail('IMPORT_VERSION', 'Versão não suportada.');
    if (
      Object.keys(input).sort().join(',') !==
      'clock,config,events,schema,version'
    )
      return fail('IMPORT_SCHEMA', 'Campos inesperados.');
    return this.#commit(validateSnapshot(input));
  };
}
/** Explicit scope registry: integrated views reuse the same store; independent calls never do. */
export class SessionScope {
  #integrated = new Map<string, SessionStore>();
  integrated(config: Config): SessionStore {
    let store = this.#integrated.get(config.id);
    if (!store) {
      store = new SessionStore(config);
      this.#integrated.set(config.id, store);
    } else if (
      store.getSnapshot().config.maxTicks !== config.maxTicks ||
      store.getSnapshot().config.eventLimit !== config.eventLimit
    )
      throw new Error('Configuração divergente para a sessão integrada.');
    return store;
  }
  independent(config: Config) {
    return new SessionStore(config);
  }
}
