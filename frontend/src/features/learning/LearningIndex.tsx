import { useState } from 'react';
import catalog from '../../content/learning/catalog';
import { searchLessons } from '../../domain/learning/catalog';
import { EmptyState, Button } from '../../components/ui';
import type { LearningStore } from '../../services/LearningStore';
import { LearningResume } from './LearningResume';
export function LearningIndex({ store }: { store: LearningStore }) {
  const [query, setQuery] = useState('');
  const found = searchLessons(catalog.lessons, query);
  return (
    <>
      <p className="eyebrow">Learning / Trilha de aprendizagem</p>
      <h1>Aprenda, compare e explique.</h1>
      <p className="lede">
        Comece sem pré-requisitos. As aulas disponíveis formam uma sequência
        introdutória; módulos sem aula completa continuam planejados.
      </p>
      <LearningResume store={store} />
      <label>
        Buscar aulas em português ou inglês
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex.: memória, PID, virtual memory"
        />
      </label>
      <p role="status">
        {query
          ? `${found.length} aulas encontradas.`
          : 'As aulas disponíveis aparecem em ordem de estudo.'}
      </p>
      <a href="#/glossary">Consultar glossário PT-BR / inglês</a>
      {catalog.modules
        .filter((module) =>
          catalog.lessons.some((lesson) => lesson.module === module.id),
        )
        .map((module) => {
          const available = catalog.lessons.filter(
            (l) => l.module === module.id,
          );
          const visible = found.filter((l) => l.module === module.id);
          if (query && !visible.length) return null;
          return (
            <section className="learning-module" key={module.id}>
              <h2>{module.title}</h2>
              {available.length === 0 ? (
                <p className="planned-module">
                  Planejado — sem aulas publicadas nesta versão.
                </p>
              ) : (
                <ol className="lesson-cards">
                  {visible.map((lesson) => (
                    <li key={lesson.id}>
                      <h3>
                        <a href={`#/learning/${lesson.slug}`}>{lesson.title}</a>
                      </h3>
                      <p>{lesson.summary}</p>
                      <p className="lesson-meta">
                        {lesson.level}
                        {lesson.prerequisites.length === 0
                          ? ' · sem pré-requisitos'
                          : ' · pré-requisitos apresentados na aula'}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })}
      {!query && (
        <section className="learning-module">
          <h2>Próximos módulos</h2>
          <p className="planned-module">
            Planejado — sem aulas publicadas nesta versão.
          </p>
          <ul className="modules">
            {catalog.modules
              .filter(
                (module) =>
                  !catalog.lessons.some(
                    (lesson) => lesson.module === module.id,
                  ),
              )
              .map((module) => (
                <li key={module.id}>
                  {module.title}
                  <span>Planejado</span>
                </li>
              ))}
          </ul>
        </section>
      )}
      {query && !found.length && (
        <EmptyState title="Nenhuma aula encontrada">
          Tente um termo do glossário ou um sinônimo em português/inglês.
        </EmptyState>
      )}
      <details>
        <summary>Seus dados de aprendizagem</summary>
        <p>
          Progresso e anotações ficam neste navegador. Você pode apagar somente
          os dados de aprendizagem, preservando temas e sessões do laboratório.
        </p>
        <Button onClick={() => store.clear()}>
          Apagar progresso de aprendizagem
        </Button>
      </details>
    </>
  );
}
