import { useMemo, useState } from 'react';
import { Check, Lightbulb, Search, ShieldAlert } from 'lucide-react';
import { PegadinhasData } from '../types';

interface PegadinhasViewProps {
  data: PegadinhasData;
  masteredIds: number[];
  onToggleMastered: (id: number) => void;
}

export function PegadinhasView({ data, masteredIds, onToggleMastered }: PegadinhasViewProps) {
  const [subTab, setSubTab] = useState<'traps' | 'tips'>('traps');
  const [category, setCategory] = useState<string>('Todas');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(data.pegadinhas.map((p) => p.category)))],
    [data.pegadinhas]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTraps = useMemo(() => {
    return data.pegadinhas.filter((p) => {
      if (category !== 'Todas' && p.category !== category) return false;
      if (!normalizedQuery) return true;
      return (
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.trap.toLowerCase().includes(normalizedQuery) ||
        p.rule.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [data.pegadinhas, category, normalizedQuery]);

  const filteredTips = useMemo(() => {
    if (!normalizedQuery) return data.macetes;
    return data.macetes.filter(
      (m) =>
        m.title.toLowerCase().includes(normalizedQuery) ||
        m.tip.toLowerCase().includes(normalizedQuery) ||
        m.group.toLowerCase().includes(normalizedQuery)
    );
  }, [data.macetes, normalizedQuery]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-amberSignal">
            Guia Rápido · Edição 2026
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ivory">
            60 Pegadinhas & 30 Macetes
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-cockpit p-1">
          <button
            type="button"
            onClick={() => setSubTab('traps')}
            className={`btn-touch flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
              subTab === 'traps'
                ? 'bg-amberSignal text-obsidian'
                : 'text-ivory/65 hover:text-ivory'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pegadinhas ({masteredIds.length}/60)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('tips')}
            className={`btn-touch flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
              subTab === 'tips'
                ? 'bg-amberSignal text-obsidian'
                : 'text-ivory/65 hover:text-ivory'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            <span>30 Macetes</span>
          </button>
        </div>
      </div>

      {/* Search & Category */}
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
            placeholder="Buscar por placa, velocidade, preferencial, banguela..."
            className="w-full rounded-xl border border-white/[0.09] bg-cockpit py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-ivory/35 focus:border-amberSignal/50 focus:outline-none focus:ring-1 focus:ring-amberSignal"
          />
        </div>

        {subTab === 'traps' && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {categories.map((cat) => (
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
        )}
      </div>

      {subTab === 'traps' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTraps.map((item) => {
            const mastered = masteredIds.includes(item.id);
            return (
              <article
                key={item.id}
                className={`surface-card flex flex-col justify-between rounded-2xl p-5 transition-colors ${
                  mastered ? 'border-signalGreen/35' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[11px] text-amberSignal">
                        #{String(item.id).padStart(2, '0')} · {item.category}
                      </span>
                      <h2 className="mt-0.5 font-display text-lg font-semibold text-ivory">
                        {item.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleMastered(item.id)}
                      aria-label={mastered ? 'Desmarcar pegadinha' : 'Marcar como dominada'}
                      className={`btn-touch flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        mastered
                          ? 'border-signalGreen bg-signalGreen/15 text-signalGreen'
                          : 'border-white/[0.1] bg-obsidian text-ivory/60 hover:border-amberSignal/40 hover:text-ivory'
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>{mastered ? 'Dominada' : 'Marcar'}</span>
                    </button>
                  </div>

                  <div className="rounded-xl border border-stopRed/25 bg-stopRed/[0.07] p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-stopRed">
                      Armadilha
                    </p>
                    <p className="mt-1 text-sm text-ivory/85">{item.trap}</p>
                  </div>

                  <div className="rounded-xl border border-signalGreen/25 bg-signalGreen/[0.07] p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-signalGreen">
                      Regra real
                    </p>
                    <p className="mt-1 text-sm text-ivory">{item.rule}</p>
                  </div>
                </div>

                {item.ref && (
                  <p className="mt-3 font-mono text-[11px] text-ivory/40">{item.ref}</p>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTips.map((tip) => (
            <article key={tip.id} className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-amberSignal tabular">
                  Macete {String(tip.id).padStart(2, '0')}
                </span>
                {tip.ref && <span className="font-mono text-[10px] text-ivory/40">{tip.ref}</span>}
              </div>
              <h2 className="mt-2 font-display text-base font-semibold text-ivory">{tip.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ivory/70">{tip.tip}</p>
              <p className="mt-3 text-[11px] text-ivory/40">{tip.group}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
