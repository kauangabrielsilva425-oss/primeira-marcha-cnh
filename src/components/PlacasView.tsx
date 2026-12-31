import { useMemo, useState } from 'react';
import { Image as ImageIcon, Play, Search, Shuffle } from 'lucide-react';
import { PLACAS_LIST } from '../data/placasHelper';
import { ExamMode, PlacaInfo } from '../types';

interface PlacasViewProps {
  bankSignCount: number;
  onStartVisualQuiz: (mode: ExamMode, category?: PlacaInfo['category']) => void;
  onStartBankSignSimulado: (mode: ExamMode) => void;
}

const CATEGORIES: Array<'Todas' | PlacaInfo['category']> = [
  'Todas',
  'Regulamentação',
  'Advertência',
  'Indicação',
];

export function PlacasView({
  bankSignCount,
  onStartVisualQuiz,
  onStartBankSignSimulado,
}: PlacasViewProps) {
  const [category, setCategory] = useState<'Todas' | PlacaInfo['category']>('Todas');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLACAS_LIST.filter((p) => {
      if (category !== 'Todas' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-amberSignal">
            Manual Brasileiro CONTRAN · {PLACAS_LIST.length} Placas Oficiais
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ivory">
            Placas & Simulado Visual
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onStartVisualQuiz('training', category === 'Todas' ? undefined : category)}
            className="btn-touch inline-flex items-center gap-2 rounded-xl bg-amberSignal px-4 py-2.5 text-xs font-semibold text-obsidian hover:bg-amberDim"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quiz Visual (30 placas)</span>
          </button>
          <button
            type="button"
            onClick={() => onStartBankSignSimulado('official')}
            className="btn-touch inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-cockpit px-4 py-2.5 text-xs font-medium text-ivory hover:border-amberSignal/40"
          >
            <Shuffle className="h-3.5 w-3.5 text-amberSignal" aria-hidden="true" />
            <span>Banco c/ Imagem ({bankSignCount})</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory/40"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código (A-1b, R-1, R-6c) ou significado..."
            className="w-full rounded-xl border border-white/[0.09] bg-cockpit py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-ivory/35 focus:border-amberSignal/50 focus:outline-none focus:ring-1 focus:ring-amberSignal"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`btn-touch shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                category === cat
                  ? 'border border-amberSignal/40 bg-amberSignal/15 text-amberSignal'
                  : 'border border-white/[0.08] bg-cockpit text-ivory/60 hover:text-ivory'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Info Banner */}
      <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-cockpit/70 px-4 py-2.5 text-xs text-ivory/65">
        <ImageIcon className="h-4 w-4 shrink-0 text-amberSignal" aria-hidden="true" />
        <span>
          Mostrando <strong className="text-ivory">{filtered.length}</strong> placas oficiais
          extraídas do seu <strong className="text-ivory">Mosaico de Placas (Drive)</strong>. Todas
          as questões dos simulados que citam placa agora exibem a imagem real automaticamente.
        </span>
      </div>

      {/* Grid of official plates */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {filtered.map((placa) => (
          <article
            key={placa.code}
            className="surface-card surface-card-hover flex flex-col items-center rounded-2xl p-4 text-center"
          >
            <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-white p-2">
              <img
                src={placa.image}
                alt={`Placa ${placa.code} — ${placa.name}`}
                width={96}
                height={96}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="mt-3 font-mono text-xs font-semibold text-amberSignal">
              {placa.code}
            </span>
            <p className="mt-1 text-xs leading-snug text-ivory/80">{placa.name}</p>
            <span className="mt-auto pt-2 font-mono text-[10px] uppercase tracking-wider text-ivory/35">
              {placa.category}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
