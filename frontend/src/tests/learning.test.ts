import { it, expect } from 'vitest';
import { validateCatalog } from '../domain/learning/schema';
import catalog from '../content/learning/catalog';
import { searchLessons, neighbors, grade } from '../domain/learning/catalog';
it('validates the published catalog and rejects malformed content and dangling links', () => {
  expect(validateCatalog(catalog)).toEqual([]);
  const copy = structuredClone(catalog);
  copy.lessons[0].prerequisites = ['missing'];
  expect(validateCatalog(copy).join(' ')).toContain('missing');
  const broken = structuredClone(catalog);
  broken.lessons[0].sections[0].markdown = '[broken](#/learning/unknown)';
  expect(validateCatalog(broken).join(' ')).toContain('unknown');
  expect(validateCatalog({ lessons: [{}] }).length).toBeGreaterThan(0);
});
it('searches accented Portuguese and English synonyms and preserves lesson order', () => {
  expect(
    searchLessons(catalog.lessons, 'memoria').some(
      (l) => l.slug === 'memoria-virtual',
    ),
  ).toBe(true);
  expect(
    searchLessons(catalog.lessons, 'process identifier').some(
      (l) => l.slug === 'programas-e-processos',
    ),
  ).toBe(true);
  expect(
    neighbors(catalog.lessons, catalog.lessons[0].id).previous,
  ).toBeUndefined();
  expect(neighbors(catalog.lessons, catalog.lessons[0].id).next?.id).toBe(
    catalog.lessons[1].id,
  );
  expect(searchLessons(catalog.lessons, 'semresultadoxyz')).toHaveLength(0);
});
it('grades each exercise with causal feedback for right and wrong answers', () => {
  for (const lesson of catalog.lessons)
    for (const exercise of lesson.assessments) {
      expect(grade(exercise, exercise.correct).correct).toBe(true);
      const wrong = exercise.options.find((o) => o.id !== exercise.correct)!;
      expect(grade(exercise, wrong.id).correct).toBe(false);
      expect(grade(exercise, wrong.id).feedback.length).toBeGreaterThan(15);
    }
});

it('rejects unsupported schema, cycles, duplicate identities and unsafe reference links', () => {
  expect(validateCatalog({ ...catalog, version: 99 }).length).toBeGreaterThan(
    0,
  );
  const cycle = structuredClone(catalog);
  cycle.lessons[0].prerequisites = [cycle.lessons[1].id];
  expect(validateCatalog(cycle).join(' ')).toContain('ciclo');
  const duplicate = structuredClone(catalog);
  duplicate.lessons[1].id = duplicate.lessons[0].id;
  expect(validateCatalog(duplicate).join(' ')).toContain('duplicado');
  const unsafe = structuredClone(catalog);
  unsafe.lessons[0].references[0].url = 'javascript:alert(1)';
  expect(validateCatalog(unsafe).length).toBeGreaterThan(0);
});

it('rejects unsupported functional experiment models and labels without a working adapter', () => {
  const invalid = structuredClone(catalog);
  invalid.lessons[0].experiments[0].kind = 'simulator';
  expect(validateCatalog(invalid).length).toBeGreaterThan(0);
  const unsupported = structuredClone(catalog);
  (
    unsupported.lessons[4].experiments[0] as unknown as { model: string }
  ).model = 'host';
  expect(validateCatalog(unsupported).length).toBeGreaterThan(0);
});
