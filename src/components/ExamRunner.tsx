import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  X,
  XCircle,
} from 'lucide-react';
import { ExamMode, OptionKey, Question } from '../types';
import { formatTimer } from '../utils/storage';
import { getPlacaByCode } from '../data/placasHelper';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];
const DEFAULT_EXAM_SECONDS = 40 * 60;

interface ExamRunnerProps {
  title: string;
  mode: ExamMode;
  questions: Question[];
  onFinish: (answers: Record<string, OptionKey>, elapsedSeconds: number) => void;
  onExit: () => void;
}

export function ExamRunner({ title, mode, questions, onFinish, onExit }: ExamRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [flagged, setFlagged] = useState<Set<string>>(() => new Set());
  const [secondsLeft, setSecondsLeft] = useState(
    mode === 'official' ? DEFAULT_EXAM_SECONDS : 0
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const selected = currentQuestion ? answers[currentQuestion.id] : undefined;
  const showInstantFeedback = mode === 'training' && selected !== undefined;

  const handleSubmit = useCallback(() => {
    onFinish(answers, elapsedSeconds);
  }, [answers, elapsedSeconds, onFinish]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (mode === 'official') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(id);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  useEffect(() => {
    if (mode === 'official' && secondsLeft === 0 && elapsedSeconds > 5) {
      handleSubmit();
    }
  }, [mode, secondsLeft, elapsedSeconds, handleSubmit]);

  const selectOption = useCallback(
    (key: OptionKey) => {
      if (!currentQuestion) return;
      if (mode === 'training' && answers[currentQuestion.id]) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
    },
    [currentQuestion, mode, answers]
  );

  const toggleFlag = useCallback(() => {
    if (!currentQuestion) return;
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  }, [currentQuestion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmExit) return;
      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        selectOption(key as OptionKey);
      } else if (['1', '2', '3', '4'].includes(key)) {
        selectOption(OPTION_KEYS[Number(key) - 1]);
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      } else if (key === 'F') {
        toggleFlag();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmExit, currentIndex, questions.length, selectOption, toggleFlag]);

  if (!currentQuestion) return null;

  const isLowTime = mode === 'official' && secondsLeft < 300;
  const progressPct = Math.round((answeredCount / questions.length) * 100);
  const currentPlaca = getPlacaByCode(currentQuestion.signCode);

  return (
    <div className="mx-auto max-w-5xl px-3.5 py-4 sm:px-6 sm:py-6">
      {/* Top Instrument Bar */}
      <div className="surface-card sticky top-2 z-30 mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 backdrop-blur-xl sm:mb-6 sm:px-4 sm:py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            aria-label="Sair do simulado"
            className="btn-touch flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-obsidian text-ivory/70 hover:border-white/30 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <div>
            <p className="font-display text-sm font-semibold text-ivory">{title}</p>
            <p className="font-mono text-[11px] text-ivory/50 tabular">
              {answeredCount}/{questions.length} respondidas ·{' '}
              {mode === 'official' ? 'Modo Prova' : 'Modo Treino'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular ${
              isLowTime
                ? 'border-stopRed/50 bg-stopRed/15 text-stopRed'
                : 'border-white/[0.1] bg-obsidian text-amberSignal'
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formatTimer(mode === 'official' ? secondsLeft : elapsedSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="btn-touch rounded-lg bg-amberSignal px-4 py-2 text-xs font-semibold text-obsidian hover:bg-amberDim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
          >
            Finalizar ({answeredCount}/{questions.length})
          </button>
        </div>

        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-amberSignal transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Exit Confirm Banner */}
      {confirmExit && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amberSignal/40 bg-amberSignal/10 px-4 py-3">
          <p className="text-sm text-ivory">
            Deseja sair agora? O progresso deste simulado não será salvo.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              className="btn-touch rounded-lg border border-white/15 bg-cockpit px-3 py-1.5 text-xs font-medium text-ivory"
            >
              Continuar
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-touch rounded-lg bg-stopRed px-3 py-1.5 text-xs font-semibold text-ivory"
            >
              Sair mesmo
            </button>
          </div>
        </div>
      )}

      {/* Main Question Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="surface-card rounded-2xl p-5 sm:p-7 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-amberSignal tabular">
                Questão {String(currentIndex + 1).padStart(2, '0')} / {questions.length}
              </span>
              <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] text-ivory/65">
                {currentQuestion.topic}
              </span>
              {currentQuestion.signCode && (
                <span className="rounded-md border border-amberSignal/30 bg-amberSignal/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amberSignal">
                  Placa {currentQuestion.signCode}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={toggleFlag}
              className={`btn-touch flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                flagged.has(currentQuestion.id)
                  ? 'border-amberSignal/50 bg-amberSignal/15 text-amberSignal'
                  : 'border-white/[0.08] bg-transparent text-ivory/55 hover:text-ivory'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{flagged.has(currentQuestion.id) ? 'Marcada' : 'Revisar'}</span>
            </button>
          </div>

          <div
            className={`mt-1 flex flex-col gap-5 ${
              currentPlaca ? 'sm:flex-row sm:items-start sm:justify-between' : ''
            }`}
          >
            <div className="flex-1">
              <h2 className="font-display text-lg font-medium leading-snug text-ivory sm:text-xl">
                {currentQuestion.stem}
              </h2>

              <div className="mt-6 space-y-2.5">
                {OPTION_KEYS.map((key) => {
                  const isSelected = selected === key;
                  const isCorrect = key === currentQuestion.answer;

                  let style =
                    'border-white/[0.09] bg-obsidian/65 text-ivory/90 hover:border-amberSignal/45 hover:bg-elevated';
                  if (showInstantFeedback) {
                    if (isCorrect) {
                      style = 'border-signalGreen bg-signalGreen/15 text-ivory';
                    } else if (isSelected && !isCorrect) {
                      style = 'border-stopRed bg-stopRed/15 text-ivory';
                    } else {
                      style = 'border-white/[0.05] bg-obsidian/40 text-ivory/45';
                    }
                  } else if (isSelected) {
                    style = 'border-amberSignal bg-amberSignal/15 text-ivory';
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => selectOption(key)}
                      className={`btn-touch flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal ${style}`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                          showInstantFeedback && isCorrect
                            ? 'bg-signalGreen text-obsidian'
                            : showInstantFeedback && isSelected && !isCorrect
                              ? 'bg-stopRed text-ivory'
                              : isSelected
                                ? 'bg-amberSignal text-obsidian'
                                : 'bg-white/[0.07] text-ivory/75'
                        }`}
                      >
                        {key}
                      </span>
                      <span className="pt-0.5 text-sm leading-relaxed sm:text-[15px]">
                        {currentQuestion.options[key]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {currentPlaca && (
              <figure className="order-first mx-auto flex w-40 shrink-0 flex-col items-center rounded-2xl border border-white/[0.1] bg-white p-2.5 shadow-lg sm:order-none sm:mx-0 sm:w-48 sm:p-3">
                <img
                  src={currentPlaca.image}
                  alt={`Placa de sinalização ${currentPlaca.code}`}
                  width={168}
                  height={168}
                  className="h-32 w-32 object-contain sm:h-40 sm:w-40"
                />
                <figcaption className="mt-1.5 font-mono text-[11px] font-semibold tracking-wider text-obsidian/70">
                  {currentPlaca.code}
                </figcaption>
              </figure>
            )}
          </div>

          {showInstantFeedback && (
            <div
              aria-live="polite"
              className={`mt-5 rounded-xl border p-4 ${
                selected === currentQuestion.answer
                  ? 'border-signalGreen/40 bg-signalGreen/10'
                  : 'border-stopRed/40 bg-stopRed/10'
              }`}
            >
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold">
                {selected === currentQuestion.answer ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-signalGreen" aria-hidden="true" />
                    <span className="text-signalGreen">Resposta correta</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-stopRed" aria-hidden="true" />
                    <span className="text-stopRed">
                      Resposta correta: Alternativa {currentQuestion.answer}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed text-ivory/80">{currentQuestion.comment}</p>
            </div>
          )}

          {/* Desktop Footer Controls */}
          <div className="mt-7 hidden items-center justify-between border-t border-white/[0.08] pt-5 sm:flex">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="btn-touch inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-obsidian px-4 py-2 text-xs font-medium text-ivory hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Anterior</span>
            </button>

            <span className="font-mono text-[11px] text-ivory/40">
              Atalhos: A-D responder · ←/→ navegar · F marcar
            </span>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="btn-touch inline-flex items-center gap-2 rounded-lg bg-ivory px-4 py-2 text-xs font-semibold text-obsidian hover:bg-ivory/90"
              >
                <span>Próxima</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="btn-touch inline-flex items-center gap-2 rounded-lg bg-amberSignal px-4 py-2 text-xs font-semibold text-obsidian hover:bg-amberDim"
              >
                <span>Entregar prova</span>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        {/* Mobile Sticky Thumb-Zone Controls */}
        <div
          className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2.5 border-t border-white/[0.1] bg-obsidian/95 px-4 pt-2.5 backdrop-blur-xl sm:hidden"
          style={{ paddingBottom: 'max(0.65rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setCurrentIndex((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-touch flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-cockpit px-4 text-sm font-medium text-ivory disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Anterior</span>
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn-touch flex min-h-[46px] flex-[1.4] items-center justify-center gap-2 rounded-xl bg-amberSignal px-4 text-sm font-semibold text-obsidian"
            >
              <span>Próxima ({currentIndex + 2}/{questions.length})</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="btn-touch flex min-h-[46px] flex-[1.4] items-center justify-center gap-2 rounded-xl bg-signalGreen px-4 text-sm font-semibold text-obsidian"
            >
              <span>Entregar prova</span>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Right Question Map */}
        <aside className="surface-card h-fit rounded-2xl p-4 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ivory/50">
              Mapa da Prova
            </span>
            <span className="font-mono text-[11px] text-ivory/45 tabular">
              {questions.length - answeredCount} restantes
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 lg:grid-cols-6">
            {questions.map((q, idx) => {
              const ans = answers[q.id];
              const isCurrent = idx === currentIndex;
              const isFlag = flagged.has(q.id);

              let cell = 'border-white/[0.08] bg-obsidian/70 text-ivory/55 hover:text-ivory';
              if (showInstantFeedback || (mode === 'training' && ans)) {
                cell =
                  ans === q.answer
                    ? 'border-signalGreen/50 bg-signalGreen/20 text-signalGreen'
                    : 'border-stopRed/50 bg-stopRed/20 text-stopRed';
              } else if (ans) {
                cell = 'border-amberSignal/40 bg-amberSignal/20 text-amberSignal';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`btn-touch relative flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-medium tabular transition-colors ${cell} ${
                    isCurrent ? 'ring-2 ring-ivory' : ''
                  }`}
                >
                  {idx + 1}
                  {isFlag && (
                    <span
                      className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amberSignal"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
