import type { Diagram } from '../../domain/learning/types';
export function LessonDiagram({ diagram }: { diagram: Diagram }) {
  return (
    <figure className="lesson-diagram">
      <ol>
        {diagram.labels.map((label, i) => (
          <li key={i}>{label}</li>
        ))}
      </ol>
      <figcaption>{diagram.caption}</figcaption>
    </figure>
  );
}
