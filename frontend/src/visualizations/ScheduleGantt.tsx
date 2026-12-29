import { useId } from 'react';
import type { Slice } from '../domain/scheduling/types';
import { DataTable } from '../components/ui';
export function ScheduleGantt({
  slices,
  label,
}: {
  slices: Slice[];
  label: string;
}) {
  const id = useId(),
    visible = slices.slice(-200),
    start = visible[0]?.start ?? 0,
    end = visible.at(-1)?.end ?? 0;
  const width = Math.max(320, Math.min(4000, (end - start) * 36 + 80)),
    scale = (width - 80) / Math.max(1, end - start);
  const stride = Math.max(1, Math.ceil((end - start) / 12));
  const marks = Array.from(
    { length: Math.floor((end - start) / stride) + 1 },
    (_, i) => start + i * stride,
  );
  if (marks.at(-1) !== end) marks.push(end);
  return (
    <figure className="schedule-gantt">
      <figcaption id={id}>
        Gantt · {label} · intervalos [início, fim)
      </figcaption>
      <p>
        Segmentos contíguos da mesma tarefa são agrupados; os limites de quantum
        continuam no trace por tick.
      </p>
      {slices.length > 200 && (
        <p>
          Últimas 200 fatias, desde o tick {start}. Volte passos para
          inspecionar as anteriores.
        </p>
      )}
      <div
        className="gantt-scroll"
        role="region"
        tabIndex={0}
        aria-labelledby={id}
      >
        <svg
          width={width}
          height={116}
          role="img"
          aria-label={`Linha do tempo de CPU ${label}, de ${start} a ${end}. Tabela textual disponível abaixo.`}
        >
          <line
            x1={40}
            y1={84}
            x2={width - 40}
            y2={84}
            className="gantt-axis"
          />
          {marks.map((t) => (
            <g key={t}>
              <line
                x1={40 + (t - start) * scale}
                x2={40 + (t - start) * scale}
                y1={80}
                y2={89}
                className="gantt-axis"
              />
              <text
                x={40 + (t - start) * scale}
                y={107}
                textAnchor="middle"
                className="gantt-scale"
              >
                {t}
              </text>
            </g>
          ))}
          {visible.map((s, i) => {
            const w = (s.end - s.start) * scale;
            return (
              <g
                key={s.start}
                className={
                  s.running === null
                    ? 'gantt-idle'
                    : i % 2
                      ? 'gantt-alternate'
                      : 'gantt-work'
                }
              >
                <title>
                  {s.running ?? 'Ociosa'} [{s.start}, {s.end})
                </title>
                <rect
                  x={40 + (s.start - start) * scale}
                  y={24}
                  width={w}
                  height={44}
                  rx={4}
                />
                {w >= 28 && (
                  <text
                    x={40 + (s.start - start) * scale + w / 2}
                    y={51}
                    textAnchor="middle"
                  >
                    {s.running === null
                      ? 'Idle'
                      : s.running.length > 8
                        ? `${s.running.slice(0, 5)}…`
                        : s.running}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <details>
        <summary>Consultar fatias como tabela</summary>
        <DataTable
          caption={`Fatias exibidas · ${label}`}
          headings={['CPU', 'Início', 'Fim (exclusivo)']}
          rows={visible.map((s) => [s.running ?? 'Ociosa', s.start, s.end])}
        />
      </details>
    </figure>
  );
}
