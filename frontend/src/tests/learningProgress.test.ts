import { it, expect } from 'vitest';
import catalog from '../content/learning/catalog';
import { LearningStore } from '../services/LearningStore';
it('resumes section and answers without silently completing from page views', () => {
  const data = new Map<string, string>();
  const storage = () => ({
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
  });
  const store = new LearningStore(catalog, storage);
  const lesson = catalog.lessons[0];
  store.visit(lesson.id, 'technical');
  store.answer(lesson.id, lesson.assessments[0].id, 'wrong');
  const restored = new LearningStore(catalog, storage);
  expect(restored.getSnapshot().data.entries[lesson.id].section).toBe(
    'technical',
  );
  expect(restored.getSnapshot().data.entries[lesson.id].completed).toBe(false);
  expect(restored.complete(lesson.id).ok).toBe(false);
});
it('validates evidence and keeps learning usable when storage is denied or corrupt', () => {
  const lesson = catalog.lessons[0];
  const denied = new LearningStore(catalog, () => {
    throw new Error('denied');
  });
  denied.visit(lesson.id, 'problem');
  expect(denied.getSnapshot().notice).not.toBe('');
  expect(denied.getSnapshot().data.lastLesson).toBe(lesson.id);
  const corrupt = new LearningStore(catalog, () => ({
    getItem: () => '{',
    setItem: () => {
      throw new Error('quota');
    },
  }));
  expect(corrupt.getSnapshot().data.entries).toEqual({});
  corrupt.visit(lesson.id, 'problem');
  expect(corrupt.getSnapshot().data.entries[lesson.id]).toBeDefined();
  const store = new LearningStore(catalog);
  store.visit(lesson.id, 'problem');
  for (const exercise of lesson.assessments)
    store.answer(lesson.id, exercise.id, exercise.correct);
  const experiment = lesson.experiments[0];
  for (const variant of experiment.variants)
    store.compare(lesson.id, experiment.id, variant.id);
  store.note(
    lesson.id,
    experiment.id,
    'Comparei as condições e expliquei a diferença na organização.',
  );
  expect(store.complete(lesson.id).ok).toBe(true);
  const before = store.getSnapshot();
  expect(store.visit('unknown', 'problem').ok).toBe(false);
  expect(store.getSnapshot()).toBe(before);
  expect(() => {
    store.getSnapshot().data.entries[lesson.id].section = 'changed';
  }).toThrow();
});

it('ignores unsupported progress versions and clears only the learning key', () => {
  const data = new Map<string, string>([
    [
      'kernellab.learning-progress',
      JSON.stringify({ schema: 'kernellab.learning-progress', version: 99 }),
    ],
    ['kernellab.theme', 'dark'],
  ]);
  const store = new LearningStore(catalog, () => ({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  }));
  expect(store.getSnapshot().data.lastLesson).toBeNull();
  store.visit(catalog.lessons[0].id, 'problem');
  store.clear();
  expect(store.getSnapshot().data.entries).toEqual({});
  expect(data.get('kernellab.theme')).toBe('dark');
});
