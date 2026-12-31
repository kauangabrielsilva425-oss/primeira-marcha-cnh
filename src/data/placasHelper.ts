import rawPlacas from './placas.json';
import { OptionKey, PlacaInfo, Question } from '../types';

export const PLACAS_LIST = rawPlacas as PlacaInfo[];

const PLACAS_MAP = new Map<string, PlacaInfo>(
  PLACAS_LIST.map((p) => [p.code.toUpperCase(), p])
);

const ALIAS_MAP: Record<string, string> = {
  'R-35': 'R-35a',
};

export function getPlacaByCode(code?: string): PlacaInfo | undefined {
  if (!code) return undefined;
  const upper = code.toUpperCase().trim();
  return PLACAS_MAP.get(upper) ?? PLACAS_MAP.get(ALIAS_MAP[upper] ?? '');
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function buildVisualPlacasQuiz(
  count = 30,
  category?: PlacaInfo['category']
): Question[] {
  const pool = category
    ? PLACAS_LIST.filter((p) => p.category === category)
    : PLACAS_LIST;

  const shuffledTargets = [...pool].sort(() => Math.random() - 0.5).slice(0, count);

  return shuffledTargets.map((target, idx) => {
    // Pick 3 distractors from the SAME category so it's genuinely tricky (DETRAN style)
    const sameCat = PLACAS_LIST.filter(
      (p) => p.category === target.category && p.code !== target.code && p.name !== target.name
    );
    const distractors = [...sameCat]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
    const correctIdx = choices.findIndex((c) => c.code === target.code);
    const answer = OPTION_KEYS[correctIdx];

    const options: Record<OptionKey, string> = {
      A: choices[0].name,
      B: choices[1].name,
      C: choices[2].name,
      D: choices[3].name,
    };

    const stem =
      target.category === 'Regulamentação'
        ? `A placa de regulamentação exibida ao lado (${target.code}) indica ao condutor:`
        : target.category === 'Advertência'
          ? `A placa de advertência identificada pelo código ${target.code} alerta que, à frente:`
          : `A placa de indicação/serviço auxiliar (${target.code}) ao lado sinaliza:`;

    return {
      id: `vpl-${target.code}-${idx}`,
      simulado: 0,
      number: idx + 1,
      topic: 'Placas, Cores e Caminhos',
      difficulty: 'DIFÍCIL',
      stem,
      options,
      answer,
      comment: `Placa oficial CONTRAN ${target.code} (${target.category}): ${target.name}.`,
      signCode: target.code,
    };
  });
}
