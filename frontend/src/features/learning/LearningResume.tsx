import { useSyncExternalStore } from 'react';
import catalog from '../../content/learning/catalog';
import type { LearningStore } from '../../services/LearningStore';
export function LearningResume({ store }: { store: LearningStore }) {
  const { data, notice } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
  );
  const lesson = catalog.lessons.find((l) => l.id === data.lastLesson);
  return (
    <>
      {lesson && (
        <section className="resume">
          <h2>Retomar aprendizagem</h2>
          <p>
            {lesson.title} —{' '}
            {data.entries[lesson.id]?.completed
              ? 'prática registrada'
              : 'em andamento'}
            .
          </p>
          <a
            className="button primary"
            href={`#/learning/${lesson.slug}?resume=1`}
          >
            Retomar aula
          </a>
        </section>
      )}
      {notice && <p role="status">{notice}</p>}
    </>
  );
}
