import { it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { LessonPage } from '../features/learning/LessonPage';
import { LearningStore } from '../services/LearningStore';
import catalog from '../content/learning/catalog';
it('renders Markdown without executable HTML, embedded images or unsafe URLs', () => {
  const { container } = render(
    <SafeMarkdown>
      {
        '**Texto**\n\n<script>window.bad=true</script>\n\n[link](javascript:alert%281%29)\n\n![remote](https://example.com/image.png)\n\n<iframe src="https://example.com"></iframe>'
      }
    </SafeMarkdown>,
  );
  expect(screen.getByText('Texto').tagName).toBe('STRONG');
  expect(container.querySelector('script,iframe,img')).toBeNull();
  expect(
    container.querySelector('a')?.getAttribute('href') ?? '',
  ).not.toContain('javascript:');
});
it('gives causal feedback on wrong and correct exercises and manipulates conceptual conditions', () => {
  const lesson = catalog.lessons[0];
  const store = new LearningStore(catalog);
  render(<LessonPage lesson={lesson} store={store} />);
  const first = lesson.assessments[0];
  const group = screen.getByRole('group', { name: first.question });
  fireEvent.click(within(group).getByLabelText(first.options[0].label));
  fireEvent.submit(group.closest('form')!);
  expect(screen.getByText(first.options[0].feedback)).toBeInTheDocument();
  fireEvent.click(within(group).getByLabelText(first.options[1].label));
  fireEvent.submit(group.closest('form')!);
  expect(screen.getByText(first.options[1].feedback)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Condição da atividade'), {
    target: { value: lesson.experiments[0].variants[0].id },
  });
  expect(
    screen.queryByText(lesson.experiments[0].variants[0].explanation),
  ).not.toBeInTheDocument();
  fireEvent.click(
    screen.getByRole('button', { name: 'Mostrar resultado e causa' }),
  );
  expect(
    screen.getByText(lesson.experiments[0].variants[0].explanation),
  ).toBeInTheDocument();
});
