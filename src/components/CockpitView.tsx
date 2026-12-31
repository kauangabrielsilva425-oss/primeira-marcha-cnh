import { ArrowUpRight, RotateCcw, Shuffle, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { ActiveTab, ExamMode, ExamResult, ProgressState } from '../types';
import { QUICK_NUMBERS } from '../data/reference';
import { formatTimer } from '../utils/storage';

interface CockpitViewProps {
  progress: ProgressState;
  totalQuestions: number;
  totalSimulados: number;
  hardCount: number;
  balancedCount: number;
  onStartRandom: (mode: ExamMode) => void;
  onStartHardMode: (mode: ExamMode) => void;
  onStartBalancedMode: (mode: ExamMode) => void;
  onStartWrongReview: () => void;
  onStartNextSimulado: (mode: ExamMode) => void;
  onNavigate: (tab: ActiveTab) => void;
}

export function CockpitView({
  progress,
  totalQuestions,
  totalSimulados,
  hardCount,
  balancedCount,
  onStartRandom,
  onStartHardMode,
  onStartBalancedMode,
  onStartWrongReview,
  onStartNextSimulado,
  onNavigate,
}: CockpitViewProps) {
  const examsDone = progress.history.length;
  const avgScore =
    examsDone > 0
      ? Math.round(
          (progress.history.reduce((sum, r) => sum + r.correct / r.total, 0) / examsDone) * 100
        )
      : null;
  const passCount = progress.history.filter((r) => r.passed).length;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="space-y-4 lg:col-span-8">
          <p className="text-sm font-medium text-amberSignal">
            Faltam {progress.daysUntilExam}{' '}
            {progress.daysUntilExam === 1 ? 'dia' : 'dias'} para a prova
          </p>

          <h1 className="font-display text-3xl font-bold tracking-tight text-ivory sm:text-4xl lg:text-5xl">
            Simulados da prova teórica da CNH
          </h1>

          <p className="max-w-2xl text-[15px] leading-relaxed text-ivory/65">
            {totalSimulados} simulados ({totalQuestions.toLocaleString('pt-BR')} questões comentadas
            com base no CTB), 146 placas oficiais do CONTRAN, 60 pegadinhas e 30 macetes para revisar
            antes da prova.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartNextSimulado('official')}
              className="btn-touch inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-amberSignal px-5 py-3 text-sm font-semibold text-obsidian transition-transform duration-150 hover:scale-[1.01] hover:bg-amberDim active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
            >
              <span>Iniciar Simulado Oficial</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onStartRandom('training')}
              className="btn-touch inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/[0.12] bg-cockpit px-5 py-3 text-sm font-medium text-ivory transition-colors duration-150 hover:border-amberSignal/40 hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
            >
              <Shuffle className="h-4 w-4 text-amberSignal" aria-hidden="true" />
              <span>Simulado Misto</span>
            </button>

            <button
              type="button"
              onClick={() => onStartHardMode('official')}
              className="btn-touch inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-stopRed/45 bg-stopRed/10 px-5 py-3 text-sm font-semibold text-stopRed transition-colors duration-150 hover:bg-stopRed/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stopRed"
            >
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Só Difíceis ({hardCount})</span>
            </button>

            <button
              type="button"
              onClick={() => onStartBalancedMode('official')}
              className="btn-touch inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-amberSignal/40 bg-amberSignal/10 px-5 py-3 text-sm font-medium text-amberSignal transition-colors duration-150 hover:bg-amberSignal/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
            >
              <span>Anti-Chute ({balancedCount})</span>
            </button>

            {progress.wrongQuestionIds.length > 0 && (
              <button
                type="button"
                onClick={onStartWrongReview}
                className="btn-touch inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-stopRed/40 bg-stopRed/10 px-5 py-3 text-sm font-medium text-stopRed transition-colors duration-150 hover:bg-stopRed/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stopRed"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Revisar {progress.wrongQuestionIds.length} erros</span>
              </button>
            )}
          </div>
        </div>

        {/* Status Panel */}
        <aside className="surface-card rounded-xl p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium text-ivory/60">
              Seu progresso
            </span>
            <span className="text-xs text-ivory/50 tabular">Mínimo: 21/30</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <StatTile label="Simulados" value={String(examsDone)} sub={`${passCount} aprovados`} />
            <StatTile
              label="Média geral"
              value={avgScore !== null ? `${avgScore}%` : '—'}
              sub={avgScore !== null && avgScore >= 70 ? 'Acima da nota' : 'Faça 1 simulado'}
              highlight={avgScore !== null && avgScore >= 70 ? 'green' : undefined}
            />
            <StatTile
              label="Erros ativos"
              value={String(progress.wrongQuestionIds.length)}
              sub="Caderno de revisão"
              highlight={progress.wrongQuestionIds.length > 0 ? 'red' : undefined}
            />
            <StatTile
              label="Pegadinhas"
              value={`${progress.masteredTrapIds.length}/60`}
              sub="Marcadas dominadas"
            />
          </div>
        </aside>
      </section>

      {/* Quick Action Strip */}
      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('simulados')}
          className="surface-card surface-card-hover btn-touch flex flex-col justify-between rounded-xl p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
        >
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-semibold text-ivory">
              50 simulados
            </h2>
            <p className="text-sm text-ivory/60">
              Escolha Modo Prova (40 min, resultado no final) ou Modo Treino (gabarito na hora).
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pegadinhas')}
          className="surface-card surface-card-hover btn-touch flex flex-col justify-between rounded-xl p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
        >
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-semibold text-ivory">
              60 pegadinhas e 30 macetes
            </h2>
            <p className="text-sm text-ivory/60">
              Compare o erro mais comum com a regra do CTB e marque os que você já domina.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('sprint')}
          className="surface-card surface-card-hover btn-touch flex flex-col justify-between rounded-xl p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
        >
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-semibold text-ivory">
              Roteiro de 4 dias
            </h2>
            <p className="text-sm text-ivory/60">
              Plano diário de simulados e revisão de erros para a semana da prova.
            </p>
          </div>
        </button>
      </section>

      {/* Bottom Split: History + Quick Reference Numbers */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card rounded-2xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ivory">Últimos simulados</h3>
            <span className="font-mono text-[11px] text-ivory/45">{examsDone} registrados</span>
          </div>

          {progress.history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/[0.1] p-6 text-center">
              <p className="text-sm text-ivory/55">
                Nenhum simulado concluído ainda. Comece pelo Simulado 01 para medir sua base.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {progress.history.slice(0, 6).map((res: ExamResult) => (
                <li
                  key={res.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-obsidian/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    {res.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-signalGreen" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4 text-stopRed" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-ivory">{res.title}</p>
                      <p className="font-mono text-[11px] text-ivory/45 tabular">
                        {formatTimer(res.durationSeconds)} ·{' '}
                        {res.mode === 'official' ? 'Prova' : 'Treino'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-sm font-semibold tabular ${
                      res.passed ? 'text-signalGreen' : 'text-stopRed'
                    }`}
                  >
                    {res.correct}/{res.total}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ivory">
              Números com contexto (CTB)
            </h3>
            <span className="font-mono text-[11px] text-amberSignal">Consulta rápida</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {QUICK_NUMBERS.map((section) => (
              <div
                key={section.group}
                className="rounded-xl border border-white/[0.06] bg-obsidian/55 p-3.5"
              >
                <p className="mb-2.5 font-mono text-[10px] uppercase tracking-wider text-ivory/50">
                  {section.group}
                </p>
                <dl className="space-y-1.5">
                  {section.items.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-2 text-xs">
                      <dt className="text-ivory/65">{item.label}</dt>
                      <dd className="font-mono font-semibold text-ivory tabular">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

interface StatTileProps {
  label: string;
  value: string;
  sub: string;
  highlight?: 'green' | 'red';
}

function StatTile({ label, value, sub, highlight }: StatTileProps) {
  const valueClass =
    highlight === 'green'
      ? 'text-signalGreen'
      : highlight === 'red'
        ? 'text-stopRed'
        : 'text-ivory';
  return (
    <div className="rounded-lg border border-[#252932] bg-[#101216] p-3">
      <p className="text-xs text-ivory/50">{label}</p>
      <p className={`mt-1 font-display text-xl font-semibold tabular ${valueClass}`}>{value}</p>
      <p className="mt-0.5 text-[11px] text-ivory/45">{sub}</p>
    </div>
  );
}
