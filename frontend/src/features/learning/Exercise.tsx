import { useId, useState } from 'react';
import type { Exercise as ExerciseData } from '../../domain/learning/types';
import { grade } from '../../domain/learning/catalog';
import { Alert, Button } from '../../components/ui';
export function Exercise({
  exercise,
  answer,
  onAnswer,
}: {
  exercise: ExerciseData;
  answer?: string;
  onAnswer: (answer: string) => void;
}) {
  const id = useId();
  const [choice, setChoice] = useState(answer ?? '');
  const [error, setError] = useState('');
  const result = answer ? grade(exercise, answer) : null;
  return (
    <form
      className="learning-exercise"
      onSubmit={(e) => {
        e.preventDefault();
        if (!choice) {
          setError('Escolha uma resposta antes de conferir.');
          return;
        }
        setError('');
        onAnswer(choice);
      }}
    >
      <fieldset>
        <legend>{exercise.question}</legend>
        {exercise.options.map((option) => (
          <label key={option.id}>
            <input
              type="radio"
              name={id}
              value={option.id}
              checked={choice === option.id}
              onChange={() => setChoice(option.id)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <Button type="submit">Conferir resposta</Button>
      <div role="status">
        {error && <Alert kind="error">{error}</Alert>}
        {result && (
          <Alert kind={result.correct ? 'success' : 'warning'}>
            {result.feedback}
          </Alert>
        )}
      </div>
    </form>
  );
}
