export const sectionKinds = [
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
] as const;
export type SectionKind = (typeof sectionKinds)[number];
export interface Diagram {
  labels: string[];
  caption: string;
}
export interface Section {
  id: string;
  kind: SectionKind;
  title: string;
  markdown: string;
  diagram?: Diagram;
}
export interface Exercise {
  id: string;
  placement: 'prediction' | 'activity';
  question: string;
  options: { id: string; label: string; feedback: string }[];
  correct: string;
}
export interface Experiment {
  id: string;
  kind: 'conceptual' | 'educational-trace' | 'simulator';
  model?: 'processes' | 'scheduling';
  title: string;
  instructions: string;
  href: string;
  futureIntegration: string;
  variants: {
    id: string;
    label: string;
    explanation: string;
    diagram: Diagram;
  }[];
}
export interface Lesson {
  id: string;
  slug: string;
  module: string;
  level: 'iniciante' | 'intermediário' | 'avançado';
  title: string;
  summary: string;
  durationMinutes?: number;
  objectives: string[];
  prerequisites: string[];
  terms: string[];
  sections: Section[];
  experiments: Experiment[];
  assessments: Exercise[];
  references: {
    id: string;
    title: string;
    url: string;
    author: string;
    section: string;
    consulted: string;
  }[];
}
export interface Catalog {
  schema: 'kernellab.learning';
  version: 1;
  modules: { id: string; title: string }[];
  lessons: Lesson[];
  glossary: {
    id: string;
    term: string;
    aliases: string[];
    definition: string;
    lessonId: string;
  }[];
}
