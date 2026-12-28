import { useEffect, useState, useSyncExternalStore } from 'react';
import catalog from '../../content/learning/catalog';
import type { Lesson } from '../../domain/learning/types';
import { neighbors } from '../../domain/learning/catalog';
import type { LearningStore } from '../../services/LearningStore';
import { SafeMarkdown } from '../../components/SafeMarkdown';
import { Alert, Button } from '../../components/ui';
import { LessonDiagram } from './LessonDiagram';
import { Exercise } from './Exercise';
import { ConceptExperiment } from './ConceptExperiment';
export function LessonPage({
  lesson,
  store,
  resume = false,
}: {
  lesson: Lesson;
  store: LearningStore;
  resume?: boolean;
}) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const entry = snapshot.data.entries[lesson.id];
  const [message, setMessage] = useState('');
  const { previous, next } = neighbors(catalog.lessons, lesson.id);
  useEffect(() => {
    const saved = store.getSnapshot().data.entries[lesson.id]?.section;
    store.visit(lesson.id, saved ?? lesson.sections[0].id);
  }, [lesson, store]);
  useEffect(() => {
    if (!resume) return;
    const frame = window.requestAnimationFrame(() => {
      const section = store.getSnapshot().data.entries[lesson.id]?.section;
      document.getElementById(`lesson-${section}`)?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [lesson, store, resume]);
  function selectSection(section: string) {
    store.visit(lesson.id, section);
    document.getElementById(`lesson-${section}`)?.focus();
  }
  return (
    <>
      <p className="eyebrow">
        Learning / {catalog.modules.find((m) => m.id === lesson.module)?.title}
      </p>
      <h1>{lesson.title}</h1>
      <p className="lede">{lesson.summary}</p>
      <p className="lesson-meta">
        Nível: {lesson.level}
        {lesson.durationMinutes
          ? ` · duração aproximada: ${lesson.durationMinutes} min`
          : ''}
      </p>
      {snapshot.notice && <Alert kind="warning">{snapshot.notice}</Alert>}
      <section className="lesson-overview">
        <h2>Ao terminar, você poderá</h2>
        <ul>
          {lesson.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
        <h3>Antes de começar</h3>
        {lesson.prerequisites.length ? (
          <ul>
            {lesson.prerequisites.map((id) => {
              const prerequisite = catalog.lessons.find((l) => l.id === id)!;
              return (
                <li key={id}>
                  <a href={`#/learning/${prerequisite.slug}`}>
                    {prerequisite.title}
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p>
            Sem conhecimento prévio de sistemas operacionais. Os termos
            necessários são explicados aqui.
          </p>
        )}
        <a href="#/glossary">Consultar glossário</a>
      </section>
      <div className="lesson-layout structured-lesson">
        <aside className="lesson-index" aria-label="Índice da aula">
          <h2>Nesta aula</h2>
          <nav aria-label="Seções da aula">
            {lesson.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={
                  entry?.section === section.id ? 'location' : undefined
                }
                onClick={(e) => {
                  e.preventDefault();
                  selectSection(section.id);
                }}
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>
        <article className="reading">
          {lesson.sections.map((section) => (
            <section
              key={section.id}
              id={`lesson-${section.id}`}
              tabIndex={-1}
              aria-labelledby={`heading-${section.id}`}
            >
              <h2 id={`heading-${section.id}`}>{section.title}</h2>
              <SafeMarkdown>{section.markdown}</SafeMarkdown>
              {section.diagram && <LessonDiagram diagram={section.diagram} />}
              <div className="lesson-interactions">
                {lesson.assessments
                  .filter((ex) => ex.placement === section.kind)
                  .map((ex) => (
                    <Exercise
                      key={ex.id}
                      exercise={ex}
                      answer={entry?.answers[ex.id]}
                      onAnswer={(answer) => {
                        store.visit(lesson.id, section.id);
                        store.answer(lesson.id, ex.id, answer);
                      }}
                    />
                  ))}
                {section.kind === 'experiment' &&
                  lesson.experiments.map((ex) => (
                    <ConceptExperiment
                      key={ex.id}
                      experiment={ex}
                      note={entry?.notes[ex.id] ?? ''}
                      onNote={(note) => {
                        store.visit(lesson.id, section.id);
                        store.note(lesson.id, ex.id, note);
                      }}
                      onCompare={(variant) => {
                        store.visit(lesson.id, section.id);
                        store.compare(lesson.id, ex.id, variant);
                      }}
                    />
                  ))}
                {section.kind === 'references' && (
                  <ol className="lesson-references">
                    {lesson.references.map((ref) => (
                      <li key={ref.id}>
                        <a href={ref.url}>{ref.title}</a> — {ref.author}.{' '}
                        {ref.section}. Consulta: {ref.consulted}.
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          ))}
          <section className="practice-record">
            <h2>Registrar sua prática</h2>
            <p>
              Para registrar: confira as duas respostas corretas, compare pelo
              menos duas condições e escreva uma justificativa de ao menos 20
              caracteres. Isso registra participação local; não certifica nem
              avalia automaticamente o significado da sua explicação.
            </p>
            <Button
              variant="primary"
              onClick={() => {
                const result = store.complete(lesson.id);
                setMessage(
                  result.ok
                    ? 'Prática registrada neste navegador.'
                    : 'Ainda falta conferir respostas corretas, comparar duas condições ou escrever a justificativa.',
                );
              }}
            >
              Registrar prática concluída
            </Button>
            <p role="status">{message}</p>
            {entry?.completed && <p>Prática registrada.</p>}
          </section>
          <nav
            className="lesson-pagination"
            aria-label="Anterior e próxima aula"
          >
            {previous ? (
              <a href={`#/learning/${previous.slug}`}>
                ← Anterior: {previous.title}
              </a>
            ) : (
              <span>Início da sequência</span>
            )}
            {next ? (
              <a href={`#/learning/${next.slug}`}>Próxima: {next.title} →</a>
            ) : (
              <a href="#/learning">Ver módulos planejados →</a>
            )}
          </nav>
        </article>
      </div>
    </>
  );
}
