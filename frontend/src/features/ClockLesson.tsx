import catalog from '../content/learning/catalog';
import { SafeMarkdown } from '../components/SafeMarkdown';
export function ClockLesson() {
  const lesson = catalog.lessons[0];
  return (
    <div className="reading">
      <h2>{lesson.title}</h2>
      <p>
        Prévia de aula estruturada. A aula completa inclui previsão, comparação
        e aplicação.
      </p>
      {lesson.sections.slice(0, 2).map((section) => (
        <section key={section.id}>
          <h3>{section.title}</h3>
          <SafeMarkdown>{section.markdown}</SafeMarkdown>
        </section>
      ))}
      <a href={`#/learning/${lesson.slug}`}>Abrir aula completa</a>
    </div>
  );
}
