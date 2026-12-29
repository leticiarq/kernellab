import { unified } from 'unified';
import remarkParse from 'remark-parse';
import type { Catalog } from './types';
const kinds = [
  'problem',
  'purpose',
  'analogy',
  'technical',
  'worked',
  'prediction',
  'experiment',
  'cause',
  'security',
  'activity',
  'feedback',
  'references',
];
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0;
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every(text);
const id = (v: unknown) => text(v) && /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(v);
export function markdownTargets(markdown: string): string[] {
  const targets: string[] = [];
  const walk = (node: unknown) => {
    if (!record(node)) return;
    if (
      (node.type === 'link' ||
        node.type === 'definition' ||
        node.type === 'image') &&
      typeof node.url === 'string'
    )
      targets.push(node.url);
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  walk(unified().use(remarkParse).parse(markdown));
  return targets;
}
export function validateCatalog(input: unknown): string[] {
  const errors: string[] = [];
  const err = (s: string) => errors.push(s);
  if (
    !record(input) ||
    input.schema !== 'kernellab.learning' ||
    input.version !== 1 ||
    !Array.isArray(input.lessons) ||
    !Array.isArray(input.modules) ||
    !Array.isArray(input.glossary)
  )
    return ['Catálogo/schema/versão inválido.'];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const modules = new Set<string>();
  for (const module of input.modules) {
    if (!record(module) || !id(module.id) || !text(module.title)) {
      err('Módulo inválido.');
      continue;
    }
    if (modules.has(module.id as string)) err('Módulo duplicado.');
    modules.add(module.id as string);
  }
  for (const raw of input.lessons) {
    if (!record(raw)) {
      err('Aula inválida.');
      continue;
    }
    const name = String(raw.id);
    if (
      !id(raw.id) ||
      !id(raw.slug) ||
      !modules.has(String(raw.module)) ||
      !['iniciante', 'intermediário', 'avançado'].includes(String(raw.level)) ||
      !text(raw.title) ||
      !text(raw.summary)
    )
      err(`${name}: identidade inválida.`);
    if (ids.has(name) || slugs.has(String(raw.slug)))
      err(`${name}: id/slug duplicado.`);
    ids.add(name);
    slugs.add(String(raw.slug));
    if (
      !strings(raw.objectives) ||
      raw.objectives.length === 0 ||
      !strings(raw.prerequisites) ||
      !strings(raw.terms)
    )
      err(`${name}: objetivos/pré-requisitos/termos inválidos.`);
    if (
      raw.durationMinutes !== undefined &&
      (!Number.isInteger(raw.durationMinutes) ||
        Number(raw.durationMinutes) < 1)
    )
      err(`${name}: duração inválida.`);
    if (
      !Array.isArray(raw.sections) ||
      raw.sections.map((s) => (record(s) ? s.kind : '')).join(',') !==
        kinds.join(',')
    ) {
      err(`${name}: sequência de seções incompleta.`);
    } else {
      const sectionIds = new Set<string>();
      for (const section of raw.sections) {
        if (
          !record(section) ||
          !id(section.id) ||
          !text(section.title) ||
          !text(section.markdown)
        ) {
          err(`${name}: seção inválida.`);
          continue;
        }
        if (sectionIds.has(String(section.id)))
          err(`${name}: seção duplicada.`);
        sectionIds.add(String(section.id));
        if (section.diagram !== undefined && !validDiagram(section.diagram))
          err(`${name}: diagrama inválido.`);
      }
      if (!raw.sections.some((s) => record(s) && validDiagram(s.diagram)))
        err(`${name}: falta diagrama.`);
    }
    if (!Array.isArray(raw.references) || raw.references.length === 0)
      err(`${name}: referências ausentes.`);
    else
      for (const ref of raw.references)
        if (
          !record(ref) ||
          !id(ref.id) ||
          !text(ref.title) ||
          !text(ref.author) ||
          !text(ref.section) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(String(ref.consulted)) ||
          !safeExternal(ref.url)
        )
          err(`${name}: referência inválida.`);
    if (!Array.isArray(raw.experiments) || raw.experiments.length === 0)
      err(`${name}: experimento ausente.`);
    else
      for (const exp of raw.experiments) {
        if (
          !record(exp) ||
          !id(exp.id) ||
          !['conceptual', 'educational-trace', 'simulator'].includes(
            String(exp.kind),
          ) ||
          (exp.model !== undefined &&
            (!['processes', 'scheduling'].includes(String(exp.model)) ||
              exp.kind !== 'simulator')) ||
          (exp.kind === 'simulator' &&
            !['processes', 'scheduling'].includes(String(exp.model))) ||
          !text(exp.title) ||
          !text(exp.instructions) ||
          !text(exp.futureIntegration) ||
          !text(exp.href) ||
          !Array.isArray(exp.variants) ||
          exp.variants.length < 2
        )
          err(`${name}: experimento inválido.`);
        else
          for (const variant of exp.variants)
            if (
              !record(variant) ||
              !id(variant.id) ||
              !text(variant.label) ||
              !text(variant.explanation) ||
              !validDiagram(variant.diagram)
            )
              err(`${name}: variação inválida.`);
      }
    if (
      !Array.isArray(raw.assessments) ||
      !['prediction', 'activity'].every(
        (p) =>
          Array.isArray(raw.assessments) &&
          raw.assessments.some((e) => record(e) && e.placement === p),
      )
    )
      err(`${name}: previsão/atividade ausente.`);
    if (Array.isArray(raw.assessments))
      for (const exercise of raw.assessments) {
        if (
          !record(exercise) ||
          !id(exercise.id) ||
          !text(exercise.question) ||
          !Array.isArray(exercise.options) ||
          exercise.options.length < 2 ||
          !exercise.options.some(
            (o) => record(o) && o.id === exercise.correct,
          ) ||
          !exercise.options.every(
            (o) => record(o) && id(o.id) && text(o.label) && text(o.feedback),
          ) ||
          new Set(exercise.options.map((o) => (record(o) ? o.id : ''))).size !==
            exercise.options.length
        )
          err(`${name}: avaliação inválida.`);
      }
  }
  for (const raw of input.lessons) {
    if (!record(raw)) continue;
    for (const key of ['assessments', 'experiments', 'references']) {
      const items = raw[key];
      if (Array.isArray(items)) {
        const values = items.map((item) =>
          record(item) ? item.id : undefined,
        );
        if (new Set(values).size !== values.length)
          err(`${String(raw.id)}: ${key} com IDs duplicados.`);
      }
    }
  }
  if (errors.length) return errors;
  const catalog = input as unknown as Catalog;
  const fixed = new Set([
    '#/learning',
    '#/glossary',
    '#/explorer',
    '#/foundation',
    '#/processes',
    '#/scheduling',
    '#/computer',
    '#/design-system',
    '#/learning/clock',
  ]);
  const routes = new Set([
    ...fixed,
    ...catalog.lessons.map((l) => `#/learning/${l.slug}`),
  ]);
  const check = (url: string, lesson: (typeof catalog.lessons)[number]) => {
    if (url.startsWith('#/')) {
      if (!routes.has(url.split('?')[0]))
        err(`${lesson.id}: link inexistente ${url}`);
    } else if (url.startsWith('#')) {
      if (!lesson.sections.some((s) => `#${s.id}` === url))
        err(`${lesson.id}: âncora inexistente ${url}`);
    } else if (!safeExternal(url)) err(`${lesson.id}: URL inválida ${url}`);
  };
  const visit = new Set<string>(),
    done = new Set<string>();
  const visitLesson = (lesson: (typeof catalog.lessons)[number]) => {
    if (visit.has(lesson.id)) {
      err(`${lesson.id}: ciclo de pré-requisitos.`);
      return;
    }
    if (done.has(lesson.id)) return;
    visit.add(lesson.id);
    for (const prerequisite of lesson.prerequisites) {
      const target = catalog.lessons.find((l) => l.id === prerequisite);
      if (!target) err(`${lesson.id}: pré-requisito ausente ${prerequisite}`);
      else visitLesson(target);
    }
    visit.delete(lesson.id);
    done.add(lesson.id);
  };
  for (const lesson of catalog.lessons) {
    visitLesson(lesson);
    for (const section of lesson.sections)
      for (const url of markdownTargets(section.markdown)) check(url, lesson);
    for (const exp of lesson.experiments) check(exp.href, lesson);
  }
  const glossaryIds = new Set<string>();
  for (const term of catalog.glossary) {
    if (
      !record(term) ||
      !id(term.id) ||
      !text(term.term) ||
      !strings(term.aliases) ||
      !text(term.definition) ||
      !ids.has(term.lessonId) ||
      glossaryIds.has(term.id)
    )
      err('Glossário inválido ou sem aula.');
    if (record(term) && typeof term.id === 'string') glossaryIds.add(term.id);
  }
  return errors;
}
function validDiagram(input: unknown) {
  return (
    record(input) &&
    strings(input.labels) &&
    input.labels.length >= 2 &&
    text(input.caption)
  );
}
function safeExternal(input: unknown): boolean {
  return (
    text(input) && /^https:\/\/[a-z0-9.-]+(?:\/[^\s<>"\\]*)?$/i.test(input)
  );
}
