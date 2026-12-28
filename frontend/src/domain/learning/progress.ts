import type { Catalog, Lesson } from './types';
export interface Entry {
  section: string;
  answers: Record<string, string>;
  variants: Record<string, string[]>;
  notes: Record<string, string>;
  completed: boolean;
}
export interface Progress {
  schema: 'kernellab.learning-progress';
  version: 1;
  lastLesson: string | null;
  entries: Record<string, Entry>;
}
export const emptyProgress = (): Progress => ({
  schema: 'kernellab.learning-progress',
  version: 1,
  lastLesson: null,
  entries: {},
});
export const emptyEntry = (lesson: Lesson): Entry => ({
  section: lesson.sections[0].id,
  answers: {},
  variants: {},
  notes: {},
  completed: false,
});
export function evidence(lesson: Lesson, entry: Entry) {
  return (
    lesson.assessments.every((ex) => entry.answers[ex.id] === ex.correct) &&
    lesson.experiments.every(
      (ex) =>
        (entry.variants[ex.id]?.length ?? 0) >= 2 &&
        (entry.notes[ex.id]?.trim().length ?? 0) >= 20,
    )
  );
}
const record = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
export function parseProgress(text: string, catalog: Catalog): Progress | null {
  if (text.length > 1048576) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (
    !record(raw) ||
    raw.schema !== 'kernellab.learning-progress' ||
    raw.version !== 1 ||
    !record(raw.entries) ||
    (raw.lastLesson !== null &&
      !catalog.lessons.some((l) => l.id === raw.lastLesson))
  )
    return null;
  const data = emptyProgress();
  data.lastLesson = raw.lastLesson as string | null;
  for (const [id, value] of Object.entries(raw.entries)) {
    const lesson = catalog.lessons.find((l) => l.id === id);
    if (
      !lesson ||
      !record(value) ||
      !lesson.sections.some((s) => s.id === value.section) ||
      !record(value.answers) ||
      !record(value.variants) ||
      !record(value.notes) ||
      typeof value.completed !== 'boolean'
    )
      return null;
    const entry = emptyEntry(lesson);
    entry.section = value.section as string;
    for (const [key, answer] of Object.entries(value.answers)) {
      const exercise = lesson.assessments.find((ex) => ex.id === key);
      if (!exercise || !exercise.options.some((o) => o.id === answer))
        return null;
      entry.answers[key] = answer as string;
    }
    for (const [key, variants] of Object.entries(value.variants)) {
      const exp = lesson.experiments.find((ex) => ex.id === key);
      if (
        !exp ||
        !Array.isArray(variants) ||
        new Set(variants).size !== variants.length ||
        !variants.every((v) => exp.variants.some((x) => x.id === v))
      )
        return null;
      entry.variants[key] = [...variants];
    }
    for (const [key, note] of Object.entries(value.notes)) {
      if (
        !lesson.experiments.some((ex) => ex.id === key) ||
        typeof note !== 'string' ||
        note.length > 2000
      )
        return null;
      entry.notes[key] = note;
    }
    entry.completed = value.completed && evidence(lesson, entry);
    data.entries[id] = entry;
  }
  return data;
}
