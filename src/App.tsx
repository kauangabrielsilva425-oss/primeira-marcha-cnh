import { useEffect, useMemo, useState } from 'react';
import rawSimulados from './data/simulados.json';
import rawPegadinhas from './data/pegadinhas.json';
import {
  ActiveTab,
  ExamMode,
  ExamResult,
  OptionKey,
  PegadinhasData,
  ProgressState,
  Question,
  Simulado,
} from './types';
import { loadProgress, saveProgress } from './utils/storage';
import { Navbar } from './components/Navbar';
import { CockpitView } from './components/CockpitView';
import { SimuladosListView } from './components/SimuladosListView';
import { PlacasView } from './components/PlacasView';
import { PegadinhasView } from './components/PegadinhasView';
import { SprintView } from './components/SprintView';
import { ExamRunner } from './components/ExamRunner';
import { ExamResultView } from './components/ExamResultView';
import { buildVisualPlacasQuiz } from './data/placasHelper';
import type { PlacaInfo } from './types';

const SIMULADOS = rawSimulados as Simulado[];
const PEGADINHAS_DATA = rawPegadinhas as PegadinhasData;

interface ActiveExam {
  title: string;
  simuladoId?: number;
  mode: ExamMode;
  questions: Question[];
}

function buildResult(
  exam: ActiveExam,
  answers: Record<string, OptionKey>,
  elapsedSeconds: number
): ExamResult {
  const topicMap = new Map<string, { total: number; correct: number }>();
  let correct = 0;

  for (const q of exam.questions) {
    const entry = topicMap.get(q.topic) ?? { total: 0, correct: 0 };
    entry.total += 1;
    if (answers[q.id] === q.answer) {
      correct += 1;
      entry.correct += 1;
    }
    topicMap.set(q.topic, entry);
  }

  return {
    id: `${Date.now()}`,
    title: exam.title,
    simuladoId: exam.simuladoId,
    mode: exam.mode,
    total: exam.questions.length,
    correct,
    passed: correct / exam.questions.length >= 0.7,
    durationSeconds: elapsedSeconds,
    completedAt: new Date().toISOString(),
    answers,
    topicBreakdown: Array.from(topicMap.entries()).map(([topic, stats]) => ({
      topic,
      ...stats,
    })),
  };
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cockpit');
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [activeExam, setActiveExam] = useState<ActiveExam | null>(null);
  const [lastResult, setLastResult] = useState<{
    result: ExamResult;
    questions: Question[];
  } | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const allQuestions = useMemo(
    () => SIMULADOS.flatMap((s) => s.questions),
    []
  );

  const hardQuestions = useMemo(
    () => allQuestions.filter((q) => q.difficulty === 'DIFÍCIL'),
    [allQuestions]
  );

  const signBankQuestions = useMemo(
    () => allQuestions.filter((q) => Boolean(q.signCode)),
    [allQuestions]
  );

  const balancedQuestions = useMemo(
    () =>
      allQuestions.filter((q) => {
        const correctLen = q.options[q.answer].length;
        const wrongLens = (['A', 'B', 'C', 'D'] as OptionKey[])
          .filter((k) => k !== q.answer)
          .map((k) => q.options[k].length);
        const avgWrongLen = wrongLens.reduce((a, b) => a + b, 0) / wrongLens.length;
        return correctLen <= avgWrongLen;
      }),
    [allQuestions]
  );

  const shuffleOptions = (q: Question): Question => {
    const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
    const pairs = keys.map((k) => ({ text: q.options[k], isCorrect: k === q.answer }));
    const mixed = [...pairs].sort(() => Math.random() - 0.5);
    const nextOptions: Record<OptionKey, string> = {
      A: mixed[0].text,
      B: mixed[1].text,
      C: mixed[2].text,
      D: mixed[3].text,
    };
    const nextAnswer = keys[mixed.findIndex((p) => p.isCorrect)];
    return { ...q, options: nextOptions, answer: nextAnswer };
  };

  const startBalancedMode = (mode: ExamMode) => {
    const shuffled = [...balancedQuestions]
      .sort(() => Math.random() - 0.5)
      .slice(0, 30)
      .map(shuffleOptions);
    setLastResult(null);
    setActiveExam({
      title: 'Modo Anti-Chute (30 questões)',
      mode,
      questions: shuffled,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startHardMode = (mode: ExamMode) => {
    const shuffled = [...hardQuestions].sort(() => Math.random() - 0.5).slice(0, 30);
    setLastResult(null);
    setActiveExam({
      title: 'Modo Difícil (30 questões)',
      mode,
      questions: shuffled,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startVisualPlacasQuiz = (mode: ExamMode, category?: PlacaInfo['category']) => {
    const qs = buildVisualPlacasQuiz(30, category);
    setLastResult(null);
    setActiveExam({
      title: category ? `Quiz Visual · ${category}` : 'Quiz Visual de Placas (30)',
      mode,
      questions: qs,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startBankSignSimulado = (mode: ExamMode) => {
    const shuffled = [...signBankQuestions].sort(() => Math.random() - 0.5).slice(0, 30);
    setLastResult(null);
    setActiveExam({
      title: 'Simulado com Imagem de Placa (30)',
      mode,
      questions: shuffled,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startSimulado = (sim: Simulado, mode: ExamMode) => {
    setLastResult(null);
    setActiveExam({
      title: sim.title,
      simuladoId: sim.id,
      mode,
      questions: sim.questions,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startRandom = (mode: ExamMode) => {
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5).slice(0, 30);
    setLastResult(null);
    setActiveExam({
      title: 'Simulado Misto Aleatório',
      mode,
      questions: shuffled,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startNextSimulado = (mode: ExamMode) => {
    const doneIds = new Set(progress.history.map((h) => h.simuladoId).filter(Boolean));
    const next = SIMULADOS.find((s) => !doneIds.has(s.id)) ?? SIMULADOS[0];
    startSimulado(next, mode);
  };

  const startWrongReview = (customList?: Question[]) => {
    const pool =
      customList && customList.length > 0
        ? customList
        : allQuestions.filter((q) => progress.wrongQuestionIds.includes(q.id));
    if (pool.length === 0) return;
    setLastResult(null);
    setActiveExam({
      title: `Revisão de Erros (${pool.length})`,
      mode: 'training',
      questions: pool,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishExam = (answers: Record<string, OptionKey>, elapsedSeconds: number) => {
    if (!activeExam) return;
    const result = buildResult(activeExam, answers, elapsedSeconds);
    const examQuestions = activeExam.questions;

    setProgress((prev) => {
      const wrongSet = new Set(prev.wrongQuestionIds);
      for (const q of examQuestions) {
        if (answers[q.id] === q.answer) {
          wrongSet.delete(q.id);
        } else {
          wrongSet.add(q.id);
        }
      }
      return {
        ...prev,
        history: [result, ...prev.history].slice(0, 50),
        wrongQuestionIds: Array.from(wrongSet),
      };
    });

    setActiveExam(null);
    setLastResult({ result, questions: examQuestions });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleMasteredTrap = (id: number) => {
    setProgress((prev) => ({
      ...prev,
      masteredTrapIds: prev.masteredTrapIds.includes(id)
        ? prev.masteredTrapIds.filter((item) => item !== id)
        : [...prev.masteredTrapIds, id],
    }));
  };

  const toggleSprintTask = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      completedSprintIds: prev.completedSprintIds.includes(id)
        ? prev.completedSprintIds.filter((item) => item !== id)
        : [...prev.completedSprintIds, id],
    }));
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveExam(null);
    setLastResult(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh">
      {!activeExam && (
        <Navbar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          wrongCount={progress.wrongQuestionIds.length}
          daysUntilExam={progress.daysUntilExam}
          onChangeDays={(days) => setProgress((prev) => ({ ...prev, daysUntilExam: days }))}
        />
      )}

      <main className={activeExam ? 'pb-28 sm:pb-16' : 'pb-24 md:pb-16'}>
        {activeExam ? (
          <ExamRunner
            title={activeExam.title}
            mode={activeExam.mode}
            questions={activeExam.questions}
            onFinish={handleFinishExam}
            onExit={() => setActiveExam(null)}
          />
        ) : lastResult ? (
          <ExamResultView
            result={lastResult.result}
            questions={lastResult.questions}
            onRetryWrong={startWrongReview}
            onBackToMenu={() => handleSelectTab('cockpit')}
          />
        ) : activeTab === 'cockpit' ? (
          <CockpitView
            progress={progress}
            totalQuestions={allQuestions.length}
            totalSimulados={SIMULADOS.length}
            hardCount={hardQuestions.length}
            balancedCount={balancedQuestions.length}
            onStartRandom={startRandom}
            onStartHardMode={startHardMode}
            onStartBalancedMode={startBalancedMode}
            onStartWrongReview={() => startWrongReview()}
            onStartNextSimulado={startNextSimulado}
            onNavigate={handleSelectTab}
          />
        ) : activeTab === 'simulados' ? (
          <SimuladosListView
            simulados={SIMULADOS}
            progress={progress}
            hardCount={hardQuestions.length}
            balancedCount={balancedQuestions.length}
            onStartSimulado={startSimulado}
            onStartRandom={startRandom}
            onStartHardMode={startHardMode}
            onStartBalancedMode={startBalancedMode}
            onStartWrongReview={() => startWrongReview()}
          />
        ) : activeTab === 'placas' ? (
          <PlacasView
            bankSignCount={signBankQuestions.length}
            onStartVisualQuiz={startVisualPlacasQuiz}
            onStartBankSignSimulado={startBankSignSimulado}
          />
        ) : activeTab === 'pegadinhas' ? (
          <PegadinhasView
            data={PEGADINHAS_DATA}
            masteredIds={progress.masteredTrapIds}
            onToggleMastered={toggleMasteredTrap}
          />
        ) : (
          <SprintView
            completedIds={progress.completedSprintIds}
            onToggleTask={toggleSprintTask}
            onNavigate={handleSelectTab}
          />
        )}
      </main>
    </div>
  );
}
export default App;
