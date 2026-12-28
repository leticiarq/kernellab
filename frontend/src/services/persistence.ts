import type { SessionStore } from '../simulators/SessionStore';
import { fail, success, type Result } from '../domain/types';
export interface StoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export function persistence(storage: () => StoragePort, key: string) {
  const scoped = `kernellab.session.${key}`;
  return {
    save(store: SessionStore): Result<void> {
      try {
        storage().setItem(scoped, store.export());
        return success(undefined);
      } catch {
        return fail(
          'STORAGE_WRITE',
          'Não foi possível salvar: armazenamento indisponível ou sem espaço. A sessão continua em memória.',
        );
      }
    },
    load(store: SessionStore): Result<void> {
      try {
        const text = storage().getItem(scoped);
        if (text === null)
          return fail('STORAGE_EMPTY', 'Nenhuma sessão salva.');
        const result = store.import(text);
        return result.ok ? success(undefined) : result;
      } catch {
        return fail(
          'STORAGE_READ',
          'Não foi possível ler o armazenamento. A sessão atual foi preservada.',
        );
      }
    },
  };
}
