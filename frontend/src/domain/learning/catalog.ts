import type { Lesson, Exercise } from './types';
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export function searchLessons<
  T extends Pick<Lesson, 'title' | 'summary' | 'terms'>,
>(lessons: readonly T[], query: string): T[] {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return lessons.filter((lesson) => {
    const text = normalize(
      [lesson.title, lesson.summary, ...lesson.terms].join(' '),
    );
    return terms.every((term) => text.includes(term));
  });
}
export function neighbors<T extends { id: string }>(
  lessons: readonly T[],
  id: string,
) {
  const i = lessons.findIndex((l) => l.id === id);
  return {
    previous: i > 0 ? lessons[i - 1] : undefined,
    next: i >= 0 ? lessons[i + 1] : undefined,
  };
}
export function grade(exercise: Exercise, answer: string) {
  const option = exercise.options.find((o) => o.id === answer);
  return {
    correct: option?.id === exercise.correct,
    feedback:
      option?.feedback ?? 'Escolha uma das respostas antes de conferir.',
  };
}
