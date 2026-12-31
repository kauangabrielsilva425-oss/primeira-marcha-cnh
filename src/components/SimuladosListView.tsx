import { useState } from 'react';
import { CheckCircle2, Clock, RotateCcw, Shuffle, Zap } from 'lucide-react';
import { ExamMode, ProgressState, Simulado } from '../types';

interface SimuladosListViewProps {
  simulados: Simulado[];
  progress: ProgressState;
  hardCount: number;
  balancedCount: number;
  onStartSimulado: (simulado: Simulado, mode: ExamMode) => void;
  onStartRandom: (mode: ExamMode) => void;
  onStartHardMode: (mode: ExamMode) => void;
  onStartBalancedMode: (mode: ExamMode) => void;
  onStartWrongReview: () => void;
}

export function SimuladosListView({
  simulados,
  progress,
  hardCount,
  balancedCount,
  onStartSimulado,
  onStartRandom,
  onStartHardMode,
  onStartBalancedMode,
  onStartWrongReview,
}: SimuladosListViewProps) {
  const [mode, setMode] = useState<ExamMode>('official');
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');

  const bestBySim = new Map<number, { correct: number; total: number; passed: boolean }>();
  for (const r of progress.history) {
    if (!r.simuladoId) continue;
    const prev = bestBySim.get(r.simuladoId);
    if (!prev || r.correct > prev.correct) {
      bestBySim.set(r.simuladoId, { correct: r.correct, total: r.total, passed: r.passed });
    }
  }

  const filtered = simulados.filter((s) => {
    const done = bestBySim.has(s.id);
    if (filter === 'pending') return !done;
    if (filter === 'done') return done;
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-amberSignal">
            Banco Completo · 1.499 Questões
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ivory">
            50 Simulados Comentados
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-cockpit p-1">
          <button
            type="button"
            onClick={() => setMode('official')}
            className={`btn-touch flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              mode === 'official'
                ? 'bg-amberSignal text-obsidian'
                : 'text-ivory/65 hover:text-ivory'
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modo Prova (40 min)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('training')}
            className={`btn-touch flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              mode === 'training'
                ? 'bg-amberSignal text-obsidian'
                : 'text-ivory/65 hover:text-ivory'
            }`}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modo Treino (imediato)</span>
          </button>
        </div>
      </div>

      {/* Special Launchers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onStartRandom(mode)}
          className="surface-card surface-card-hover btn-touch flex items-center justify-between rounded-2xl p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
        >
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-amberSignal">
              Sorteio Inteligente
            </p>
            <p className="font-display text-base font-semibold text-ivory">
              Simulado Misto (30)
            </p>
            <p className="text-xs text-ivory/55">
              Mistura questões dos 4 módulos para testar sem decorar.
            </p>
          </div>
          <Shuffle className="h-5 w-5 shrink-0 text-amberSignal" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onStartBalancedMode(mode)}
          className="surface-card btn-touch flex items-center justify-between rounded-2xl border border-amberSignal/30 bg-amberSignal/[0.06] p-5 text-left transition-colors hover:border-amberSignal/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
        >
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-amberSignal">
              Sem Dica de Tamanho
            </p>
            <p className="font-display text-base font-semibold text-ivory">
              Anti-Chute ({balancedCount})
            </p>
            <p className="text-xs text-ivory/55">
              Só questões em que a certa NÃO é a mais longa.
            </p>
          </div>
          <Clock className="h-5 w-5 shrink-0 text-amberSignal" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onStartHardMode(mode)}
          className="surface-card btn-touch flex items-center justify-between rounded-2xl border border-stopRed/30 bg-stopRed/[0.06] p-5 text-left transition-colors hover:border-stopRed/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stopRed"
        >
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-stopRed">
              Desafio Máximo
            </p>
            <p className="font-display text-base font-semibold text-ivory">
              30 Só Difíceis ({hardCount})
            </p>
            <p className="text-xs text-ivory/55">
              Sorteia exclusivamente as questões classificadas DIFÍCIL.
            </p>
          </div>
          <Zap className="h-5 w-5 shrink-0 text-stopRed" aria-hidden="true" />
        </button>

        <button
          type="button"
          disabled={progress.wrongQuestionIds.length === 0}
          onClick={onStartWrongReview}
          className="surface-card btn-touch flex items-center justify-between rounded-2xl p-5 text-left transition-colors hover:border-stopRed/40 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stopRed"
        >
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-stopRed">
              Caderno de Erros
            </p>
            <p className="font-display text-base font-semibold text-ivory">
              Refazer erros ({progress.wrongQuestionIds.length})
            </p>
            <p className="text-xs text-ivory/55">
              {progress.wrongQuestionIds.length > 0
                ? 'Acertar aqui remove a questão do caderno.'
                : 'Nenhum erro pendente ainda.'}
            </p>
          </div>
          <RotateCcw className="h-5 w-5 shrink-0 text-stopRed" aria-hidden="true" />
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {(
          [
            ['all', 'Todos (50)'],
            ['pending', 'Pendentes'],
            ['done', 'Feitos'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`btn-touch rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === id
                ? 'border border-amberSignal/40 bg-amberSignal/15 text-amberSignal'
                : 'border border-white/[0.08] bg-cockpit text-ivory/60 hover:text-ivory'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Grid of 50 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {filtered.map((sim) => {
          const best = bestBySim.get(sim.id);
          const hardInSim = sim.questions.filter((q) => q.difficulty === 'DIFÍCIL').length;
          return (
            <button
              key={sim.id}
              type="button"
              onClick={() => onStartSimulado(sim, mode)}
              className="surface-card surface-card-hover btn-touch flex flex-col justify-between rounded-xl p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-ivory/45">
                  #{String(sim.id).padStart(2, '0')}
                </span>
                {best ? (
                  <CheckCircle2
                    className={`h-4 w-4 ${best.passed ? 'text-signalGreen' : 'text-stopRed'}`}
                    aria-hidden="true"
                  />
                ) : hardInSim >= 10 ? (
                  <span className="rounded bg-stopRed/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-stopRed">
                    {hardInSim} dif.
                  </span>
                ) : null}
              </div>

              <div className="mt-4">
                <p className="font-display text-sm font-semibold text-ivory">{sim.title}</p>
                <p className="mt-0.5 font-mono text-[11px] tabular text-ivory/50">
                  {best
                    ? `Melhor: ${best.correct}/${best.total}`
                    : `${sim.questions.length} q · ${hardInSim} dif.`}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
