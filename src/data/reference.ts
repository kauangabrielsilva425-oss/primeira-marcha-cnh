export interface SprintTask {
  id: string;
  day: string;
  focus: string;
  title: string;
  detail: string;
  target: string;
}

export const SPRINT_PLAN: SprintTask[] = [
  {
    id: 'd1-sim',
    day: 'Dia 1',
    focus: 'Diagnóstico',
    title: 'Simulado 01 completo em Modo Prova',
    detail: 'Faça sem consultar nada para descobrir seus pontos fracos reais por módulo.',
    target: '30 questões · 40 min',
  },
  {
    id: 'd1-peg',
    day: 'Dia 1',
    focus: 'Sinalização',
    title: 'Revisar Pegadinhas 01 a 20',
    detail: 'Foque em hierarquia (agente > semáforo > placa), linhas amarelas e preferência.',
    target: '20 cards',
  },
  {
    id: 'd2-sim',
    day: 'Dia 2',
    focus: 'Volume',
    title: 'Dois simulados seguidos (02 e 03)',
    detail: 'Treine ritmo de leitura e marque as questões que gerar dúvida para revisar depois.',
    target: '60 questões',
  },
  {
    id: 'd2-err',
    day: 'Dia 2',
    focus: 'Correção',
    title: 'Zerar o Caderno de Erros',
    detail: 'Refaça todas as questões erradas e leia o comentário oficial do CTB.',
    target: 'Erro → acerto',
  },
  {
    id: 'd3-peg',
    day: 'Dia 3',
    focus: 'Leitura crítica',
    title: 'Pegadinhas 21 a 60 + 30 Macetes',
    detail: 'Velocidades máximas, pontuação (3/4/5/7), suspensão (40/30/20) e primeiros socorros.',
    target: '40 cards + 30 macetes',
  },
  {
    id: 'd3-sim',
    day: 'Dia 3',
    focus: 'Consistência',
    title: 'Simulados 04, 05 e 06',
    detail: 'Meta: bater 24/30 (80%) ou mais com folga sobre o mínimo de 21/30.',
    target: '≥ 24/30',
  },
  {
    id: 'd4-mix',
    day: 'Dia 4',
    focus: 'Véspera',
    title: 'Simulado Misto Aleatório + Consulta Rápida',
    detail: 'Revise apenas números com contexto e descanse antes da prova.',
    target: '1 simulado leve',
  },
];

export const QUICK_NUMBERS = [
  {
    group: 'Vias Urbanas (sem placa)',
    items: [
      { label: 'Trânsito rápido', value: '80 km/h' },
      { label: 'Arterial', value: '60 km/h' },
      { label: 'Coletora', value: '40 km/h' },
      { label: 'Local', value: '30 km/h' },
    ],
  },
  {
    group: 'Vias Rurais (sem placa)',
    items: [
      { label: 'Rodovia pista dupla (leves/moto)', value: '110 km/h' },
      { label: 'Rodovia pista simples (leves/moto)', value: '100 km/h' },
      { label: 'Demais veículos em rodovia', value: '90 km/h' },
      { label: 'Estrada (não pavimentada)', value: '60 km/h' },
    ],
  },
  {
    group: 'Infrações & Pontos',
    items: [
      { label: 'Leve', value: '3 pts · R$ 88,38' },
      { label: 'Média', value: '4 pts · R$ 130,16' },
      { label: 'Grave', value: '5 pts · R$ 195,23' },
      { label: 'Gravíssima', value: '7 pts · R$ 293,47' },
    ],
  },
  {
    group: 'Emergência & Medidas',
    items: [
      { label: 'Suspensão (sem EAR, 12m)', value: '40 / 30 / 20 pts' },
      { label: 'Distância lateral p/ ciclista', value: '1,5 m' },
      { label: 'Sulco mínimo do pneu', value: '1,6 mm' },
      { label: 'SAMU · Bombeiros · PRF', value: '192 · 193 · 191' },
    ],
  },
];
