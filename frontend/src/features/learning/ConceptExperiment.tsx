import { SchedulingLessonLab } from '../scheduling/SchedulingLessonLab';
import { useState } from 'react';
import type { Experiment } from '../../domain/learning/types';
import { Button, Alert } from '../../components/ui';
import { ProcessLearningLab } from '../processes/ProcessLearningLab';
import { LessonDiagram } from './LessonDiagram';
export function ConceptExperiment({
  experiment,
  note,
  onNote,
  onCompare,
}: {
  experiment: Experiment;
  note: string;
  onNote: (note: string) => void;
  onCompare: (variant: string) => void;
}) {
  const [variant, setVariant] = useState('');
  const [revealed, setRevealed] = useState(false);
  const selected = experiment.variants.find((v) => v.id === variant);
  return (
    <section className="concept-experiment" aria-label={experiment.title}>
      <h3>{experiment.title}</h3>
      <Alert>
        {experiment.kind === 'conceptual'
          ? 'Atividade conceitual manipulável'
          : experiment.kind === 'educational-trace'
            ? 'Trace educacional'
            : 'Modelo funcional'}{' '}
        — não executa o Linux real.
      </Alert>
      <p>{experiment.instructions}</p>
      {experiment.model === 'processes' && <ProcessLearningLab />}
      {experiment.model === 'scheduling' && <SchedulingLessonLab />}
      {experiment.model && (
        <p>
          Os desenhos a seguir são comparações conceituais; os controles acima
          executam o motor.
        </p>
      )}
      <label>
        Condição da atividade
        <select
          aria-label="Condição da atividade"
          value={variant}
          onChange={(e) => {
            setVariant(e.target.value);
            setRevealed(false);
            onCompare(e.target.value);
          }}
        >
          <option value="" disabled>
            Escolha uma condição
          </option>
          {experiment.variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      {selected && (
        <>
          <LessonDiagram diagram={selected.diagram} />
          <Button
            onClick={() => setRevealed(!revealed)}
            aria-expanded={revealed}
          >
            {revealed ? 'Ocultar causa' : 'Mostrar resultado e causa'}
          </Button>
          {revealed && <p role="status">{selected.explanation}</p>}
        </>
      )}
      <label>
        Sua explicação da comparação
        <textarea
          value={note}
          maxLength={2000}
          onChange={(e) => onNote(e.target.value)}
          placeholder="Compare pelo menos duas condições e explique por que o caminho muda."
        />
      </label>
      <p>
        Compare ao menos duas condições e registre uma justificativa própria. O
        sistema registra a anotação, mas não avalia seu significado.
      </p>
      <a className="button secondary" href={experiment.href}>
        Abrir experiência complementar
      </a>
      <details>
        <summary>Integração futura e limites</summary>
        <p>{experiment.futureIntegration}</p>
      </details>
    </section>
  );
}
