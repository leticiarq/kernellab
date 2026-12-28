import type { Catalog } from '../domain/learning/types';
import {
  emptyProgress,
  emptyEntry,
  evidence,
  parseProgress,
  type Progress,
  type Entry,
} from '../domain/learning/progress';
import { freeze, fail, success, type Result } from '../domain/types';
import type { StoragePort } from './persistence';
const KEY = 'kernellab.learning-progress';
export class LearningStore {
  #snapshot: { readonly data: Progress; readonly notice: string };
  #listeners = new Set<() => void>();
  constructor(
    private catalog: Catalog,
    private storage?: () => StoragePort,
  ) {
    let data = emptyProgress(),
      notice = '';
    if (storage)
      try {
        const text = storage().getItem(KEY);
        if (text !== null) {
          const loaded = parseProgress(text, catalog);
          if (loaded) data = loaded;
          else
            notice =
              'Progresso salvo inválido ou incompatível. A aprendizagem continua nesta sessão.';
        }
      } catch {
        notice =
          'Armazenamento indisponível. O progresso fica apenas nesta sessão.';
      }
    this.#snapshot = freeze({ data, notice });
  }
  getSnapshot = () => this.#snapshot;
  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };
  #edit(id: string, change: (entry: Entry) => boolean): Result<void> {
    const lesson = this.catalog.lessons.find((l) => l.id === id);
    if (!lesson) return fail('LESSON', 'Aula desconhecida.');
    const data: Progress = JSON.parse(JSON.stringify(this.#snapshot.data));
    const entry = data.entries[id] ?? emptyEntry(lesson);
    if (!change(entry))
      return fail('PROGRESS', 'Dados ou evidências de prática insuficientes.');
    data.entries[id] = entry;
    data.lastLesson = id;
    if (JSON.stringify(data) === JSON.stringify(this.#snapshot.data))
      return success(undefined);
    let notice = this.#snapshot.notice;
    if (this.storage)
      try {
        this.storage().setItem(KEY, JSON.stringify(data));
        notice = '';
      } catch {
        notice =
          'Não foi possível salvar (acesso ou quota). O progresso continua em memória.';
      }
    this.#snapshot = freeze({ data, notice });
    this.#listeners.forEach((listener) => listener());
    return success(undefined);
  }
  visit = (id: string, section: string) =>
    this.#edit(id, (entry) => {
      const lesson = this.catalog.lessons.find((l) => l.id === id)!;
      if (!lesson.sections.some((s) => s.id === section)) return false;
      entry.section = section;
      return true;
    });
  answer = (id: string, exerciseId: string, answer: string) =>
    this.#edit(id, (entry) => {
      const ex = this.catalog.lessons
        .find((l) => l.id === id)!
        .assessments.find((ex) => ex.id === exerciseId);
      if (!ex?.options.some((o) => o.id === answer)) return false;
      entry.answers[exerciseId] = answer;
      entry.completed = false;
      return true;
    });
  compare = (id: string, experimentId: string, variant: string) =>
    this.#edit(id, (entry) => {
      const exp = this.catalog.lessons
        .find((l) => l.id === id)!
        .experiments.find((ex) => ex.id === experimentId);
      if (!exp?.variants.some((v) => v.id === variant)) return false;
      entry.variants[experimentId] = Array.from(
        new Set([...(entry.variants[experimentId] ?? []), variant]),
      );
      entry.completed = false;
      return true;
    });
  note = (id: string, experimentId: string, note: string) =>
    this.#edit(id, (entry) => {
      if (
        note.length > 2000 ||
        !this.catalog.lessons
          .find((l) => l.id === id)!
          .experiments.some((ex) => ex.id === experimentId)
      )
        return false;
      entry.notes[experimentId] = note;
      entry.completed = false;
      return true;
    });
  complete = (id: string) =>
    this.#edit(id, (entry) => {
      if (
        !evidence(
          this.catalog.lessons.find((l) => l.id === id)!,
          entry,
        )
      )
        return false;
      entry.completed = true;
      return true;
    });
  clear = () => {
    let notice = '';
    try {
      this.storage?.().setItem(KEY, JSON.stringify(emptyProgress()));
    } catch {
      notice =
        'Não foi possível apagar no armazenamento. Os dados foram limpos apenas desta sessão.';
    }
    this.#snapshot = freeze({ data: emptyProgress(), notice });
    this.#listeners.forEach((l) => l());
  };
}
