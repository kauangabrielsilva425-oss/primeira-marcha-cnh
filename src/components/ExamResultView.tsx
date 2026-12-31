import { useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ExamResult, Question } from '../types';
import { formatTimer } from '../utils/storage';
import { getPlacaByCode } from '../data/placasHelper';

interface ExamResultViewProps {
  result: ExamResult;
  questions: Question[];
  onRetryWrong: (wrongQuestions: Question[]) => void;
  onBackToMenu: () => void;
}

export function ExamResultView({
  result,
  questions,
  onRetryWrong,
  onBackToMenu,
}: ExamResultViewProps) {
  const [filter, setFilter] = useState<'wrong' | 'all' | 'correct'>(
    result.correct < result.total ? 'wrong' : 'all'
  );

  const pct = Math.round((result.correct / result.total) * 100);
  const wrongQuestions = questions.filter((q) => result.answers[q.id] !== q.answer);

  const visibleQuestions = questions.filter((q) => {
    const isOk = result.answers[q.id] === q.answer;
    if (filter === 'wrong') return !isOk;
    if (filter === 'correct') return isOk;
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      {/* Verdict Card */}
      <section
        className={`surface-card rounded-2xl p-6 sm:p-8 ${
          result.passed ? 'border-signalGreen/40' : 'border-stopRed/40'
        }`}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider ${
                result.passed
                  ? 'bg-signalGreen/15 text-signalGreen'
                  : 'bg-stopRed/15 text-stopRed'
              }`}
            >
              {result.passed ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {result.passed ? 'Aprovado no Simulado' : 'Abaixo da nota mínima (70%)'}
            </span>

            <h1 className="font-display text-3xl font-bold text-ivory sm:text-4xl">
              {result.title}
            </h1>
            <p className="font-mono text-xs text-ivory/55 tabular">
              Tempo total: {formatTimer(result.durationSeconds)} · Meta oficial: 21/30 (70%)
            </p>
          </div>

          <div className="flex items-end gap-4">
            <div className="text-right">
              <p
                className={`font-display text-5xl font-bold tabular ${
                  result.passed ? 'text-signalGreen' : 'text-stopRed'
                }`}
              >
                {result.correct}/{result.total}
              </p>
              <p className="font-mono text-sm text-ivory/60 tabular">{pct}% de acerto</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryWrong(wrongQuestions)}
              className="btn-touch inline-flex items-center gap-2 rounded-xl bg-amberSignal px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-amberDim"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Refazer apenas os {wrongQuestions.length} erros</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToMenu}
            className="btn-touch inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-obsidian px-5 py-2.5 text-sm font-medium text-ivory hover:border-amberSignal/40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar ao Cockpit</span>
          </button>
        </div>
      </section>

      {/* Topic Breakdown */}
      <section className="surface-card rounded-2xl p-5 sm:p-6">
        <h2 className="mb-4 font-display text-base font-semibold text-ivory">
          Desempenho por módulo
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {result.topicBreakdown.map((t) => {
            const tPct = Math.round((t.correct / t.total) * 100);
            return (
              <div key={t.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ivory/80">{t.topic}</span>
                  <span
                    className={`font-mono font-semibold tabular ${
                      tPct >= 70 ? 'text-signalGreen' : 'text-stopRed'
                    }`}
                  >
                    {t.correct}/{t.total} ({tPct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className={`h-full rounded-full ${
                      tPct >= 70 ? 'bg-signalGreen' : 'bg-stopRed'
                    }`}
                    style={{ width: `${tPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Question Review */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ivory">
            Gabarito comentado
          </h2>
          <div className="flex gap-1.5">
            {(
              [
                ['wrong', `Erradas (${wrongQuestions.length})`],
                ['all', `Todas (${questions.length})`],
                ['correct', `Acertadas (${result.correct})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`btn-touch rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === id
                    ? 'bg-amberSignal text-obsidian'
                    : 'border border-white/[0.08] bg-cockpit text-ivory/65 hover:text-ivory'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {visibleQuestions.map((q) => {
            const picked = result.answers[q.id];
            const isOk = picked === q.answer;
            const placa = getPlacaByCode(q.signCode);
            return (
              <article
                key={q.id}
                className={`surface-card rounded-2xl border p-5 ${
                  isOk ? 'border-signalGreen/25' : 'border-stopRed/30'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                  {isOk ? (
                    <span className="font-mono font-semibold text-signalGreen">ACERTOU</span>
                  ) : (
                    <span className="font-mono font-semibold text-stopRed">
                      {picked ? `ERROU (marcou ${picked})` : 'EM BRANCO'}
                    </span>
                  )}
                  <span className="text-ivory/35">·</span>
                  <span className="text-ivory/55">{q.topic}</span>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium leading-relaxed text-ivory sm:text-base">
                      {q.stem}
                    </h3>

                    <div className="mt-3 rounded-xl border border-signalGreen/25 bg-signalGreen/10 p-3 text-sm text-ivory">
                      <span className="font-mono font-semibold text-signalGreen">
                        Alternativa {q.answer}:{' '}
                      </span>
                      {q.options[q.answer]}
                    </div>
                  </div>

                  {placa && (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-white p-2">
                      <img
                        src={placa.image}
                        alt={`Placa ${placa.code}`}
                        width={80}
                        height={80}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-ivory/70 sm:text-sm">
                  <strong className="text-amberSignal">Comentário CTB: </strong>
                  {q.comment}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
