import { Check } from 'lucide-react';
import { SPRINT_PLAN } from '../data/reference';
import { ActiveTab } from '../types';

interface SprintViewProps {
  completedIds: string[];
  onToggleTask: (id: string) => void;
  onNavigate: (tab: ActiveTab) => void;
}

export function SprintView({ completedIds, onToggleTask, onNavigate }: SprintViewProps) {
  const completedCount = completedIds.length;
  const pct = Math.round((completedCount / SPRINT_PLAN.length) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-amberSignal">
            Roteiro Intensivo
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ivory">
            Sprint de 4 dias até a prova
          </h1>
        </div>
        <div className="font-mono text-sm text-ivory/75 tabular">
          <span className="font-semibold text-amberSignal">{completedCount}</span>/
          {SPRINT_PLAN.length} etapas ({pct}%)
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-amberSignal transition-transform duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="space-y-3">
        {SPRINT_PLAN.map((task) => {
          const done = completedIds.includes(task.id);
          return (
            <li
              key={task.id}
              className={`surface-card rounded-2xl p-4 transition-colors sm:p-5 ${
                done ? 'border-signalGreen/30 bg-signalGreen/[0.04]' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  aria-label={done ? `Desmarcar ${task.title}` : `Concluir ${task.title}`}
                  onClick={() => onToggleTask(task.id)}
                  className={`btn-touch mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal ${
                    done
                      ? 'border-signalGreen bg-signalGreen text-obsidian'
                      : 'border-white/25 bg-transparent hover:border-amberSignal'
                  }`}
                >
                  {done && <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />}
                </button>

                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-white/[0.07] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amberSignal">
                      {task.day}
                    </span>
                    <span className="font-mono text-[11px] text-ivory/45">{task.focus}</span>
                    <span className="ml-auto font-mono text-[11px] text-ivory/50 tabular">
                      {task.target}
                    </span>
                  </div>
                  <h2
                    className={`font-display text-base font-semibold ${
                      done ? 'text-ivory/50 line-through' : 'text-ivory'
                    }`}
                  >
                    {task.title}
                  </h2>
                  <p className="text-sm text-ivory/60">{task.detail}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('simulados')}
          className="btn-touch rounded-xl bg-amberSignal px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-amberDim"
        >
          Ir para os Simulados
        </button>
        <button
          type="button"
          onClick={() => onNavigate('pegadinhas')}
          className="btn-touch rounded-xl border border-white/[0.12] bg-cockpit px-5 py-2.5 text-sm font-medium text-ivory hover:border-amberSignal/40"
        >
          Abrir Pegadinhas & Macetes
        </button>
      </div>
    </div>
  );
}
