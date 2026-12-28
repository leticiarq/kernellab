import { useState } from 'react';
import catalog from '../../content/learning/catalog';
import { normalize } from '../../domain/learning/catalog';
export function Glossary() {
  const [query, setQuery] = useState('');
  const terms = catalog.glossary.filter((t) =>
    normalize([t.term, ...t.aliases, t.definition].join(' ')).includes(
      normalize(query.trim()),
    ),
  );
  return (
    <>
      <p className="eyebrow">Learning / Vocabulário</p>
      <h1>Glossário de sistemas</h1>
      <label>
        Buscar termo
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex.: parent process, swap"
        />
      </label>
      <dl className="glossary">
        {terms.map((term) => (
          <div key={term.id}>
            <dt>{term.term}</dt>
            <dd>
              {term.definition}
              <p className="lesson-meta">Também: {term.aliases.join(', ')}.</p>
              <a
                href={`#/learning/${catalog.lessons.find((l) => l.id === term.lessonId)!.slug}`}
              >
                Estudar {term.term}
              </a>
            </dd>
          </div>
        ))}
      </dl>
      {!terms.length && <p role="status">Nenhum termo encontrado.</p>}
      <a href="#/learning">Voltar à trilha</a>
    </>
  );
}
